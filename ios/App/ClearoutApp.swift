import SwiftUI

@main
@MainActor
struct ClearoutApp: App {
    @State private var store = DraftStore()
    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(store)
        }
    }
}
