import Foundation

struct MotivationalPromptEngine {

    // MARK: - Scene Parsing

    static func parseScenes(from text: String) -> [String] {
        let lines = text
            .components(separatedBy: .newlines)
            .map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
            .filter { line in
                guard !line.isEmpty, line.count > 4 else { return false }
                return !line.hasPrefix("#") && !line.hasPrefix("//")
            }

        let meaningful = lines.filter { $0.count > 10 }
        if meaningful.count >= 2 { return meaningful }

        // Fall back to sentence splitting when lines are too short
        var sentences: [String] = []
        text.enumerateSubstrings(in: text.startIndex..., options: .bySentences) { sub, _, _, _ in
            if let s = sub?.trimmingCharacters(in: .whitespacesAndNewlines),
               s.count > 10, !s.hasPrefix("#") {
                sentences.append(s)
            }
        }
        return sentences.isEmpty ? meaningful : sentences
    }

    // MARK: - Video Prompt Generation

    static func buildVideoPrompt(from line: String) -> String {
        let lower = line.lowercased()
        let theme = detectTheme(lower)
        return "\(theme), cinematic 4K, dramatic lighting, slow motion, ultra-high resolution"
    }

    // MARK: - Theme Detection

    private static func detectTheme(_ text: String) -> String {
        let themes: [(keywords: [String], prompt: String)] = [
            (
                ["warrior", "fight", "fighter", "battle", "combat", "strength", "alpha", "beast", "beastmode"],
                "Extreme slow-motion close-up of a warrior's clenched fist rising in triumph, chiaroscuro shadows, epic golden-hour atmosphere, hyper-detailed"
            ),
            (
                ["ego", "truth", "lie", "lying", "denial", "face it", "mirror", "honest"],
                "A lone figure staring into a shattered mirror in a dark room, single shaft of dramatic light, cinematic noir atmosphere, hyper-detailed"
            ),
            (
                ["rise", "fearless", "overcome", "ascend", "climb", "peak", "above", "top"],
                "Silhouette of a person ascending a jagged mountain peak at golden sunrise, volumetric god-rays, epic wide-angle cinematic shot"
            ),
            (
                ["discipline", "grind", "hard work", "sacrifice", "dedicate", "train", "hustle", "stayhard", "grindmode", "noexcuses"],
                "Lone athlete training in an empty gym at dawn, sweat catching a shaft of cold light, hyper-detailed cinematic slow-motion"
            ),
            (
                ["break", "pain", "struggle", "pressure", "suffer", "difficult", "hard"],
                "Slow-motion of a figure walking into a raging storm, rain parting around them, cinematic wide shot, dramatic atmosphere"
            ),
            (
                ["sovereign", "king", "crown", "control", "mastery", "ruler", "empire", "dominance", "selfmastery"],
                "Lone figure standing on a clifftop overlooking a vast kingdom at cinematic sunset, epic wide shot, volumetric clouds, hyper-detailed"
            ),
            (
                ["mind", "mental", "mindset", "mentality", "inner", "innerpower", "focus", "clarity"],
                "Macro close-up of intense focused eyes with shafts of light emerging from darkness, cinematic depth of field, hyper-detailed"
            ),
            (
                ["fire", "burn", "flame", "ignite", "spark", "passion", "power"],
                "Explosive slow-motion fire erupting upward in golden and crimson light, ultra-wide cinematic bokeh, hyper-detailed"
            ),
            (
                ["control", "power"],
                "A powerful figure in silhouette commanding a dramatic landscape at twilight, cinematic framing, volumetric light"
            ),
        ]

        for theme in themes {
            if theme.keywords.contains(where: { text.contains($0) }) {
                return theme.prompt
            }
        }

        return "Epic cinematic wide shot of an empty road stretching to a dramatic golden horizon, volumetric clouds, ultra-high resolution"
    }
}
