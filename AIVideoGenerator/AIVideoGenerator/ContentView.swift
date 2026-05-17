import SwiftUI

struct ContentView: View {
    var body: some View {
        TabView {
            NavigationStack {
                GenerateView()
                    .navigationTitle("AI Video")
                    .navigationBarTitleDisplayMode(.large)
            }
            .tabItem {
                Label("Generate", systemImage: "video.badge.plus")
            }

            NavigationStack {
                GalleryView()
                    .navigationTitle("Gallery")
                    .navigationBarTitleDisplayMode(.large)
            }
            .tabItem {
                Label("Gallery", systemImage: "photo.stack")
            }

            NavigationStack {
                ReelView()
            }
            .tabItem {
                Label("Reels", systemImage: "film.stack")
            }

            NavigationStack {
                SettingsView()
                    .navigationTitle("Settings")
                    .navigationBarTitleDisplayMode(.large)
            }
            .tabItem {
                Label("Settings", systemImage: "gear")
            }
        }
        .tint(.purple)
    }
}

#Preview {
    ContentView()
}
