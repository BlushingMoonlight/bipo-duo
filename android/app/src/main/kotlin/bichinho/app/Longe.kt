package bichinho.app

import android.app.PendingIntent
import android.app.job.JobInfo
import android.app.job.JobParameters
import android.app.job.JobScheduler
import android.app.job.JobService
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.edit
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.time.LocalDate
import java.util.concurrent.Executors
import org.json.JSONException
import org.json.JSONObject

/**
 * O que chegou da cidade com o jogo fechado: de hora em hora, mais ou menos, pergunta ao servidor quantas cartas, pedidos de amizade,
 * vendas e vagas há. Só números: nunca de quem nem o que está escrito. Sem servidor, sem conta ou sem os avisos ligados, não roda.
 */
class Longe : JobService() {
    private val rede = Executors.newSingleThreadExecutor()

    override fun onStartJob(p: JobParameters): Boolean {
        if (Tela.aberta) return false
        rede.execute {
            perguntar()?.let { mostrar(it) }
            jobFinished(p, false)
        }
        return true
    }

    override fun onStopJob(p: JobParameters) = false

    override fun onDestroy() { rede.shutdownNow(); super.onDestroy() }

    private fun perguntar(): JSONObject? {
        val chave = ajustes(this).getString("chave", null) ?: return null
        return try {
            val c = URL("${BuildConfig.SERVIDOR}/api/novo").openConnection() as HttpURLConnection
            try {
                c.connectTimeout = 10_000
                c.readTimeout = 10_000
                c.instanceFollowRedirects = false
                c.setRequestProperty("Authorization", "Bearer $chave")
                if (c.responseCode == 200) JSONObject(c.inputStream.bufferedReader().use { it.readText().take(2_000) }) else null
            } finally { c.disconnect() }
        } catch (e: IOException) { null } catch (e: JSONException) { null }
    }

    private fun mostrar(agora: JSONObject) {
        val a = ajustes(this)
        val avisos = NotificationManagerCompat.from(this)
        val ms = System.currentTimeMillis()
        val hoje = LocalDate.now().toString()
        val feitos = if (a.getString("dia", null) == hoje) a.getInt("feitos", 0) else 0
        if (Tela.aberta || !avisos.areNotificationsEnabled() || Avisos.foraDoSilencio(ms) != ms) return
        val antes = a.getString("antes", null)?.let { try { JSONObject(it) } catch (e: JSONException) { null } }
        val tipo = novidade(antes, agora) ?: return a.edit { putString("antes", agora.toString()) }
        if (feitos >= MAXIMO) return
        val texto = a.getString("texto_$tipo", null) ?: return
        Avisos.canal(this)
        val abrir = PendingIntent.getActivity(this, 0, Intent(this, Tela::class.java), PendingIntent.FLAG_IMMUTABLE)
        try {
            avisos.notify(NUMERO, NotificationCompat.Builder(this, Avisos.CANAL).setSmallIcon(R.drawable.aviso).setColor(getColor(R.color.laranja))
                .setContentTitle(getString(R.string.nome)).setContentText(texto).setContentIntent(abrir).setAutoCancel(true).build())
        } catch (e: SecurityException) { return }
        a.edit { putString("antes", agora.toString()).putString("dia", hoje).putInt("feitos", feitos + 1) }
    }

    companion object {
        private const val TAREFA = 7
        private const val NUMERO = 20
        private const val MAXIMO = 3
        private const val HORA = 3_600_000L
        /** Na ordem do que a pessoa mais quer saber. */
        private val TIPOS = listOf("vez", "carta", "amigo", "venda")

        private fun ajustes(c: Context) = c.getSharedPreferences("longe", Context.MODE_PRIVATE)

        /** O primeiro tipo que aumentou desde a última pergunta. */
        fun novidade(antes: JSONObject?, agora: JSONObject): String? =
            // Na primeira pergunta depois de fechar, o pedido de amizade que já estava lá não é novidade.
            TIPOS.firstOrNull { agora.optInt(it) > (antes?.optInt(it) ?: if (it == "amigo") agora.optInt(it) else 0) }

        /** O jogo manda a chave da conta e os textos no idioma da pessoa; sem chave, esquece tudo. */
        fun guardar(c: Context, m: JSONObject) = ajustes(c).edit {
            val chave = m.optString("chave")
            if (chave.matches(Regex("[\\w-]{1,80}\\.[\\w-]{1,120}"))) putString("chave", chave) else remove("chave")
            for (t in TIPOS) putString("texto_$t", m.optJSONObject("textos")?.optString(t)?.take(120))
        }

        fun ligar(c: Context, sim: Boolean) {
            val s = c.getSystemService(JobScheduler::class.java)
            if (!sim || BuildConfig.SERVIDOR.isEmpty() || !ajustes(c).contains("chave")) return s.cancel(TAREFA)
            if (s.getPendingJob(TAREFA) != null) return
            // Sem este aviso o jogo continua igual: um Android que recuse a tarefa não pode fechar o aplicativo.
            try {
                s.schedule(JobInfo.Builder(TAREFA, ComponentName(c, Longe::class.java)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                    .setPeriodic(HORA).setPersisted(true).build())
            } catch (e: RuntimeException) { Log.w("Longe", e) }
        }

        /** O jogo abriu: o que chegou já se vê lá dentro. */
        fun limpar(c: Context) {
            NotificationManagerCompat.from(c).cancel(NUMERO)
            ajustes(c).edit { remove("antes") }
        }
    }
}
