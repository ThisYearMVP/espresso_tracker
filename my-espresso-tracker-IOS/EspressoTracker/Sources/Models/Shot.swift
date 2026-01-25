import Foundation

struct Bean: Codable, Identifiable {
    let id: Int
    let name: String
    let roaster: String?
    let roastDate: Date? // Added roastDate
}

struct Shot: Codable, Identifiable {
    let id: Int
    let dose: Double
    let weight: Double // Corresponds to 'shotWeight' in your spec, but 'weight' in Prisma
    let brewTime: Double
    let notes: String?
    let createdAt: String // ISO8601 string from backend
    let bean: Bean?
    
    // Computed property for brew ratio (client-side)
    var brewRatio: Double {
        guard dose > 0 else { return 0.0 }
        return weight / dose
    }
}