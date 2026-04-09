import SwiftUI
import AVKit

struct GenerateView: View {
    @StateObject private var vm = GenerateViewModel()

    var body: some View {
        ScrollView {
            VStack(spacing: 24) {
                promptSection
                optionsSection
                generateButton
                if vm.isGenerating { progressSection }
            }
            .padding()
        }
        .alert("Error", isPresented: $vm.showingError, actions: {
            Button("OK", role: .cancel) {}
        }, message: {
            Text(vm.errorMessage ?? "An unknown error occurred.")
        })
        .sheet(isPresented: $vm.showingResult) {
            if let urlString = vm.generatedVideoURL,
               let url = URL(string: urlString) {
                VideoResultView(videoURL: url, prompt: vm.prompt)
            }
        }
    }

    // MARK: - Prompt

    private var promptSection: some View {
        VStack(alignment: .leading, spacing: 8) {
            Label("Describe your video", systemImage: "text.cursor")
                .font(.headline)

            ZStack(alignment: .topLeading) {
                if vm.prompt.isEmpty {
                    Text("e.g. A drone shot flying over snowy mountains at sunset, cinematic 4K…")
                        .foregroundStyle(.tertiary)
                        .padding(12)
                }
                TextEditor(text: $vm.prompt)
                    .frame(minHeight: 120)
                    .padding(8)
                    .scrollContentBackground(.hidden)
            }
            .background(Color(.secondarySystemBackground))
            .clipShape(RoundedRectangle(cornerRadius: 12))
            .overlay(
                RoundedRectangle(cornerRadius: 12)
                    .stroke(Color.purple.opacity(0.3), lineWidth: 1)
            )

            HStack {
                Spacer()
                Text("\(vm.prompt.count) chars")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
    }

    // MARK: - Options

    private var optionsSection: some View {
        VStack(spacing: 16) {
            // Provider
            VStack(alignment: .leading, spacing: 6) {
                Label("AI Provider", systemImage: "cpu")
                    .font(.headline)

                Picker("Provider", selection: $vm.selectedProvider) {
                    ForEach(VideoProvider.allCases) { provider in
                        Text(provider.rawValue).tag(provider)
                    }
                }
                .pickerStyle(.segmented)

                Text(vm.selectedProvider.description)
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }

            // Duration
            VStack(alignment: .leading, spacing: 6) {
                Label("Duration", systemImage: "clock")
                    .font(.headline)

                HStack(spacing: 10) {
                    ForEach(vm.availableDurations, id: \.self) { secs in
                        DurationButton(
                            seconds: secs,
                            isSelected: vm.selectedDuration == secs
                        ) {
                            vm.selectedDuration = secs
                        }
                    }
                    Spacer()
                }
            }

            // Aspect ratio
            VStack(alignment: .leading, spacing: 6) {
                Label("Aspect Ratio", systemImage: "aspectratio")
                    .font(.headline)

                HStack(spacing: 10) {
                    ForEach(VideoGeneration.AspectRatio.allCases, id: \.self) { ratio in
                        AspectRatioButton(
                            ratio: ratio,
                            isSelected: vm.selectedAspectRatio == ratio
                        ) {
                            vm.selectedAspectRatio = ratio
                        }
                    }
                    Spacer()
                }
            }
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .clipShape(RoundedRectangle(cornerRadius: 16))
    }

    // MARK: - Generate Button

    private var generateButton: some View {
        Button {
            Task { await vm.generate() }
        } label: {
            HStack(spacing: 8) {
                Image(systemName: "sparkles")
                Text(vm.isGenerating ? "Generating…" : "Generate Video")
                    .fontWeight(.semibold)
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 16)
            .background(vm.isGenerating ? Color.purple.opacity(0.5) : Color.purple)
            .foregroundStyle(.white)
            .clipShape(RoundedRectangle(cornerRadius: 14))
        }
        .disabled(vm.isGenerating)
    }

    // MARK: - Progress

    private var progressSection: some View {
        VStack(spacing: 12) {
            ProgressView(value: vm.progress)
                .tint(.purple)
                .animation(.easeInOut, value: vm.progress)

            Text(vm.statusMessage)
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .clipShape(RoundedRectangle(cornerRadius: 12))
    }
}

// MARK: - Supporting Views

private struct DurationButton: View {
    let seconds: Int
    let isSelected: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Text("\(seconds)s")
                .font(.subheadline.weight(.medium))
                .padding(.horizontal, 16)
                .padding(.vertical, 8)
                .background(isSelected ? Color.purple : Color(.tertiarySystemBackground))
                .foregroundStyle(isSelected ? .white : .primary)
                .clipShape(Capsule())
        }
    }
}

private struct AspectRatioButton: View {
    let ratio: VideoGeneration.AspectRatio
    let isSelected: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            VStack(spacing: 4) {
                Image(systemName: ratio.icon)
                Text(ratio.displayName)
                    .font(.caption)
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 8)
            .background(isSelected ? Color.purple : Color(.tertiarySystemBackground))
            .foregroundStyle(isSelected ? .white : .primary)
            .clipShape(RoundedRectangle(cornerRadius: 10))
        }
    }
}

// MARK: - Result Sheet

struct VideoResultView: View {
    let videoURL: URL
    let prompt: String
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                VideoPlayer(player: AVPlayer(url: videoURL))
                    .frame(maxHeight: 400)
                    .clipShape(RoundedRectangle(cornerRadius: 16))

                Text(prompt)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                    .padding(.horizontal)

                ShareLink(item: videoURL) {
                    Label("Share Video", systemImage: "square.and.arrow.up")
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 14)
                        .background(Color.purple)
                        .foregroundStyle(.white)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                        .padding(.horizontal)
                }
            }
            .padding(.top)
            .navigationTitle("Your Video")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Done") { dismiss() }
                }
            }
        }
    }
}

#Preview {
    NavigationStack { GenerateView() }
}
