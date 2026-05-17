import SwiftUI

enum ReelCreationState {
    case idle, preview, generating, complete
}

@MainActor
final class ReelViewModel: ObservableObject {

    // MARK: - Inputs
    @Published var motivationalText: String = ""
    @Published var selectedProvider: VideoProvider = .runwayML
    @Published var selectedDuration: Int = 5
    @Published var selectedAspectRatio: VideoGeneration.AspectRatio = .portrait

    // MARK: - State
    @Published var state: ReelCreationState = .idle
    @Published var scenes: [ReelScene] = []
    @Published var currentReel: Reel?
    @Published var overallProgress: Double = 0
    @Published var errorMessage: String?
    @Published var showingError: Bool = false

    var availableDurations: [Int] { selectedProvider.supportedDurations }
    var completedScenes: Int { scenes.filter { $0.status == .succeeded }.count }
    var totalScenes: Int { scenes.count }

    private let service = VideoGenerationService.shared
    private let storage = ReelStorageService.shared
    private var generationTask: Task<Void, Never>?

    // MARK: - Parse

    func parseText() {
        let lines = MotivationalPromptEngine.parseScenes(from: motivationalText)
        guard !lines.isEmpty else {
            fail("Couldn't extract any scenes. Try adding more content.")
            return
        }
        scenes = lines.enumerated().map { idx, line in
            ReelScene(
                index: idx,
                originalText: line,
                videoPrompt: MotivationalPromptEngine.buildVideoPrompt(from: line)
            )
        }
        state = .preview
    }

    func updatePrompt(for sceneId: String, newPrompt: String) {
        if let idx = scenes.firstIndex(where: { $0.id == sceneId }) {
            scenes[idx].videoPrompt = newPrompt
        }
    }

    // MARK: - Generate

    func generateReel() {
        let apiKey = UserDefaults.standard.string(forKey: "apiKey_\(selectedProvider.rawValue)") ?? ""
        guard !apiKey.isEmpty else {
            fail("No API key for \(selectedProvider.rawValue). Please add it in Settings.")
            return
        }

        // Reset scene statuses before starting
        for i in scenes.indices { scenes[i].status = .pending }

        var reel = Reel(
            id: UUID().uuidString,
            originalText: motivationalText,
            scenes: scenes,
            createdAt: Date(),
            completedAt: nil,
            provider: selectedProvider.rawValue,
            duration: selectedDuration,
            aspectRatio: selectedAspectRatio
        )
        storage.save(reel)
        currentReel = reel
        state = .generating
        overallProgress = 0

        generationTask = Task {
            for i in scenes.indices {
                guard !Task.isCancelled else { break }

                scenes[i].status = .running
                reel.scenes[i].status = .running
                storage.update(reel)

                do {
                    let taskId = try await service.generate(
                        prompt: scenes[i].videoPrompt,
                        provider: selectedProvider,
                        apiKey: apiKey,
                        duration: selectedDuration,
                        aspectRatio: selectedAspectRatio
                    )
                    scenes[i].taskId = taskId
                    reel.scenes[i].taskId = taskId
                    storage.update(reel)

                    let timeout: TimeInterval = 300
                    let start = Date()
                    var done = false

                    while !done && Date().timeIntervalSince(start) < timeout && !Task.isCancelled {
                        try await Task.sleep(nanoseconds: 4_000_000_000)
                        guard !Task.isCancelled else { break }

                        let (status, videoURL) = try await service.poll(
                            taskId: taskId,
                            provider: selectedProvider,
                            apiKey: apiKey
                        )

                        if status == .succeeded, let url = videoURL {
                            scenes[i].status = .succeeded
                            scenes[i].videoURL = url
                            reel.scenes[i].status = .succeeded
                            reel.scenes[i].videoURL = url
                            storage.update(reel)
                            done = true
                        } else if status.isTerminal {
                            scenes[i].status = status
                            reel.scenes[i].status = status
                            storage.update(reel)
                            done = true
                        }
                    }

                    if !done {
                        scenes[i].status = .failed
                        reel.scenes[i].status = .failed
                        storage.update(reel)
                    }

                } catch {
                    if !Task.isCancelled {
                        scenes[i].status = .failed
                        reel.scenes[i].status = .failed
                        storage.update(reel)
                    }
                }

                overallProgress = Double(i + 1) / Double(scenes.count)
            }

            if !Task.isCancelled {
                reel.completedAt = Date()
                storage.update(reel)
                currentReel = reel
                state = .complete
            }
        }
    }

    func cancelGeneration() {
        generationTask?.cancel()
        generationTask = nil
        for i in scenes.indices {
            if scenes[i].status == .running || scenes[i].status == .pending {
                scenes[i].status = .pending
            }
        }
        state = .preview
    }

    func reset() {
        generationTask?.cancel()
        generationTask = nil
        motivationalText = ""
        scenes = []
        currentReel = nil
        overallProgress = 0
        state = .idle
    }

    // MARK: - Helpers

    private func fail(_ message: String) {
        errorMessage = message
        showingError = true
    }
}
