import SwiftUI

struct BrowseView: View {
    var body: some View {
        ContentUnavailableView(
            "Marketplace not connected",
            systemImage: "shippingbox",
            description: Text("Live listings are unavailable in this development build. Use Sell to create a local draft.")
        )
        .navigationTitle("Browse")
        .navigationBarTitleDisplayMode(.inline)
    }
}
