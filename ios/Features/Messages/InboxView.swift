import SwiftUI
import ClearoutCore

struct InboxView: View {
    @Environment(MarketplaceStore.self) private var marketplace

    var body: some View {
        MarketplaceGate {
            List {
                if marketplace.threads.isEmpty {
                    ContentUnavailableView("No conversations yet", systemImage: "message", description: Text("Open an item in Browse and choose Message seller to start a conversation."))
                }
                if let error = marketplace.error { Text(error).foregroundStyle(.red) }
                ForEach(marketplace.threads) { thread in
                    NavigationLink {
                        ThreadView(thread: thread)
                    } label: {
                        VStack(alignment: .leading, spacing: 5) {
                            Text(thread.listingTitle).font(.headline)
                            Text(thread.sellerID == marketplace.userID ? "Conversation with buyer" : "Conversation with seller")
                                .font(.subheadline).foregroundStyle(.secondary)
                        }
                    }
                }
            }
            .refreshable { await marketplace.refresh() }
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { Task { await marketplace.refresh() } } label: { Label("Refresh", systemImage: "arrow.clockwise") }
                        .disabled(marketplace.loading)
                }
            }
        }
        .navigationTitle("Inbox")
        .navigationBarTitleDisplayMode(.inline)
    }
}
