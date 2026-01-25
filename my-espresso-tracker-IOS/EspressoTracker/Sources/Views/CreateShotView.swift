import SwiftUI

struct CreateShotView: View {
    @StateObject private var viewModel = CreateShotViewModel()
    @Environment(\.dismiss) private var dismiss
    
    var body: some View {
        NavigationStack {
            ZStack {
                Color.espressoBackground.ignoresSafeArea()
                
                ScrollView {
                    VStack(spacing: 24) {
                        // Bean Selection
                        VStack(alignment: .leading, spacing: 8) {
                            Text("BEAN USED")
                                .font(.customSans(size: 10, weight: .bold))
                                .foregroundStyle(Color.espressoSecondary)
                            
                            Picker("Select Bean", selection: $viewModel.selectedBeanID) {
                                Text("None / Unknown").tag(Optional<Int>.none)
                                ForEach(viewModel.beans) { bean in
                                    Text(bean.name).tag(Optional(bean.id))
                                }
                            }
                            .pickerStyle(.menu)
                            .tint(Color.espressoForeground)
                            .padding()
                            .background(Color.white)
                            .overlay(
                                Rectangle()
                                    .stroke(Color.espressoForeground.opacity(0.1), lineWidth: 1)
                            )
                        }
                        
                        // Metrics Input
                        HStack(spacing: 16) {
                            FloatingLabelInput(label: "DOSE (g)", value: $viewModel.dose)
                            FloatingLabelInput(label: "YIELD (g)", value: $viewModel.weight)
                            FloatingLabelInput(label: "TIME (s)", value: $viewModel.brewTime)
                        }
                        
                        // Taste Profile
                        VStack(alignment: .leading, spacing: 16) {
                            Text("CUP PROFILE")
                                .font(.customSerif(size: 14))
                                .italic()
                                .foregroundStyle(Color.espressoSecondary)
                            
                            VStack(alignment: .leading, spacing: 8) {
                                Text("BALANCE")
                                    .font(.customSans(size: 10, weight: .bold))
                                    .foregroundStyle(Color.espressoSecondary)
                                
                                Picker("Balance", selection: $viewModel.sourBitter) {
                                    Text("Very Sour").tag(-2)
                                    Text("Sour").tag(-1)
                                    Text("Balanced").tag(0)
                                    Text("Bitter").tag(1)
                                    Text("Very Bitter").tag(2)
                                }
                                .pickerStyle(.segmented)
                            }
                            
                            VStack(alignment: .leading, spacing: 8) {
                                HStack {
                                    Text("BODY")
                                        .font(.customSans(size: 10, weight: .bold))
                                        .foregroundStyle(Color.espressoSecondary)
                                    Spacer()
                                    Text(String(format: "%.1f/5", viewModel.strength))
                                        .font(.caption)
                                        .foregroundStyle(Color.espressoAccent)
                                }
                                
                                Slider(value: $viewModel.strength, in: 1...5, step: 0.1)
                                    .tint(Color.espressoAccent)
                            }
                            
                            VStack(alignment: .leading, spacing: 8) {
                                Text("OVERALL SCORE")
                                    .font(.customSans(size: 10, weight: .bold))
                                    .foregroundStyle(Color.espressoSecondary)
                                
                                Picker("Score", selection: $viewModel.overallScore) {
                                    ForEach(1...5, id: \.self) { score in
                                        Text("\(score)").tag(score)
                                    }
                                }
                                .pickerStyle(.segmented)
                            }
                        }
                        .padding(20)
                        .background(Color.white)
                        .shadow(color: Color.black.opacity(0.03), radius: 10)
                        
                        // Notes
                        VStack(alignment: .leading, spacing: 8) {
                            Text("NOTES")
                                .font(.customSans(size: 10, weight: .bold))
                                .foregroundStyle(Color.espressoSecondary)
                            
                            TextField("Aromas, remarks...", text: $viewModel.notes, axis: .vertical)
                                .font(.customSerif(size: 16))
                                .padding()
                                .background(Color.white)
                                .overlay(
                                    Rectangle()
                                        .stroke(Color.espressoForeground.opacity(0.1), lineWidth: 1)
                                )
                                .lineLimit(3...6)
                        }
                        
                        // Save Button
                        Button(action: {
                            Task { await viewModel.saveShot() }
                        }) {
                            if viewModel.isLoading {
                                ProgressView()
                                    .tint(.white)
                            } else {
                                Text("LOG SHOT")
                                    .font(.customSans(size: 14, weight: .bold))
                                    .tracking(1)
                            }
                        }
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(Color.espressoAccent)
                        .foregroundStyle(.white)
                        .disabled(viewModel.isLoading)
                    }
                    .padding(20)
                }
            }
            .navigationTitle("New Extraction")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Cancel") { dismiss() }
                        .foregroundStyle(Color.espressoSecondary)
                }
            }
            .onAppear {
                Task { await viewModel.fetchBeans() }
            }
            .onChange(of: viewModel.success) { success in
                if success { dismiss() }
            }
            .alert("Error", isPresented: Binding(get: { viewModel.errorMessage != nil }, set: { _ in viewModel.errorMessage = nil })) {
                Button("OK", role: .cancel) { }
            } message: {
                Text(viewModel.errorMessage ?? "")
            }
        }
    }
}

struct FloatingLabelInput: View {
    let label: String
    @Binding var value: String
    
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(label)
                .font(.customSans(size: 10, weight: .bold))
                .foregroundStyle(Color.espressoSecondary)
            
            TextField("0", text: $value)
                .keyboardType(.decimalPad)
                .font(.customSerif(size: 20))
                .padding()
                .background(Color.white)
                .overlay(
                    Rectangle()
                        .stroke(Color.espressoForeground.opacity(0.1), lineWidth: 1)
                )
        }
    }
}

#Preview {
    CreateShotView()
}
