import Foundation
import Combine
import SwiftUI

@MainActor
class BeanListViewModel: ObservableObject {
    @Published var beans: [Bean] = []
    @Published var isLoading = false
    @Published var errorMessage: String?
    @Published var showAlert = false
    
    // New Bean Form Fields
    @Published var newBeanName: String = ""
    @Published var newBeanRoaster: String = ""
    @Published var newBeanRoastDate: Date = Date()
    @Published var isCreating = false
    
    private let apiClient = APIClient()
    
    func fetchBeans() async {
        isLoading = true
        errorMessage = nil
        do {
            beans = try await apiClient.fetchBeans()
        } catch {
            errorMessage = error.localizedDescription
            showAlert = true
        }
        isLoading = false
    }
    
    func createBean() async {
        guard !newBeanName.isEmpty else {
            errorMessage = "Bean name is required."
            showAlert = true
            return
        }
        
        isCreating = true
        
        let newBean = BeanCreate(
            name: newBeanName,
            roaster: newBeanRoaster.isEmpty ? nil : newBeanRoaster,
            roastDate: newBeanRoastDate
        )
        
        do {
            try await apiClient.createBean(newBean)
            // Reset form and refresh list
            newBeanName = ""
            newBeanRoaster = ""
            newBeanRoastDate = Date()
            await fetchBeans()
        } catch {
            errorMessage = "Failed to create bean: \(error.localizedDescription)"
            showAlert = true
        }
        
        isCreating = false
    }
    
    func deleteBean(at offsets: IndexSet) {
        for index in offsets {
            let beanToDelete = beans[index]
            Task {
                do {
                    try await apiClient.deleteBean(id: beanToDelete.id)
                } catch {
                    errorMessage = "Could not delete bean. It might be in use."
                    showAlert = true
                }
            }
        }
        beans.remove(atOffsets: offsets)
    }
}

// DTO for creating a bean
struct BeanCreate: Encodable {
    let name: String
    let roaster: String?
    let roastDate: Date?
}