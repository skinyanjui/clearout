import SwiftUI

struct RootView: View {
    @Environment(MarketplaceStore.self) private var marketplace

    var body: some View {
        TabView {
            NavigationStack { MarketplaceView() }
                .tabItem { Label("Browse", systemImage: "magnifyingglass") }
            NavigationStack { SellView() }
                .tabItem { Label("Sell", systemImage: "camera") }
            NavigationStack { PickupsView() }
                .tabItem { Label("Pickups", systemImage: "calendar") }
            NavigationStack { InboxView() }
                .tabItem { Label("Inbox", systemImage: "message") }
            NavigationStack { ProfileView() }
                .tabItem { Label("You", systemImage: "person.crop.circle") }
        }
        .id(marketplace.userID ?? "signed-out")
        .task(id: marketplace.userID) { await marketplace.refresh() }
    }
}
