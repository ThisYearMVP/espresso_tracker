import Foundation
import Combine

class DateInputViewModel: ObservableObject {
    @Published var date: Date
    @Published var text: String = ""
    
    private var cancellables = Set<AnyCancellable>()
    
    init(date: Date) {
        self.date = date
        self.text = formatDate(date)
        
        $text
            .sink { [weak self] newText in
                self?.handleTextInput(newText)
            }
            .store(in: &cancellables)
    }
    
    private func formatDate(_ date: Date) -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy/MM/dd"
        return formatter.string(from: date)
    }
    
    private func handleTextInput(_ input: String) {
        // Simple slash insertion logic
        // This is a basic implementation. A robust one would handle deletions carefully.
        var formatted = input.replacingOccurrences(of: "/", with: "")
        if formatted.count > 4 {
            formatted.insert("/", at: formatted.index(formatted.startIndex, offsetBy: 4))
        }
        if formatted.count > 7 {
            formatted.insert("/", at: formatted.index(formatted.startIndex, offsetBy: 7))
        }
        
        if formatted != input {
            text = formatted
        }
        
        // Try to parse back to Date
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy/MM/dd"
        if let newDate = formatter.date(from: text) {
            date = newDate
        }
    }
    
    func update(date: Date) {
        if date != self.date {
            self.date = date
            self.text = formatDate(date)
        }
    }
}
