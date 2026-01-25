import SwiftUI

struct BackgroundView: View {
    var body: some View {
        ZStack {
            Color.espressoBackground.ignoresSafeArea()
            
            // Using a tiled ImagePaint allows us to control the scale
            Rectangle()
                .fill(
                    ImagePaint(
                        image: Image("coffee_bg"),
                        scale: 0.4 // Increased from 0.15 to 0.4 for a better balance
                    )
                )
                .opacity(0.07)
                .blendMode(.multiply)
                .ignoresSafeArea()
        }
    }
}