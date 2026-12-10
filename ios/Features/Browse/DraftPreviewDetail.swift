import SwiftUI
import ClearoutCore

struct DraftPreviewDetail: View {
    @Environment(DraftStore.self) private var store
    let id: UUID
    var body: some View {
        Group {
            if let draft = store.drafts.first(where: { $0.id == id }) {
                ScrollView {
                    VStack(alignment: .leading, spacing: 16) {
                        ListingImage(data: draft.photoJPEG)
                            .aspectRatio(1.2, contentMode: .fit)
                            .clipShape(RoundedRectangle(cornerRadius: 14))
                            .accessibilityLabel(draft.photoJPEG == nil ? "No photo" : "Item photo")
                        Text(Pricing.display(draft.suggestedPriceCents)).font(.largeTitle.bold())
                        Text(draft.name).font(.title2.weight(.semibold))
                        LabeledContent("Category", value: draft.category.name)
                        LabeledContent("Condition", value: draft.condition.rawValue)
                        LabeledContent("Pricing", value: draft.tier.rawValue)
                        Label("Private preview. Not available for pickup.", systemImage: "lock")
                            .font(.footnote).foregroundStyle(.secondary)
                        NavigationLink {
                            DraftEditor(draft: draft)
                        } label: {
                            Text("Edit draft").frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.borderedProminent)
                    }
                    .padding()
                    .frame(maxWidth: 640)
                    .frame(maxWidth: .infinity)
                }
            } else {
                ContentUnavailableView("Draft unavailable", systemImage: "shippingbox",
                                       description: Text("This draft may have been deleted."))
            }
        }
        .navigationTitle("Listing preview")
        .navigationBarTitleDisplayMode(.inline)
    }
}
