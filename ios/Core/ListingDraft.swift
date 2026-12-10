import Foundation

public struct ListingDraft: Identifiable, Codable, Equatable, Sendable {
    public var id: UUID
    public var name: String
    public var category: Category
    public var condition: ItemCondition
    public var retailCents: Int64
    public var premium: Bool
    public var tier: PriceTier
    public var photoJPEG: Data?
    public var updatedAt: Date
    public init(id: UUID = UUID(), name: String = "", category: Category = .other,
                condition: ItemCondition = .good, retailCents: Int64 = 0,
                premium: Bool = false, tier: PriceTier = .fair, photoJPEG: Data? = nil,
                updatedAt: Date = .now) {
        self.id = id
        self.name = name
        self.category = category
        self.condition = condition
        self.retailCents = retailCents
        self.premium = premium
        self.tier = tier
        self.photoJPEG = photoJPEG
        self.updatedAt = updatedAt
    }
    public var suggestedPriceCents: Int64 {
        Pricing.price(fairCents: Pricing.fair(retailCents: retailCents, category: category,
                                            condition: condition, premium: premium), tier: tier)
    }
    public var isValid: Bool {
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        return !trimmed.isEmpty && trimmed.count <= 80
            && (1...Pricing.maximumRetailCents).contains(retailCents)
            && Category.catalog.contains(category)
            && (photoJPEG?.count ?? 0) <= 1_500_000
            && suggestedPriceCents > 0
    }
}
