import SwiftUI
import PhotosUI
import UIKit
import AVFoundation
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
    @State private var cameraPresented = false
    @State private var cameraChecking = false
    @State private var source: PhotoSource?
    @State private var requestID: UUID?
    @State private var suggestedName: String?
    private enum PhotoSource { case library(PhotosPickerItem), camera(Data) }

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
                    Button("Remove photo", role: .destructive) { photo = nil; source = nil; requestID = nil; draft.photoJPEG = nil; photoError = nil; suggestedName = nil }
                        .disabled(photoLoading)
                }
                if UIImagePickerController.isSourceTypeAvailable(.camera) {
                    Button { Task { await openCamera() } } label: {
                        Label("Take photo", systemImage: "camera")
                    }
                    .disabled(photoLoading || cameraChecking)
                }
                PhotosPicker(selection: $photo, matching: .images) {
                    Label(draft.photoJPEG == nil ? "Choose photo" : "Replace photo", systemImage: "photo")
                }
                .disabled(photoLoading || cameraChecking)
                if cameraChecking { ProgressView("Checking camera access") }
                if photoLoading { ProgressView("Preparing photo") }
                if let photoError { Text(photoError).foregroundStyle(.red) }
            }
            Section("Item") {
                TextField("Item name", text: $draft.name)
                    .accessibilityIdentifier("draft.name")
                if let suggestedName {
                    Button("Use suggested name: " + suggestedName) {
                        draft.name = suggestedName
                        self.suggestedName = nil
                    }
                    Text("On-device recognition may be wrong. Confirm the item yourself.")
                        .font(.footnote).foregroundStyle(.secondary)
                }
                Picker("Category", selection: $draft.category) {
                    ForEach(ClearoutCore.Category.catalog) { Text($0.name).tag($0) }
                }
                Picker("Condition", selection: $draft.condition) {
                    ForEach(ItemCondition.allCases) { Text($0.rawValue).tag($0) }
                }
                Toggle("Premium brand", isOn: $draft.premium)
                TextField("Original retail price (USD)", text: $retailText)
                    .keyboardType(.decimalPad)
                    .accessibilityIdentifier("draft.retail")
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
                .disabled(!candidate.isValid || photoLoading || cameraChecking || store.loadError != nil)
                .accessibilityIdentifier("draft.save")
                if let saveError { Text(saveError).foregroundStyle(.red) }
            } footer: {
                Text("This draft is private and is not a live listing.")
            }
        }
        .navigationTitle("Listing draft")
        .navigationBarTitleDisplayMode(.inline)
        .onChange(of: photo) { _, selection in
            guard let selection else { return }
            begin(.library(selection))
        }
        .fullScreenCover(isPresented: $cameraPresented) {
            CameraCapture { data in
                cameraPresented = false
                if let data { begin(.camera(data)) }
            }
            .ignoresSafeArea()
        }
        .task(id: requestID) {
            guard let id = requestID, let source else { return }
            defer { if requestID == id { photoLoading = false } }
            do {
                let data: Data
                switch source {
                case .library(let selection):
                    guard let loaded = try await selection.loadTransferable(type: Data.self) else { throw PhotoPreparation.Failure.invalid }
                    data = loaded
                case .camera(let captured): data = captured
                }
                let result = try await Task.detached(priority: .userInitiated) {
                    try PhotoPreparation.prepare(data)
                }.value
                guard !Task.isCancelled, requestID == id else { return }
                draft.photoJPEG = result.jpeg
                suggestedName = result.suggestedName
            } catch {
                guard !Task.isCancelled, requestID == id else { return }
                photoError = "Could not prepare that photo. Choose another image."
            }
            if requestID == id { self.source = nil }
        }
    }

    private func begin(_ newSource: PhotoSource) {
        photoLoading = true
        photoError = nil
        suggestedName = nil
        source = newSource
        requestID = UUID()
    }

    @MainActor private func openCamera() async {
        guard !cameraChecking, !photoLoading else { return }
        cameraChecking = true
        defer { cameraChecking = false }
        photoError = nil
        let status = AVCaptureDevice.authorizationStatus(for: .video)
        let allowed: Bool
        switch status {
        case .authorized: allowed = true
        case .notDetermined: allowed = await AVCaptureDevice.requestAccess(for: .video)
        default: allowed = false
        }
        if allowed && UIImagePickerController.isSourceTypeAvailable(.camera) {
            cameraPresented = true
        } else {
            photoError = "Camera access is unavailable. Enable it in Settings or choose a photo from your library."
        }
    }
}
