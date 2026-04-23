import Foundation

// MARK: - Errors

enum VideoGenerationError: LocalizedError {
    case invalidURL
    case invalidResponse
    case noAPIKey
    case apiError(Int, String)
    case notImplemented(VideoProvider)
    case timeout

    var errorDescription: String? {
        switch self {
        case .invalidURL:
            return "Invalid API URL."
        case .invalidResponse:
            return "Received an unexpected response from the API."
        case .noAPIKey:
            return "No API key found. Please add your key in Settings."
        case .apiError(let code, let message):
            return "API error \(code): \(message)"
        case .notImplemented(let provider):
            return "\(provider.rawValue) is not yet fully supported."
        case .timeout:
            return "Generation timed out. Please try again."
        }
    }
}

// MARK: - Service

final class VideoGenerationService {
    static let shared = VideoGenerationService()
    private init() {}

    // MARK: Submit

    /// Submits a text-to-video request and returns the remote task ID.
    func generate(
        prompt: String,
        provider: VideoProvider,
        apiKey: String,
        duration: Int,
        aspectRatio: VideoGeneration.AspectRatio
    ) async throws -> String {
        switch provider {
        case .runwayML:
            return try await runwayMLGenerate(
                prompt: prompt, apiKey: apiKey,
                duration: duration, aspectRatio: aspectRatio
            )
        case .stabilityAI:
            return try await stabilityAIGenerate(
                prompt: prompt, apiKey: apiKey, duration: duration
            )
        case .pika:
            throw VideoGenerationError.notImplemented(.pika)
        }
    }

    // MARK: Poll

    /// Returns the current status and output URL (if complete) for a task.
    func poll(
        taskId: String,
        provider: VideoProvider,
        apiKey: String
    ) async throws -> (status: GenerationStatus, videoURL: String?) {
        switch provider {
        case .runwayML:
            return try await runwayMLPoll(taskId: taskId, apiKey: apiKey)
        case .stabilityAI:
            return try await stabilityAIPoll(taskId: taskId, apiKey: apiKey)
        case .pika:
            throw VideoGenerationError.notImplemented(.pika)
        }
    }

    // MARK: - RunwayML

    private func runwayMLGenerate(
        prompt: String,
        apiKey: String,
        duration: Int,
        aspectRatio: VideoGeneration.AspectRatio
    ) async throws -> String {
        let url = try endpoint("\(VideoProvider.runwayML.baseURL)/text_to_video")
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("Bearer \(apiKey)", forHTTPHeaderField: "Authorization")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("2024-11-06", forHTTPHeaderField: "X-Runway-Version")

        // gen3a (non-turbo) produces higher-resolution, higher-quality output
        let body: [String: Any] = [
            "promptText": prompt,
            "model": "gen3a",
            "duration": duration,
            "ratio": aspectRatio.rawValue
        ]
        request.httpBody = try JSONSerialization.data(withJSONObject: body)

        let data = try await performRequest(request)
        let json = try parseJSON(data)
        guard let taskId = json["id"] as? String else {
            throw VideoGenerationError.invalidResponse
        }
        return taskId
    }

    private func runwayMLPoll(
        taskId: String,
        apiKey: String
    ) async throws -> (GenerationStatus, String?) {
        let url = try endpoint("\(VideoProvider.runwayML.baseURL)/tasks/\(taskId)")
        var request = URLRequest(url: url)
        request.httpMethod = "GET"
        request.setValue("Bearer \(apiKey)", forHTTPHeaderField: "Authorization")
        request.setValue("2024-11-06", forHTTPHeaderField: "X-Runway-Version")

        let data = try await performRequest(request)
        let json = try parseJSON(data)
        let status = GenerationStatus(rawValue: json["status"] as? String ?? "") ?? .pending
        let outputURL = (json["output"] as? [String])?.first
        return (status, outputURL)
    }

    // MARK: - Stability AI

    private func stabilityAIGenerate(
        prompt: String,
        apiKey: String,
        duration: Int
    ) async throws -> String {
        let url = try endpoint(VideoProvider.stabilityAI.baseURL)
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("Bearer \(apiKey)", forHTTPHeaderField: "Authorization")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")

        // width/height set to 1024 for high-resolution output
        let body: [String: Any] = [
            "text_prompts": [["text": prompt, "weight": 1.0]],
            "cfg_scale": 2.5,
            "motion_bucket_id": 40,
            "seconds": duration,
            "width": 1024,
            "height": 576
        ]
        request.httpBody = try JSONSerialization.data(withJSONObject: body)

        let data = try await performRequest(request)
        let json = try parseJSON(data)
        guard let generationId = json["id"] as? String else {
            throw VideoGenerationError.invalidResponse
        }
        return generationId
    }

    private func stabilityAIPoll(
        taskId: String,
        apiKey: String
    ) async throws -> (GenerationStatus, String?) {
        let url = try endpoint("https://api.stability.ai/v2beta/image-to-video/result/\(taskId)")
        var request = URLRequest(url: url)
        request.httpMethod = "GET"
        request.setValue("Bearer \(apiKey)", forHTTPHeaderField: "Authorization")
        request.setValue("video/*", forHTTPHeaderField: "Accept")

        let (data, response) = try await URLSession.shared.data(for: request)
        if let http = response as? HTTPURLResponse {
            if http.statusCode == 200 {
                // Response is the video itself — return a data URI or save to disk
                let tmpURL = FileManager.default.temporaryDirectory
                    .appendingPathComponent("\(taskId).mp4")
                try data.write(to: tmpURL)
                return (.succeeded, tmpURL.absoluteString)
            } else if http.statusCode == 202 {
                return (.running, nil)
            } else {
                throw VideoGenerationError.apiError(http.statusCode, String(data: data, encoding: .utf8) ?? "")
            }
        }
        throw VideoGenerationError.invalidResponse
    }

    // MARK: - Helpers

    private func endpoint(_ string: String) throws -> URL {
        guard let url = URL(string: string) else {
            throw VideoGenerationError.invalidURL
        }
        return url
    }

    private func performRequest(_ request: URLRequest) async throws -> Data {
        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse,
              (200...299).contains(http.statusCode) else {
            let code = (response as? HTTPURLResponse)?.statusCode ?? 0
            let msg  = String(data: data, encoding: .utf8) ?? "Unknown error"
            throw VideoGenerationError.apiError(code, msg)
        }
        return data
    }

    private func parseJSON(_ data: Data) throws -> [String: Any] {
        guard let json = try JSONSerialization.jsonObject(with: data) as? [String: Any] else {
            throw VideoGenerationError.invalidResponse
        }
        return json
    }
}
