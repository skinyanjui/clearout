import XCTest
@testable import ClearoutCore

final class PricingTests: XCTestCase {
    let tools = Category.catalog.first { $0.name == "Tools" }!
    func testWebPricingParity() {
        XCTAssertEqual(Pricing.fair(retailCents: 10_000, category: tools, condition: .good, premium: false), 4_000)
        XCTAssertEqual(Pricing.fair(retailCents: 10_000, category: tools, condition: .new, premium: true), 8_000)
        XCTAssertEqual(Pricing.price(fairCents: 4_000, tier: .quick), 3_500)
        XCTAssertEqual(Pricing.price(fairCents: 4_000, tier: .patient), 4_500)
        XCTAssertEqual(Pricing.fair(retailCents: 0, category: tools, condition: .good, premium: false), 0)
        XCTAssertEqual(Pricing.price(fairCents: 0, tier: .quick), 0)
    }
    func testTierSelection() {
        XCTAssertEqual(Pricing.suggestedTier(otherActiveListings: 3, condition: .new, premium: true), .quick)
        XCTAssertEqual(Pricing.suggestedTier(otherActiveListings: 0, condition: .new, premium: false), .patient)
        XCTAssertEqual(Pricing.suggestedTier(otherActiveListings: 0, condition: .good, premium: false), .fair)
    }
    func testInput() {
        let us = Locale(identifier: "en_US")
        XCTAssertEqual(Pricing.parseRetail("100.25", locale: us), 10_025)
        for invalid in ["", "-1", "0", "1.001", "12abc", "1e2", "1000001"] {
            XCTAssertNil(Pricing.parseRetail(invalid, locale: us))
        }
        XCTAssertEqual(Pricing.parseRetail("12,50", locale: Locale(identifier: "de_DE")), 1_250)
    }
    func testDraftValidationAndRoundTrip() throws {
        var draft = ListingDraft(name: "Drill", category: tools, retailCents: 10_000)
        XCTAssertTrue(draft.isValid)
        XCTAssertEqual(try JSONDecoder().decode(ListingDraft.self, from: JSONEncoder().encode(draft)), draft)
        draft.name = " "
        XCTAssertFalse(draft.isValid)
    }
}
