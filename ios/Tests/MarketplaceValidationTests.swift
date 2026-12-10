import XCTest
@testable import ClearoutCore

final class MarketplaceValidationTests: XCTestCase {
    private let now = Date(timeIntervalSince1970: 1_800_000_000)

    func testAvailabilityBounds() {
        let start = now.addingTimeInterval(3600)
        XCTAssertTrue(MarketplaceValidation.validWindow(start: start, end: start.addingTimeInterval(1800), now: now))
        XCTAssertFalse(MarketplaceValidation.validWindow(start: now, end: now.addingTimeInterval(1800), now: now))
        XCTAssertFalse(MarketplaceValidation.validWindow(start: start, end: start.addingTimeInterval(1799), now: now))
        XCTAssertTrue(MarketplaceValidation.validWindow(start: start, end: start.addingTimeInterval(86400), now: now))
        XCTAssertFalse(MarketplaceValidation.validWindow(start: start, end: start.addingTimeInterval(86401), now: now))
        XCTAssertTrue(MarketplaceValidation.validWindow(start: now.addingTimeInterval(90 * 86400), end: now.addingTimeInterval(91 * 86400), now: now))
        XCTAssertFalse(MarketplaceValidation.validWindow(start: now.addingTimeInterval(90 * 86400 + 1), end: now.addingTimeInterval(91 * 86400 + 1), now: now))
    }

    func testReservationMustFitWholeThirtyMinutes() {
        let start = now.addingTimeInterval(3600)
        let end = start.addingTimeInterval(3600)
        XCTAssertTrue(MarketplaceValidation.validReservation(start: start, windowStart: start, windowEnd: end, now: now))
        XCTAssertTrue(MarketplaceValidation.validReservation(start: end.addingTimeInterval(-1800), windowStart: start, windowEnd: end, now: now))
        XCTAssertFalse(MarketplaceValidation.validReservation(start: end.addingTimeInterval(-1799), windowStart: start, windowEnd: end, now: now))
        XCTAssertFalse(MarketplaceValidation.validReservation(start: start.addingTimeInterval(-1), windowStart: start, windowEnd: end, now: now))
        XCTAssertFalse(MarketplaceValidation.validReservation(start: now, windowStart: now, windowEnd: end, now: now))
    }

    func testMessageTrimmingAndLimits() {
        XCTAssertNil(MarketplaceValidation.message(" \n\t"))
        XCTAssertEqual(MarketplaceValidation.message("  Can I pick up today?\n"), "Can I pick up today?")
        XCTAssertEqual(MarketplaceValidation.message(String(repeating: "a", count: 2000))?.count, 2000)
        XCTAssertNil(MarketplaceValidation.message(String(repeating: "a", count: 2001)))
    }
}
