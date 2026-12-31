plugins { id("com.android.application") }

android {
    namespace = "com.tammi.vach.score"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.tammi.vach.score"
        minSdk = 24
        targetSdk = 36
        versionCode = 2
        versionName = "1.0"
    }
    buildTypes {
        release {
            // Ký bằng khóa debug để cài thử. Muốn đưa lên Play Store thì thay bằng khóa riêng.
            signingConfig = signingConfigs.getByName("debug")
            isMinifyEnabled = false
        }
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    lint { checkReleaseBuilds = false }
}

// Chép bản web ở thư mục gốc vào assets/www mỗi lần build
abstract class CopyWeb : DefaultTask() {
    @get:InputFiles abstract val web: ConfigurableFileCollection
    @get:Internal abstract val root: DirectoryProperty
    @get:OutputDirectory abstract val out: DirectoryProperty
    @get:Inject abstract val fs: FileSystemOperations
    @TaskAction fun run() { fs.sync { from(root) { include("index.html", "css/**", "js/**") }; into(out.dir("www")) } }
}
val site: File = rootDir.parentFile
val copyWeb = tasks.register<CopyWeb>("copyWeb") { root.set(site); web.from(File(site, "index.html"), fileTree(File(site, "css")), fileTree(File(site, "js"))) }
androidComponents { onVariants { it.sources.assets?.addGeneratedSourceDirectory(copyWeb, CopyWeb::out) } }
