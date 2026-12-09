import SwiftUI

struct ProfileView: View {
    var body: some View {
        List {
            Section("Marketplace") {
                LabeledContent("Region", value: "Evansville Tri-State")
                LabeledContent("Account", value: "Not connected")
            }
            Section("Privacy") {
                Text("Listing drafts and selected photos are saved only on this device. No data is sent to the marketplace.")
                Text("To remove a draft, swipe left on it in Sell and choose Delete.")
            }
            Section("About") {
                LabeledContent("Build", value: "Development 0.1")
            }
        }
        .navigationTitle("You")
        .navigationBarTitleDisplayMode(.inline)
    }
}
