buildscript {
    val buildToolsVersion by extra("36.0.0")
    val minSdkVersion by extra(21)
    val compileSdkVersion by extra(36)
    val targetSdkVersion by extra(36)
    val kotlinVersion by extra("2.1.20")
    val ndkVersion by extra("27.0.12077973")

    repositories {
        google()
        mavenCentral()
    }
    dependencies {
        classpath("com.android.tools.build:gradle:8.2.1")
        classpath("com.facebook.react:react-native-gradle-plugin")
        classpath(kotlin("gradle-plugin", version = "1.9.22"))
    }
}

plugins {
    id("com.facebook.react.rootproject")
}
