# R8 only drops the parts of the Kotlin library that nothing uses. Nothing is renamed or rewritten, and the app and the voice engine stay complete.
-dontobfuscate
-dontoptimize
-keepattributes *
-dontwarn **
-keep class com.abrar.deutschdaily.** { *; }
-keep class com.k2fsa.sherpa.onnx.** { *; }
