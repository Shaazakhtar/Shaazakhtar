import SwiftUI
import AVKit

struct VideoDetailView: View {
    let generation: VideoGeneration
    @Environment(\.dismiss) private var dismiss

    private var player: AVPlayer? {
        guard let urlString = generation.videoURL,
              let url = URL(string: urlString) else { return nil }
        return AVPlayer(url: url)
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 20) {
                    // Video player
                    if let player {
                        VideoPlayer(player: player)
                            .frame(height: 280)
                            .clipShape(RoundedRectangle(cornerRadius: 16))
                            .onAppear { player.play() }
                    } else {
                        RoundedRectangle(cornerRadius: 16)
                            .fill(Color(.secondarySystemBackground))
                            .frame(height: 280)
                            .overlay {
                                Image(systemName: "video.slash")
                                    .font(.largeTitle)
                                    .foregroundStyle(.secondary)
                            }
                    }

                    // Metadata card
                    VStack(alignment: .leading, spacing: 12) {
                        metadataRow(icon: "text.quote", label: "Prompt", value: generation.prompt)
                        Divider()
                        metadataRow(icon: "cpu", label: "Provider", value: generation.provider)
                        Divider()
                        metadataRow(icon: "clock", label: "Duration", value: "\(generation.duration) seconds")
                        Divider()
                        metadataRow(icon: "aspectratio", label: "Aspect Ratio", value: generation.aspectRatio.displayName)
                        Divider()
                        metadataRow(icon: "calendar", label: "Created", value: generation.createdAt.formatted(date: .abbreviated, time: .shortened))
                    }
                    .padding()
                    .background(Color(.secondarySystemBackground))
                    .clipShape(RoundedRectangle(cornerRadius: 16))

                    // Share button
                    if let urlString = generation.videoURL,
                       let url = URL(string: urlString) {
                        ShareLink(item: url) {
                            Label("Share Video", systemImage: "square.and.arrow.up")
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 14)
                                .background(Color.purple)
                                .foregroundStyle(.white)
                                .clipShape(RoundedRectangle(cornerRadius: 12))
                        }
                    }
                }
                .padding()
            }
            .navigationTitle("Video Detail")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Done") { dismiss() }
                }
            }
        }
    }

    @ViewBuilder
    private func metadataRow(icon: String, label: String, value: String) -> some View {
        HStack(alignment: .top, spacing: 12) {
            Image(systemName: icon)
                .frame(width: 20)
                .foregroundStyle(.purple)
            VStack(alignment: .leading, spacing: 2) {
                Text(label)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                Text(value)
                    .font(.subheadline)
            }
            Spacer()
        }
    }
}
