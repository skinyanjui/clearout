import SwiftUI
import ClearoutCore

struct PublishDraftView: View {
    @Environment(MarketplaceStore.self) private var marketplace
    let draft: ListingDraft
    @State private var pickupStart = Date().addingTimeInterval(3600)
    @State private var pickupEnd = Date().addingTimeInterval(10800)
    @State private var busy = false
    @State private var published = false
    @State private var confirming = false
    @State private var error: String?

    private var validWindow: Bool {
        MarketplaceValidation.validWindow(start: pickupStart, end: pickupEnd)
    }

    var body: some View {
        MarketplaceGate {
            Form {
                Section("Listing") {
                    Text(draft.name)
                    LabeledContent("Price", value: Pricing.display(draft.suggestedPriceCents))
                    LabeledContent("Category", value: draft.category.name)
                    LabeledContent("Condition", value: draft.condition.rawValue)
                }
                Section("When can the buyer pick up?") {
                    DatePicker("Window starts", selection: $pickupStart, in: Date()...Date().addingTimeInterval(90 * 86400 - 1800))
                    DatePicker("Window ends", selection: $pickupEnd, in: pickupStart.addingTimeInterval(1800)...min(pickupStart.addingTimeInterval(86400), Date().addingTimeInterval(90 * 86400)))
                    Text("Offer a window of 30 minutes to 24 hours. The buyer will reserve one 30-minute pickup within it. Times use your device’s time zone.")
                        .font(.footnote).foregroundStyle(.secondary)
                }
                if !marketplace.emailVerified { EmailVerificationSection() }
                Section {
                    Button(published ? "Published" : "Publish listing") { confirming = true }
                        .disabled(!draft.isValid || !validWindow || !marketplace.emailVerified || busy || published)
                        .accessibilityIdentifier("listing.publish")
                    if busy { ProgressView("Publishing listing") }
                    if published {
                        Label("Your listing is live in Browse.", systemImage: "checkmark.circle")
                            .foregroundStyle(.green)
                    }
                    if let error { Text(error).foregroundStyle(.red) }
                } footer: {
                    Text("Publishing shares the item details, selected photo, price and pickup window with marketplace members. Your private draft stays on this device. The price estimate is not a guaranteed sale price.")
                }
            }
            .disabled(busy || published)
            .onChange(of: pickupStart) { _, start in
                pickupEnd = min(max(pickupEnd, start.addingTimeInterval(1800)), min(start.addingTimeInterval(86400), Date().addingTimeInterval(90 * 86400)))
            }
        }
        .navigationTitle("Publish listing")
        .navigationBarTitleDisplayMode(.inline)
        .confirmationDialog("Publish this listing?", isPresented: $confirming, titleVisibility: .visible) {
            Button("Publish") {
                busy = true
                error = nil
                Task { @MainActor in
                    defer { busy = false }
                    do {
                        try await marketplace.publish(draft: draft, pickupStart: pickupStart, pickupEnd: pickupEnd)
                        published = true
                    } catch { self.error = error.localizedDescription }
                }
            }
        } message: {
            Text("\(draft.name) will be listed for \(Pricing.display(draft.suggestedPriceCents)).")
        }
    }
}
