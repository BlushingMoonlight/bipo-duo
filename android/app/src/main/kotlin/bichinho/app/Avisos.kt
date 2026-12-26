package bichinho.app

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.app.NotificationChannelCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.edit
import java.time.Instant
import java.time.ZoneId
import java.time.ZonedDateTime
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject

data class Aviso(val em: Long, val titulo: String, val texto: String)

/** Os avisos que o jogo previu: guardados aqui, agendados ao sair da tela e apagados ao abrir. Nada disso usa a rede. */
class Avisos(private val contexto: Context) {
    private val ajustes = contexto.getSharedPreferences("avisos", Context.MODE_PRIVATE)
    private val alarmes = contexto.getSystemService(AlarmManager::class.java)
    private val notificacoes = NotificationManagerCompat.from(contexto)

    var ligado: Boolean
        get() = ajustes.getBoolean("ligado", false)
        set(v) = ajustes.edit { putBoolean("ligado", v) }
    var perguntou: Boolean
        get() = ajustes.getBoolean("perguntou", false)
        set(v) = ajustes.edit { putBoolean("perguntou", v) }
    /** Se o Android já mostrou o pedido de permissão alguma vez. */
    var pediu: Boolean
        get() = ajustes.getBoolean("pediu", false)
        set(v) = ajustes.edit { putBoolean("pediu", v) }
    val permitido get() = notificacoes.areNotificationsEnabled()

    fun guardar(plano: JSONArray, canal: String) =
        ajustes.edit { putString("plano", escrever(ler(plano)).toString()).putString("canal", canal.take(40)) }

    private fun plano(): List<Aviso> = try {
        ler(JSONArray(ajustes.getString("plano", "[]")))
    } catch (e: JSONException) {
        emptyList()
    }

    fun agendar(agora: Long = System.currentTimeMillis()) {
        cancelar()
        if (!ligado || !permitido) return
        plano().forEachIndexed { i, a ->
            // Celular desligado na hora: o aviso recente sai logo depois de ligar; o velho já não ajuda.
            if (a.em < agora - TOLERANCIA) return@forEachIndexed
            // Sem alarme exato, que pediria outra permissão: o aviso pode atrasar até cerca de uma hora.
            alarmes.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, foraDoSilencio(maxOf(a.em, agora + MINUTO)), alarme(i))
        }
    }

    /** O jogo abriu: some o que está na tela e o que ainda ia tocar. */
    fun cancelar() = repeat(MAXIMO) { alarmes.cancel(alarme(it)); notificacoes.cancel(it) }

    fun mostrar(i: Int) {
        val lista = plano()
        val a = lista.getOrNull(i) ?: return
        if (!ligado || !permitido) return
        val agora = System.currentTimeMillis()
        // O celular mudou de fuso ou o alarme atrasou para dentro do silêncio.
        val quando = foraDoSilencio(agora)
        if (quando > agora) return alarmes.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, quando, alarme(i))
        canal(contexto)
        val abrir = PendingIntent.getActivity(contexto, 0, Intent(contexto, Tela::class.java), PendingIntent.FLAG_IMMUTABLE)
        val aviso = NotificationCompat.Builder(contexto, CANAL).setSmallIcon(R.drawable.aviso).setColor(contexto.getColor(R.color.laranja))
            .setContentTitle(a.titulo).setContentText(a.texto).setContentIntent(abrir).setAutoCancel(true).build()
        try {
            notificacoes.notify(i, aviso)
        } catch (e: SecurityException) {
            return
        }
        // Mostrado uma vez, não volta quando o celular reiniciar.
        guardar(escrever(lista.mapIndexed { j, b -> if (j == i) b.copy(em = 0) else b }), ajustes.getString("canal", "") ?: "")
    }

    private fun alarme(i: Int): PendingIntent = PendingIntent.getBroadcast(
        contexto, i, Intent(contexto, Alarme::class.java).setAction(Alarme.TOCOU).putExtra("i", i),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
    )

    companion object {
        const val MAXIMO = 3
        const val CANAL = "avisos"
        private const val MINUTO = 60_000L
        private const val TOLERANCIA = 6 * 60 * MINUTO

        fun canal(c: Context) = NotificationManagerCompat.from(c).createNotificationChannel(
            NotificationChannelCompat.Builder(CANAL, NotificationManagerCompat.IMPORTANCE_DEFAULT)
                .setName(c.getSharedPreferences("avisos", Context.MODE_PRIVATE).getString("canal", null)?.ifBlank { null } ?: c.getString(R.string.nome)).build(),
        )

        /** Das 22h às 8h, no relógio do celular, nada toca: passa para as 8h. */
        fun foraDoSilencio(ms: Long, fuso: ZoneId = ZoneId.systemDefault()): Long {
            val t = ZonedDateTime.ofInstant(Instant.ofEpochMilli(ms), fuso)
            if (t.hour in 8..21) return ms
            val dia = if (t.hour >= 22) t.toLocalDate().plusDays(1) else t.toLocalDate()
            return dia.atTime(8, 0).atZone(fuso).toInstant().toEpochMilli()
        }

        fun ler(l: JSONArray): List<Aviso> = (0 until minOf(l.length(), MAXIMO)).mapNotNull { i ->
            l.optJSONObject(i)?.let { Aviso(it.optLong("em"), it.optString("titulo").take(40), it.optString("texto").take(120)) }
        }

        fun escrever(l: List<Aviso>) = JSONArray().apply {
            l.forEach { put(JSONObject().put("em", it.em).put("titulo", it.titulo).put("texto", it.texto)) }
        }
    }
}

/** Acorda na hora de um aviso, e depois que o celular reinicia ou o aplicativo atualiza, porque aí os alarmes somem. */
class Alarme : BroadcastReceiver() {
    override fun onReceive(contexto: Context, pedido: Intent) {
        if (Tela.aberta) return
        when (pedido.action) {
            TOCOU -> Avisos(contexto).mostrar(pedido.getIntExtra("i", -1))
            Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_MY_PACKAGE_REPLACED -> Avisos(contexto).agendar()
        }
    }

    companion object { const val TOCOU = "bichinho.app.TOCOU" }
}
