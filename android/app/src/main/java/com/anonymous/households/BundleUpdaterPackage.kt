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
      val preferences = context.getSharedPreferences(PREFS, android.content.Context.MODE_PRIVATE)
      val slot = preferences.getString("activeSlot", null)
      if (slot == null) {
        android.util.Log.i("BundleUpdate", "android.bundlePath:no-active-slot-use-embedded")
        return null
      }
      val slotPath = preferences.getString("path.$slot", null)
      val selectedPath = if (slotPath != null && File(slotPath).isFile) slotPath else null
      android.util.Log.i("BundleUpdate", "android.bundlePath:resolved slot=$slot slotPath=$slotPath activePath=$selectedPath")
      return selectedPath
    }
  }
}

class BundleUpdaterModule(private val context: ReactApplicationContext) : NativeBundleUpdaterSpec(context) {
  override fun getState(promise: Promise) {
    android.util.Log.i("BundleUpdate", "android.getState:start")
    val preferences = context.getSharedPreferences(BundleUpdaterPackage.PREFS, android.content.Context.MODE_PRIVATE)
    val slot = preferences.getString("activeSlot", null)
    val path = slot?.let { preferences.getString("path.$it", null) }
    val result = com.facebook.react.bridge.Arguments.createMap()
    if (slot != null && path != null && File(path).isFile) {
      result.putString("slot", slot)
      result.putDouble("version", preferences.getInt("version.$slot", 0).toDouble())
    } else {
      result.putString("slot", "embedded")
      result.putDouble("version", 0.0)
    }
    android.util.Log.i("BundleUpdate", "android.getState:resolve state=$result")
    promise.resolve(result)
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

  override fun activate(slot: String, uri: String, version: Double, promise: Promise) {
    android.util.Log.i("BundleUpdate", "android.activate:start slot=$slot uri=$uri version=$version")
    try {
      val path = Uri.parse(uri).path ?: uri
      if (!File(path).isFile) throw IllegalArgumentException("Verified bundle file is missing")
      android.util.Log.i("BundleUpdate", "android.activate:verified-bundle path=$path bytes=${File(path).length()}")
      val saved = context.getSharedPreferences(BundleUpdaterPackage.PREFS, android.content.Context.MODE_PRIVATE)
        .edit().putString("path.$slot", path).putInt("version.$slot", version.toInt())
        .putString("activeSlot", slot).commit()
      android.util.Log.i("BundleUpdate", "android.activate:state-saved success=$saved slot=$slot version=$version")
      if (!saved) throw IllegalStateException("Could not persist active bundle state")
      promise.resolve(null)
      android.util.Log.i("BundleUpdate", "android.activate:promise-resolved; scheduling React reload")
      context.runOnUiQueueThread {
        try {
          android.util.Log.i("BundleUpdate", "android.activate:reload-start")
          (context.applicationContext as com.facebook.react.ReactApplication).reactHost
            ?.reload("Activate downloaded JavaScript bundle")
        } catch (error: Exception) {
          android.util.Log.e("BundleUpdate", "android.activate:reload-failed", error)
        }
      }
    } catch (error: Exception) {
      android.util.Log.e("BundleUpdate", "android.activate:failed slot=$slot uri=$uri version=$version", error)
      promise.reject("bundle_activate_failed", error)
    }
  }
}
