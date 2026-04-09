import Foundation

enum GenerationStatus: String, Codable {
    case pending = "PENDING"
    case running = "RUNNING"
    case succeeded = "SUCCEEDED"
    case failed = "FAILED"
    case cancelled = "CANCELLED"

    var displayName: String {
        switch self {
        case .pending:   return "Queued"
        case .running:   return "Generating…"
        case .succeeded: return "Complete"
        case .failed:    return "Failed"
        case .cancelled: return "Cancelled"
        }
    }

    var isTerminal: Bool {
        switch self {
        case .succeeded, .failed, .cancelled: return true
        default: return false
        }
    }
}

struct VideoGeneration: Identifiable, Codable {
    let id: String
    let prompt: String
    var status: GenerationStatus
    var videoURL: String?
    var thumbnailURL: String?
    let createdAt: Date
    var completedAt: Date?
    let provider: String
    var duration: Int          // seconds
    var aspectRatio: AspectRatio

    enum AspectRatio: String, Codable, CaseIterable {
        case landscape = "16:9"
        case portrait  = "9:16"
        case square    = "1:1"

        var displayName: String { rawValue }

        var icon: String {
            switch self {
            case .landscape: return "rectangle.landscape"
            case .portrait:  return "rectangle.portrait"
            case .square:    return "square"
            }
        }
    }
}
