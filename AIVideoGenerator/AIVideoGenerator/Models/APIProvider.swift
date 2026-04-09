import Foundation

enum VideoProvider: String, CaseIterable, Identifiable {
    case runwayML    = "RunwayML"
    case stabilityAI = "Stability AI"
    case pika        = "Pika"

    var id: String { rawValue }

    var baseURL: String {
        switch self {
        case .runwayML:    return "https://api.dev.runwayml.com/v1"
        case .stabilityAI: return "https://api.stability.ai/v2beta/image-to-video"
        case .pika:        return "https://api.pika.art/v1"
        }
    }

    var description: String {
        switch self {
        case .runwayML:
            return "Gen-3 Alpha Turbo — High-quality cinematic video from text"
        case .stabilityAI:
            return "Stable Video Diffusion — Fast text-to-video generation"
        case .pika:
            return "Pika 1.0 — Creative and stylised video generation"
        }
    }

    var supportedDurations: [Int] {
        switch self {
        case .runwayML:    return [5, 10]
        case .stabilityAI: return [3, 4]
        case .pika:        return [3, 5, 8]
        }
    }

    var apiKeyInstructions: String {
        switch self {
        case .runwayML:
            return "Get your API key at app.runwayml.com → Account → API"
        case .stabilityAI:
            return "Get your API key at platform.stability.ai → Account → API Keys"
        case .pika:
            return "Get your API key at pika.art → Developer → API"
        }
    }
}
