import SwiftUI
import ClearoutCore

struct MarketplaceDetail: View {
    @Environment(MarketplaceStore.self) private var marketplace
    let listing: MarketListing
    @State private var selectedStart: Date
    @State private var busy = false
    @State private var reserved = false
    @State private var confirmingReservation = false
    @State private var error: String?
    @State private var notice: String?
    @State private var thread: MarketThread?

    init(listing: MarketListing) {
        self.listing = listing
        _selectedStart = State(initialValue: max(listing.pickupStart, Date().addingTimeInterval(300)))
    }

    private var earliest: Date { max(listing.pickupStart, .now) }
    private var latest: Date { listing.pickupEnd.addingTimeInterval(-1800) }
    private var canReserve: Bool {
        !reserved && marketplace.emailVerified && listing.sellerID != marketplace.userID
            && selectedStart >= earliest && selectedStart <= latest
    }

    var body: some View {
        List {
            Section {
                MarketplacePhoto(path: listing.photoPath)
                    .aspectRatio(1.2, contentMode: .fit)
                    .clipShape(RoundedRectangle(cornerRadius: 12))
                Text(Pricing.display(listing.priceCents)).font(.largeTitle.bold())
                Text(listing.title).font(.title2.weight(.semibold))
                LabeledContent("Category", value: listing.category)
                LabeledContent("Condition", value: listing.condition)
            }
            Section {
                LabeledContent("From", value: listing.pickupStart.formatted(date: .abbreviated, time: .shortened))
                LabeledContent("Until", value: listing.pickupEnd.formatted(date: .abbreviated, time: .shortened))
                if listing.sellerID == marketplace.userID {
                    Text("This is your listing.").foregroundStyle(.secondary)
                } else if !reserved && earliest <= latest {
                    DatePicker("Your pickup time", selection: $selectedStart, in: earliest...latest)
                    Button("Reserve a 30-minute pickup") { confirmingReservation = true }
                        .disabled(!canReserve || busy)
                    Button("Message seller") {
                        perform { thread = try await marketplace.openThread(listing: listing) }
                    }
                    .disabled(!marketplace.emailVerified || busy)
                } else if !reserved {
                    Text("This pickup window has ended.").foregroundStyle(.secondary)
                }
                if !marketplace.emailVerified {
                    Text("Verify your email in You before reserving or messaging.").font(.footnote).foregroundStyle(.secondary)
                }
                if busy { ProgressView("Working") }
                if let notice { Text(notice).foregroundStyle(.secondary) }
                if let error { Text(error).foregroundStyle(.red) }
            } header: {
                Text("Pickup window")
            } footer: {
                Text("Reservation availability is checked when you confirm. Arrange the meeting location in a message with the seller.")
            }
        }
        .navigationTitle("Listing")
        .navigationBarTitleDisplayMode(.inline)
        .confirmationDialog("Reserve this pickup?", isPresented: $confirmingReservation, titleVisibility: .visible) {
            Button("Confirm reservation") {
                perform {
                    try await marketplace.reserve(listing: listing, startsAt: selectedStart)
                    reserved = true
                    notice = "Pickup reserved. View the details in Pickups."
                }
            }
        } message: {
            Text("\(listing.title) · \(Pricing.display(listing.priceCents)) · \(selectedStart.formatted(date: .abbreviated, time: .shortened)). The pickup lasts 30 minutes.")
        }
        .sheet(item: $thread) { value in
            NavigationStack {
                ThreadView(thread: value)
                    .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Done") { thread = nil } } }
            }
        }
    }

    private func perform(_ action: @escaping @MainActor () async throws -> Void) {
        busy = true
        error = nil
        Task { @MainActor in
            defer { busy = false }
            do { try await action() }
            catch { self.error = error.localizedDescription }
        }
    }
}
