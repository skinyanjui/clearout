import SwiftUI
import ClearoutCore

struct SellView: View {
    @Environment(DraftStore.self) private var store
    @State private var error: String?
    var body: some View {
        List {
            if let loadError = store.loadError {
                Section {
                    Text(loadError).foregroundStyle(.secondary)
                    Button("Retry") { store.reload() }
                }
            } else {
                Section {
                    NavigationLink { DraftEditor(draft: ListingDraft()) } label: {
                        Label("Create a listing draft", systemImage: "plus.circle")
                    }
                    NavigationLink { BrowseView() } label: {
                        Label("Preview private drafts", systemImage: "lock")
                    }
                } footer: {
                    Text("Drafts stay on this device until you choose Publish.")
                }
                Section("Drafts") {
                    if store.drafts.isEmpty {
                        Text("No drafts yet").foregroundStyle(.secondary)
                    }
                    ForEach(store.drafts) { draft in
                        NavigationLink { DraftEditor(draft: draft) } label: {
                            VStack(alignment: .leading) {
                                Text(draft.name)
                                Text(Pricing.display(draft.suggestedPriceCents))
                                    .foregroundStyle(.secondary)
                            }
                        }
                        .swipeActions {
                            Button("Delete", role: .destructive) {
                                do { try store.delete(draft.id); error = nil }
                                catch { self.error = "Could not delete the draft. Try again." }
                            }
                        }
                        NavigationLink { PublishDraftView(draft: draft) } label: {
                            Label("Publish " + draft.name, systemImage: "arrow.up.circle")
                        }
                    }
                }
            }
            if let error { Text(error).foregroundStyle(.red) }
        }
        .navigationTitle("Sell")
        .navigationBarTitleDisplayMode(.inline)
    }
}
