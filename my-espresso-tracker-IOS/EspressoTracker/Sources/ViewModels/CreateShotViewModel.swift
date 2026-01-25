import Foundation
import Combine

class CreateShotViewModel: ObservableObject {
    @Published var beans: [Bean] = []
    @Published var selectedBeanID: Int?
    
    // Form fields
    @Published var dose: String = "18.0"
    @Published var weight: String = "36.0"
    @Published var brewTime: String = "30"
    @Published var notes: String = ""
    @Published var sourBitter: Int = 0 // -2 to 2
    @Published var strength: Double = 3.0 // 1 to 5
    @Published var overallScore: Int = 3 // 1 to 5
    
    @Published var isLoading = false
    @Published var errorMessage: String?
    @Published var success = false
    
    private let apiClient = APIClient()
    
    func fetchBeans() async {
        do {
            // We need to add a fetchBeans method to APIClient
            // For now, let's assume we can fetch them.
            // If APIClient doesn't support it yet, we'll need to update it.
            // Let's hold on this and update APIClient first in the next step.
            // But to keep this file compiling, I'll stub it or assume it exists.
            beans = try await apiClient.fetchBeans()
        } catch {
            print("Failed to fetch beans: \(error)")
        }
    }
    
    func saveShot() async {
        guard let doseVal = Double(dose),
              let weightVal = Double(weight),
              let timeVal = Double(brewTime) else {
            errorMessage = "Please enter valid numbers."
            return
        }
        
        isLoading = true
        errorMessage = nil
        
        let newShot = ShotCreate(
            dose: doseVal,
            weight: weightVal,
            brewTime: timeVal,
            notes: notes.isEmpty ? nil : notes,
            beanId: selectedBeanID,
            sourBitter: sourBitter,
            strength: strength,
            overallScore: overallScore
        )
        
        do {
            try await apiClient.createShot(newShot)
            success = true
        } catch {
            errorMessage = "Failed to save shot: \(error.localizedDescription)"
        }
        
        isLoading = false
    }
}

// DTO for creating a shot
struct ShotCreate: Encodable {
    let dose: Double
    let weight: Double
    let brewTime: Double
    let notes: String?
    let beanId: Int?
    let sourBitter: Int?
    let strength: Double?
    let overallScore: Int?
}
