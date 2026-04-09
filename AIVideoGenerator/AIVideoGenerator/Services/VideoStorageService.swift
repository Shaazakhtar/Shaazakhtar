import Foundation

final class VideoStorageService {
    static let shared = VideoStorageService()

    private let storageKey = "saved_video_generations"
    private let decoder = JSONDecoder()
    private let encoder = JSONEncoder()

    private init() {
        decoder.dateDecodingStrategy = .iso8601
        encoder.dateEncodingStrategy = .iso8601
    }

    func save(_ generation: VideoGeneration) {
        var all = loadAll()
        all.append(generation)
        persist(all)
    }

    func update(_ generation: VideoGeneration) {
        var all = loadAll()
        if let idx = all.firstIndex(where: { $0.id == generation.id }) {
            all[idx] = generation
        } else {
            all.append(generation)
        }
        persist(all)
    }

    func delete(_ generation: VideoGeneration) {
        var all = loadAll()
        all.removeAll { $0.id == generation.id }
        persist(all)
    }

    func loadAll() -> [VideoGeneration] {
        guard let data = UserDefaults.standard.data(forKey: storageKey),
              let generations = try? decoder.decode([VideoGeneration].self, from: data) else {
            return []
        }
        return generations
    }

    private func persist(_ generations: [VideoGeneration]) {
        if let data = try? encoder.encode(generations) {
            UserDefaults.standard.set(data, forKey: storageKey)
        }
    }
}
