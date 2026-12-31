package com.anonymous.households

import com.google.gson.JsonElement
import com.google.gson.JsonObject
import com.google.gson.JsonParser
import org.bouncycastle.math.ec.rfc8032.Ed25519
import org.bouncycastle.util.encoders.Base64
import java.io.File
import java.security.MessageDigest

internal object BundleSignatureVerifier {
  // Raw Ed25519 point from the OpenSSH fyniq-bundle-dev key. keyId is signed metadata only.
  private val key by lazy { Base64.decode("9HL2t1sx3CTcf+WsSF1YmyqTylL/c3yRMNgwQuwczDY=") }

  class Failure(val code: String) : Exception(code)
  private fun invalid(): Nothing = throw Failure("bundle_manifest_invalid")
  private fun JsonObject.text(name: String): String =
    get(name)?.takeIf { it.isJsonPrimitive && it.asJsonPrimitive.isString }?.asString ?: invalid()

  private fun JsonElement.integer(): Long {
    if (!isJsonPrimitive || !asJsonPrimitive.isNumber) invalid()
    val n = asString.toLongOrNull() ?: invalid()
    if (n !in -9007199254740991L..9007199254740991L) invalid()
    return n
  }

  // Gson escapes U+2028 and U+2029. JCS leaves both unescaped.
  private fun quote(value: String) = buildString {
    append('"')
    for (ch in value) when (ch) {
      '"', '\\' -> append('\\').append(ch)
      '\b' -> append("\\b")
      '\u000c' -> append("\\f")
      '\n' -> append("\\n")
      '\r' -> append("\\r")
      '\t' -> append("\\t")
      else -> if (ch.code < 32) append("\\u").append(ch.code.toString(16).padStart(4, '0')) else append(ch)
    }
    append('"')
  }

  // JCS restricted to the safe integer numbers used by the release schema.
  private fun canonical(value: JsonElement): String = when {
    value.isJsonObject -> value.asJsonObject.entrySet().sortedBy { it.key }
      .joinToString(",", "{", "}") { quote(it.key) + ":" + canonical(it.value) }
    value.isJsonArray -> value.asJsonArray.joinToString(",", "[", "]") { canonical(it) }
    value.isJsonNull -> "null"
    value.asJsonPrimitive.isString -> quote(value.asString)
    value.asJsonPrimitive.isBoolean -> value.asString
    else -> value.integer().toString()
  }

  private fun check(payload: JsonObject, signature: String, code: String) {
    val bytes = canonical(payload).toByteArray()
    val sig = try { Base64.decode(signature) } catch (_: Exception) { throw Failure(code) }
    if (sig.size != 64 || Base64.toBase64String(sig) != signature ||
      !Ed25519.verify(sig, 0, key, 0, bytes, 0, bytes.size)) throw Failure(code)
  }

  private fun verifyFile(root: File, file: JsonObject, metadata: JsonObject, path: String?) {
    val target = File(root, path ?: "main.jsbundle")
    if (!target.isFile || target.canonicalFile != target.absoluteFile) throw Failure("bundle_missing")
    val digest = MessageDigest.getInstance("SHA-256")
    var size = 0L
    target.inputStream().use { input ->
      val buffer = ByteArray(65536)
      while (true) {
        val read = input.read(buffer)
        if (read < 0) break
        size += read
        digest.update(buffer, 0, read)
      }
    }
    val hash = digest.digest().joinToString("") { "%02x".format(it) }
    if (size != file.get("size")?.integer()) throw Failure("bundle_size_mismatch")
    if (hash != file.text("sha256")) throw Failure("bundle_hash_mismatch")
    val payload = metadata.deepCopy().apply {
      addProperty("schema", 1)
      addProperty("kind", if (path == null) "bundle" else "asset")
      addProperty("path", path ?: "") // Schema 1 signs an empty path for the bundle.
      addProperty("size", size)
      addProperty("sha256", hash)
    }
    if (path == null) check(payload, file.text("bundleSignature"), "bundle_signature_invalid")
    else check(payload, file.text("signature"), "bundle_asset_signature_invalid")
  }

  fun directory(files: File, slot: String): File {
    if (slot != "blue" && slot != "green") throw Failure("bundle_slot_invalid")
    return File(files.canonicalFile, "js-bundles/$slot")
  }

  fun verify(json: String, root: File? = null, nativeVersion: String = ""): Int {
    val manifest = JsonParser.parseString(json).asJsonObject
    val signature = manifest.text("manifestSignature")
    manifest.remove("manifestSignature")
    check(manifest, signature, "bundle_manifest_signature_invalid")
    if (manifest.text("platform") != "android") throw Failure("bundle_platform_mismatch")
    if (manifest.text("environment") != "prod") throw Failure("bundle_environment_mismatch")
    val version = manifest.get("version")?.integer() ?: invalid()
    if (version !in 0..Int.MAX_VALUE.toLong()) invalid()
    val required = manifest.text("nativeVersion")
    if (required.isEmpty()) invalid()
    val metadata = JsonObject().apply {
      for (field in listOf("environment", "platform", "keyId", "nativeVersion")) {
        addProperty(field, manifest.text(field))
      }
      addProperty("version", version)
    }
    val paths = mutableSetOf("main.jsbundle", "manifest.json")
    val assets = manifest.getAsJsonArray("assets") ?: invalid()
    for (asset in assets) {
      val path = asset.asJsonObject.text("path")
      if (!paths.add(path.lowercase()) || path.any { it in "\\%?#\u0000" } ||
        path.split('/').any { it.isEmpty() || it == "." || it == ".." }) {
        throw Failure("bundle_asset_path_invalid")
      }
    }
    if (root != null) {
      val installed = nativeVersion.split('.', '+', '-').map { it.toIntOrNull() ?: 0 }
      val minimum = required.split('.', '+', '-').map { it.toIntOrNull() ?: 0 }
      for (i in 0 until maxOf(installed.size, minimum.size)) {
        val diff = installed.getOrElse(i) { 0 }.compareTo(minimum.getOrElse(i) { 0 })
        if (diff < 0) throw Failure("bundle_native_version_mismatch")
        if (diff > 0) break
      }
      verifyFile(root, manifest, metadata, null)
      for (asset in assets) verifyFile(root, asset.asJsonObject, metadata, asset.asJsonObject.text("path"))
    }
    return version.toInt()
  }
}
