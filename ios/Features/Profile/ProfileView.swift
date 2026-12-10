import SwiftUI

struct ProfileView: View {
    @Environment(MarketplaceStore.self) private var marketplace
    @State private var error: String?
    @State private var confirmingSignOut = false

    var body: some View {
        List {
            Section("Marketplace") {
                LabeledContent("Region", value: "Evansville Tri-State")
                if let email = marketplace.email {
                    LabeledContent("Email", value: email)
                    LabeledContent("Verified", value: marketplace.emailVerified ? "Yes" : "No")
                    Button("Sign out", role: .destructive) { confirmingSignOut = true }
                } else if marketplace.configured {
                    NavigationLink("Sign in or create account") { AccountView() }
                } else {
                    Text("Firebase is not configured. Private drafts are available on this device.")
                        .foregroundStyle(.secondary)
                }
                if let error { Text(error).foregroundStyle(.red) }
            }
            if marketplace.userID != nil && !marketplace.emailVerified { EmailVerificationSection() }
            Section("Privacy") {
                Text("Private drafts and their photos stay on this device until you choose Publish. Published listing details and photos are stored in Firebase and are visible to signed-in marketplace members.")
                Text("Pickup details and messages are shared with the other participant. Sign out to remove this account’s marketplace data from the screen. Private drafts remain on this device.")
                Text("To remove a private draft, swipe left on it in Sell and choose Delete.")
            }
            Section("About") {
                LabeledContent("Build", value: "Development 0.2")
            }
        }
        .navigationTitle("You")
        .navigationBarTitleDisplayMode(.inline)
        .confirmationDialog("Sign out of Clearout?", isPresented: $confirmingSignOut, titleVisibility: .visible) {
            Button("Sign out", role: .destructive) {
                do { try marketplace.signOut() }
                catch { self.error = error.localizedDescription }
            }
        } message: {
            Text("Your private drafts will stay on this device.")
        }
    }
}
