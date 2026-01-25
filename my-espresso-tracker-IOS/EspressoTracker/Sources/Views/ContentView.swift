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
                Color.espressoBackground.ignoresSafeArea()
                
                VStack(spacing: 0) {
                    // Custom Centered Header
                    VStack(spacing: 8) {
                        Text("Maison Espresso")
                            .font(.customSerif(size: 36))
                            .foregroundStyle(Color.espressoForeground)
                            .tracking(-0.5)
                        
                        Text("Tasting Journal")
                            .font(.customSerif(size: 16))
                            .italic()
                            .foregroundStyle(Color.espressoSecondary)
                        
                        Rectangle()
                            .frame(width: 40, height: 1)
                            .foregroundStyle(Color.espressoForeground.opacity(0.1))
                            .padding(.top, 8)
                    }
                    .padding(.top, 20)
                    .padding(.bottom, 30)
                    .frame(maxWidth: .infinity)
                    .background(Color.espressoBackground)
                    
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
                                ForEach(shots) { shot in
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
                            .frame(width: 24, height: 24)
                            .foregroundStyle(Color.espressoAccent)
                    }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    EditButton()
                        .font(.caption)
                        .foregroundStyle(Color.espressoSecondary)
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
            HStack {
                Text(formatDate(shot.createdAt))
                    .font(.customSans(size: 10, weight: .bold))
                    .textCase(.uppercase)
                    .foregroundStyle(Color.espressoSecondary.opacity(0.6))
                    .tracking(1.5)
                
                Spacer()
                
                Text(formatTime(shot.createdAt))
                    .font(.customSerif(size: 14))
                    .foregroundStyle(Color.espressoAccent)
            }
            
            // Bean Name
            if let bean = shot.bean {
                VStack(alignment: .leading, spacing: 4) {
                    Text(bean.name)
                        .font(.customSerif(size: 22))
                        .foregroundStyle(Color.espressoForeground)
                    
                    if let roaster = bean.roaster {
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
            }
            
            // Metrics Grid
            HStack(alignment: .firstTextBaseline, spacing: 20) {
                MetricView(label: "IN", value: String(format: "%.1fg", shot.dose))
                
                Divider()
                    .frame(height: 30)
                    .foregroundStyle(Color.espressoForeground.opacity(0.1))
                
                MetricView(label: "OUT", value: String(format: "%.1fg", shot.weight))
                
                Divider()
                    .frame(height: 30)
                    .foregroundStyle(Color.espressoForeground.opacity(0.1))
                
                MetricView(label: "TIME", value: String(format: "%.0fs", shot.brewTime))
            }
            
            // Notes
            if let notes = shot.notes, !notes.isEmpty {
                Text("\"" + notes + "\"")
                    .font(.customSerif(size: 14))
                    .italic()
                    .foregroundStyle(Color.espressoSecondary)
                    .padding(.top, 10)
                    .lineSpacing(4)
                    .overlay(
                        Rectangle()
                            .frame(height: 1)
                            .foregroundStyle(Color.espressoForeground.opacity(0.05)),
                        alignment: .top
                    )
            }
        }
        .padding(24)
        .background(Color.white)
        .shadow(color: Color.black.opacity(0.03), radius: 15, x: 0, y: 5)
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