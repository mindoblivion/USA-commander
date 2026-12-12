# USA Commander — Android signing custody

**Reviewed:** December 12, 2026  
**Package:** `com.phatass.usacommander`  
**Status:** No production upload keystore or certificate fingerprint is present in the repository. Production signing is not yet verified.

## Key custody rules

- Never commit the upload keystore, passwords, `key.properties`, or exported private-key material.
- The repository root `.gitignore` excludes `*.jks`, `*.keystore`, and `key.properties`.
- Back up the production upload keystore in two secure locations outside the repository.
- If this package has already been uploaded to Google Play, use the existing Play upload key or complete the official Play App Signing upload-key reset process. Do not generate a replacement and assume it can update the listing.
- If no Play listing/upload exists yet, create a new upload key, enroll in Play App Signing, and preserve its certificate fingerprint.

## Manual GitHub Actions production workflow

Workflow: `.github/workflows/android-play-upload.yml`  
Dispatch only from `main`. It creates an AAB/APK candidate, verifies the AAB signature fingerprint, and uploads a GitHub artifact. It does not publish to Play.

Configure these repository Actions secrets only after confirming key custody:

| Secret | Contents |
|---|---|
| `USA_COMMANDER_UPLOAD_KEYSTORE_BASE64` | Base64-encoded production upload keystore |
| `USA_COMMANDER_UPLOAD_STORE_PASSWORD` | Keystore password |
| `USA_COMMANDER_UPLOAD_KEY_ALIAS` | Exact key alias |
| `USA_COMMANDER_UPLOAD_KEY_PASSWORD` | Key password |
| `USA_COMMANDER_UPLOAD_CERT_SHA256` | Expected SHA-256 certificate fingerprint, with or without colons |

The workflow restores the key to the ephemeral runner and passes these environment variables to Gradle:

- `KEYSTORE_PATH`
- `STORE_PASSWORD`
- `KEY_ALIAS`
- `KEY_PASSWORD`

The Gradle release build is signed only when all four values are present. Without them, CI intentionally creates an unsigned release AAB. A debug APK or unsigned CI AAB is never a Play upload candidate.

## Release identity

- Application ID: `com.phatass.usacommander`
- Version: `1.0`
- Version code: `1`
- Expected certificate SHA-256: **not yet recorded** — populate the GitHub secret after creating/confirming the upload key.
