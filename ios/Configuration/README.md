# Firebase Apple app configuration

Place the Firebase Console download for the registered `com.clearout.marketplace`
Apple app here as `GoogleService-Info.plist`. This file is ignored by Git.
Do not put service-account keys in an application bundle.

Run `xcodegen generate` after adding or removing the file. The source directory
entry includes only a plist that actually exists, so an unconfigured checkout
builds without manufacturing configuration. See ../README.md for setup and the
remaining production release requirements.
