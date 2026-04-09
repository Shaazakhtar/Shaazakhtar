import SwiftUI
import Combine

@MainActor
final class GenerateViewModel: ObservableObject {

    // MARK: - Inputs
    @Published var prompt: String = ""
    @Published var selectedProvider: VideoProvider = .runwayML
    @Published var selectedDuration: Int = 5
    @Published var selectedAspectRatio: VideoGeneration.AspectRatio = .landscape

    // MARK: - State
    @Published var isGenerating: Bool = false
    @Published var progress: Double = 0
    @Published var statusMessage: String = ""
    @Published var errorMessage: String?
    @Published var showingError: Bool = false
    @Published var generatedVideoURL: String?
    @Published var showingResult: Bool = false

    var availableDurations: [Int] { selectedProvider.supportedDurations }

    private let service = VideoGenerationService.shared
    private let storage = VideoStorageService.shared

    // MARK: - Generate

    func generate() async {
        let trimmedPrompt = prompt.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmedPrompt.isEmpty else {
            fail("Please enter a description for your video.")
            return
        }

        let apiKey = storedAPIKey(for: selectedProvider)
        guard !apiKey.isEmpty else {
            fail("No API key for \(selectedProvider.rawValue).\n\(selectedProvider.apiKeyInstructions)")
            return
        }

        resetState()

        // Persist a local record immediately so the Gallery shows it straight away.
        var record = VideoGeneration(
            id: UUID().uuidString,
            prompt: trimmedPrompt,
            status: .pending,
            videoURL: nil,
            thumbnailURL: nil,
            createdAt: Date(),
            completedAt: nil,
            provider: selectedProvider.rawValue,
            duration: selectedDuration,
            aspectRatio: selectedAspectRatio
        )
        storage.save(record)

        do {
            statusMessage = "Submitting request…"
            let taskId = try await service.generate(
                prompt: trimmedPrompt,
                provider: selectedProvider,
                apiKey: apiKey,
                duration: selectedDuration,
                aspectRatio: selectedAspectRatio
            )

            record.status = .running
            storage.update(record)
            statusMessage = "Generating video…"
            progress = 0.05

            // Poll until complete or timeout (5 min).
            let timeout: TimeInterval = 300
            let start = Date()

            while Date().timeIntervalSince(start) < timeout {
                try await Task.sleep(nanoseconds: 4_000_000_000) // 4 s

                let elapsed = Date().timeIntervalSince(start)
                progress = min(0.05 + (elapsed / timeout) * 0.9, 0.95)

                let (status, videoURL) = try await service.poll(
                    taskId: taskId,
                    provider: selectedProvider,
                    apiKey: apiKey
                )

                if status == .succeeded, let url = videoURL {
                    record.status = .succeeded
                    record.videoURL = url
                    record.completedAt = Date()
                    storage.update(record)

                    progress = 1.0
                    statusMessage = "Your video is ready!"
                    generatedVideoURL = url
                    showingResult = true
                    break

                } else if status == .failed {
                    record.status = .failed
                    storage.update(record)
                    throw VideoGenerationError.apiError(0, "Generation failed on the server.")

                } else if status == .cancelled {
                    record.status = .cancelled
                    storage.update(record)
                    break
                }
            }

            if !record.status.isTerminal {
                record.status = .failed
                storage.update(record)
                throw VideoGenerationError.timeout
            }

        } catch {
            fail(error.localizedDescription)
        }

        isGenerating = false
    }

    // MARK: - Helpers

    private func storedAPIKey(for provider: VideoProvider) -> String {
        UserDefaults.standard.string(forKey: "apiKey_\(provider.rawValue)") ?? ""
    }

    private func resetState() {
        isGenerating = true
        progress = 0
        statusMessage = ""
        errorMessage = nil
        showingError = false
        generatedVideoURL = nil
        showingResult = false
    }

    private func fail(_ message: String) {
        errorMessage = message
        showingError = true
        isGenerating = false
    }
}
