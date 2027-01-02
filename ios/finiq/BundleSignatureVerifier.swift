import CryptoKit
import Foundation

@objc(BundleSignatureVerifier)
final class BundleSignatureVerifier: NSObject {
  private typealias Object = [String: Any]
  // Pin one raw Ed25519 public key per target. keyId is signed metadata only.
  #if FYNIQ_DEV
  private static let publicKeyBase64 = "9HL2t1sx3CTcf+WsSF1YmyqTylL/c3yRMNgwQuwczDY="
  #else
  private static let publicKeyBase64 = "q4su3iK2JmM+QfGJJTKSf5/asjNMavxc/sTDPug6sAk="
  #endif
  private static let key = Data(base64Encoded: publicKeyBase64)
    .flatMap { try? Curve25519.Signing.PublicKey(rawRepresentation: $0) }

  private static func failure(_ code: String) -> NSError {
    NSError(domain: code, code: 1, userInfo: [NSLocalizedDescriptionKey: code])
  }

  // JCS for the manifest schema. Reject numbers outside its safe integer subset.
  private static func canonical(_ value: Any) throws -> String {
    if let object = value as? Object {
      let keys = object.keys.sorted { $0.utf16.lexicographicallyPrecedes($1.utf16) }
      return "{" + (try keys.map { try canonical($0) + ":" + canonical(object[$0]!) }).joined(separator: ",") + "}"
    }
    if let array = value as? [Any] {
      return "[" + (try array.map(canonical)).joined(separator: ",") + "]"
    }
    if let n = value as? NSNumber, CFGetTypeID(n) != CFBooleanGetTypeID() {
      guard abs(n.doubleValue) <= 9007199254740991, n.doubleValue == Double(n.int64Value) else {
        throw failure("bundle_manifest_invalid")
      }
      return String(n.int64Value)
    }
    let data = try JSONSerialization.data(withJSONObject: value, options: [.fragmentsAllowed, .withoutEscapingSlashes])
    return String(decoding: data, as: UTF8.self)
  }

  private static func check(_ object: Object, _ signature: Any?, _ code: String) throws {
    guard let key = key else { throw failure("bundle_key_invalid") }
    guard let text = signature as? String, let bytes = Data(base64Encoded: text),
          bytes.count == 64, bytes.base64EncodedString() == text,
          key.isValidSignature(bytes, for: Data(try canonical(object).utf8)) else {
      throw failure(code)
    }
  }

  private static func integer(_ value: Any?) throws -> Int {
    guard let n = value as? NSNumber, CFGetTypeID(n) != CFBooleanGetTypeID(),
          let i = Int(exactly: n.doubleValue), i >= 0 else { throw failure("bundle_manifest_invalid") }
    return i
  }

  private static func verifyFile(_ file: Object, metadata: Object, root: URL, path: String?) throws {
    let url = root.appendingPathComponent(path ?? "main.jsbundle")
    let kind = path == nil ? "bundle" : "asset"
    guard url.resolvingSymlinksInPath().path == url.path,
          (try url.resourceValues(forKeys: [.isRegularFileKey])).isRegularFile == true,
          let stream = InputStream(url: url) else { throw failure("bundle_missing") }
    stream.open()
    defer { stream.close() }
    var hash = SHA256()
    var count = 0
    var buffer = [UInt8](repeating: 0, count: 65536)
    while true {
      let read = stream.read(&buffer, maxLength: buffer.count)
      if read < 0 { throw failure("bundle_read_failed") }
      if read == 0 { break }
      count += read
      hash.update(data: buffer.prefix(read))
    }
    let digest = hash.finalize().map { String(format: "%02x", $0) }.joined()
    guard try integer(file["size"]) == count else { throw failure("bundle_size_mismatch") }
    guard file["sha256"] as? String == digest else { throw failure("bundle_hash_mismatch") }
    var payload = metadata
    payload["schema"] = 1
    payload["kind"] = kind
    payload["path"] = path ?? "" // Schema 1 signs an empty path for the bundle.
    payload["size"] = count
    payload["sha256"] = digest
    try check(payload, file[path == nil ? "bundleSignature" : "signature"],
              path == nil ? "bundle_signature_invalid" : "bundle_asset_signature_invalid")
  }

  static func root(_ slot: String) throws -> URL {
    guard ["green", "blue"].contains(slot) else { throw failure("bundle_slot_invalid") }
    let documents = try FileManager.default.url(for: .documentDirectory, in: .userDomainMask, appropriateFor: nil, create: false)
    return documents.resolvingSymlinksInPath().appendingPathComponent("js-bundles/\(slot)", isDirectory: true)
  }

  static func verify(_ json: String, root: URL?, nativeVersion: String) throws -> Int {
    guard var manifest = try JSONSerialization.jsonObject(with: Data(json.utf8)) as? Object else {
      throw failure("bundle_manifest_invalid")
    }
    let signature = manifest.removeValue(forKey: "manifestSignature")
    try check(manifest, signature, "bundle_manifest_signature_invalid")
    guard manifest["platform"] as? String == "ios" else { throw failure("bundle_platform_mismatch") }
    guard manifest["environment"] as? String == "prod" else { throw failure("bundle_environment_mismatch") }
    let version = try integer(manifest["version"])
    guard version <= Int32.max, manifest["keyId"] is String,
          let required = manifest["nativeVersion"] as? String, !required.isEmpty,
          let assets = manifest["assets"] as? [Object] else { throw failure("bundle_manifest_invalid") }
    var paths: Set<String> = ["main.jsbundle", "manifest.json"]
    for asset in assets {
      guard let path = asset["path"] as? String, paths.insert(path.lowercased()).inserted,
            path.rangeOfCharacter(from: CharacterSet(charactersIn: "\\%?#\0")) == nil,
            path.components(separatedBy: "/").allSatisfy({ !["", ".", ".."].contains($0) }) else {
        throw failure("bundle_asset_path_invalid")
      }
    }
    if let root = root {
      guard !nativeVersion.isEmpty, nativeVersion.compare(required, options: .numeric) != .orderedAscending else {
        throw failure("bundle_native_version_mismatch")
      }
      let fields = ["environment", "platform", "keyId", "version", "nativeVersion"]
      let metadata = manifest.filter { fields.contains($0.key) }
      try verifyFile(manifest, metadata: metadata, root: root, path: nil)
      for asset in assets {
        try verifyFile(asset, metadata: metadata, root: root, path: asset["path"] as? String)
      }
    }
    return version
  }

  private static var installedVersion: String {
    Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
  }

  @objc(verify:slot:uri:error:)
  static func verify(_ json: String, slot: String?, uri: String?) throws -> NSNumber {
    let directory = try slot.map(root)
    if let directory = directory {
      guard let uri = uri, let url = URL(string: uri), url.isFileURL,
            url.resolvingSymlinksInPath().path == directory.appendingPathComponent("main.jsbundle").path else {
        throw failure("bundle_slot_invalid")
      }
    }
    let version = try verify(json, root: directory, nativeVersion: installedVersion)
    if let directory = directory {
      try Data(json.utf8).write(to: directory.appendingPathComponent("manifest.json"), options: .atomic)
    }
    return NSNumber(value: version)
  }

  @objc static func activeSlotState() -> NSDictionary {
    slotState(defaults: .standard, directory: root, nativeVersion: installedVersion)
  }

  static func slotState(defaults: UserDefaults, directory: (String) throws -> URL,
                        nativeVersion: String) -> NSDictionary {
    if let slot = defaults.string(forKey: "bundleUpdate.activeSlot") {
      // An app reinstall can change the sandbox path while preserving UserDefaults.
      let path = defaults.string(forKey: "bundleUpdate.path." + slot)
      let current = try? directory(slot).appendingPathComponent("main.jsbundle")
      if let url = current, path == url.path, FileManager.default.fileExists(atPath: url.path),
         FileManager.default.fileExists(atPath: url.deletingLastPathComponent().appendingPathComponent("manifest.json").path) {
        return ["slot": slot, "version": defaults.integer(forKey: "bundleUpdate.version." + slot)]
      }
      if restore(defaults: defaults, directory: directory, nativeVersion: nativeVersion) != nil {
        return ["slot": slot, "version": defaults.integer(forKey: "bundleUpdate.version." + slot)]
      }
    }
    return ["slot": "embedded", "version": 0]
  }

  static func activeBundle() -> URL? {
    restore(defaults: .standard, directory: root, nativeVersion: installedVersion)
  }

  private static func restore(defaults: UserDefaults, directory: (String) throws -> URL,
                              nativeVersion: String) -> URL? {
    guard let slot = defaults.string(forKey: "bundleUpdate.activeSlot") else { return nil }
    do {
      let directory = try directory(slot)
      let json = try String(contentsOf: directory.appendingPathComponent("manifest.json"), encoding: .utf8)
      let version = try verify(json, root: directory, nativeVersion: nativeVersion)
      defaults.set(version, forKey: "bundleUpdate.version." + slot)
      let url = directory.appendingPathComponent("main.jsbundle")
      defaults.set(url.path, forKey: "bundleUpdate.path." + slot)
      return url
    } catch {
      defaults.removeObject(forKey: "bundleUpdate.activeSlot")
      NSLog("[BundleUpdate] Falling back to embedded bundle: %@", error.localizedDescription)
      return nil
    }
  }
}
