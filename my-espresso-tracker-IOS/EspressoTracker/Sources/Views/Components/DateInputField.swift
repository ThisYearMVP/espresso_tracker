import SwiftUI

struct DateInputField: View {
    @Binding var date: Date?
    @State private var text: String = ""
    
    var body: some View {
        TextField("DD/MM/YYYY", text: $text)
            .keyboardType(.numberPad)
            .font(.customSerif(size: 18))
            .textFieldStyle(.plain)
            .padding(.bottom, 4)
            .overlay(Rectangle().frame(height: 1).foregroundStyle(Color.espressoForeground.opacity(0.1)), alignment: .bottom)
            .onChange(of: text) { oldValue, newValue in
                formatInput(newValue, oldValue: oldValue)
            }
            .onAppear {
                if let date = date {
                    let formatter = DateFormatter()
                    formatter.dateFormat = "dd/MM/yyyy"
                    text = formatter.string(from: date)
                } else {
                    text = ""
                }
            }
    }
    
    private func formatInput(_ newValue: String, oldValue: String) {
        // If deleting, allow standard deletion without re-adding slashes immediately
        if newValue.count < oldValue.count {
            if newValue.isEmpty {
                date = nil
            }
            return
        }
        
        let digits = newValue.filter { $0.isNumber }
        var result = ""
        
        // DD/MM/YYYY format
        for (index, char) in digits.enumerated() {
            if index == 2 || index == 4 {
                result.append("/")
            }
            result.append(char)
        }
        
        // Limit to 10 characters (DD/MM/YYYY)
        if result.count > 10 {
            result = String(result.prefix(10))
        }
        
        if result != text {
            text = result
        }
        
        // Update the actual date binding if we have a valid date
        if result.count == 10 {
            let formatter = DateFormatter()
            formatter.dateFormat = "dd/MM/yyyy"
            if let newDate = formatter.date(from: result) {
                date = newDate
            }
        } else if result.isEmpty {
            date = nil
        }
    }
}
