import SwiftUI
import UIKit
import ClearoutCore

struct ListingPreviewCard: View {
    let draft: ListingDraft
    var body: some View {
        VStack(alignment: .leading, spacing: 5) {
            ListingImage(data: draft.photoJPEG)
                .aspectRatio(1.2, contentMode: .fit)
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .accessibilityHidden(true)
            Text(Pricing.display(draft.suggestedPriceCents))
                .font(.headline).monospacedDigit()
            Text(draft.name)
                .font(.subheadline).lineLimit(2)
            Text(draft.condition.rawValue + " · " + draft.category.name)
                .font(.caption).foregroundStyle(.secondary).lineLimit(2)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }
}

struct ListingImage: View {
    let data: Data?
    var body: some View {
        GeometryReader { geometry in
            ZStack {
                Color(uiColor: .secondarySystemBackground)
                if let data, let image = UIImage(data: data) {
                    Image(uiImage: image)
                        .resizable().scaledToFill()
                        .frame(width: geometry.size.width, height: geometry.size.height)
                        .clipped()
                } else {
                    Image(systemName: "photo")
                        .font(.title2).foregroundStyle(.secondary)
                }
            }
        }
    }
}
