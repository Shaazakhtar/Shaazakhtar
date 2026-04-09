import SwiftUI
import Combine

@MainActor
final class GalleryViewModel: ObservableObject {
    @Published var generations: [VideoGeneration] = []

    private let storage = VideoStorageService.shared

    func load() {
        generations = storage.loadAll().sorted { $0.createdAt > $1.createdAt }
    }

    func delete(at offsets: IndexSet) {
        offsets.forEach { idx in
            storage.delete(generations[idx])
        }
        load()
    }

    func delete(_ generation: VideoGeneration) {
        storage.delete(generation)
        load()
    }
}
