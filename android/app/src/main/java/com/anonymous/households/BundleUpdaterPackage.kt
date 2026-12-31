package com.anonymous.households

import android.net.Uri
import com.facebook.react.module.model.ReactModuleInfoProvider
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager
import java.io.File
import java.util.concurrent.Executors
import java.security.MessageDigest

class BundleUpdaterPackage : BaseReactPackage() {
  override fun getModule(name: String, context: ReactApplicationContext): NativeModule? =
    if (name == NativeBundleUpdaterSpec.NAME) BundleUpdaterModule(context) else null

  override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
    mapOf(NativeBundleUpdaterSpec.NAME to ReactModuleInfo(
      NativeBundleUpdaterSpec.NAME,
      NativeBundleUpdaterSpec.NAME,
      false,
      false,
      false,
      true
    ))
  }

  companion object {
    internal const val PREFS = "bundle-update"
    fun activeBundlePath(context: android.content.Context): String? {
      android.util.Log.i("BundleUpdate", "android.bundlePath:resolve debug=${BuildConfig.DEBUG}")
      if (BuildConfig.DEBUG) {
        android.util.Log.i("BundleUpdate", "android.bundlePath:debug-build-use-standard-loader")
        return null
      }
      return restore(context)
    }

    internal fun restore(context: android.content.Context): String? {
      val preferences = context.getSharedPreferences(PREFS, android.content.Context.MODE_PRIVATE)
      val slot = preferences.getString("activeSlot", null)
      if (slot == null) {
        android.util.Log.i("BundleUpdate", "android.bundlePath:no-active-slot-use-embedded")
        return null
      }
      return try {
        val root = BundleSignatureVerifier.directory(context.filesDir, slot)
        val json = File(root, "manifest.json").readText()
        val version = BundleSignatureVerifier.verify(json, root, BuildConfig.VERSION_NAME)
        val path = File(root, "main.jsbundle").path
        preferences.edit().putString("path.$slot", path).putInt("version.$slot", version).apply()
        path
      } catch (error: Exception) {
        preferences.edit().remove("activeSlot").apply()
        android.util.Log.w("BundleUpdate", "Falling back to embedded bundle", error)
        null
      }
    }
  }
}

class BundleUpdaterModule(private val context: ReactApplicationContext) : NativeBundleUpdaterSpec(context) {
  override fun getState(promise: Promise) {
    verificationQueue.execute {
      val preferences = context.getSharedPreferences(BundleUpdaterPackage.PREFS, android.content.Context.MODE_PRIVATE)
      val slot = preferences.getString("activeSlot", null)
      val result = com.facebook.react.bridge.Arguments.createMap()
      val current = slot?.takeIf { it == "green" || it == "blue" }?.let {
        File(context.filesDir, "js-bundles/$it/main.jsbundle")
      }
      val present = current != null && current.path == preferences.getString("path.$slot", null) &&
        current.isFile && File(current.parentFile, "manifest.json").isFile
      if (slot != null && (present || BundleUpdaterPackage.restore(context) != null)) {
        result.putString("slot", slot)
        result.putDouble("version", preferences.getInt("version.$slot", 0).toDouble())
      } else {
        result.putString("slot", "embedded")
        result.putDouble("version", 0.0)
      }
      promise.resolve(result)
    }
  }

  override fun sha256(uri: String, promise: Promise) {
    android.util.Log.i("BundleUpdate", "android.sha256:start uri=$uri")
    try {
      val path = Uri.parse(uri).path ?: uri
      val digest = MessageDigest.getInstance("SHA-256")
      File(path).inputStream().use { input ->
        val buffer = ByteArray(64 * 1024)
        while (true) {
          val read = input.read(buffer)
          if (read < 0) break
          digest.update(buffer, 0, read)
        }
      }
      val hash = digest.digest().joinToString("") { "%02x".format(it) }
      android.util.Log.i("BundleUpdate", "android.sha256:complete hash=$hash")
      promise.resolve(hash)
    } catch (error: Exception) {
      android.util.Log.e("BundleUpdate", "android.sha256:failed uri=$uri", error)
      promise.reject("bundle_hash_failed", error)
    }
  }

  private companion object {
    val verificationQueue = Executors.newSingleThreadExecutor()
  }

  override fun verifyManifest(manifestJson: String, promise: Promise) {
    verificationQueue.execute {
      try {
        BundleSignatureVerifier.verify(manifestJson)
        promise.resolve(null)
      } catch (error: Exception) {
        promise.reject((error as? BundleSignatureVerifier.Failure)?.code ?: "bundle_manifest_invalid", error)
      }
    }
  }

  override fun activate(slot: String, uri: String, manifestJson: String, promise: Promise) {
    verificationQueue.execute {
      try {
        val preferences = context.getSharedPreferences(BundleUpdaterPackage.PREFS, android.content.Context.MODE_PRIVATE)
        val root = BundleSignatureVerifier.directory(context.filesDir, slot)
        val path = File(root, "main.jsbundle").path
        val url = Uri.parse(uri)
        if (slot == preferences.getString("activeSlot", null) || url.scheme != "file" || url.path != path) {
          throw BundleSignatureVerifier.Failure("bundle_slot_invalid")
        }
        val version = BundleSignatureVerifier.verify(manifestJson, root, BuildConfig.VERSION_NAME)
        val manifest = android.util.AtomicFile(File(root, "manifest.json"))
        val output = manifest.startWrite()
        try {
          output.write(manifestJson.toByteArray())
          manifest.finishWrite(output)
        } catch (error: Exception) {
          manifest.failWrite(output)
          throw error
        }
        val saved = preferences.edit().putString("path.$slot", path).putInt("version.$slot", version)
          .putString("activeSlot", slot).commit()
        if (!saved) throw IllegalStateException("Could not persist active bundle state")
        promise.resolve(null)
        context.runOnUiQueueThread {
          try {
            (context.applicationContext as com.facebook.react.ReactApplication).reactHost
              ?.reload("Activate downloaded JavaScript bundle")
          } catch (error: Exception) {
            android.util.Log.e("BundleUpdate", "android.activate:reload-failed", error)
          }
        }
      } catch (error: Exception) {
        promise.reject((error as? BundleSignatureVerifier.Failure)?.code ?: "bundle_activate_failed", error)
      }
    }
  }
}
