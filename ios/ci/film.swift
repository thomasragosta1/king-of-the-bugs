// swift film.swift <film> <folder>: a launch, picture by picture. Says what was on the screen and when, and keeps the pictures where something changed.
import AVFoundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

let film = AVURLAsset(url: URL(fileURLWithPath: CommandLine.arguments[1])), folder = URL(fileURLWithPath: CommandLine.arguments[2])
guard let track = try await film.loadTracks(withMediaType: .video).first else { print("error: the film is empty"); exit(1) }
let reader = try AVAssetReader(asset: film)
let out = AVAssetReaderTrackOutput(track: track, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
reader.add(out)
reader.startReading()

/// 40 by 80 spots, evenly spread
func spots(_ b: CVPixelBuffer) -> [(r: Int, g: Int, b: Int)] {
    CVPixelBufferLockBaseAddress(b, .readOnly); defer { CVPixelBufferUnlockBaseAddress(b, .readOnly) }
    let p = CVPixelBufferGetBaseAddress(b)!.assumingMemoryBound(to: UInt8.self), row = CVPixelBufferGetBytesPerRow(b), w = CVPixelBufferGetWidth(b), h = CVPixelBufferGetHeight(b)
    return (0..<3200).map { i in let o = (i / 40 * 2 + 1) * h / 160 * row + (i % 40 * 2 + 1) * w / 80 * 4; return (Int(p[o + 2]), Int(p[o + 1]), Int(p[o])) }
}
func save(_ b: CVPixelBuffer, _ name: String) {
    CVPixelBufferLockBaseAddress(b, .readOnly); defer { CVPixelBufferUnlockBaseAddress(b, .readOnly) }
    guard let c = CGContext(data: CVPixelBufferGetBaseAddress(b), width: CVPixelBufferGetWidth(b), height: CVPixelBufferGetHeight(b), bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(b),
                            space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue), let i = c.makeImage(),
          let d = CGImageDestinationCreateWithURL(folder.appendingPathComponent(name + ".png") as CFURL, UTType.png.identifier as CFString, 1, nil) else { return }
    CGImageDestinationAddImage(d, i, nil)
    CGImageDestinationFinalize(d)
}

var count = 0, kept = 0, last: [(r: Int, g: Int, b: Int)] = [], whitest = 0.0, white = 0, dark: [Double] = [], shell = -1.0, end = 0.0
while let s = out.copyNextSampleBuffer() {
    guard let b = CMSampleBufferGetImageBuffer(s) else { continue }
    let t = CMSampleBufferGetPresentationTimeStamp(s).seconds, now = spots(b), n = Double(now.count)
    count += 1; end = t
    let bright = Double(now.filter { $0.r > 238 && $0.g > 238 && $0.b > 238 }.count) / n
    whitest = max(whitest, bright)
    if bright > 0.5 { white += 1 }
    // the launch picture is #0c0d16 with the icon in the middle. The game has its red buttons in the lower half
    if Double(now.filter { abs($0.r - 12) < 16 && abs($0.g - 13) < 16 && abs($0.b - 22) < 18 }.count) / n > 0.85 { dark.append(t) }
    if shell < 0, Double(now[1600...].filter { $0.r > 130 && $0.g < 90 && $0.b < 80 }.count) / n > 0.25 { shell = t }
    var change = 999
    if !last.isEmpty { change = 0; for (a, b) in zip(now, last) { change += abs(a.r - b.r); change += abs(a.g - b.g); change += abs(a.b - b.b) }; change /= now.count }
    if change > 24 || bright > 0.5, kept < 14 { kept += 1; last = now; save(b, String(format: "launch-%02d-at-%.2f", kept, t)) }
}
print(String(format: "PROBE the launch: %d pictures in %.1f s. Launch picture from %.2f to %.2f s, the game from %.2f s. The whitest picture was %.0f%% white", count, end, dark.first ?? -1, dark.last ?? -1, shell, whitest * 100))
if white > 0 { print("error: a white flash, in \(white) pictures"); exit(1) }
if dark.isEmpty || shell < 0 { print("error: no launch picture, or no game after it"); exit(1) }
if count < 20 { print("error: too few pictures to say anything"); exit(1) }
