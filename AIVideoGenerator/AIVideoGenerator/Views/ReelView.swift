import SwiftUI
import AVKit

struct ReelView: View {
    @StateObject private var vm = ReelViewModel()

    var body: some View {
        Group {
            switch vm.state {
            case .idle:       idleView
            case .preview:    previewView
            case .generating: generatingView
            case .complete:   completeView
            }
        }
        .navigationTitle(navigationTitle)
        .navigationBarTitleDisplayMode(.large)
        .alert("Error", isPresented: $vm.showingError) {
            Button("OK") {}
        } message: {
            Text(vm.errorMessage ?? "")
        }
    }

    private var navigationTitle: String {
        switch vm.state {
        case .idle:       return "Reels"
        case .preview:    return "\(vm.totalScenes) Scenes"
        case .generating: return "Generating…"
        case .complete:   return "Reel Ready"
        }
    }

    // MARK: - Idle

    private var idleView: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                Text("Paste your motivational content. Each line becomes a separate video clip.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)

                TextEditor(text: $vm.motivationalText)
                    .scrollContentBackground(.hidden)
                    .frame(minHeight: 220)
                    .padding(12)
                    .background(Color(.secondarySystemBackground))
                    .clipShape(RoundedRectangle(cornerRadius: 12))
                    .overlay(
                        RoundedRectangle(cornerRadius: 12)
                            .stroke(Color(.separator), lineWidth: 0.5)
                    )

                Button {
                    vm.parseText()
                } label: {
                    Label("Parse Scenes", systemImage: "scissors")
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 14)
                        .background(vm.motivationalText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
                                    ? Color.purple.opacity(0.4) : Color.purple)
                        .foregroundStyle(.white)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                }
                .disabled(vm.motivationalText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
            }
            .padding()
        }
    }

    // MARK: - Preview

    private var previewView: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {

                // Settings card
                GroupBox {
                    VStack(spacing: 10) {
                        Picker("Provider", selection: $vm.selectedProvider) {
                            ForEach(VideoProvider.allCases) { p in
                                Text(p.rawValue).tag(p)
                            }
                        }
                        Divider()
                        Picker("Duration", selection: $vm.selectedDuration) {
                            ForEach(vm.availableDurations, id: \.self) { d in
                                Text("\(d)s").tag(d)
                            }
                        }
                        Divider()
                        Picker("Format", selection: $vm.selectedAspectRatio) {
                            ForEach(VideoGeneration.AspectRatio.allCases) { r in
                                Label(r.displayName, systemImage: r.icon).tag(r)
                            }
                        }
                    }
                    .pickerStyle(.menu)
                } label: {
                    Label("Settings", systemImage: "gearshape")
                        .font(.subheadline.bold())
                }

                ForEach(Array(vm.scenes.enumerated()), id: \.element.id) { idx, scene in
                    ScenePreviewCard(scene: scene, index: idx) { newPrompt in
                        vm.updatePrompt(for: scene.id, newPrompt: newPrompt)
                    }
                }

                HStack(spacing: 12) {
                    Button("Back") {
                        vm.state = .idle
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 14)
                    .background(Color(.secondarySystemBackground))
                    .foregroundStyle(.primary)
                    .clipShape(RoundedRectangle(cornerRadius: 12))

                    Button("Generate Reel") {
                        vm.generateReel()
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 14)
                    .background(Color.purple)
                    .foregroundStyle(.white)
                    .clipShape(RoundedRectangle(cornerRadius: 12))
                }
            }
            .padding()
        }
    }

    // MARK: - Generating

    private var generatingView: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {

                VStack(alignment: .leading, spacing: 8) {
                    HStack {
                        Text("Generating Reel")
                            .font(.headline)
                        Spacer()
                        Text("\(vm.completedScenes) / \(vm.totalScenes) clips")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    ProgressView(value: vm.overallProgress)
                        .tint(.purple)
                }
                .padding()
                .background(Color(.secondarySystemBackground))
                .clipShape(RoundedRectangle(cornerRadius: 12))

                ForEach(Array(vm.scenes.enumerated()), id: \.element.id) { idx, scene in
                    SceneStatusCard(scene: scene, index: idx)
                }

                Button("Cancel") {
                    vm.cancelGeneration()
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 14)
                .background(Color(.secondarySystemBackground))
                .foregroundStyle(.red)
                .clipShape(RoundedRectangle(cornerRadius: 12))
            }
            .padding()
        }
    }

    // MARK: - Complete

    private var completeView: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {

                HStack(spacing: 14) {
                    Image(systemName: "checkmark.circle.fill")
                        .foregroundStyle(.green)
                        .font(.title2)
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Reel Complete")
                            .font(.headline)
                        Text("\(vm.completedScenes) of \(vm.totalScenes) clips ready")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                }
                .padding()
                .background(Color(.secondarySystemBackground))
                .clipShape(RoundedRectangle(cornerRadius: 12))

                ForEach(Array(vm.scenes.enumerated()), id: \.element.id) { idx, scene in
                    SceneStatusCard(scene: scene, index: idx)
                }

                Button("Create Another Reel") {
                    vm.reset()
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 14)
                .background(Color.purple)
                .foregroundStyle(.white)
                .clipShape(RoundedRectangle(cornerRadius: 12))
            }
            .padding()
        }
    }
}

// MARK: - Scene Preview Card

struct ScenePreviewCard: View {
    let scene: ReelScene
    let index: Int
    let onPromptChange: (String) -> Void

    @State private var editedPrompt: String
    @State private var isExpanded = false

    init(scene: ReelScene, index: Int, onPromptChange: @escaping (String) -> Void) {
        self.scene = scene
        self.index = index
        self.onPromptChange = onPromptChange
        self._editedPrompt = State(initialValue: scene.videoPrompt)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("Scene \(index + 1)")
                    .font(.caption.bold())
                    .foregroundStyle(.white)
                    .padding(.horizontal, 8)
                    .padding(.vertical, 4)
                    .background(Color.purple)
                    .clipShape(Capsule())
                Spacer()
                Button {
                    withAnimation(.easeInOut(duration: 0.2)) { isExpanded.toggle() }
                } label: {
                    Image(systemName: isExpanded ? "chevron.up" : "chevron.down")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }

            Text(scene.originalText)
                .font(.body)

            if isExpanded {
                Divider()
                Text("Video Prompt")
                    .font(.caption.bold())
                    .foregroundStyle(.secondary)
                TextEditor(text: $editedPrompt)
                    .scrollContentBackground(.hidden)
                    .font(.caption)
                    .frame(minHeight: 70)
                    .padding(8)
                    .background(Color(.tertiarySystemBackground))
                    .clipShape(RoundedRectangle(cornerRadius: 8))
                    .onChange(of: editedPrompt) { newValue in
                        onPromptChange(newValue)
                    }
            }
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .clipShape(RoundedRectangle(cornerRadius: 12))
    }
}

// MARK: - Scene Status Card

struct SceneStatusCard: View {
    let scene: ReelScene
    let index: Int

    var body: some View {
        HStack(spacing: 14) {
            statusIcon
                .frame(width: 28, height: 28)

            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Text("Scene \(index + 1)")
                        .font(.subheadline.bold())
                    Spacer()
                    Text(scene.status.displayName)
                        .font(.caption)
                        .foregroundStyle(statusColor)
                }
                Text(scene.originalText)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(2)
            }
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .clipShape(RoundedRectangle(cornerRadius: 12))
    }

    @ViewBuilder
    private var statusIcon: some View {
        switch scene.status {
        case .pending:
            Image(systemName: "clock")
                .foregroundStyle(.secondary)
        case .running:
            ProgressView().tint(.purple)
        case .succeeded:
            Image(systemName: "checkmark.circle.fill").foregroundStyle(.green)
        case .failed:
            Image(systemName: "xmark.circle.fill").foregroundStyle(.red)
        case .cancelled:
            Image(systemName: "minus.circle.fill").foregroundStyle(.orange)
        }
    }

    private var statusColor: Color {
        switch scene.status {
        case .pending:   return .secondary
        case .running:   return .purple
        case .succeeded: return .green
        case .failed:    return .red
        case .cancelled: return .orange
        }
    }
}

#Preview {
    NavigationStack {
        ReelView()
    }
}
