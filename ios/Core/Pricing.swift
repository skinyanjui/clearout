import Foundation

public struct Category: Identifiable, Hashable, Codable, Sendable {
    public let name: String
    public let resalePercent: Int
    public var id: String { name }
    public static let catalog: [Category] = [
        Category(name: "Furniture", resalePercent: 30),
        Category(name: "Appliances", resalePercent: 30),
        Category(name: "Electronics", resalePercent: 38),
        Category(name: "Tools", resalePercent: 45),
        Category(name: "Power equipment", resalePercent: 42),
        Category(name: "Yard & garden", resalePercent: 40),
        Category(name: "Sports", resalePercent: 35),
        Category(name: "Exercise equipment", resalePercent: 30),
        Category(name: "Bikes", resalePercent: 40),
        Category(name: "Outdoor & camping", resalePercent: 38),
        Category(name: "Automotive", resalePercent: 35),
        Category(name: "Cars, boats & trailers", resalePercent: 45),
        Category(name: "Building materials", resalePercent: 35),
        Category(name: "Storage & shelving", resalePercent: 28),
        Category(name: "Kitchen", resalePercent: 25),
        Category(name: "Home & decor", resalePercent: 22),
        Category(name: "Lighting", resalePercent: 25),
        Category(name: "Holiday decor", resalePercent: 25),
        Category(name: "Kids & baby", resalePercent: 30),
        Category(name: "Musical instruments", resalePercent: 45),
        Category(name: "Books & media", resalePercent: 15),
        Category(name: "Office", resalePercent: 25),
        Category(name: "Crafts & hobbies", resalePercent: 30),
        Category(name: "Pet supplies", resalePercent: 25),
        Category(name: "Collectibles", resalePercent: 55),
        Category(name: "Clothing", resalePercent: 15),
        Category(name: "Other", resalePercent: 28)
    ]
    public static let other = catalog.last!
}

public enum ItemCondition: String, CaseIterable, Codable, Identifiable, Sendable {
    case new = "New", likeNew = "Like new", good = "Good", fair = "Fair", poor = "Poor"
    public var id: String { rawValue }
    var percent: Int {
        switch self {
        case .new: return 160
        case .likeNew: return 130
        case .good: return 100
        case .fair: return 70
        case .poor: return 40
        }
    }
}

public enum PriceTier: String, CaseIterable, Codable, Identifiable, Sendable {
    case quick = "Quick sale", fair = "Fair", patient = "Patient"
    public var id: String { rawValue }
    var percent: Int {
        switch self {
        case .quick: return 82
        case .fair: return 100
        case .patient: return 118
        }
    }
}

public enum Pricing {
    // Port of src/1-core.js at 817a5ff. USD cents; Decimal avoids binary floating-point money.
    public static let maximumRetailCents: Int64 = 100_000_000
    private static func rounded(_ x: Decimal) -> Decimal {
        var input = x, output = Decimal()
        NSDecimalRound(&output, &input, 0, .plain)
        return output
    }
    private static func nice(_ dollars: Decimal) -> Int64 {
        guard dollars > 0 else { return 0 }
        let unit: Decimal = dollars < 25 ? 1 : (dollars < 100 ? 5 : 10)
        let amount = max(1, rounded(dollars / unit) * unit)
        return NSDecimalNumber(decimal: amount * 100).int64Value
    }
    public static func fair(retailCents: Int64, category: Category, condition: ItemCondition, premium: Bool) -> Int64 {
        guard (1...maximumRetailCents).contains(retailCents),
              (10...70).contains(category.resalePercent) else { return 0 }
        let retail = Decimal(retailCents) / 100
        let resale = retail * Decimal(category.resalePercent) / 100
        let adjusted = resale * Decimal(condition.percent) / 100 * Decimal(premium ? 120 : 100) / 100
        return nice(min(retail * 80 / 100, adjusted * 92 / 100))
    }
    public static func price(fairCents: Int64, tier: PriceTier) -> Int64 {
        guard fairCents > 0, fairCents <= maximumRetailCents else { return 0 }
        return nice(Decimal(fairCents) * Decimal(tier.percent) / 10_000)
    }
    public static func suggestedTier(otherActiveListings: Int, condition: ItemCondition, premium: Bool) -> PriceTier {
        if otherActiveListings >= 3 { return .quick }
        return condition == .new || condition == .likeNew || premium ? .patient : .fair
    }
    public static func parseRetail(_ text: String, locale: Locale = .current) -> Int64? {
        let value = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !value.isEmpty, let number = Decimal(string: value, locale: locale),
              number > 0, number <= Decimal(maximumRetailCents) / 100 else { return nil }
        // Reject partially parsed strings and excess precision.
        let separator = locale.decimalSeparator ?? "."
        let parts = value.components(separatedBy: separator)
        guard parts.count <= 2, parts.allSatisfy({ !$0.isEmpty && $0.allSatisfy(\.isASCII) && $0.allSatisfy(\.isNumber) }),
              parts.count == 1 || parts[1].count <= 2 else { return nil }
        let cents = number * 100
        guard rounded(cents) == cents else { return nil }
        return NSDecimalNumber(decimal: cents).int64Value
    }
    public static func display(_ cents: Int64) -> String {
        (Decimal(cents) / 100).formatted(.currency(code: "USD"))
    }
}
