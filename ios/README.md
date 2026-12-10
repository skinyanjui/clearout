# Clearout for iOS

Native SwiftUI client for iPhone and iPad (iOS 17+). The existing web application is preserved.

## Build and run on a Mac

Install Xcode with an iPhone Simulator runtime and XcodeGen (`brew install xcodegen`). Select the full Xcode installation using `xcode-select` if necessary. From `ios/`:

```sh
swift test
xcodegen generate
open Clearout.xcodeproj
```

Choose the Clearout scheme and an iPhone simulator. Device builds require your signing team and a unique bundle identifier. The Xcode project is generated from `project.yml`; Firebase Apple SDK is pinned to 11.15.0. No signing credentials are stored here.

To build, boot an available iPhone simulator, install, launch, capture a genuine screenshot, and run native XCTest/UI tests:

```sh
bash scripts/simulator-screenshot.sh
```

`SIMULATOR_UDID` selects an existing simulator. `SCREENSHOT_DIR` selects a new output directory (default `Screenshots/`). The script preserves device data. Use a fresh output directory on repeated test runs because Xcode does not overwrite an existing result bundle. `RUN_UI_TESTS=0` skips XCTest explicitly; that mode does not verify native interaction. CI runs the complete script and retains logs, PNG screenshots, XCTest attachments, and `.xcresult` evidence even on failure. No demo listings are injected into simulator screenshots. Test-created drafts use unique names and are deleted by the successful test.

Linux can run the Firebase emulator and web tests. It cannot run Xcode or iPhone Simulator. GitHub Actions provides the macOS build and simulator workflow.

## Connect your Firebase project

Without configuration, the app keeps private drafts usable and clearly marks live features as unavailable. It does not silently connect to a demo or production project.

1. Register an Apple app with bundle ID `com.clearout.marketplace` in your Firebase project. Download its `GoogleService-Info.plist` to `ios/Configuration/GoogleService-Info.plist` (ignored by Git). XcodeGen includes that file only when present. Regenerate the project after adding it. The app validates its bundle ID before configuring Firebase.
2. Enable Email/Password authentication and configure your password policy and verification/reset email templates.
3. Confirm your Firestore database edition and native document API support. The schema uses the default database and document/transaction SDK APIs. No live database edition has been verified in this checkout.
4. Provision Firestore and Cloud Storage. Review the prototype schema, rules and tests in [backend](../backend/README.md); validate against a staging project before deploying. Use an explicit project ID for CLI operations. Nothing in this branch deploys automatically.
5. Sign up, verify your email, then select **You → Check verification**. Write operations require verified email both in the client and rules. Test two real staging accounts before release.

Firebase CLI authentication is a separate developer prerequisite. Never put administrator credentials or service account keys in the iOS app. Firebase configuration is project-specific and must be supplied before live integration can be verified.

## Implemented workflow

- Local draft creation/editing/deletion and private browse previews, with USD-cent pricing, search, category filters and sorting.
- Camera and PhotosUI import, bounded JPEG downsampling with source metadata removed, optional on-device Vision name suggestions that require user confirmation.
- Firebase email/password registration/sign-in/reset, verification refresh and sign-out. Account changes reset remote data and navigation; Firestore uses an in-memory cache.
- Authenticated marketplace browsing with search/filter/sort; publishing a draft with an optional scoped Storage photo and a future pickup window of 30 minutes to 24 hours, starting within 90 days.
- Atomic reservation of one 30-minute pickup per listing, and participant cancellation that releases the listing. Rules reject competing reservations and forged participants.
- Deterministic buyer/seller threads and bounded immutable messages. Inbox, pickups and messages refresh explicitly or by pulling down; they are not realtime subscriptions.

Published listing details/photos are visible to authenticated marketplace members. Pickup documents and messages are participant-only. Private drafts remain device-local across sign-out. Draft photos are excluded from backup; local limits are 50 drafts and 1.5 MB per photo. A failed draft read blocks writes to protect unreadable data.

## Verification and release status

`swift test` exercises the independent Core package. Native unit tests cover persistence, corrupt storage, limits, image downsampling and metadata removal. UI tests create, validate, save, relaunch, edit and delete a real draft. `backend/npm test` runs authorization and transaction tests on actual Firestore/Storage emulators. Emulator results do not establish live Firebase operation or native SDK end-to-end success.

Before production distribution, complete staging Firebase/device tests, account deletion and retention handling, listing withdrawal/completion and photo cleanup, report/block/moderation, abuse/rate controls and App Check enforcement, pagination, multi-listing seller slot conflicts, accessibility/device review, release signing, privacy disclosures and TestFlight validation. The single pickup document is replaced on rebooking, so it is not a durable pickup history. Client price estimates remain seller-provided and are not an authoritative valuation service. This is a development integration, not a production release.
