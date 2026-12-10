import XCTest
import UIKit
import ImageIO
import UniformTypeIdentifiers
@testable import Clearout

final class PhotoPreparationTests: XCTestCase {
    func testInvalidAndOversizedDataAreRejected() {
        for data in [Data(), Data("not an image".utf8), Data(repeating: 0, count: 35_000_001)] {
            XCTAssertThrowsError(try PhotoPreparation.prepare(data))
        }
    }

    @MainActor
    func testImageIsDownsampledToBoundedJPEGWithoutSourceLocationOrComment() throws {
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        let image = UIGraphicsImageRenderer(size: CGSize(width: 1600, height: 800), format: format).image { context in
            UIColor.blue.setFill()
            context.fill(CGRect(x: 0, y: 0, width: 1600, height: 800))
            UIColor.white.setFill()
            context.fill(CGRect(x: 100, y: 100, width: 400, height: 400))
        }
        let input = try XCTUnwrap(CFDataCreateMutable(nil, 0))
        let destination = try XCTUnwrap(CGImageDestinationCreateWithData(input, UTType.jpeg.identifier as CFString, 1, nil))
        CGImageDestinationAddImage(destination, try XCTUnwrap(image.cgImage), [
            kCGImagePropertyGPSDictionary: [kCGImagePropertyGPSLatitude: 37.0, kCGImagePropertyGPSLatitudeRef: "N"],
            kCGImagePropertyExifDictionary: [kCGImagePropertyExifUserComment: "private source metadata"]
        ] as CFDictionary)
        XCTAssertTrue(CGImageDestinationFinalize(destination))
        let original = try XCTUnwrap(CGImageSourceCreateWithData(input, nil))
        let originalProperties = try XCTUnwrap(CGImageSourceCopyPropertiesAtIndex(original, 0, nil) as? [String: Any])
        XCTAssertNotNil(originalProperties[kCGImagePropertyGPSDictionary as String], "Fixture contains metadata before preparation")

        let result = try PhotoPreparation.prepare(input as Data)
        XCTAssertGreaterThan(result.jpeg.count, 0)
        XCTAssertLessThanOrEqual(result.jpeg.count, 1_500_000)
        let source = try XCTUnwrap(CGImageSourceCreateWithData(result.jpeg as CFData, nil))
        XCTAssertEqual(CGImageSourceGetType(source) as String?, UTType.jpeg.identifier)
        let output = try XCTUnwrap(CGImageSourceCreateImageAtIndex(source, 0, nil))
        XCTAssertEqual(output.width, 1200)
        XCTAssertEqual(output.height, 600)
        let properties = try XCTUnwrap(CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [String: Any])
        XCTAssertNil(properties[kCGImagePropertyGPSDictionary as String])
        let exif = properties[kCGImagePropertyExifDictionary as String] as? [String: Any]
        XCTAssertNil(exif?[kCGImagePropertyExifUserComment as String])
        // Classification is optional and device-dependent; no label accuracy is asserted.
    }
}
