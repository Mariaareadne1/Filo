import Foundation

/// Mirrors lib/widgetSnapshot.ts (WidgetSnapshot v1). The app writes it as a
/// JSON string into the shared App Group; see lib/widget.ts.
struct ThreadSnapshot: Codable, Equatable {
    struct Place: Codable, Equatable, Hashable {
        let name: String
        let rank: Int
    }

    let version: Int
    let category: String?
    let title: String
    let places: [Place]

    static let empty = ThreadSnapshot(version: 1, category: nil, title: "Your thread", places: [])

    /// Shown in the widget gallery and while WidgetKit redacts.
    static let sample = ThreadSnapshot(
        version: 1,
        category: "cafe",
        title: "Your cafes",
        places: [
            Place(name: "Sightglass", rank: 1),
            Place(name: "Blue Bottle", rank: 2),
            Place(name: "Ritual", rank: 3),
            Place(name: "Four Barrel", rank: 4),
            Place(name: "Saint Frank", rank: 5),
        ]
    )
}

enum SnapshotStore {
    /// Must match app.json ios.entitlements and lib/widget.ts.
    static let appGroup = "group.com.anonymous.Filo"
    static let key = "filo.widget.snapshot"

    static func load() -> ThreadSnapshot {
        guard
            let defaults = UserDefaults(suiteName: appGroup),
            let json = defaults.string(forKey: key),
            let data = json.data(using: .utf8),
            let snapshot = try? JSONDecoder().decode(ThreadSnapshot.self, from: data)
        else {
            return .empty
        }
        return snapshot
    }
}

enum DeepLink {
    /// Opens the Rankings tab (expo-router route app/(app)/rankings.tsx).
    static func rankings(category: String?) -> URL {
        var components = URLComponents()
        components.scheme = "filo"
        components.host = "rankings"
        if let category, !category.isEmpty {
            components.queryItems = [URLQueryItem(name: "category", value: category)]
        }
        return components.url ?? URL(string: "filo://rankings")!
    }
}
