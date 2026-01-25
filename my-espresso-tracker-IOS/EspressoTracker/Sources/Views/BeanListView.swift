import SwiftUI

struct BeanListView: View {
    @StateObject private var viewModel = BeanListViewModel()
    @Environment(\.dismiss) private var dismiss
    
    var body: some View {
        NavigationStack {
            ZStack {
                Color.espressoBackground.ignoresSafeArea()
                
                List {
                    Section {
                        TextField("Bean Name", text: $viewModel.newBeanName)
                        TextField("Roaster (Optional)", text: $viewModel.newBeanRoaster)
                        DatePicker("Roast Date", selection: $viewModel.newBeanRoastDate, displayedComponents: .date)
                        
                        Button(action: {
                            Task { await viewModel.createBean() }
                        }) {
                            HStack {
                                Spacer()
                                if viewModel.isCreating {
                                    ProgressView()
                                } else {
                                    Text("Add to Pantry")
                                        .font(.customSans(size: 14, weight: .bold))
                                }
                                Spacer()
                            }
                        }
                        .disabled(viewModel.isCreating || viewModel.newBeanName.isEmpty)
                        .padding(.vertical, 8)
                        .background(Color.espressoAccent)
                        .foregroundStyle(.white)
                        .clipShape(RoundedRectangle(cornerRadius: 8))
                    } header: {
                        Text("New Bean")
                            .font(.customSerif(size: 22))
                            .foregroundStyle(Color.espressoForeground)
                            .padding(.bottom, 8)
                    }
                    .listRowBackground(Color.white)
                    .listRowSeparator(.hidden)
                    
                    Section {
                        if viewModel.isLoading {
                            ProgressView()
                        } else if viewModel.beans.isEmpty {
                            Text("No beans found. Add one to get started!")
                                .foregroundStyle(Color.espressoSecondary)
                        } else {
                            ForEach(viewModel.beans) { bean in
                                BeanRow(bean: bean)
                            }
                            .onDelete(perform: viewModel.deleteBean)
                        }
                    } header: {
                        Text("Collection")
                            .font(.customSerif(size: 22))
                            .foregroundStyle(Color.espressoForeground)
                            .padding(.vertical, 8)
                    }
                    .listRowBackground(Color.white)
                    .listRowSeparator(.hidden)
                }
                .listStyle(.insetGrouped)
                .scrollContentBackground(.hidden)
            }
            .navigationTitle("The Pantry")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Done") { dismiss() }
                        .foregroundStyle(Color.espressoAccent)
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
}

struct BeanRow: View {
    let bean: Bean
    
    var body: some View {
        HStack {
            VStack(alignment: .leading) {
                Text(bean.name)
                    .font(.customSans(size: 17, weight: .semibold))
                    .foregroundStyle(Color.espressoForeground)
                
                if let roaster = bean.roaster, !roaster.isEmpty {
                    Text(roaster)
                        .font(.customSans(size: 14))
                        .foregroundStyle(Color.espressoSecondary)
                }
            }
            Spacer()
            if let roastDateStr = bean.roastDate {
                Text(formatDate(roastDateStr))
                    .font(.customSans(size: 14))
                    .foregroundStyle(Color.espressoSecondary)
            }
        }
        .padding(.vertical, 8)
    }
    
    private func formatDate(_ date: Date) -> String {
        return date.formatted(.dateTime.day().month().year()) // More explicit standard format
    }
}

#Preview {
    BeanListView()
}
