import SwiftUI
import UIKit
import ClearoutCore

struct MarketplaceView: View {
    @Environment(MarketplaceStore.self) private var marketplace
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.horizontalSizeClass) private var widthClass
    @State private var search = ""
    @State private var category = ""
    @State private var sort = BrowseSort.newest

    private var results: [MarketListing] {
        let terms = search.split(whereSeparator: { $0.isWhitespace })
        return marketplace.listings.filter { listing in
            (category.isEmpty || category == listing.category)
                && terms.allSatisfy { term in
                    [listing.title, listing.category, listing.condition].joined(separator: " ")
                        .localizedStandardContains(String(term))
                }
        }.sorted { a, b in
            if sort != .newest && a.priceCents != b.priceCents {
                return sort == .priceLow ? a.priceCents < b.priceCents : a.priceCents > b.priceCents
            }
            if a.createdAt != b.createdAt { return a.createdAt > b.createdAt }
            return a.id < b.id
        }
    }

    private var columns: [GridItem] {
        if typeSize.isAccessibilitySize { return [GridItem(.flexible())] }
        if widthClass == .regular { return [GridItem(.adaptive(minimum: 200), spacing: 12)] }
        return [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)]
    }

    var body: some View {
        MarketplaceGate {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    if let error = marketplace.error {
                        Text(error).foregroundStyle(.red)
                        Button("Retry") { Task { await marketplace.refresh() } }
                    }
                    if marketplace.loading && marketplace.listings.isEmpty {
                        ProgressView("Loading marketplace").frame(maxWidth: .infinity)
                    } else if marketplace.listings.isEmpty {
                        ContentUnavailableView("No listings yet", systemImage: "shippingbox", description: Text("Published items will appear here. Create a draft in Sell to get started."))
                    } else if results.isEmpty {
                        ContentUnavailableView {
                            Label("No matching listings", systemImage: "magnifyingglass")
                        } description: {
                            Text("Try a different search or category.")
                        } actions: {
                            Button("Clear filters") { search = ""; category = ""; sort = .newest }
                        }
                    } else {
                        Text("\(results.count) \(results.count == 1 ? "listing" : "listings")")
                            .font(.subheadline).foregroundStyle(.secondary)
                        LazyVGrid(columns: columns, spacing: 18) {
                            ForEach(results) { listing in
                                NavigationLink {
                                    MarketplaceDetail(listing: listing)
                                } label: {
                                    MarketplaceCard(listing: listing)
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                }
                .padding()
            }
            .refreshable { await marketplace.refresh() }
            .searchable(text: $search, prompt: "Search items")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Menu {
                        Picker("Category", selection: $category) {
                            Text("All categories").tag("")
                            ForEach(ClearoutCore.Category.catalog) { Text($0.name).tag($0.name) }
                        }
                        Picker("Sort", selection: $sort) {
                            ForEach(BrowseSort.allCases) { Text($0.rawValue).tag($0) }
                        }
                    } label: {
                        Label("Filters and sort", systemImage: "line.3.horizontal.decrease.circle")
                    }
                }
            }
        }
        .navigationTitle("Browse")
        .navigationBarTitleDisplayMode(.inline)
    }
}

private struct MarketplaceCard: View {
    let listing: MarketListing

    var body: some View {
        VStack(alignment: .leading, spacing: 5) {
            MarketplacePhoto(path: listing.photoPath)
                .aspectRatio(1.2, contentMode: .fit)
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .accessibilityHidden(true)
            Text(Pricing.display(listing.priceCents)).font(.headline).monospacedDigit()
            Text(listing.title).font(.subheadline).lineLimit(2)
            Text(listing.condition + " · " + listing.category)
                .font(.caption).foregroundStyle(.secondary).lineLimit(2)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }
}

struct MarketplacePhoto: View {
    @Environment(MarketplaceStore.self) private var marketplace
    let path: String?
    @State private var data: Data?
    @State private var failed = false

    var body: some View {
        GeometryReader { geometry in
            ZStack {
                Color(uiColor: .secondarySystemBackground)
                if let data, let image = UIImage(data: data) {
                    Image(uiImage: image).resizable().scaledToFill()
                        .frame(width: geometry.size.width, height: geometry.size.height).clipped()
                } else if path != nil && !failed {
                    ProgressView()
                } else {
                    Image(systemName: failed ? "photo.badge.exclamationmark" : "photo")
                        .font(.title2).foregroundStyle(.secondary)
                }
            }
        }
        .accessibilityLabel(failed ? "Photo unavailable" : "Listing photo")
        .task(id: (marketplace.userID ?? "") + (path ?? "")) {
            data = nil
            failed = false
            guard let path else { return }
            do {
                let loaded = try await marketplace.photoData(path: path)
                guard !Task.isCancelled else { return }
                data = loaded
            } catch {
                if !Task.isCancelled { failed = true }
            }
        }
    }
}
