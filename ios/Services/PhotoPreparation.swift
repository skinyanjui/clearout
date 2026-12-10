import Foundation
import ImageIO
import UniformTypeIdentifiers
import Vision

enum PhotoPreparation {
    struct Result: Sendable {
        let jpeg: Data
        let suggestedName: String?
    }
    enum Failure: Error { case invalid }

    // Downsample, re-encode without source metadata, and classify locally.
    static func prepare(_ data: Data) throws -> Result {
        guard data.count <= 35_000_000,
              let source = CGImageSourceCreateWithData(data as CFData, nil),
              let image = CGImageSourceCreateThumbnailAtIndex(source, 0, [
                kCGImageSourceCreateThumbnailFromImageAlways: true,
                kCGImageSourceCreateThumbnailWithTransform: true,
                kCGImageSourceThumbnailMaxPixelSize: 1200
              ] as CFDictionary) else { throw Failure.invalid }
        guard let result = CFDataCreateMutable(nil, 0) else { throw Failure.invalid }
        guard let destination = CGImageDestinationCreateWithData(result, UTType.jpeg.identifier as CFString, 1, nil)
        else { throw Failure.invalid }
        CGImageDestinationAddImage(destination, image, [kCGImageDestinationLossyCompressionQuality: 0.72] as CFDictionary)
        guard CGImageDestinationFinalize(destination), CFDataGetLength(result) <= 1_500_000 else { throw Failure.invalid }
        let request = VNClassifyImageRequest()
        let handler = VNImageRequestHandler(cgImage: image, options: [:])
        var suggestion: String?
        if (try? handler.perform([request])) != nil,
           let best = request.results?.first, best.confidence >= 0.55 {
            let label = best.identifier.components(separatedBy: ",").first?
                .replacingOccurrences(of: "_", with: " ")
                .trimmingCharacters(in: .whitespacesAndNewlines)
            if let label, !label.isEmpty, label.count <= 80 {
                suggestion = label.prefix(1).uppercased() + label.dropFirst()
            }
        }
        return Result(jpeg: result as Data, suggestedName: suggestion)
    }
}
