import Foundation

class APIClient {
    // Replace localhost with your machine's local IP if testing on a physical device
    static let baseURL = URL(string: "http://localhost:3000/api")!
    
    enum APIError: Error {
        case invalidURL
        case decodingError
        case encodingError
        case networkError(Error)
        case serverError(Int)
    }
    
    func fetchShots() async throws -> [Shot] {
        let url = Self.baseURL.appendingPathComponent("shots")
        
        do {
            let (data, _) = try await URLSession.shared.data(from: url)
            let decoder = JSONDecoder()
            return try decoder.decode([Shot].self, from: data)
        } catch let error as DecodingError {
            print("Decoding error: \(error)")
            throw APIError.decodingError
        } catch {
            throw APIError.networkError(error)
        }
    }
    
    func fetchBeans() async throws -> [Bean] {
        let url = Self.baseURL.appendingPathComponent("beans")
        
        do {
            let (data, _) = try await URLSession.shared.data(from: url)
            let decoder = JSONDecoder()
            return try decoder.decode([Bean].self, from: data)
        } catch {
            throw APIError.networkError(error)
        }
    }
    
    func createShot(_ shot: ShotCreate) async throws {
        let url = Self.baseURL.appendingPathComponent("shots")
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        do {
            let encoder = JSONEncoder()
            request.httpBody = try encoder.encode(shot)
        } catch {
            throw APIError.encodingError
        }
        
        let (_, response) = try await URLSession.shared.data(for: request)
        
        if let httpResponse = response as? HTTPURLResponse, !(200...299).contains(httpResponse.statusCode) {
            throw APIError.serverError(httpResponse.statusCode)
        }
    }
}