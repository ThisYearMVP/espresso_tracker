import SwiftUI

struct BackgroundView: View {
    var body: some View {
        ZStack {
            Color.espressoBackground.ignoresSafeArea()
            
            Rectangle()
                .fill(
                    ImagePaint(
                        image: Image("coffee_bg"),
                        scale: 0.4
                    )
                )
                .opacity(0.1) // Visible but subtle
                .blendMode(.multiply)
                .ignoresSafeArea()
        }
    }
}
