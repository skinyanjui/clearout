import SwiftUI
import ClearoutCore

struct PickupsView: View {
    @Environment(MarketplaceStore.self) private var marketplace
    @State private var selected: MarketPickup?
    @State private var confirmingCancel = false
    @State private var busy = false
    @State private var error: String?
    @State private var thread: MarketThread?

    var body: some View {
        MarketplaceGate {
            List {
                if marketplace.pickups.isEmpty {
                    ContentUnavailableView("No pickups yet", systemImage: "calendar", description: Text("Reserve an item in Browse. Pickups for your own listings also appear here."))
                }
                if let serviceError = marketplace.error { Text(serviceError).foregroundStyle(.red) }
                ForEach(marketplace.pickups) { pickup in
                    Section {
                        Text(pickup.listingTitle).font(.headline)
                        Label(pickup.sellerID == marketplace.userID ? "A buyer is coming to you" : "You are picking up", systemImage: "person.2")
                        Text(pickup.startsAt.formatted(date: .abbreviated, time: .shortened))
                        Text("Until " + pickup.endsAt.formatted(date: .omitted, time: .shortened))
                            .foregroundStyle(.secondary)
                        Text(pickup.status == "confirmed" ? "Reserved" : "Cancelled")
                            .font(.subheadline).foregroundStyle(.secondary)
                        if pickup.status == "confirmed" {
                            if pickup.buyerID == marketplace.userID {
                                Button("Message seller") {
                                    busy = true
                                    error = nil
                                    Task { @MainActor in
                                        defer { busy = false }
                                        do { thread = try await marketplace.openThread(pickup: pickup) }
                                        catch { self.error = error.localizedDescription }
                                    }
                                }
                                .disabled(busy || !marketplace.emailVerified)
                                .accessibilityIdentifier("pickup.message." + pickup.id)
                            }
                            Button("Cancel pickup", role: .destructive) {
                                selected = pickup
                                confirmingCancel = true
                            }
                            .disabled(busy || !marketplace.emailVerified)
                        }
                    }
                }
                if busy { ProgressView("Updating pickup") }
                if let error { Text(error).foregroundStyle(.red) }
            }
            .refreshable { await marketplace.refresh() }
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { Task { await marketplace.refresh() } } label: { Label("Refresh", systemImage: "arrow.clockwise") }
                        .disabled(marketplace.loading)
                }
            }
        }
        .navigationTitle("Pickups")
        .navigationBarTitleDisplayMode(.inline)
        .confirmationDialog("Cancel this pickup?", isPresented: $confirmingCancel, titleVisibility: .visible) {
            Button("Cancel pickup", role: .destructive) {
                guard let pickup = selected else { return }
                busy = true
                error = nil
                Task { @MainActor in
                    defer { busy = false; selected = nil }
                    do { try await marketplace.cancel(pickup: pickup) }
                    catch { self.error = error.localizedDescription }
                }
            }
        } message: {
            Text("The listing will become available for another buyer to reserve.")
        }
        .sheet(item: $thread) { value in
            NavigationStack {
                ThreadView(thread: value)
                    .toolbar {
                        ToolbarItem(placement: .cancellationAction) {
                            Button("Done") { thread = nil }
                        }
                    }
            }
        }
    }
}
