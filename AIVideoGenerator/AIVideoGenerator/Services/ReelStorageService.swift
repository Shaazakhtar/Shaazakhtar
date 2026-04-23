import Foundation

final class ReelStorageService {
    static let shared = ReelStorageService()

    private let storageKey = "saved_reels"
    private let decoder   = JSONDecoder()
    private let encoder   = JSONEncoder()

    private init() {
        decoder.dateDecodingStrategy = .iso8601
        encoder.dateEncodingStrategy = .iso8601
    }

    func save(_ reel: Reel) {
        var all = loadAll()
        all.append(reel)
        persist(all)
    }

    func update(_ reel: Reel) {
        var all = loadAll()
        if let idx = all.firstIndex(where: { $0.id == reel.id }) {
            all[idx] = reel
        } else {
            all.append(reel)
        }
        persist(all)
    }

    func delete(_ reel: Reel) {
        var all = loadAll()
        all.removeAll { $0.id == reel.id }
        persist(all)
    }

    func loadAll() -> [Reel] {
        guard let data = UserDefaults.standard.data(forKey: storageKey),
              let reels = try? decoder.decode([Reel].self, from: data) else {
            return []
        }
        return reels
    }

    private func persist(_ reels: [Reel]) {
        if let data = try? encoder.encode(reels) {
            UserDefaults.standard.set(data, forKey: storageKey)
        }
    }
}
