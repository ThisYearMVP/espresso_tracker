import SwiftUI

struct BeanListView: View {
    @StateObject private var viewModel = BeanListViewModel()
    @Environment(\.dismiss) private var dismiss
    
    var body: some View {
        ZStack {
            BackgroundView()
            
            VStack(spacing: 0) {
                // Header identical to shot page
                HeaderView(subtitle: "The Pantry")
                
                List {
                    Section {
                        VStack(spacing: 20) {
                            VStack(alignment: .leading, spacing: 4) {
                                Text("Bean Name *")
                                    .font(.customSans(size: 10, weight: .bold))
                                    .foregroundStyle(Color.espressoSecondary)
                                TextField("Ethiopie Yirgacheffe", text: $viewModel.newBeanName)
                                    .font(.customSerif(size: 18))
                                    .textFieldStyle(.plain)
                                    .padding(.bottom, 4)
                                    .overlay(Rectangle().frame(height: 1).foregroundStyle(Color.espressoForeground.opacity(0.1)), alignment: .bottom)
                            }
                            
                            VStack(alignment: .leading, spacing: 4) {
                                Text("Roaster")
                                    .font(.customSans(size: 10, weight: .bold))
                                    .foregroundStyle(Color.espressoSecondary)
                                TextField("Maison Verlet", text: $viewModel.newBeanRoaster)
                                    .font(.customSerif(size: 18))
                                    .textFieldStyle(.plain)
                                    .padding(.bottom, 4)
                                    .overlay(Rectangle().frame(height: 1).foregroundStyle(Color.espressoForeground.opacity(0.1)), alignment: .bottom)
                            }
                            
                            VStack(alignment: .leading, spacing: 4) {
                                Text("Roast Date (DD/MM/YYYY)")
                                    .font(.customSans(size: 10, weight: .bold))
                                    .foregroundStyle(Color.espressoSecondary)
                                DateInputField(date: $viewModel.newBeanRoastDate)
                            }
                            
                            Button(action: {
                                Task { await viewModel.createBean() }
                            }) {
                                HStack {
                                    Spacer()
                                    if viewModel.isCreating {
                                        ProgressView().tint(.white)
                                    } else {
                                        Text("Add to Pantry")
                                            .font(.customSans(size: 14, weight: .bold))
                                            .tracking(1)
                                    }
                                    Spacer()
                                }
                                .padding(.vertical, 12)
                                .background(Color.espressoAccent)
                                .foregroundStyle(.white)
                            }
                            .disabled(viewModel.isCreating || viewModel.newBeanName.isEmpty)
                        }
                        .padding(24)
                        .background(Color.white)
                        .shadow(color: Color.black.opacity(0.03), radius: 15, x: 0, y: 5)
                    } header: {
                        Text("New Bean")
                            .font(.customSerif(size: 22))
                            .foregroundStyle(Color.espressoForeground)
                            .padding(.vertical, 8)
                            .padding(.horizontal, 20)
                    }
                    .listRowBackground(Color.clear)
                    .listRowSeparator(.hidden)
                    .listRowInsets(EdgeInsets(top: 8, leading: 20, bottom: 16, trailing: 20))
                    
                    Section {
                        if viewModel.isLoading {
                            ProgressView()
                        } else if viewModel.beans.isEmpty {
                            Text("No beans found. Add one to get started!")
                                .foregroundStyle(Color.espressoSecondary)
                                .padding(.horizontal, 20)
                        } else {
                            ForEach(viewModel.beans) { bean in
                                BeanRow(bean: bean)
                                    .listRowBackground(Color.clear)
                                    .listRowSeparator(.hidden)
                                    .listRowInsets(EdgeInsets(top: 8, leading: 20, bottom: 8, trailing: 20))
                            }
                            .onDelete(perform: viewModel.deleteBean)
                        }
                    } header: {
                        Text("Collection")
                            .font(.customSerif(size: 22))
                            .foregroundStyle(Color.espressoForeground)
                            .padding(.vertical, 8)
                            .padding(.horizontal, 20)
                    }
                    .listRowBackground(Color.clear)
                    .listRowSeparator(.hidden)
                }
                .listStyle(.plain)
                .scrollContentBackground(.hidden)
            }
        }
        .background(Color.clear)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarLeading) {
                Button(action: { dismiss() }) {
                    Image("back_icon")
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
        .alert("Error", isPresented: $viewModel.showAlert, presenting: viewModel.errorMessage) { _ in
            Button("OK") { }
        } message: { message in
            Text(message)
        }
        .task {
            await viewModel.fetchBeans()
        }
    }
}

struct BeanRow: View {
    let bean: Bean
    
    var body: some View {
        HStack {
            VStack(alignment: .leading, spacing: 6) {
                Text(bean.name)
                    .font(.customSerif(size: 20))
                    .foregroundStyle(Color.espressoForeground)
                
                if let roaster = bean.roaster, !roaster.isEmpty {
                    Text(roaster)
                        .font(.customSans(size: 10, weight: .bold))
                        .textCase(.uppercase)
                        .foregroundStyle(Color.espressoSecondary)
                        .tracking(1)
                }
            }
            Spacer()
            if let roastDateStr = bean.roastDate {
                VStack(alignment: .trailing, spacing: 2) {
                    Text("ROASTED")
                        .font(.customSans(size: 9, weight: .bold))
                        .foregroundStyle(Color.espressoSecondary.opacity(0.6))
                        .tracking(1)
                    Text(formatDate(roastDateStr))
                        .font(.customSerif(size: 14))
                        .foregroundStyle(Color.espressoSecondary)
                }
            }
        }
        .padding(24)
        .background(Color.white)
        .shadow(color: Color.black.opacity(0.03), radius: 15, x: 0, y: 5)
    }
    
    private func formatDate(_ date: Date) -> String {
        return date.formatted(date: .numeric, time: .omitted)
    }
}

#Preview {
    NavigationStack {
        ZStack {
            Color.espressoBackground.ignoresSafeArea() // Mock background for preview
            BeanListView()
        }
    }
}