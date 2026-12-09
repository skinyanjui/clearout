import SwiftUI
import PhotosUI
import ImageIO
import UniformTypeIdentifiers
import ClearoutCore

struct DraftEditor: View {
    @Environment(DraftStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    @State private var draft: ListingDraft
    @State private var retailText: String
    @State private var photo: PhotosPickerItem?
    @State private var photoLoading = false
    @State private var photoError: String?
    @State private var saveError: String?

    init(draft: ListingDraft) {
        _draft = State(initialValue: draft)
        _retailText = State(initialValue: draft.retailCents > 0
            ? (Decimal(draft.retailCents) / 100).formatted(.number.grouping(.never)) : "")
    }

    private var candidate: ListingDraft {
        var next = draft
        next.name = next.name.trimmingCharacters(in: .whitespacesAndNewlines)
        next.retailCents = Pricing.parseRetail(retailText) ?? 0
        return next
    }

    var body: some View {
        Form {
            Section("Photo") {
                if let data = draft.photoJPEG, let image = UIImage(data: data) {
                    Image(uiImage: image).resizable().scaledToFit()
                        .frame(maxHeight: 220)
                        .accessibilityLabel("Item photo")
                    Button("Remove photo", role: .destructive) { photo = nil; draft.photoJPEG = nil; photoError = nil }
                        .disabled(photoLoading)
                }
                PhotosPicker(selection: $photo, matching: .images) {
                    Label(draft.photoJPEG == nil ? "Choose photo" : "Replace photo", systemImage: "photo")
                }
                .disabled(photoLoading)
                if photoLoading { ProgressView("Preparing photo") }
                if let photoError { Text(photoError).foregroundStyle(.red) }
            }
            Section("Item") {
                TextField("Item name", text: $draft.name)
                Picker("Category", selection: $draft.category) {
                    ForEach(Category.catalog) { Text($0.name).tag($0) }
                }
                Picker("Condition", selection: $draft.condition) {
                    ForEach(ItemCondition.allCases) { Text($0.rawValue).tag($0) }
                }
                Toggle("Premium brand", isOn: $draft.premium)
                TextField("Original retail price (USD)", text: $retailText)
                    .keyboardType(.decimalPad)
                if !retailText.isEmpty && Pricing.parseRetail(retailText) == nil {
                    Text("Enter a positive price with no more than two decimal places.")
                        .font(.footnote).foregroundStyle(.red)
                }
            }
            Section("Suggested price") {
                Picker("Pricing", selection: $draft.tier) {
                    ForEach(PriceTier.allCases) { Text($0.rawValue).tag($0) }
                }
                LabeledContent("Estimate", value: candidate.suggestedPriceCents > 0 ? Pricing.display(candidate.suggestedPriceCents) : "—")
                Text("Based on original retail price, category, condition, brand and the Tri-State pricing factor. Not a guaranteed sale price.")
                    .font(.footnote).foregroundStyle(.secondary)
            }
            Section {
                Button("Save draft") {
                    do { try store.save(candidate); dismiss() }
                    catch { saveError = error.localizedDescription }
                }
                .disabled(!candidate.isValid || photoLoading || store.loadError != nil)
                if let saveError { Text(saveError).foregroundStyle(.red) }
            } footer: {
                Text("This draft is private and is not a live listing.")
            }
        }
        .navigationTitle("Listing draft")
        .navigationBarTitleDisplayMode(.inline)
        .task(id: photo) {
            guard let selection = photo else { return }
            photoLoading = true
            photoError = nil
            defer { if photo == selection { photoLoading = false } }
            do {
                guard let data = try await selection.loadTransferable(type: Data.self) else { throw PhotoError.invalid }
                let jpeg = try await Task.detached(priority: .userInitiated) { try Self.jpeg(from: data) }.value
                guard !Task.isCancelled, photo == selection else { return }
                draft.photoJPEG = jpeg
            } catch {
                guard !Task.isCancelled, photo == selection else { return }
                photoError = "Could not prepare that photo. Choose another image."
            }
        }
    }
    private enum PhotoError: Error { case invalid }
    nonisolated private static func jpeg(from data: Data) throws -> Data {
        guard let source = CGImageSourceCreateWithData(data as CFData, nil),
              let image = CGImageSourceCreateThumbnailAtIndex(source, 0, [
                kCGImageSourceCreateThumbnailFromImageAlways: true,
                kCGImageSourceCreateThumbnailWithTransform: true,
                kCGImageSourceThumbnailMaxPixelSize: 1200
              ] as CFDictionary) else { throw PhotoError.invalid }
        let result = NSMutableData()
        guard let destination = CGImageDestinationCreateWithData(result, UTType.jpeg.identifier as CFString, 1, nil)
        else { throw PhotoError.invalid }
        CGImageDestinationAddImage(destination, image, [kCGImageDestinationLossyCompressionQuality: 0.72] as CFDictionary)
        guard CGImageDestinationFinalize(destination), result.length <= 1_500_000 else { throw PhotoError.invalid }
        return result as Data
    }
}
