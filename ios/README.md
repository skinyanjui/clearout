# Clearout for iOS

Native SwiftUI foundation for iPhone and iPad. The existing web app is unchanged.

## Run on macOS

1. Install Xcode with an iOS simulator runtime; select it with xcode-select if necessary.
2. Install XcodeGen (for example, brew install xcodegen).
3. From this directory, run xcodegen generate and open Clearout.xcodeproj.
4. Choose the Clearout scheme and an iPhone simulator, then Run. Device builds need your Apple signing team and a unique bundle ID.

The Xcode project is generated from project.yml; do not commit generated user state.

## Tests

The iOS verification GitHub Actions workflow runs domain tests and an unsigned simulator build on macOS on pushes to the iOS branch and relevant pull requests. It also boots an available iPhone simulator, installs and launches Clearout, and uploads a genuine PNG screenshot as the clearout-iphone-screenshot artifact. Physical device and interactive visual validation remain manual.

Run swift test from ios/ to check the platform-independent domain package. For an iOS simulator build run:
```sh
xcodegen generate
xcodebuild -project Clearout.xcodeproj -scheme Clearout -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build
```

To capture a screenshot locally on a Mac with Xcode and XcodeGen installed:

```sh
bash scripts/simulator-screenshot.sh
```

Set SIMULATOR_UDID to choose an existing iPhone simulator, or leave it unset to select one automatically. Output defaults to Screenshots/ (override SCREENSHOT_DIR). The script installs and launches the development app without deleting device data. Use a clean simulator if you want an empty initial state. CI screenshots reflect actual app state; no demo listings are injected.

## Scope

- Native tab navigation, private draft preview grid, search, category filter, sorting, detail pages, camera capture, photo-library selection, bounded image downsampling, optional on-device Vision name suggestions, manual item editing and price estimates.
- Local draft persistence, deletion and validation. No network calls, sign-in, publishing, reservations, or messaging.
- Fixed catalog and pricing rules ported from src/1-core.js at 817a5ff; integer USD cents at domain boundaries. Price tier recommendation accepts competing listing count but is not automatically applied in offline drafts.
- Local data is excluded from backup; draft storage is capped at 50 items / 1.5 MB per image. A failed read blocks writes to avoid overwriting unreadable data.
- iOS 17 minimum, SwiftUI, Observation, PhotosUI, UIKit camera capture, Vision and ImageIO; no runtime third-party SDKs. Bundle identifier is provisional. Multi-item posting, custom categories, override prices, automatic drops, haul requests, and server authorization/moderation remain unimplemented.

## Architecture decision

Use a native feature-based client and a separate testable Swift domain package. Keep web and iOS on a common future service contract; do not replicate artifact-database access or treat client price estimates as authoritative. Before enabling live transactions, implement authenticated backend authorization, transactional pickup reservations, moderation/report/block, validated media uploads, account deletion, idempotent mutations, and shared pricing reference/versioning. Migrate existing data only with verified ownership, provenance, permission and a rollback plan.

## Verification checklist

- Run Swift domain tests and simulator build.
- Check iPhone/iPad layout, Dynamic Type, VoiceOver, dark mode, photo picker/camera cancellation, camera permission denial, wrong/absent recognition suggestions, search/filter/sort, invalid price and storage failures, save/edit/delete across relaunch.
- Real-device signing and TestFlight are separate release gates.
