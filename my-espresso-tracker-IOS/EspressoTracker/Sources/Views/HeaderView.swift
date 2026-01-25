import SwiftUI

struct HeaderView: View {
    let subtitle: String
    
    var body: some View {
        VStack(spacing: 4) {
            Text("Maison Espresso")
                .font(.customSerif(size: 28))
                .foregroundStyle(Color.espressoForeground)
                .tracking(-0.5)
            
            Text(subtitle)
                .font(.customSerif(size: 14))
                .italic()
                .foregroundStyle(Color.espressoSecondary)
            
            Rectangle()
                .frame(width: 30, height: 1)
                .foregroundStyle(Color.espressoForeground.opacity(0.1))
                .padding(.top, 4)
        }
        .padding(.top, 10)
        .padding(.bottom, 15)
        .frame(maxWidth: .infinity)
        .background(Color.clear) // Ensure clear background so global bg shows
    }
}