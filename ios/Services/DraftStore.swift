import Foundation
import Observation
import ClearoutCore

@MainActor
@Observable
final class DraftStore {
    private(set) var drafts: [ListingDraft] = []
    private(set) var loadError: String?
    private let fileManager = FileManager.default
    private let storageDirectory: URL?

    init(storageDirectory: URL? = nil) {
        self.storageDirectory = storageDirectory
        reload()
    }

    private func fileURL() throws -> URL {
        let directory: URL
        if let storageDirectory {
            directory = storageDirectory
        } else {
            let base = try fileManager.url(for: .applicationSupportDirectory, in: .userDomainMask,
                                           appropriateFor: nil, create: true)
            directory = base.appendingPathComponent("Clearout", isDirectory: true)
        }
        try fileManager.createDirectory(at: directory, withIntermediateDirectories: true)
        // Drafts are device-local; do not implicitly include photos in cloud backup.
        var local = directory
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        try local.setResourceValues(values)
        return directory.appendingPathComponent("drafts-v1.json")
    }

    func reload() {
        do {
            let url = try fileURL()
            if fileManager.fileExists(atPath: url.path) {
                drafts = try JSONDecoder().decode([ListingDraft].self, from: Data(contentsOf: url))
                    .sorted { $0.updatedAt > $1.updatedAt }
            } else { drafts = [] }
            loadError = nil
        } catch { loadError = "Drafts could not be loaded. Retry before making changes." }
    }

    func save(_ draft: ListingDraft) throws {
        guard draft.isValid else { throw StoreError.invalid }
        var next = drafts.filter { $0.id != draft.id }
        var updated = draft
        updated.updatedAt = .now
        next.insert(updated, at: 0)
        try persist(next)
    }

    func delete(_ id: UUID) throws {
        try persist(drafts.filter { $0.id != id })
    }

    private func persist(_ next: [ListingDraft]) throws {
        guard loadError == nil else { throw StoreError.unavailable }
        guard next.count <= 50 else { throw StoreError.limit }
        let data = try JSONEncoder().encode(next)
        try data.write(to: fileURL(), options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
        drafts = next
    }

    enum StoreError: LocalizedError {
        case invalid, unavailable, limit
        var errorDescription: String? {
            switch self {
            case .invalid: return "Check the item name, photo and retail price."
            case .unavailable: return "Draft storage is unavailable. Retry loading first."
            case .limit: return "This development build supports up to 50 local drafts. Delete an unused draft first."
            }
        }
    }
}
