# Bundle manager

Run these commands from the React Native worktree root with dependencies installed.
Use Node.js 22.17+ and install zip and unzip for uploads.

```sh
npm run bundle:generate -- 1.0.0
npm run bundle:serve
```

Before releasing a bundle, update `expo.extra.bundleVersion` in the root
`app.json`. Both commands read this non-negative safe integer automatically.
Pass the minimum compatible native version (X.Y.Z) and optionally the environment
(dev by default, or prod).

For example, if the app advances from 1.0.0 to 1.0.2 and bundles 20 through 22
still work on 1.0.0, keep passing 1.0.0. If bundle 23 needs a native feature
introduced in 1.1.0, pass 1.1.0. The manager never infers compatibility from
`expo.version`.

Both always build Android and iOS Hermes release bundles. Generation writes
bundles, assets and latest.json under bundle-manager/public/<platform>/.
Uploads use a fresh temporary build and leave those local versions unchanged.

## Upload setup

```sh
cp bundle-manager/.env.example bundle-manager/.env
```

Fill in the selected server base URL and token without the Bearer prefix.
Exported variables take precedence over bundle-manager/.env. Keep tokens out
of the React Native environment files.

| Target | Worktree root source | Server variable | Token variable |
| --- | --- | --- | --- |
| dev | .env.development | BUNDLE_DEV_SERVER_URL | BUNDLE_DEV_ADMIN_TOKEN |
| prod | .env.production | BUNDLE_PROD_SERVER_URL | BUNDLE_PROD_ADMIN_TOKEN |

```sh
npm run bundle:upload -- 1.0.0
npm run bundle:upload -- 1.0.0 prod
```

Production requires HTTPS and a terminal. Check the displayed destination and
type `prod` to proceed. Any other response cancels before the build.

The manager temporarily copies the selected app file to the worktree root's
.env.local. It supplies those values directly to Expo, disables automatic dotenv
loading and resets Metro's cache for each export. Use literal values in these
files. Avoid editing .env.local during a build. The manager restores it on
success, failure or handled interruption. After a force kill, check that no
build is running, restore .env.bundle-backup.local to .env.local if present
and clear any stale bundle-manager/public/.build-lock directory.

## Upload contract

One Bearer-authenticated multipart POST goes to the selected base URL plus
`/admin/bundle/upload`. The fields are `version`, `nativeVersion` and `file`
(application/zip). The archive contains these paths for version 20.

```text
android/v20.android.bundle
android/assets/...
ios/v20.ios.bundle
ios/assets/...
```

The service generates and stores hashes. A 2xx response confirms the HTTP
upload. Publication timing depends on the service.

Failed requests exit with a nonzero status and print diagnostics to stdout.
HTTP failures include the status and any response body, with JSON formatted
for readability. Network failures include the underlying cause when available.

## Local server

For each platform (android or ios), use GET /bundle/<platform>/latest for
metadata and GET /bundle/<platform>/latest.bundle for the binary. Metadata
includes per-asset URLs, sizes and SHA-256 hashes.

The server listens on 0.0.0.0 port 8787 by default. Use HOST and PORT to
change the listener. Set BUNDLE_TEST_BASE_URL to a reachable LAN URL, or
override BUNDLE_TEST_ANDROID_BASE_URL and BUNDLE_TEST_IOS_BASE_URL individually
(for example http://10.0.2.2:8787 and http://127.0.0.1:8787).
Set BUNDLE_TEST_RESPONSE_DELAY_MS=0 to disable the 500 ms download delay.

Run `npm --prefix bundle-manager test` for isolated CLI tests with fake exports
and mocked HTTP requests.

## Signed native releases

The iOS `Fyniq` target pins the production Ed25519 key with OpenSSH fingerprint
`SHA256:V6aHruxiQb1LS8enAIpyaV1JhqZWnEgB27SdxtFzl0A`. The iOS `finiq-dev`
target (`FYNIQ_DEV`) and Android retain the development key with fingerprint
`SHA256:4vcX376rqhdwRTxQTOtxPJoJPOG2ArXPntigBb8enlU`. Replacing the key
requires a native release. Both clients expect `environment` to be `prod`.
The local server above serves unsigned metadata, so its releases will fail
verification.

Sign the canonical UTF-8 JSON manifest excluding only `manifestSignature`.
Each file signature covers `schema` (1), `environment`, `platform`, `keyId`,
`version`, `nativeVersion`, `kind` (bundle or asset), byte `size`, and lowercase
hex `sha256`. Include the exact relative `path` for assets and sign an empty
string (`"path": ""`) for the bundle. Use Base64 for signatures and safe integers for JSON numbers.
The signed `keyId` never selects a key.

On a Mac with Xcode, Java and the Android Gradle dependencies cached after
`./gradlew :app:compileDebugKotlin` in android, run
`npm --prefix bundle-manager run test:native`. The tests generate ephemeral
keys and compile temporary copies of both verifiers. No signing secret is
needed. On release startup the clients recheck the saved manifest and files
and fall back to the embedded bundle for unsigned or invalid installations.
