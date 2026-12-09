import SwiftUI

@main
struct ClearoutApp: App {
    @State private var store = DraftStore()
    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(store)
        }
    }
}
