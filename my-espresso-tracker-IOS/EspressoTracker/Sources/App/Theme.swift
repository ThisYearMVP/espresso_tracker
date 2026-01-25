import SwiftUI

extension Font {
    // Custom Serif Font (similar to Playfair Display)
    static func customSerif(size: CGFloat) -> Font {
        // Didot is a built-in iOS font that closely resembles the high-contrast style of Playfair Display.
        return .custom("Didot", size: size)
            .weight(.regular)
    }
    
    // Custom Sans Font (similar to Lato)
    static func customSans(size: CGFloat, weight: Font.Weight = .regular) -> Font {
        // Avenir Next is a clean, geometric sans-serif standard on iOS that matches Lato well.
        return .custom("Avenir Next", size: size)
            .weight(weight)
    }
    
    // Quick helpers for specific styles
    static let displayTitle = Font.system(size: 32, weight: .regular, design: .serif) // Using system serif for now as fallback
    static let sectionHeader = Font.system(size: 20, weight: .semibold, design: .serif)
    static let bodyText = Font.system(size: 16, design: .default)
    static let captionText = Font.system(size: 12, weight: .medium, design: .default)
}

extension Color {
    static let espressoBackground = Color(red: 0.98, green: 0.97, blue: 0.96) // #F9F8F4
    static let espressoForeground = Color(red: 0.17, green: 0.09, blue: 0.06) // #2C1810
    static let espressoAccent = Color(red: 0.11, green: 0.30, blue: 0.24)    // #1B4D3E
    static let espressoSecondary = Color(red: 0.36, green: 0.25, blue: 0.22) // #5D4037
}
