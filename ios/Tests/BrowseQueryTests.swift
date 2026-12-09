import XCTest
@testable import ClearoutCore

final class BrowseQueryTests: XCTestCase {
    let tools = Category.catalog.first { $0.name == "Tools" }!
    let furniture = Category.catalog.first { $0.name == "Furniture" }!
    func testSearchAndCategory() {
        let drill = ListingDraft(name: "Cordless drill", category: tools, retailCents: 12_000)
        let table = ListingDraft(name: "Oak table", category: furniture, retailCents: 20_000)
        XCTAssertEqual(BrowseQuery(text: "  DRILL tools ").apply(to: [table, drill]), [drill])
        XCTAssertEqual(BrowseQuery(category: furniture).apply(to: [table, drill]), [table])
        XCTAssertTrue(BrowseQuery(text: "drill", category: furniture).apply(to: [table, drill]).isEmpty)
    }
    func testPriceAndDateSorting() {
        let a = ListingDraft(name: "Drill", category: tools, retailCents: 10_000, updatedAt: Date(timeIntervalSince1970: 1))
        let b = ListingDraft(name: "Saw", category: tools, retailCents: 20_000, updatedAt: Date(timeIntervalSince1970: 2))
        XCTAssertEqual(BrowseQuery().apply(to: [a, b]), [b, a])
        XCTAssertEqual(BrowseQuery(sort: .priceLow).apply(to: [b, a]), [a, b])
        XCTAssertEqual(BrowseQuery(sort: .priceHigh).apply(to: [a, b]), [b, a])
    }
    func testStableTies() {
        let date = Date(timeIntervalSince1970: 1)
        let a = ListingDraft(id: UUID(uuidString: "00000000-0000-0000-0000-000000000001")!, name: "A", updatedAt: date)
        let b = ListingDraft(id: UUID(uuidString: "00000000-0000-0000-0000-000000000002")!, name: "B", updatedAt: date)
        XCTAssertEqual(BrowseQuery().apply(to: [b, a]), [a, b])
    }
}
