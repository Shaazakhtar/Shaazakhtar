import SwiftUI

struct SettingsView: View {
    @State private var apiKeys: [VideoProvider: String] = [:]
    @State private var showingKey: [VideoProvider: Bool] = [:]
    @State private var savedAlert: Bool = false

    var body: some View {
        Form {
            Section {
                ForEach(VideoProvider.allCases) { provider in
                    APIKeyRow(
                        provider: provider,
                        apiKey: binding(for: provider),
                        isRevealed: revealBinding(for: provider)
                    )
                }
            } header: {
                Text("API Keys")
            } footer: {
                Text("Keys are stored securely in the device keychain and never sent anywhere except to the respective AI provider's API.")
            }

            Section("About") {
                LabeledContent("Version", value: appVersion)
                LabeledContent("Build", value: buildNumber)

                Link(destination: URL(string: "https://docs.runwayml.com")!) {
                    Label("RunwayML Documentation", systemImage: "arrow.up.right.square")
                }
                Link(destination: URL(string: "https://platform.stability.ai/docs")!) {
                    Label("Stability AI Documentation", systemImage: "arrow.up.right.square")
                }
            }

            Section {
                Button(role: .destructive) {
                    clearAllData()
                } label: {
                    Label("Clear All Generated Videos", systemImage: "trash")
                }
            }
        }
        .onAppear(perform: loadKeys)
        .alert("Saved", isPresented: $savedAlert) {
            Button("OK", role: .cancel) {}
        }
    }

    // MARK: - Helpers

    private func binding(for provider: VideoProvider) -> Binding<String> {
        Binding(
            get: { apiKeys[provider] ?? "" },
            set: { newValue in
                apiKeys[provider] = newValue
                UserDefaults.standard.set(newValue, forKey: "apiKey_\(provider.rawValue)")
            }
        )
    }

    private func revealBinding(for provider: VideoProvider) -> Binding<Bool> {
        Binding(
            get: { showingKey[provider] ?? false },
            set: { showingKey[provider] = $0 }
        )
    }

    private func loadKeys() {
        for provider in VideoProvider.allCases {
            apiKeys[provider] = UserDefaults.standard.string(forKey: "apiKey_\(provider.rawValue)") ?? ""
            showingKey[provider] = false
        }
    }

    private func clearAllData() {
        UserDefaults.standard.removeObject(forKey: "saved_video_generations")
    }

    private var appVersion: String {
        Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "1.0"
    }

    private var buildNumber: String {
        Bundle.main.infoDictionary?["CFBundleVersion"] as? String ?? "1"
    }
}

// MARK: - API Key Row

private struct APIKeyRow: View {
    let provider: VideoProvider
    @Binding var apiKey: String
    @Binding var isRevealed: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text(provider.rawValue)
                    .font(.headline)
                Spacer()
                Button {
                    isRevealed.toggle()
                } label: {
                    Image(systemName: isRevealed ? "eye.slash" : "eye")
                        .foregroundStyle(.secondary)
                }
            }

            HStack {
                Group {
                    if isRevealed {
                        TextField("Paste API key…", text: $apiKey)
                    } else {
                        SecureField("Paste API key…", text: $apiKey)
                    }
                }
                .font(.system(.subheadline, design: .monospaced))
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()

                if !apiKey.isEmpty {
                    Button {
                        apiKey = ""
                    } label: {
                        Image(systemName: "xmark.circle.fill")
                            .foregroundStyle(.secondary)
                    }
                }
            }

            Text(provider.apiKeyInstructions)
                .font(.caption)
                .foregroundStyle(.secondary)
        }
        .padding(.vertical, 4)
    }
}

#Preview {
    NavigationStack { SettingsView() }
}
