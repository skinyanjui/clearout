import Foundation
import FirebaseCore

/// Missing project configuration leaves private drafts usable; it never creates a demo backend.
enum FirebaseSetup {
    @MainActor static func configureIfAvailable() -> Bool {
        if FirebaseApp.app() != nil { return true }
        guard let path = Bundle.main.path(forResource: "GoogleService-Info", ofType: "plist"),
              let options = FirebaseOptions(contentsOfFile: path),
              let projectID = options.projectID, !projectID.isEmpty,
              options.bundleID == Bundle.main.bundleIdentifier else { return false }
        FirebaseApp.configure(options: options)
        return true
    }
}
