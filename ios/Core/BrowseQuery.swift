import Foundation

public enum BrowseSort: String, CaseIterable, Identifiable, Sendable {
    case newest = "Newest", priceLow = "Price: low to high", priceHigh = "Price: high to low"
    public var id: String { rawValue }
}

public struct BrowseQuery: Equatable, Sendable {
    public var text: String
    public var category: Category?
    public var sort: BrowseSort

    public init(text: String = "", category: Category? = nil, sort: BrowseSort = .newest) {
        self.text = text
        self.category = category
        self.sort = sort
    }

    public func apply(to drafts: [ListingDraft]) -> [ListingDraft] {
        let terms = text.split(whereSeparator: { $0.isWhitespace })
        return drafts.filter { draft in
            guard category == nil || draft.category == category else { return false }
            let searchable = [draft.name, draft.category.name, draft.condition.rawValue].joined(separator: " ")
            return terms.allSatisfy { searchable.localizedStandardContains(String($0)) }
        }.sorted { a, b in
            if sort != .newest && a.suggestedPriceCents != b.suggestedPriceCents {
                return sort == .priceLow ? a.suggestedPriceCents < b.suggestedPriceCents : a.suggestedPriceCents > b.suggestedPriceCents
            }
            if a.updatedAt != b.updatedAt { return a.updatedAt > b.updatedAt }
            return a.id.uuidString < b.id.uuidString
        }
    }
}
