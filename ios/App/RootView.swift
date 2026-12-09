import SwiftUI

struct RootView: View {
    var body: some View {
        TabView {
            NavigationStack { BrowseView() }
                .tabItem { Label("Browse", systemImage: "magnifyingglass") }
            NavigationStack { SellView() }
                .tabItem { Label("Sell", systemImage: "camera") }
            NavigationStack { UnavailableFeature(title: "Pickups", icon: "calendar", message: "Pickup booking will be available when the marketplace is connected.") }
                .tabItem { Label("Pickups", systemImage: "calendar") }
            NavigationStack { UnavailableFeature(title: "Inbox", icon: "message", message: "Messaging is not connected yet.") }
                .tabItem { Label("Inbox", systemImage: "message") }
            NavigationStack { ProfileView() }
                .tabItem { Label("You", systemImage: "person.crop.circle") }
        }
    }
}

struct UnavailableFeature: View {
    let title: String
    let icon: String
    let message: String
    var body: some View {
        ContentUnavailableView(title, systemImage: icon, description: Text(message))
            .navigationTitle(title)
            .navigationBarTitleDisplayMode(.inline)
    }
}
