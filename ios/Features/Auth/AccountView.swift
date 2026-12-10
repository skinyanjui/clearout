import SwiftUI

struct MarketplaceGate<Content: View>: View {
    @Environment(MarketplaceStore.self) private var marketplace
    let content: () -> Content

    init(@ViewBuilder content: @escaping () -> Content) { self.content = content }

    var body: some View {
        if !marketplace.configured {
            ContentUnavailableView {
                Label("Marketplace not configured", systemImage: "network.slash")
            } description: {
                Text("Live listings need a Firebase project connection. You can create and edit private drafts in Sell.")
            }
        } else if marketplace.userID == nil {
            AccountView()
        } else {
            content()
        }
    }
}

struct AccountView: View {
    @Environment(MarketplaceStore.self) private var marketplace
    @State private var registering = false
    @State private var email = ""
    @State private var password = ""
    @State private var busy = false
    @State private var error: String?
    @State private var notice: String?

    var body: some View {
        Form {
            Section {
                Picker("Account action", selection: $registering) {
                    Text("Sign in").tag(false)
                    Text("Create account").tag(true)
                }
                .pickerStyle(.segmented)
                TextField("Email", text: $email)
                    .textContentType(.emailAddress)
                    .keyboardType(.emailAddress)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .accessibilityIdentifier("account.email")
                SecureField("Password", text: $password)
                    .textContentType(registering ? .newPassword : .password)
                    .accessibilityIdentifier("account.password")
                Button(registering ? "Create account" : "Sign in") {
                    perform {
                        if registering {
                            try await marketplace.signUp(email: email.trimmingCharacters(in: .whitespacesAndNewlines), password: password)
                        } else {
                            try await marketplace.signIn(email: email.trimmingCharacters(in: .whitespacesAndNewlines), password: password)
                        }
                        password = ""
                    }
                }
                .disabled(busy || email.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || password.isEmpty)
                .accessibilityIdentifier("account.submit")
                if busy { ProgressView("Connecting") }
            } footer: {
                Text("An account is required for live listings. Verify your email before publishing, reserving a pickup or sending messages.")
            }
            Section {
                Button("Reset password") {
                    perform {
                        try await marketplace.resetPassword(email: email.trimmingCharacters(in: .whitespacesAndNewlines))
                        notice = "If that account exists, a password reset email will be sent."
                    }
                }
                .disabled(busy || email.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                if let notice { Text(notice).foregroundStyle(.secondary) }
                if let error { Text(error).foregroundStyle(.red).accessibilityIdentifier("account.error") }
            }
        }
        .navigationTitle("Your account")
        .navigationBarTitleDisplayMode(.inline)
        .disabled(busy)
    }

    private func perform(_ operation: @escaping @MainActor () async throws -> Void) {
        busy = true
        error = nil
        notice = nil
        Task { @MainActor in
            defer { busy = false }
            do { try await operation() }
            catch { self.error = error.localizedDescription }
        }
    }
}

struct EmailVerificationSection: View {
    @Environment(MarketplaceStore.self) private var marketplace
    @State private var busy = false
    @State private var feedback: String?

    var body: some View {
        Section("Verify your email") {
            Text("Verify your email to publish listings, reserve pickups and message other members.")
            Button("Send verification email") {
                run {
                    try await marketplace.sendVerification()
                    feedback = "Verification email sent. Follow the link, then check your verification below."
                }
            }
            Button("Check verification") { run { try await marketplace.refreshIdentity() } }
            if busy { ProgressView() }
            if let feedback { Text(feedback).font(.footnote).foregroundStyle(.secondary) }
        }
        .disabled(busy)
    }

    private func run(_ action: @escaping @MainActor () async throws -> Void) {
        busy = true
        feedback = nil
        Task { @MainActor in
            defer { busy = false }
            do { try await action() }
            catch { feedback = error.localizedDescription }
        }
    }
}
