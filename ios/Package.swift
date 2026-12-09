// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "ClearoutCore",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [.library(name: "ClearoutCore", targets: ["ClearoutCore"])],
    targets: [
        .target(name: "ClearoutCore", path: "Core"),
        .testTarget(name: "ClearoutCoreTests", dependencies: ["ClearoutCore"], path: "Tests")
    ]
)
