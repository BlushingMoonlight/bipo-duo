import java.util.Properties
import javax.inject.Inject

plugins { id("com.android.application") }

fun ajuste(nome: String) = providers.gradleProperty("mopalu.$nome").get()

// A assinatura vem do ambiente (GitHub Actions) ou do android/assinatura.properties, que o git ignora. Sem nenhum dos dois, a
// versão final sai sem assinatura.
val assinatura = Properties().apply {
    rootProject.file("assinatura.properties").takeIf { it.isFile }?.inputStream()?.use { load(it) }
}
fun segredo(nome: String): String? =
    providers.environmentVariable("MOPALU_" + nome.uppercase()).orNull?.takeIf { it.isNotBlank() } ?: assinatura.getProperty(nome)

// O jogo entra do jeito que está em ../jogo, copiado na montagem. O que é só da página fica de fora.
abstract class CopiarJogo : DefaultTask() {
    @get:InputDirectory @get:PathSensitive(PathSensitivity.RELATIVE) abstract val jogo: DirectoryProperty
    @get:OutputDirectory abstract val saida: DirectoryProperty
    @get:Inject abstract val arquivos: FileSystemOperations

    @TaskAction fun copiar() {
        arquivos.sync {
            from(jogo) { into("jogo"); exclude("manifesto.json", "icones/*.png") }
            into(saida)
        }
    }
}
val copiarJogo = tasks.register<CopiarJogo>("copiarJogo") { jogo = rootProject.layout.projectDirectory.dir("../jogo") }

android {
    namespace = "bichinho.app"
    compileSdk = 36
    defaultConfig {
        applicationId = ajuste("id")
        minSdk = 26
        targetSdk = 36
        versionCode = ajuste("versaoCodigo").toInt()
        versionName = ajuste("versao")
        resValue("string", "nome", ajuste("nome"))
        // O endereço do servidor do online, sem barra no fim. Não fica no repositório; sem ele, o aplicativo é só o jogo sozinho.
        // dono=1 no assinatura.properties monta o aplicativo do dono do jogo, com a cobertura e os atalhos abertos mesmo sem servidor.
        buildConfigField("boolean", "DONO", (segredo("dono") == "1").toString())
        buildConfigField("String", "SERVIDOR", "\"${segredo("servidor").orEmpty().trimEnd('/')}\"")
    }
    signingConfigs {
        segredo("keystore")?.let { arquivo ->
            create("final") {
                storeFile = rootProject.file(arquivo)
                storePassword = segredo("keystore_senha")
                keyAlias = segredo("alias")
                keyPassword = segredo("chave_senha") ?: segredo("keystore_senha")
                enableV3Signing = true
            }
        }
    }
    buildTypes {
        debug { applicationIdSuffix = ".teste" }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
            signingConfig = signingConfigs.findByName("final")
        }
    }
    buildFeatures { resValues = true; buildConfig = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    lint {
        warningsAsErrors = true
        // A versão nova das bibliotecas e o nível de API do ano seguinte não podem quebrar a montagem de um dia para o outro.
        disable += setOf("GradleDependency", "AndroidGradlePluginVersion", "OldTargetApi", "NewerVersionAvailable")
    }
}

androidComponents.onVariants { it.sources.assets?.addGeneratedSourceDirectory(copiarJogo, CopiarJogo::saida) }

dependencies {
    implementation("androidx.activity:activity:1.13.1")
    implementation("androidx.webkit:webkit:1.18.0")
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303")
}
