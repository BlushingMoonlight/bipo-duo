package bichinho.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.AlertDialog
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.media.AudioManager
import android.os.Build
import android.os.Bundle
import android.os.SystemClock
import android.provider.Settings
import android.view.KeyEvent
import android.view.View
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.addCallback
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.JavaScriptReplyProxy
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import java.util.concurrent.Executors
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject
import org.json.JSONTokener

/** A única tela: o jogo numa WebView, servido de dentro do aplicativo por um endereço https fixo, para o jogo salvo não mudar de lugar. */
class Tela : ComponentActivity() {
    private lateinit var raiz: Moldura
    private lateinit var copia: Copia
    private lateinit var avisos: Avisos
    private var web: WebView? = null
    private var jogo: JavaScriptReplyProxy? = null
    private var ultimoVoltar = -SAIR
    private val quedas = ArrayDeque<Long>()
    private val disco = Executors.newSingleThreadExecutor()

    private val permissao = registerForActivityResult(ActivityResultContracts.RequestPermission()) { sim ->
        avisos.ligado = sim
        responder()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(SystemBarStyle.auto(Color.TRANSPARENT, Color.TRANSPARENT), SystemBarStyle.dark(Color.TRANSPARENT))
        super.onCreate(savedInstanceState)
        copia = Copia(this)
        avisos = Avisos(this)
        volumeControlStream = AudioManager.STREAM_MUSIC
        raiz = Moldura()
        setContentView(raiz)
        ViewCompat.setOnApplyWindowInsetsListener(raiz) { v, i ->
            val b = i.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime())
            v.setPadding(b.left, b.top, b.right, b.bottom)
            WindowInsetsCompat.CONSUMED
        }
        onBackPressedDispatcher.addCallback(this) { voltar() }
        abrir()
    }

    /** O fundo atrás das barras do sistema: o céu da página em cima e o morro embaixo. O jogo fica no espaço livre entre elas. */
    private inner class Moldura : FrameLayout(this) {
        private val tinta = Paint()

        init { setWillNotDraw(false) }

        override fun onDraw(tela: Canvas) {
            tinta.color = getColor(R.color.ceu)
            tela.drawRect(0f, 0f, width.toFloat(), height / 2f, tinta)
            tinta.color = getColor(R.color.morro)
            tela.drawRect(0f, height / 2f, width.toFloat(), height.toFloat(), tinta)
        }
    }

    // O JavaScript é o próprio jogo, que vem de dentro do aplicativo; o Cliente recusa qualquer outro endereço, fora o do servidor.
    @SuppressLint("SetJavaScriptEnabled")
    private fun abrir() {
        val w = WebView(this)
        web = w
        w.setBackgroundColor(getColor(R.color.ceu))
        w.overScrollMode = View.OVER_SCROLL_NEVER
        w.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            setGeolocationEnabled(false)
            mediaPlaybackRequiresUserGesture = false
            // A letra aumentada do sistema quebraria as telas do jogo, que são desenhadas no tamanho certo.
            textZoom = 100
        }
        w.webViewClient = Cliente()
        // Numa WebView antiga demais para isto, o jogo abre do mesmo jeito, só sem a cópia e sem os avisos.
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            if (SERVIDOR.isNotEmpty()) WebViewCompat.addDocumentStartJavaScript(w, "window.MOPALU_SERVIDOR=${JSONObject.quote(SERVIDOR)}", setOf(ORIGEM))
            if (BuildConfig.DONO) WebViewCompat.addDocumentStartJavaScript(w, "window.MOPALU_DONO=true", setOf(ORIGEM))
            copia.ler()?.let { WebViewCompat.addDocumentStartJavaScript(w, Copia.repor(it), setOf(ORIGEM)) }
        }
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(w, "MopaluAndroid", setOf(ORIGEM)) { _, m, _, principal, resposta ->
                if (principal) { jogo = resposta; receber(m.data) }
            }
        }
        raiz.addView(w, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))
        w.loadUrl("$ORIGEM/jogo/index.html")
    }

    private fun fechar() {
        jogo = null
        web?.let { raiz.removeView(it); it.destroy() }
        web = null
    }

    // ---------- a conversa com o jogo (jogo/aparelho.js) ----------

    private fun receber(texto: String?) {
        try {
            val m = JSONObject(texto ?: return)
            when (m.optString("t")) {
                "oi" -> responder()
                "copia" -> m.optJSONObject("d")?.let { d -> disco.execute { copia.gravar(d) } }
                "avisos" -> {
                    avisos.guardar(m.optJSONArray("l") ?: JSONArray(), m.optString("canal"))
                    if (!aberta) avisos.agendar()
                }
                "longe" -> Longe.guardar(this, m)
                "perguntar" -> perguntar(m)
                "ligar" -> if (m.optBoolean("v")) ligar(nosAjustes = true) else { avisos.ligado = false; responder() }
            }
        } catch (e: JSONException) {
            // Recado que não se entende é ignorado: quem manda é só o próprio jogo.
        }
    }

    private fun responder() {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return
        jogo?.postMessage(JSONObject().put("avisos", avisos.ligado && avisos.permitido).put("perguntou", avisos.perguntou).toString())
    }

    private fun perguntar(m: JSONObject) {
        if (avisos.perguntou || isFinishing) return
        avisos.perguntou = true
        AlertDialog.Builder(this).setTitle(m.optString("titulo")).setMessage(m.optString("texto"))
            .setPositiveButton(m.optString("sim")) { _, _ -> ligar(nosAjustes = false) }
            .setNegativeButton(m.optString("nao"), null).show()
    }

    private fun ligar(nosAjustes: Boolean) {
        avisos.perguntou = true
        if (avisos.permitido) {
            avisos.ligado = true
            return responder()
        }
        val pedir = Build.VERSION.SDK_INT >= 33 && (!nosAjustes || shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS) || !avisos.pediu)
        if (pedir) {
            avisos.pediu = true
            return permissao.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
        // O Android não pergunta mais: quem libera é a pessoa, na tela de ajustes. Ao voltar, o jogo fica sabendo.
        avisos.ligado = true
        try {
            startActivity(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, packageName))
        } catch (e: ActivityNotFoundException) {
            responder()
        }
    }

    /** O jogo decide o que o Voltar fecha. Devolve o texto do aviso quando não há mais nada para fechar. */
    private fun voltar() {
        val w = web ?: return sair()
        w.evaluateJavascript("window.MopaluAparelho?.voltar()") { r ->
            val texto = try { JSONTokener(r ?: "null").nextValue() as? String } catch (e: JSONException) { null }
            if (texto == "") return@evaluateJavascript
            val agora = SystemClock.elapsedRealtime()
            if (texto == null || agora - ultimoVoltar < SAIR) return@evaluateJavascript sair()
            ultimoVoltar = agora
            Toast.makeText(this, texto, Toast.LENGTH_SHORT).show()
        }
    }

    /** O jogo conta os toques no volume para baixo (jogo/aparelho.js); o volume continua mudando como sempre. */
    override fun onKeyDown(tecla: Int, e: KeyEvent): Boolean {
        if (tecla == KeyEvent.KEYCODE_VOLUME_DOWN && e.repeatCount == 0) web?.evaluateJavascript("window.MopaluAparelho?.volume()", null)
        return super.onKeyDown(tecla, e)
    }

    private fun sair() { ultimoVoltar = -SAIR; moveTaskToBack(true) }

    // ---------- a vida da tela ----------

    override fun onStart() {
        super.onStart()
        aberta = true
        avisos.cancelar()
        Longe.limpar(this)
        web?.let { it.onResume(); calar(it, false) }
        responder()
    }

    override fun onStop() {
        aberta = false
        // A página percebe que saiu da tela, salva e manda os avisos em dia; até lá valem os do último minuto.
        web?.let { calar(it, true); it.onPause() }
        avisos.agendar()
        Longe.ligar(this, avisos.ligado && avisos.permitido)
        super.onStop()
    }

    override fun onDestroy() {
        fechar()
        disco.shutdown()
        super.onDestroy()
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        // Mudou o claro ou o escuro: as cores daqui acompanham as da página.
        enableEdgeToEdge(SystemBarStyle.auto(Color.TRANSPARENT, Color.TRANSPARENT), SystemBarStyle.dark(Color.TRANSPARENT))
        raiz.invalidate()
    }

    private fun calar(w: WebView, mudo: Boolean) {
        if (WebViewFeature.isFeatureSupported(WebViewFeature.MUTE_AUDIO)) WebViewCompat.setAudioMuted(w, mudo)
    }

    private inner class Cliente : WebViewClient() {
        private val arquivos = WebViewAssetLoader.AssetsPathHandler(this@Tela)
        private val carregador = WebViewAssetLoader.Builder()
            .addPathHandler("/jogo/") { nome -> arquivos.handle("jogo/$nome")?.apply { responseHeaders = CABECALHOS } }.build()

        override fun shouldInterceptRequest(v: WebView, p: WebResourceRequest): WebResourceResponse? =
            if (doServidor(p.url.toString())) null
            else carregador.shouldInterceptRequest(p.url)
                ?: WebResourceResponse("text/plain", "utf-8", 403, "Fora do jogo", emptyMap(), ByteArray(0).inputStream())

        private fun doServidor(url: String) = SERVIDOR.isNotEmpty() && url.startsWith("$SERVIDOR/")

        // A página de regras e privacidade abre no navegador da pessoa; qualquer outro endereço não abre.
        override fun shouldOverrideUrlLoading(v: WebView, p: WebResourceRequest): Boolean {
            if (p.url.toString().startsWith("$ORIGEM/jogo/")) return false
            if (doServidor(p.url.toString())) {
                try { startActivity(Intent(Intent.ACTION_VIEW, p.url)) } catch (e: ActivityNotFoundException) { responder() }
            }
            return true
        }

        // O Android matou a página (falta de memória, por exemplo): abre de novo, do ponto salvo, em vez de cair junto.
        override fun onRenderProcessGone(v: WebView, d: RenderProcessGoneDetail): Boolean {
            if (v !== web) return true
            fechar()
            val agora = SystemClock.elapsedRealtime()
            quedas.addLast(agora)
            while (agora - quedas.first() > 60_000) quedas.removeFirst()
            if (quedas.size > 3) finish() else abrir()
            return true
        }
    }

    companion object {
        private const val ORIGEM = "https://" + WebViewAssetLoader.DEFAULT_DOMAIN
        private const val SERVIDOR = BuildConfig.SERVIDOR
        private const val SAIR = 2_500L

        /** A mesma política de segurança do servidor (servidor/servidor.mjs), mais o endereço dele. */
        private val CABECALHOS = mapOf(
            "Content-Security-Policy" to "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; " +
                "connect-src 'self' $SERVIDOR ${SERVIDOR.replaceFirst("https:", "wss:")}; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
            "X-Content-Type-Options" to "nosniff",
            "Cache-Control" to "no-cache",
        )

        @Volatile var aberta = false
            private set
    }
}
