# Clearout Firebase backend

This directory prepares the Firebase native document API for the iOS client. It does not change the existing web application or connect its artifact database to Firebase. No Firebase project, database, authentication provider, bucket, or deployed rules are created by these tests.

## Local verification

Use Node 24, npm 11, and Java 21. The lockfile pins the development tools. From `backend/`:

```sh
npm ci
npm test
```

The test command starts the Firestore **Standard edition** and Cloud Storage emulators with the reserved `demo-clearout` project ID, loads these rules, runs real SDK requests with isolated test identities, and shuts down the emulators. It cannot fall through to a production project. Ports are 8086 for Firestore and 9199 for Storage; 8080 is deliberately avoided because the Cloud environment reserves it. Emulator downloads use the Firebase CLI's normal artifact verification.

For the Linux Cloud workspace, where the default home cache directories may be unavailable:

```sh
export npm_config_cache=/workspace/.cache/npm
export FIREBASE_EMULATORS_PATH=/workspace/.cache/firebase/emulators
export XDG_CONFIG_HOME=/workspace/.cache/firebase/config
npm ci
npm test
```

Tests exercise successful publication, native-equivalent create/reservation transactions, available-listing queries, buyer/seller pickup queries, participant thread queries, cancellation/rebooking, message reads/writes, and scoped photo upload/download. They also reject unauthenticated access, unverified mutations, owner spoofing, unknown fields, invalid values and timestamps, non-atomic reservations/releases, concurrent double reservations, cross-account private reads, edited messages, oversized uploads, and replacement of published images. These tests validate rules with emulator-issued identities; they do not validate real email delivery, live Firebase credentials, production IAM, billing, or the Apple Firebase SDK.

## Contract

- `listings/{listingID}` is immutable after publication except for transactional `available` ↔ `reserved` state changes. It contains public marketplace information only: title, category, condition, integer USD cents, seller UID, photo path, creation time, and one seller availability window. Signed-in users can query available listings. Reserved listings are visible to their seller and the pickup buyer.
- A verified seller publishes an availability window between 30 minutes and 24 hours long, starting in the future within 90 days. Photos upload first to `listingPhotos/{sellerID}/{listingID}.jpg`, with `image/jpeg` content type and a 1.5 MB limit. After the listing exists, its image is immutable. Failed unpublished uploads can be deleted by their owner.
- `pickups/{listingID}` holds one current 30-minute reservation inside that availability window. A verified buyer writes it and changes the listing to `reserved` in one transaction. The buyer cannot be the seller. The buyer or seller can atomically cancel and release the listing. Rebooking replaces a cancelled pickup; this initial model is not a reservation audit trail.
- `threads/{listingID}_{buyerID}` permanently contains exactly the listing seller and that buyer. Only the buyer can create it for that listing. Threads and messages are immutable. Messages contain at most 2,000 non-whitespace characters and a server timestamp. Only participants may read them.
- No private addresses, email addresses, payment data, privileged roles, or public user profile documents are stored by this schema. Other paths are denied. Authentication profile data stays in Firebase Auth.
- Current client queries use single-field automatic indexes; `firestore.indexes.json` deliberately contains no composite indexes. Query changes need corresponding rules/index review.

## Connect a Firebase project

Confirm the intended Firebase project and Firestore edition before provisioning or deployment. This integration and emulator suite target the native document API and were validated against Standard edition; an Enterprise database needs separate compatibility verification. Register the Apple bundle ID `com.clearout.marketplace`, enable Email/Password authentication, create the intended Firestore database and Storage bucket, and provide `GoogleService-Info.plist` using the iOS configuration instructions. Do not commit service-account keys or credentials. The Apple configuration identifies a project; it does not authorize database access.

Review the rules against the intended project and release requirements before deployment. A project administrator can deploy this directory's rules and indexes to an explicitly selected project after reviewing the target:

```sh
npx firebase deploy --project YOUR_REVIEWED_PROJECT_ID --only firestore:rules,firestore:indexes,storage
```

This command is documented for project administration and is not run by installation, tests, or CI.

I've set up prototype Security Rules to keep the data in Firestore safe. They are designed to be secure for authenticated listings, atomic single-listing reservations, and participant-only messaging with strict schemas and bounded content. However, you should review and verify them before broadly sharing your app. If you'd like, I can help you harden these rules.

## Release work still required

These prototypes are not a production readiness claim. Before a public release, add moderation/reporting/blocking, abuse controls and App Check, server validation/scanning of media bytes (content-type checking alone cannot prove a JPEG is safe), operational quotas/alerts, account deletion and data retention, booking completion and auditable history, and production integration tests. Reservations prevent two buyers reserving the same listing; they do not prevent one seller scheduling overlapping pickups across different listings. The initial bounded queries need pagination as data grows. Published listings cannot yet be edited or removed through this schema. Do not bypass these restrictions in the client by weakening rules.
