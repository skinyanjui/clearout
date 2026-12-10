import Foundation
import Observation
import FirebaseAuth
import FirebaseFirestore
import FirebaseStorage
import ClearoutCore

@MainActor
@Observable
final class MarketplaceStore {
    let configured: Bool
    private(set) var userID: String?
    private(set) var email: String?
    private(set) var emailVerified = false
    private(set) var listings: [MarketListing] = []
    private(set) var pickups: [MarketPickup] = []
    private(set) var threads: [MarketThread] = []
    private(set) var loading = false
    private(set) var error: String?
    @ObservationIgnored private var authHandle: AuthStateDidChangeListenerHandle?
    @ObservationIgnored private var generation = 0
    @ObservationIgnored private var database: Firestore?

    init(configured: Bool) {
        self.configured = configured
        guard configured else { return }
        let db = Firestore.firestore()
        let settings = FirestoreSettings()
        // Server-authorized account reads; no persisted shared-device marketplace cache.
        settings.cacheSettings = MemoryCacheSettings()
        db.settings = settings
        database = db
        authHandle = Auth.auth().addStateDidChangeListener { [weak self] _, _ in
            Task { @MainActor [weak self] in
                self?.accept(Auth.auth().currentUser)
                await self?.refresh()
            }
        }
    }

    private func accept(_ user: User?) {
        if userID != user?.uid {
            generation += 1
            listings = []; pickups = []; threads = []; error = nil; loading = false
        }
        userID = user?.uid
        email = user?.email
        emailVerified = user?.isEmailVerified ?? false
    }

    private func auth() throws -> Auth {
        guard configured else { throw MarketplaceError.notConfigured }
        return Auth.auth()
    }

    private func session(verified: Bool = true) throws -> (Firestore, String, Int) {
        guard let db = database else { throw MarketplaceError.notConfigured }
        guard let userID, Auth.auth().currentUser?.uid == userID else { throw MarketplaceError.signIn }
        guard !verified || emailVerified else { throw MarketplaceError.verification }
        return (db, userID, generation)
    }

    private func check(_ token: Int) throws {
        guard generation == token, Auth.auth().currentUser?.uid == userID, userID != nil else {
            throw CancellationError()
        }
    }

    func signIn(email: String, password: String) async throws {
        let result = try await auth().signIn(withEmail: email.trimmingCharacters(in: .whitespacesAndNewlines), password: password)
        guard Auth.auth().currentUser?.uid == result.user.uid else { throw CancellationError() }
        accept(result.user)
        await refresh()
    }

    func signUp(email: String, password: String) async throws {
        let result = try await auth().createUser(withEmail: email.trimmingCharacters(in: .whitespacesAndNewlines), password: password)
        guard Auth.auth().currentUser?.uid == result.user.uid else { throw CancellationError() }
        accept(result.user)
        try await result.user.sendEmailVerification()
    }

    func resetPassword(email: String) async throws {
        try await auth().sendPasswordReset(withEmail: email.trimmingCharacters(in: .whitespacesAndNewlines))
    }

    func sendVerification() async throws {
        guard let user = try auth().currentUser else { throw MarketplaceError.signIn }
        try await user.sendEmailVerification()
    }

    func refreshIdentity() async throws {
        guard let user = try auth().currentUser else { throw MarketplaceError.signIn }
        let token = generation
        try await user.reload()
        try check(token)
        _ = try await user.getIDToken(forcingRefresh: true)
        try check(token)
        accept(user)
        await refresh()
    }

    func signOut() throws {
        try auth().signOut()
        accept(nil)
    }

    func refresh() async {
        guard let (db, uid, token) = try? session(verified: false) else { return }
        loading = true; error = nil
        defer { if generation == token { loading = false } }
        do {
            async let listingResult = db.collection("listings").whereField("status", isEqualTo: "available").limit(to: 100).getDocuments(source: .server)
            async let buyingResult = db.collection("pickups").whereField("buyerID", isEqualTo: uid).limit(to: 100).getDocuments(source: .server)
            async let sellingResult = db.collection("pickups").whereField("sellerID", isEqualTo: uid).limit(to: 100).getDocuments(source: .server)
            async let threadResult = db.collection("threads").whereField("participants", arrayContains: uid).limit(to: 100).getDocuments(source: .server)
            let (available, buying, selling, conversations) = try await (listingResult, buyingResult, sellingResult, threadResult)
            let decodedListings = try available.documents.map(Self.listing).sorted { $0.createdAt > $1.createdAt }
            let allPickups = try (buying.documents + selling.documents).map(Self.pickup)
            let decodedThreads = try conversations.documents.map(Self.thread).sorted { $0.createdAt > $1.createdAt }
            try check(token)
            listings = decodedListings
            pickups = Array(Dictionary(allPickups.map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first }).values)
                .sorted { $0.startsAt < $1.startsAt }
            threads = decodedThreads
        } catch is CancellationError {
            // A completed request from an old account must not update the new account.
        } catch {
            if generation == token { self.error = error.localizedDescription }
        }
    }

    func publish(draft: ListingDraft, pickupStart: Date, pickupEnd: Date) async throws {
        let (db, uid, token) = try session()
        guard draft.isValid, MarketplaceValidation.validWindow(start: pickupStart, end: pickupEnd) else {
            throw MarketplaceError.invalidListing
        }
        let id = draft.id.uuidString
        let ref = db.collection("listings").document(id)
        var photoPath = ""
        if let jpeg = draft.photoJPEG {
            photoPath = "listingPhotos/\(uid)/\(id).jpg"
            let metadata = StorageMetadata()
            metadata.contentType = "image/jpeg"
            _ = try await Storage.storage().reference(withPath: photoPath).putDataAsync(jpeg, metadata: metadata)
            try check(token)
        }
        let fields: [String: Any] = [
            "title": draft.name.trimmingCharacters(in: .whitespacesAndNewlines),
            "category": draft.category.name, "condition": draft.condition.rawValue,
            "priceCents": draft.suggestedPriceCents, "sellerID": uid, "photoPath": photoPath,
            "createdAt": FieldValue.serverTimestamp(), "status": "available",
            "pickupStart": Timestamp(date: pickupStart), "pickupEnd": Timestamp(date: pickupEnd)
        ]
        try await transaction(db) { tx in
            let existing = try tx.getDocument(ref)
            guard !existing.exists else { throw MarketplaceError.alreadyPublished }
            tx.setData(fields, forDocument: ref)
        }
        try check(token)
        await refresh()
    }

    func reserve(listing: MarketListing, startsAt: Date) async throws {
        let (db, uid, token) = try session()
        guard uid != listing.sellerID,
              MarketplaceValidation.validReservation(start: startsAt, windowStart: listing.pickupStart, windowEnd: listing.pickupEnd) else {
            throw MarketplaceError.invalidPickup
        }
        let listingRef = db.collection("listings").document(listing.id)
        let pickupRef = db.collection("pickups").document(listing.id)
        try await transaction(db) { tx in
            let fresh = try Self.listing(tx.getDocument(listingRef))
            guard fresh.status == "available", uid != fresh.sellerID,
                  MarketplaceValidation.validReservation(start: startsAt, windowStart: fresh.pickupStart, windowEnd: fresh.pickupEnd) else {
                throw MarketplaceError.unavailable
            }
            tx.setData([
                "listingID": fresh.id, "listingTitle": fresh.title,
                "sellerID": fresh.sellerID, "buyerID": uid,
                "startsAt": Timestamp(date: startsAt),
                "endsAt": Timestamp(date: startsAt.addingTimeInterval(MarketplaceValidation.pickupDuration)),
                "status": "confirmed"
            ], forDocument: pickupRef)
            tx.updateData(["status": "reserved"], forDocument: listingRef)
        }
        try check(token)
        await refresh()
    }

    func cancel(pickup: MarketPickup) async throws {
        let (db, uid, token) = try session()
        let ref = db.collection("pickups").document(pickup.id)
        let listingRef = db.collection("listings").document(pickup.listingID)
        try await transaction(db) { tx in
            let fresh = try Self.pickup(tx.getDocument(ref))
            guard fresh.status == "confirmed", fresh.buyerID == uid || fresh.sellerID == uid else {
                throw MarketplaceError.unavailable
            }
            tx.updateData(["status": "cancelled"], forDocument: ref)
            tx.updateData(["status": "available"], forDocument: listingRef)
        }
        try check(token)
        await refresh()
    }

    func openThread(listing: MarketListing) async throws -> MarketThread {
        let (db, uid, token) = try session()
        guard uid != listing.sellerID else { throw MarketplaceError.ownListing }
        let ref = db.collection("threads").document("\(listing.id)_\(uid)")
        try await transaction(db) { tx in
            let existing = try tx.getDocument(ref)
            if existing.exists { return }
            let fresh = try Self.listing(tx.getDocument(db.collection("listings").document(listing.id)))
            if fresh.status == "reserved" {
                let reservation = try Self.pickup(tx.getDocument(db.collection("pickups").document(listing.id)))
                guard reservation.status == "confirmed", reservation.buyerID == uid else {
                    throw MarketplaceError.unavailable
                }
            } else if fresh.status != "available" {
                throw MarketplaceError.unavailable
            }
            tx.setData([
                "listingID": fresh.id, "listingTitle": fresh.title,
                "sellerID": fresh.sellerID, "buyerID": uid,
                "participants": [fresh.sellerID, uid], "createdAt": FieldValue.serverTimestamp()
            ], forDocument: ref)
        }
        let value = try Self.thread(await ref.getDocument(source: .server))
        try check(token)
        await refresh()
        return value
    }

    func openThread(pickup: MarketPickup) async throws -> MarketThread {
        let (db, uid, token) = try session()
        guard pickup.buyerID == uid, pickup.status == "confirmed" else {
            throw MarketplaceError.unavailable
        }
        let snapshot = try await db.collection("listings").document(pickup.listingID).getDocument(source: .server)
        try check(token)
        return try await openThread(listing: Self.listing(snapshot))
    }

    func messages(thread: MarketThread) async throws -> [MarketMessage] {
        let (db, uid, token) = try session(verified: false)
        guard thread.participants.contains(uid) else { throw MarketplaceError.signIn }
        let result = try await db.collection("threads").document(thread.id).collection("messages")
            .order(by: "createdAt", descending: true).limit(to: 100).getDocuments(source: .server)
        let values = try result.documents.map(Self.message).reversed()
        try check(token)
        return Array(values)
    }

    func send(text: String, thread: MarketThread) async throws {
        let (db, uid, token) = try session()
        guard thread.participants.contains(uid), let body = MarketplaceValidation.message(text) else {
            throw MarketplaceError.invalidMessage
        }
        try await db.collection("threads").document(thread.id).collection("messages").addDocument(data: [
            "body": body, "senderID": uid, "createdAt": FieldValue.serverTimestamp()
        ])
        try check(token)
    }

    func photoData(path: String) async throws -> Data {
        let (_, _, token) = try session(verified: false)
        let data = try await Storage.storage().reference(withPath: path).data(maxSize: 1_500_000)
        try check(token)
        return data
    }

    private func transaction(_ db: Firestore, _ body: @escaping (Transaction) throws -> Void) async throws {
        try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<Void, Error>) in
            db.runTransaction({ tx, errorPointer -> Any? in
                do { try body(tx); return nil }
                catch { errorPointer?.pointee = error as NSError; return nil }
            }, completion: { _, error in
                if let error { continuation.resume(throwing: error) }
                else { continuation.resume() }
            })
        }
    }

    nonisolated private static func listing(_ document: DocumentSnapshot) throws -> MarketListing {
        guard let d = document.data(), let title = d["title"] as? String,
              let category = d["category"] as? String, let condition = d["condition"] as? String,
              let price = d["priceCents"] as? NSNumber, let seller = d["sellerID"] as? String,
              let photoPath = d["photoPath"] as? String, let created = d["createdAt"] as? Timestamp,
              let status = d["status"] as? String, let start = d["pickupStart"] as? Timestamp,
              let end = d["pickupEnd"] as? Timestamp else { throw MarketplaceError.invalidData }
        return MarketListing(id: document.documentID, title: title, category: category, condition: condition,
                             priceCents: price.int64Value, sellerID: seller, photoPath: photoPath.isEmpty ? nil : photoPath,
                             createdAt: created.dateValue(), status: status, pickupStart: start.dateValue(), pickupEnd: end.dateValue())
    }

    nonisolated private static func pickup(_ document: DocumentSnapshot) throws -> MarketPickup {
        guard let d = document.data(), let listingID = d["listingID"] as? String,
              let title = d["listingTitle"] as? String, let seller = d["sellerID"] as? String,
              let buyer = d["buyerID"] as? String, let start = d["startsAt"] as? Timestamp,
              let end = d["endsAt"] as? Timestamp, let status = d["status"] as? String else {
            throw MarketplaceError.invalidData
        }
        return MarketPickup(id: document.documentID, listingID: listingID, listingTitle: title,
                            sellerID: seller, buyerID: buyer, startsAt: start.dateValue(), endsAt: end.dateValue(), status: status)
    }

    nonisolated private static func thread(_ document: DocumentSnapshot) throws -> MarketThread {
        guard let d = document.data(), let listingID = d["listingID"] as? String,
              let title = d["listingTitle"] as? String, let seller = d["sellerID"] as? String,
              let buyer = d["buyerID"] as? String, let participants = d["participants"] as? [String],
              let created = d["createdAt"] as? Timestamp else { throw MarketplaceError.invalidData }
        return MarketThread(id: document.documentID, listingID: listingID, listingTitle: title,
                            sellerID: seller, buyerID: buyer, participants: participants, createdAt: created.dateValue())
    }

    nonisolated private static func message(_ document: DocumentSnapshot) throws -> MarketMessage {
        guard let d = document.data(), let body = d["body"] as? String,
              let sender = d["senderID"] as? String, let created = d["createdAt"] as? Timestamp else {
            throw MarketplaceError.invalidData
        }
        return MarketMessage(id: document.documentID, body: body, senderID: sender, createdAt: created.dateValue())
    }
}

enum MarketplaceError: LocalizedError {
    case notConfigured, signIn, verification, invalidListing, invalidPickup, unavailable
    case ownListing, invalidMessage, invalidData, alreadyPublished

    var errorDescription: String? {
        switch self {
        case .notConfigured: return "Connect a Firebase project before using the live marketplace."
        case .signIn: return "Sign in to use the marketplace."
        case .verification: return "Verify your email, then refresh your account before making changes."
        case .invalidListing: return "Check the draft and choose a future pickup window between 30 minutes and 24 hours, within the next 90 days."
        case .invalidPickup: return "Choose a future 30-minute pickup within the seller's available window."
        case .unavailable: return "This listing or pickup changed. Refresh and try again."
        case .ownListing: return "You cannot message yourself about your own listing."
        case .invalidMessage: return "Enter a message between 1 and 2,000 characters."
        case .invalidData: return "The marketplace returned unreadable data. Try refreshing."
        case .alreadyPublished: return "This draft is already published."
        }
    }
}
