import Foundation

struct ReelScene: Identifiable, Codable {
    let id: String
    let index: Int
    let originalText: String
    var videoPrompt: String
    var status: GenerationStatus
    var taskId: String?
    var videoURL: String?

    init(index: Int, originalText: String, videoPrompt: String) {
        self.id = UUID().uuidString
        self.index = index
        self.originalText = originalText
        self.videoPrompt = videoPrompt
        self.status = .pending
    }
}

struct Reel: Identifiable, Codable {
    let id: String
    let originalText: String
    var scenes: [ReelScene]
    let createdAt: Date
    var completedAt: Date?
    let provider: String
    let duration: Int
    let aspectRatio: VideoGeneration.AspectRatio

    var overallStatus: GenerationStatus {
        if scenes.allSatisfy({ $0.status == .succeeded }) { return .succeeded }
        if scenes.contains(where: { $0.status == .failed })  { return .failed }
        if scenes.contains(where: { $0.status == .running }) { return .running }
        return .pending
    }

    var completedCount: Int { scenes.filter { $0.status == .succeeded }.count }
    var failedCount: Int    { scenes.filter { $0.status == .failed    }.count }
}
