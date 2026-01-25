import SwiftUI

struct CustomDatePicker: View {
    let label: String
    @Binding var date: Date
    
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(label)
                .font(.customSans(size: 10, weight: .bold))
                .foregroundStyle(Color.espressoSecondary)
            
            HStack {
                DatePicker("", selection: $date, displayedComponents: .date)
                    .labelsHidden()
                    .colorMultiply(Color.espressoForeground)
                    .accentColor(Color.espressoAccent)
                Spacer()
            }
            .padding(.vertical, 8)
            .background(Color.white)
            .overlay(
                Rectangle()
                    .frame(height: 1)
                    .foregroundStyle(Color.espressoForeground.opacity(0.1)),
                alignment: .bottom
            )
        }
    }
}
