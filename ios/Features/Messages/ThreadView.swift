import SwiftUI
import ClearoutCore

struct ThreadView: View {
    @Environment(MarketplaceStore.self) private var marketplace
    let thread: MarketThread
    @State private var messages: [MarketMessage] = []
    @State private var text = ""
    @State private var loading = false
    @State private var sending = false
    @State private var error: String?

    private var trimmedText: String { text.trimmingCharacters(in: .whitespacesAndNewlines) }

    var body: some View {
        VStack(spacing: 0) {
            List {
                Section {
                    Text(thread.listingTitle).font(.headline)
                    Text("Messages are shared only with the other participant. Pull down to refresh.")
                        .font(.footnote).foregroundStyle(.secondary)
                }
                if messages.isEmpty && !loading {
                    Text("No messages yet").foregroundStyle(.secondary)
                }
                ForEach(messages) { message in
                    VStack(alignment: .leading, spacing: 5) {
                        Text(message.senderID == marketplace.userID ? "You" : "Other member")
                            .font(.caption).foregroundStyle(.secondary)
                        Text(message.body).textSelection(.enabled)
                        Text(message.createdAt.formatted(date: .abbreviated, time: .shortened))
                            .font(.caption2).foregroundStyle(.secondary)
                    }
                    .frame(maxWidth: .infinity, alignment: message.senderID == marketplace.userID ? .trailing : .leading)
                    .accessibilityElement(children: .combine)
                }
                if loading { ProgressView("Loading messages") }
                if let error { Text(error).foregroundStyle(.red) }
            }
            .refreshable { await reload() }
            if !marketplace.emailVerified {
                Text("Verify your email in You before sending messages.")
                    .font(.footnote).foregroundStyle(.secondary).padding()
            }
            HStack(alignment: .bottom) {
                TextField("Message", text: $text, axis: .vertical)
                    .lineLimit(1...5)
                    .textFieldStyle(.roundedBorder)
                    .accessibilityIdentifier("message.body")
                Button {
                    sending = true
                    error = nil
                    let body = trimmedText
                    Task { @MainActor in
                        defer { sending = false }
                        do {
                            try await marketplace.send(text: body, thread: thread)
                            text = ""
                            await reload()
                        } catch { self.error = error.localizedDescription }
                    }
                } label: {
                    if sending { ProgressView() } else { Label("Send", systemImage: "arrow.up.circle.fill").labelStyle(.iconOnly).font(.title2) }
                }
                .disabled(sending || !marketplace.emailVerified || trimmedText.isEmpty || trimmedText.count > 2000)
                .accessibilityIdentifier("message.send")
            }
            .padding()
            if trimmedText.count > 2000 {
                Text("Messages can contain up to 2,000 characters.").font(.footnote).foregroundStyle(.red).padding(.horizontal)
            }
        }
        .navigationTitle("Conversation")
        .navigationBarTitleDisplayMode(.inline)
        .task(id: thread.id) { await reload() }
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button { Task { await reload() } } label: { Label("Refresh", systemImage: "arrow.clockwise") }
                    .disabled(loading)
            }
        }
    }

    @MainActor private func reload() async {
        guard !loading else { return }
        loading = true
        error = nil
        let account = marketplace.userID
        defer { loading = false }
        do {
            let result = try await marketplace.messages(thread: thread)
            guard !Task.isCancelled, account == marketplace.userID else { return }
            messages = result
        } catch {
            if !Task.isCancelled && account == marketplace.userID { self.error = error.localizedDescription }
        }
    }
}
