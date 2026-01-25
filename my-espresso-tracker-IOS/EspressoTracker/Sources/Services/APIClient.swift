import Foundation

class APIClient {
    // Use 127.0.0.1 for Simulator. If using a real device, use your Mac's local IP (e.g., 192.168.x.x)
    static let baseURL = URL(string: "http://127.0.0.1:3000/api")!
    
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
            decoder.dateDecodingStrategy = .iso8601 // Needed for nested Bean roastDate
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
            decoder.dateDecodingStrategy = .iso8601 // Set date decoding strategy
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
    
    func deleteShot(id: Int) async throws {
        let url = Self.baseURL.appendingPathComponent("shots/\(id)")
        var request = URLRequest(url: url)
        request.httpMethod = "DELETE"
        
        let (_, response) = try await URLSession.shared.data(for: request)
        
        if let httpResponse = response as? HTTPURLResponse, !(200...299).contains(httpResponse.statusCode) {
            throw APIError.serverError(httpResponse.statusCode)
        }
    }
    
    func createBean(_ bean: BeanCreate) async throws {
        let url = Self.baseURL.appendingPathComponent("beans")
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        do {
            let encoder = JSONEncoder()
            encoder.dateEncodingStrategy = .iso8601
            request.httpBody = try encoder.encode(bean)
        } catch {
            throw APIError.encodingError
        }
        
        let (_, response) = try await URLSession.shared.data(for: request)
        
        if let httpResponse = response as? HTTPURLResponse, !(200...299).contains(httpResponse.statusCode) {
            throw APIError.serverError(httpResponse.statusCode)
        }
    }
    
    func deleteBean(id: Int) async throws {
        let url = Self.baseURL.appendingPathComponent("beans/\(id)")
        var request = URLRequest(url: url)
        request.httpMethod = "DELETE"
        
        let (_, response) = try await URLSession.shared.data(for: request)
        
        if let httpResponse = response as? HTTPURLResponse, !(200...299).contains(httpResponse.statusCode) {
            throw APIError.serverError(httpResponse.statusCode)
        }
    }
}