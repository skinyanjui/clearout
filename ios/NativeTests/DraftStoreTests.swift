import XCTest
import ClearoutCore
@testable import Clearout

final class DraftStoreTests: XCTestCase {
    private var directories: [URL] = []

    override func tearDownWithError() throws {
        for directory in directories {
            if FileManager.default.fileExists(atPath: directory.path) {
                try FileManager.default.removeItem(at: directory)
            }
        }
        directories = []
        try super.tearDownWithError()
    }

    private func directory() -> URL {
        let url = FileManager.default.temporaryDirectory
            .appendingPathComponent("ClearoutTests-" + UUID().uuidString, isDirectory: true)
        directories.append(url)
        return url
    }

    @MainActor
    func testSaveUpdateDeleteAndReloadPreserveIdentity() throws {
        let url = directory()
        let store = DraftStore(storageDirectory: url)
        XCTAssertNil(store.loadError)
        var draft = ListingDraft(name: "Drill", retailCents: 10_000)
        try store.save(draft)
        XCTAssertEqual(store.drafts.count, 1)
        XCTAssertEqual(store.drafts.first?.id, draft.id)
        XCTAssertEqual(DraftStore(storageDirectory: url).drafts, store.drafts)

        draft.name = "Cordless drill"
        try store.save(draft)
        XCTAssertEqual(store.drafts.count, 1, "Editing replaces the same draft")
        let reloaded = DraftStore(storageDirectory: url)
        XCTAssertEqual(reloaded.drafts.first?.name, "Cordless drill")
        try reloaded.delete(draft.id)
        XCTAssertTrue(DraftStore(storageDirectory: url).drafts.isEmpty)
    }

    @MainActor
    func testCorruptReadBlocksSaveAndDeleteWithoutOverwritingFile() throws {
        let url = directory()
        try FileManager.default.createDirectory(at: url, withIntermediateDirectories: true)
        let file = url.appendingPathComponent("drafts-v1.json")
        let corrupt = Data("unreadable existing drafts".utf8)
        try corrupt.write(to: file)
        let store = DraftStore(storageDirectory: url)
        XCTAssertNotNil(store.loadError)
        XCTAssertThrowsError(try store.save(ListingDraft(name: "Drill", retailCents: 10_000))) { error in
            guard let storeError = error as? DraftStore.StoreError, case .unavailable = storeError else { return XCTFail("Unexpected error: \(error)") }
        }
        XCTAssertThrowsError(try store.delete(UUID()))
        XCTAssertEqual(try Data(contentsOf: file), corrupt)

        try JSONEncoder().encode([ListingDraft]()).write(to: file)
        store.reload()
        XCTAssertNil(store.loadError)
        try store.save(ListingDraft(name: "Recovered drill", retailCents: 10_000))
        XCTAssertEqual(DraftStore(storageDirectory: url).drafts.count, 1)
    }

    @MainActor
    func testDraftLimitAllowsEditingButRejectsAdditionalDraftWithoutDataLoss() throws {
        let url = directory()
        let store = DraftStore(storageDirectory: url)
        for number in 1...50 {
            try store.save(ListingDraft(name: "Item \(number)", retailCents: 10_000))
        }
        let file = url.appendingPathComponent("drafts-v1.json")
        let before = try Data(contentsOf: file)
        XCTAssertThrowsError(try store.save(ListingDraft(name: "Overflow", retailCents: 10_000))) { error in
            guard let storeError = error as? DraftStore.StoreError, case .limit = storeError else { return XCTFail("Unexpected error: \(error)") }
        }
        XCTAssertEqual(store.drafts.count, 50)
        XCTAssertEqual(try Data(contentsOf: file), before)
        var existing = try XCTUnwrap(store.drafts.first)
        existing.name = "Edited at capacity"
        try store.save(existing)
        XCTAssertEqual(store.drafts.count, 50)
        XCTAssertEqual(DraftStore(storageDirectory: url).drafts.first?.name, "Edited at capacity")
    }

    @MainActor
    func testOversizedPhotoIsRejectedBeforePersistence() throws {
        let url = directory()
        let store = DraftStore(storageDirectory: url)
        let draft = ListingDraft(name: "Drill", retailCents: 10_000,
                                 photoJPEG: Data(repeating: 0, count: 1_500_001))
        XCTAssertThrowsError(try store.save(draft)) { error in
            guard let storeError = error as? DraftStore.StoreError, case .invalid = storeError else { return XCTFail("Unexpected error: \(error)") }
        }
        XCTAssertTrue(store.drafts.isEmpty)
        XCTAssertFalse(FileManager.default.fileExists(atPath: url.appendingPathComponent("drafts-v1.json").path))
    }
}
