import SwiftUI

struct ContentView: View {
    @State private var shots: [Shot] = []
    @State private var isLoading = false
    @State private var errorMessage: String?
    @State private var isShowingCreateSheet = false
    
    private let apiClient = APIClient()
    
    var body: some View {
        NavigationStack {
            ZStack {
                BackgroundView()
                
                VStack(spacing: 0) {
                    HeaderView(subtitle: "Tasting Journal")
                    
                    Group {
                        if isLoading {
                            Spacer()
                            ProgressView("Loading shots...")
                                .tint(Color.espressoSecondary)
                            Spacer()
                        } else if let errorMessage = errorMessage {
                            Spacer()
                            VStack {
                                Text("Error")
                                    .font(.customSans(size: 18, weight: .bold))
                                    .foregroundStyle(.red)
                                Text(errorMessage)
                                    .font(.customSans(size: 14))
                                    .foregroundStyle(Color.espressoSecondary)
                                Button("Retry") {
                                    Task { await loadShots() }
                                }
                                .tint(Color.espressoAccent)
                                .padding(.top)
                            }
                            Spacer()
                        } else if shots.isEmpty {
                            Spacer()
                            ContentUnavailableView("No Shots", systemImage: "mug", description: Text("Log your first espresso shot to see it here."))
                                .foregroundStyle(Color.espressoSecondary)
                            Spacer()
                        } else {
                            List {
                                ForEach(shots) {
                                    shot in 
                                    ShotRow(shot: shot)
                                        .listRowBackground(Color.clear)
                                        .listRowSeparator(.hidden)
                                        .listRowInsets(EdgeInsets(top: 8, leading: 20, bottom: 8, trailing: 20))
                                }
                                .onDelete(perform: deleteShot)
                            }
                            .listStyle(.plain)
                            .scrollContentBackground(.hidden)
                        }
                    }
                }
            }
            .background(Color.clear)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button(action: {
                        isShowingCreateSheet = true
                    }) {
                        Image(systemName: "plus")
                            .font(.system(size: 16, weight: .medium))
                            .foregroundStyle(Color.espressoAccent)
                    }
                }
                ToolbarItem(placement: .navigation) {
                    NavigationLink(destination: BeanListView()) {
                        Image("bean_icon")
                            .resizable()
                            .aspectRatio(contentMode: .fit)
                            .frame(width: 32, height: 32)
                            .foregroundStyle(Color.espressoAccent)
                    }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    EditButton()
                        .foregroundStyle(Color.espressoAccent)
                }
            }
            .sheet(isPresented: $isShowingCreateSheet, onDismiss: {
                Task { await loadShots() }
            }) {
                CreateShotView()
            }
            .task {
                await loadShots()
            }
        }
        .background(Color.clear)
    }
    
    private func loadShots() async {
        isLoading = true
        errorMessage = nil
        do {
            shots = try await apiClient.fetchShots()
        } catch {
            errorMessage = error.localizedDescription
        }
        isLoading = false
    }
    
    private func deleteShot(at offsets: IndexSet) {
        for index in offsets {
            let shotToDelete = shots[index]
            Task {
                do {
                    try await apiClient.deleteShot(id: shotToDelete.id)
                    await loadShots() 
                } catch {
                    print("Failed to delete shot: \(error)")
                }
            }
        }
        shots.remove(atOffsets: offsets)
    }
}

struct ShotRow: View {
    let shot: Shot
    
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            // Header: Date and Score/Time
            HStack(alignment: .center, spacing: 8) {
                Text(formatDate(shot.createdAt))
                    .font(.customSans(size: 10, weight: .bold))
                    .textCase(.uppercase)
                    .foregroundStyle(Color.espressoSecondary.opacity(0.6))
                    .tracking(1.5)
                
                Spacer()
                
                if let score = shot.overallScore {
                    Text("\(score)/5")
                        .font(.customSans(size: 10, weight: .bold))
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
                        .background(Color.espressoForeground)
                        .foregroundStyle(Color.espressoBackground)
                        .clipShape(Capsule())
                }
                
                Text(formatTime(shot.createdAt))
                    .font(.customSerif(size: 14))
                    .foregroundStyle(Color.espressoAccent)
            }
            
            // Bean Name
            VStack(alignment: .leading, spacing: 4) {
                Text(shot.bean?.name ?? "Unknown Bean")
                    .font(.customSerif(size: 22))
                    .foregroundStyle(shot.bean == nil ? Color.espressoSecondary.opacity(0.5) : Color.espressoForeground)
                
                if let roaster = shot.bean?.roaster {
                    Text(roaster)
                        .font(.customSans(size: 10, weight: .bold))
                        .textCase(.uppercase)
                        .foregroundStyle(Color.espressoSecondary)
                        .tracking(1)
                }
            }
            .padding(.bottom, 8)
            .overlay(
                Rectangle()
                    .frame(height: 1)
                    .foregroundStyle(Color.espressoForeground.opacity(0.05)),
                alignment: .bottom
            )
            
            // Metrics Grid
            HStack(alignment: .firstTextBaseline, spacing: 15) {
                MetricView(label: "IN", value: String(format: "%.1fg", shot.dose))
                Divider().frame(height: 25).foregroundStyle(Color.espressoForeground.opacity(0.1))
                MetricView(label: "OUT", value: String(format: "%.1fg", shot.weight))
                Divider().frame(height: 25).foregroundStyle(Color.espressoForeground.opacity(0.1))
                MetricView(label: "RATIO", value: String(format: "1:%.2f", shot.brewRatio))
                Divider().frame(height: 25).foregroundStyle(Color.espressoForeground.opacity(0.1))
                MetricView(label: "TIME", value: String(format: "%.0fs", shot.brewTime))
            }
            
            // Taste & Notes Footer
            if shot.sourBitter != nil || shot.strength != nil || (shot.notes != nil && !shot.notes!.isEmpty) {
                VStack(alignment: .leading, spacing: 8) {
                    Rectangle()
                        .frame(height: 1)
                        .foregroundStyle(Color.espressoForeground.opacity(0.05))
                        .padding(.top, 4)
                    
                    HStack(spacing: 12) {
                        if let sourBitter = shot.sourBitter {
                            Text(formatSourBitter(sourBitter))
                                .font(.customSerif(size: 12))
                                .italic()
                                .foregroundStyle(Color.espressoSecondary)
                        }
                        
                        if let strength = shot.strength {
                            Text("Body: " + String(format: "%.1f", strength) + "/5")
                                .font(.customSerif(size: 12))
                                .italic()
                                .foregroundStyle(Color.espressoSecondary)
                        }
                    }
                    
                    if let notes = shot.notes, !notes.isEmpty {
                        Text("\"" + notes + "\"")
                            .font(.customSerif(size: 14))
                            .italic()
                            .foregroundStyle(Color.espressoSecondary)
                            .lineSpacing(4)
                    }
                }
            }
        }
        .padding(24)
        .background(Color.white)
        .shadow(color: Color.black.opacity(0.03), radius: 15, x: 0, y: 5)
    }
    
    private func formatSourBitter(_ value: Int) -> String {
        if value == 0 { return "Balanced" }
        if value > 0 { return value == 2 ? "Very Bitter" : "Bitter" }
        return value == -2 ? "Very Sour" : "Sour"
    }
    
    private func formatDate(_ isoString: String) -> String {
        let isoFormatter = ISO8601DateFormatter()
        isoFormatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        if let date = isoFormatter.date(from: isoString) {
            return date.formatted(date: .complete, time: .omitted)
        }
        return isoString
    }
    
    private func formatTime(_ isoString: String) -> String {
        let isoFormatter = ISO8601DateFormatter()
        isoFormatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        if let date = isoFormatter.date(from: isoString) {
            return date.formatted(date: .omitted, time: .shortened)
        }
        return ""
    }
}

struct MetricView: View {
    let label: String
    let value: String
    
    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(label)
                .font(.customSans(size: 9, weight: .bold))
                .textCase(.uppercase)
                .foregroundStyle(Color.espressoSecondary.opacity(0.6))
                .tracking(1)
            
            Text(value)
                .font(.customSerif(size: 18))
                .foregroundStyle(Color.espressoForeground)
        }
    }
}

#Preview {
    ContentView()
}