import Foundation

struct Bean: Codable, Identifiable {
    let id: Int
    let name: String
    let roaster: String?
    let roastDate: Date?
}

struct Shot: Codable, Identifiable {
    let id: Int
    let dose: Double
    let weight: Double
    let brewTime: Double
    let notes: String?
    let createdAt: String
    let bean: Bean?
    
    // Taste feedback fields
    let sourBitter: Int?
    let strength: Double?
    let overallScore: Int?
    
    // Computed property for brew ratio (client-side)
    var brewRatio: Double {
        guard dose > 0 else { return 0.0 }
        return weight / dose
    }
}
