import SwiftUI

@main
@MainActor
struct ClearoutApp: App {
    @State private var store = DraftStore()
    @State private var marketplace: MarketplaceStore

    init() {
        _marketplace = State(initialValue: MarketplaceStore(configured: FirebaseSetup.configureIfAvailable()))
    }
    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(store)
                .environment(marketplace)
        }
    }
}
