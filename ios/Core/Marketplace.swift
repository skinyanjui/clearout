import Foundation

public struct MarketListing: Identifiable, Equatable, Sendable {
    public let id: String
    public let title: String
    public let category: String
    public let condition: String
    public let priceCents: Int64
    public let sellerID: String
    public let photoPath: String?
    public let createdAt: Date
    public let status: String
    public let pickupStart: Date
    public let pickupEnd: Date

    public init(id: String, title: String, category: String, condition: String, priceCents: Int64,
                sellerID: String, photoPath: String?, createdAt: Date, status: String,
                pickupStart: Date, pickupEnd: Date) {
        self.id = id; self.title = title; self.category = category; self.condition = condition
        self.priceCents = priceCents; self.sellerID = sellerID; self.photoPath = photoPath
        self.createdAt = createdAt; self.status = status; self.pickupStart = pickupStart; self.pickupEnd = pickupEnd
    }
}

public struct MarketPickup: Identifiable, Equatable, Sendable {
    public let id: String
    public let listingID: String
    public let listingTitle: String
    public let sellerID: String
    public let buyerID: String
    public let startsAt: Date
    public let endsAt: Date
    public let status: String

    public init(id: String, listingID: String, listingTitle: String, sellerID: String, buyerID: String,
                startsAt: Date, endsAt: Date, status: String) {
        self.id = id; self.listingID = listingID; self.listingTitle = listingTitle
        self.sellerID = sellerID; self.buyerID = buyerID
        self.startsAt = startsAt; self.endsAt = endsAt; self.status = status
    }
}

public struct MarketThread: Identifiable, Equatable, Sendable {
    public let id: String
    public let listingID: String
    public let listingTitle: String
    public let sellerID: String
    public let buyerID: String
    public let participants: [String]
    public let createdAt: Date

    public init(id: String, listingID: String, listingTitle: String, sellerID: String, buyerID: String,
                participants: [String], createdAt: Date) {
        self.id = id; self.listingID = listingID; self.listingTitle = listingTitle
        self.sellerID = sellerID; self.buyerID = buyerID
        self.participants = participants; self.createdAt = createdAt
    }
}

public struct MarketMessage: Identifiable, Equatable, Sendable {
    public let id: String
    public let body: String
    public let senderID: String
    public let createdAt: Date

    public init(id: String, body: String, senderID: String, createdAt: Date) {
        self.id = id; self.body = body; self.senderID = senderID; self.createdAt = createdAt
    }
}

public enum MarketplaceValidation {
    public static let pickupDuration: TimeInterval = 30 * 60
    public static let maximumHorizon: TimeInterval = 90 * 24 * 60 * 60

    public static func validWindow(start: Date, end: Date, now: Date = .now) -> Bool {
        start > now && end.timeIntervalSince(start) >= pickupDuration
            && end.timeIntervalSince(start) <= 24 * 60 * 60
            && start.timeIntervalSince(now) <= maximumHorizon
    }

    public static func validReservation(start: Date, windowStart: Date, windowEnd: Date, now: Date = .now) -> Bool {
        start > now && start >= windowStart && start.addingTimeInterval(pickupDuration) <= windowEnd
    }

    public static func message(_ input: String) -> String? {
        let text = input.trimmingCharacters(in: .whitespacesAndNewlines)
        return !text.isEmpty && text.count <= 2_000 ? text : nil
    }
}
