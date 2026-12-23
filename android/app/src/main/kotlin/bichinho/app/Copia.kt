package bichinho.app

import android.content.Context
import android.util.AtomicFile
import java.io.File
import java.io.IOException
import org.json.JSONException
import org.json.JSONObject

/**
 * A cópia do jogo salvo fora da WebView, em dois arquivos, cada um gravado por inteiro ou não gravado. O deste aparelho tem tudo e não sai
 * daqui. O do backup do Android vai sem a chave da conta do online, que vale como senha, e volta com o online desligado: um jogo velho não
 * pode entrar sozinho e passar por cima do mais novo que está no servidor.
 */
class Copia(contexto: Context) {
    private val daqui = AtomicFile(File(contexto.noBackupFilesDir, "copia/jogo.json"))
    private val backup = AtomicFile(File(contexto.filesDir, "copia/jogo.json"))

    @Synchronized
    fun gravar(dados: JSONObject) {
        val tudo = limpar(dados) ?: return
        escrever(daqui, tudo)
        escrever(backup, paraBackup(tudo))
    }

    private fun escrever(arquivo: AtomicFile, dados: JSONObject) {
        val bytes = dados.toString().toByteArray()
        try {
            arquivo.baseFile.parentFile?.mkdirs()
            val saida = arquivo.startWrite()
            try {
                saida.write(bytes)
                arquivo.finishWrite(saida)
            } catch (e: IOException) {
                arquivo.failWrite(saida)
            }
        } catch (e: IOException) {
            // Sem espaço: a cópia anterior continua lá, e a próxima tentativa vem em um minuto.
        }
    }

    @Synchronized
    fun ler(): JSONObject? = ler(daqui) ?: ler(backup)

    private fun ler(arquivo: AtomicFile): JSONObject? = try {
        limpar(JSONObject(String(arquivo.readFully())))
    } catch (e: IOException) {
        null
    } catch (e: JSONException) {
        null
    }

    companion object {
        private const val LIMITE = 4_000_000

        /** Só as chaves do jogo, só texto, e só se houver mesmo um jogo salvo dentro. */
        fun limpar(dados: JSONObject): JSONObject? {
            val r = JSONObject()
            for (k in dados.keys()) (dados.opt(k) as? String)?.let { if (k.startsWith("mopalu")) r.put(k, it) }
            return r.takeIf { o -> o.keys().asSequence().any { it.startsWith("mopalu-v") } && o.toString().length < LIMITE }
        }

        /** Sem a chave da conta e com a marca que faz o jogo voltar com o online desligado (jogo/rede.js). */
        fun paraBackup(dados: JSONObject) = JSONObject(dados.toString()).apply { remove("mopalu-conta"); put("mopalu-backup", "1") }

        /** Roda antes do jogo abrir. A marca "mopalu-aparelho" some junto com o armazenamento: se ela está lá, nada se perdeu. */
        fun repor(dados: JSONObject): String {
            val json = dados.toString().replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
            return "try{if(!localStorage.getItem('mopalu-aparelho')&&!Object.keys(localStorage).some(k=>k.startsWith('mopalu-v')))" +
                "{const d=$json;for(const k in d)localStorage.setItem(k,d[k])}}catch{}"
        }
    }
}
