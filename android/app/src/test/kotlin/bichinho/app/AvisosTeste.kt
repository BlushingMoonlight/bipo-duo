package bichinho.app

import java.time.ZoneId
import java.time.ZonedDateTime
import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class AvisosTeste {
    private val fuso = ZoneId.of("America/Sao_Paulo")
    private fun em(dia: Int, hora: Int, min: Int) = ZonedDateTime.of(2026, 12, dia, hora, min, 0, 0, fuso).toInstant().toEpochMilli()

    @Test fun `de dia o aviso sai na hora`() {
        for ((h, m) in listOf(8 to 0, 12 to 30, 21 to 59)) assertEquals(em(23, h, m), Avisos.foraDoSilencio(em(23, h, m), fuso))
    }

    @Test fun `das 22h as 8h o aviso espera ate as 8h`() {
        assertEquals(em(24, 8, 0), Avisos.foraDoSilencio(em(23, 22, 0), fuso))
        assertEquals(em(24, 8, 0), Avisos.foraDoSilencio(em(23, 23, 59), fuso))
        assertEquals(em(23, 8, 0), Avisos.foraDoSilencio(em(23, 7, 59), fuso))
    }

    @Test fun `nunca mais de tres, e lixo nao derruba`() {
        val um = JSONObject().put("em", 5L).put("titulo", "TICO").put("texto", "Está com fome.")
        assertEquals(3, Avisos.ler(JSONArray(List(5) { um })).size)
        assertEquals(listOf(Aviso(5, "TICO", "Está com fome.")), Avisos.ler(JSONArray().put("x").put(um)))
        assertEquals(Avisos.ler(JSONArray().put(um)), Avisos.ler(Avisos.escrever(Avisos.ler(JSONArray().put(um)))))
    }
}

class LongeTeste {
    private fun n(vararg p: Pair<String, Int>) = JSONObject(p.toMap())

    @Test fun `so avisa o que aumentou, e a vez na fila vem primeiro`() {
        assertEquals("carta", Longe.novidade(null, n("carta" to 1, "amigo" to 2)))
        assertNull(Longe.novidade(null, n("amigo" to 2)))
        assertEquals("vez", Longe.novidade(n("carta" to 1), n("carta" to 2, "vez" to 1)))
        assertNull(Longe.novidade(n("carta" to 2, "venda" to 1), n("carta" to 1, "venda" to 1)))
    }
}

class CopiaTeste {
    @Test fun `so guarda o que e do jogo, e so com jogo salvo dentro`() {
        val d = JSONObject().put("mopalu-v1-1", "{}").put("mopalu-lang", "pt").put("outro", "x").put("mopalu-n", 3)
        assertEquals(setOf("mopalu-v1-1", "mopalu-lang"), Copia.limpar(d)?.keys()?.asSequence()?.toSet())
        assertNull(Copia.limpar(JSONObject().put("mopalu-lang", "pt")))
    }

    @Test fun `o backup vai sem a chave da conta e marcado`() {
        val d = JSONObject().put("mopalu-v1-1", "{}").put("mopalu-conta", "chave")
        assertEquals(setOf("mopalu-v1-1", "mopalu-backup"), Copia.paraBackup(d).keys().asSequence().toSet())
        assertTrue(d.has("mopalu-conta"))
    }

    @Test fun `o texto da copia nao escapa do codigo`() {
        val s = Copia.repor(JSONObject().put("mopalu-v1-1", "a\u2028b\"};alert(1)//"))
        assertFalse(s.contains('\u2028'))
        assertTrue(s.contains("\\\"};alert(1)"))
    }
}
