import SwiftUI
import ClearoutCore

struct BrowseView: View {
    @Environment(DraftStore.self) private var store
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.horizontalSizeClass) private var widthClass
    @State private var query = BrowseQuery()

    private var columns: [GridItem] {
        if typeSize.isAccessibilitySize { return [GridItem(.flexible())] }
        if widthClass == .regular { return [GridItem(.adaptive(minimum: 200), spacing: 12)] }
        return [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)]
    }

    var body: some View {
        let results = query.apply(to: store.drafts)
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Label("Private draft previews · no public listings", systemImage: "lock")
                    .font(.footnote).foregroundStyle(.secondary)
                    .frame(maxWidth: .infinity, alignment: .leading)
                if let error = store.loadError {
                    ContentUnavailableView {
                        Label("Could not load drafts", systemImage: "exclamationmark.triangle")
                    } description: {
                        Text(error)
                    } actions: {
                        Button("Retry") { store.reload() }
                    }
                } else if store.drafts.isEmpty {
                    ContentUnavailableView {
                        Label("No listings yet", systemImage: "shippingbox")
                    } description: {
                        Text("Create a draft to preview a listing. The live marketplace is not connected.")
                    } actions: {
                        NavigationLink("Create a draft") { DraftEditor(draft: ListingDraft()) }
                            .buttonStyle(.borderedProminent)
                    }
                } else if results.isEmpty {
                    ContentUnavailableView {
                        Label("No matching drafts", systemImage: "magnifyingglass")
                    } description: {
                        Text("Try a different search or category.")
                    } actions: {
                        Button("Clear filters") { query = BrowseQuery() }
                    }
                } else {
                    Text("\(results.count) \(results.count == 1 ? "draft" : "drafts")")
                        .font(.subheadline).foregroundStyle(.secondary)
                    LazyVGrid(columns: columns, alignment: .leading, spacing: 18) {
                        ForEach(results) { draft in
                            NavigationLink(value: draft.id) {
                                ListingPreviewCard(draft: draft)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
            }
            .padding()
        }
        .navigationTitle("Browse")
        .navigationBarTitleDisplayMode(.inline)
        .searchable(text: $query.text, prompt: "Search items")
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Menu {
                    Picker("Category", selection: $query.category) {
                        Text("All categories").tag(Optional<ClearoutCore.Category>.none)
                        ForEach(ClearoutCore.Category.catalog) { Text($0.name).tag(Optional($0)) }
                    }
                    Picker("Sort", selection: $query.sort) {
                        ForEach(BrowseSort.allCases) { Text($0.rawValue).tag($0) }
                    }
                    Button("Reset filters") { query = BrowseQuery() }
                } label: {
                    Label("Filters and sort", systemImage: query.category == nil && query.sort == .newest
                          ? "line.3.horizontal.decrease.circle" : "line.3.horizontal.decrease.circle.fill")
                }
            }
        }
        .navigationDestination(for: UUID.self) { DraftPreviewDetail(id: $0) }
    }
}
