import SwiftUI
import AVKit

struct GalleryView: View {
    @StateObject private var vm = GalleryViewModel()
    @State private var selected: VideoGeneration?

    var body: some View {
        Group {
            if vm.generations.isEmpty {
                emptyState
            } else {
                generationList
            }
        }
        .onAppear { vm.load() }
        .sheet(item: $selected) { gen in
            VideoDetailView(generation: gen)
        }
    }

    // MARK: - Empty State

    private var emptyState: some View {
        VStack(spacing: 16) {
            Image(systemName: "film.stack")
                .font(.system(size: 64))
                .foregroundStyle(.purple.opacity(0.6))
            Text("No Videos Yet")
                .font(.title2.weight(.semibold))
            Text("Generated videos will appear here.")
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
        }
        .padding()
    }

    // MARK: - List

    private var generationList: some View {
        List {
            ForEach(vm.generations) { gen in
                GenerationRow(generation: gen)
                    .contentShape(Rectangle())
                    .onTapGesture {
                        if gen.status == .succeeded { selected = gen }
                    }
                    .listRowInsets(EdgeInsets(top: 8, leading: 16, bottom: 8, trailing: 16))
                    .listRowSeparator(.hidden)
                    .listRowBackground(Color.clear)
            }
            .onDelete { offsets in
                vm.delete(at: offsets)
            }
        }
        .listStyle(.plain)
        .refreshable { vm.load() }
    }
}

// MARK: - Row

private struct GenerationRow: View {
    let generation: VideoGeneration

    var statusColor: Color {
        switch generation.status {
        case .succeeded: return .green
        case .failed:    return .red
        case .running:   return .orange
        default:         return .gray
        }
    }

    var body: some View {
        HStack(spacing: 12) {
            // Thumbnail / status icon
            ZStack {
                RoundedRectangle(cornerRadius: 10)
                    .fill(Color(.secondarySystemBackground))
                    .frame(width: 72, height: 72)

                if generation.status == .running {
                    ProgressView()
                        .tint(.purple)
                } else {
                    Image(systemName: statusIcon)
                        .font(.title2)
                        .foregroundStyle(statusColor)
                }
            }

            VStack(alignment: .leading, spacing: 4) {
                Text(generation.prompt)
                    .font(.subheadline.weight(.medium))
                    .lineLimit(2)

                HStack(spacing: 8) {
                    Label(generation.provider, systemImage: "cpu")
                    Text("·")
                    Text("\(generation.duration)s")
                    Text("·")
                    Text(generation.aspectRatio.displayName)
                }
                .font(.caption)
                .foregroundStyle(.secondary)

                HStack(spacing: 4) {
                    Circle()
                        .fill(statusColor)
                        .frame(width: 6, height: 6)
                    Text(generation.status.displayName)
                        .font(.caption.weight(.medium))
                        .foregroundStyle(statusColor)
                }
            }

            Spacer()

            if generation.status == .succeeded {
                Image(systemName: "chevron.right")
                    .font(.caption)
                    .foregroundStyle(.tertiary)
            }
        }
        .padding(12)
        .background(Color(.secondarySystemBackground))
        .clipShape(RoundedRectangle(cornerRadius: 14))
    }

    private var statusIcon: String {
        switch generation.status {
        case .succeeded: return "checkmark.circle.fill"
        case .failed:    return "xmark.circle.fill"
        case .pending:   return "clock.fill"
        case .cancelled: return "slash.circle.fill"
        case .running:   return "arrow.triangle.2.circlepath"
        }
    }
}

#Preview {
    NavigationStack { GalleryView() }
}
