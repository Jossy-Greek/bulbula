import SwiftUI

/// The title, search (iOS's glass search bar) and categories, then the places.
struct DirectoryView: View {
    @Environment(DirectoryModel.self) private var model
    @Environment(AdminModel.self) private var admin
    @State private var query = ""
    @State private var category: String?
    /// The chosen area's slug, kept between launches; empty means every area.
    @AppStorage("area") private var area = ""

    var body: some View {
        TimelineView(.everyMinute) { context in
            let now = Hours.addisNow(context.date)
            let places = model.directory?.listings.matching(query, category: category, area: area.isEmpty ? nil : area) ?? []
            let areas = (model.directory?.areas ?? []).filter { ($0.count ?? 0) > 0 }
            List {
                if areas.count > 1 {
                    Areas(areas: areas, selected: $area)
                        .listRowInsets(EdgeInsets())
                        .listRowBackground(Color.clear)
                        .listRowSeparator(.hidden)
                }
                if let categories = model.directory?.categories {
                    // Only categories with places in the chosen area.
                    let shown = area.isEmpty ? categories : categories.filter { c in model.directory?.listings.contains { $0.category.slug == c.slug && $0.area?.slug == area } ?? false }
                    Categories(categories: shown, selected: $category)
                        .listRowInsets(EdgeInsets())
                        .listRowBackground(Color.clear)
                        .listRowSeparator(.hidden)
                }
                Section {
                    ForEach(places) { place in
                        NavigationLink(value: Route.place(place.slug)) {
                            PlaceRow(place: place, showCategory: category == nil, areaName: area.isEmpty && areas.count > 1 ? place.area?.name : nil, now: now)
                        }
                    }
                }
            }
            .overlay {
                if model.directory == nil {
                    if model.failed {
                        ContentUnavailableView {
                            Text("Can't reach Bulbula")
                        } actions: {
                            Button("Try again") { Task { await model.refresh() } }.buttonStyle(.glassProminent)
                        }
                    } else {
                        ProgressView()
                    }
                } else if places.isEmpty {
                    ContentUnavailableView { Text("No places") }
                }
            }
        }
        .navigationTitle("Bulbula")
        .searchable(text: $query, prompt: Text("Search"))
        // Analytics (Track.swift): admins aren't counted; a view each time the list shows.
        .onAppear {
            Track.enabled = admin.session == nil
            Track.view()
        }
        .onChange(of: admin.session == nil) { _, signedOut in Track.enabled = signedOut }
        .onChange(of: category) { _, picked in if let picked { Track.filter(picked) } }
        .onChange(of: area) { _, picked in
            if !picked.isEmpty { Track.filter("area:\(picked)") }
            // A category with nothing in the new area would leave an empty list.
            if let c = category, !(model.directory?.listings.contains { $0.category.slug == c && (picked.isEmpty || $0.area?.slug == picked) } ?? false) { category = nil }
        }
        // A search counts once typing pauses, with how many places it found.
        .task(id: "\(query)|\(category ?? "")") {
            let q = query.trimmingCharacters(in: .whitespaces)
            guard q.count >= 2 else { return }
            try? await Task.sleep(for: .seconds(1.5))
            guard !Task.isCancelled else { return }
            Track.search(q.lowercased(), results: model.directory?.listings.matching(q, category: category, area: area.isEmpty ? nil : area).count ?? 0)
        }
        .refreshable {
            await model.refresh()
            await admin.reload()
        }
        .toolbar {
            ToolbarItemGroup(placement: .topBarTrailing) {
                if admin.session != nil && admin.waiting > 0 {
                    NavigationLink(value: Route.review) {
                        Image(systemName: "checklist")
                            .overlay(alignment: .topTrailing) { Circle().fill(Color.closed).frame(width: 8, height: 8).offset(x: 3, y: -3) }
                    }
                    .accessibilityLabel(Text("Review"))
                }
                NavigationLink(value: Route.settings) { Image(systemName: "gearshape") }
                    .accessibilityLabel(Text("Settings"))
            }
        }
    }
}

/// Area chips on glass: "All areas", then each area. Tapping the chosen one again shows all.
private struct Areas: View {
    let areas: [Area]
    @Binding var selected: String

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            GlassEffectContainer(spacing: 8) {
                HStack(spacing: 8) {
                    Chip(label: Text("All areas"), on: selected.isEmpty) { selected = "" }
                    ForEach(areas, id: \.slug) { a in
                        Chip(label: Text(verbatim: a.name), on: selected == a.slug) { selected = selected == a.slug ? "" : a.slug }
                    }
                }
                .padding(.horizontal, 16)
                .padding(.top, 6)
            }
        }
        .scrollClipDisabled()
    }
}

/// Category chips on glass; the chosen one tinted. Tapping it again shows all.
private struct Categories: View {
    let categories: [Category]
    @Binding var selected: String?

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            GlassEffectContainer(spacing: 8) {
                HStack(spacing: 8) {
                    Chip(label: Text("All"), on: selected == nil) { selected = nil }
                    ForEach(categories, id: \.slug) { c in
                        Chip(label: Text(verbatim: c.name), on: selected == c.slug) { selected = selected == c.slug ? nil : c.slug }
                    }
                }
                .padding(.horizontal, 16)
                .padding(.vertical, 6)
            }
        }
        .scrollClipDisabled()
    }
}

private struct Chip: View {
    let label: Text
    let on: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            label
                .font(.subheadline.weight(on ? .semibold : .medium))
                .foregroundStyle(on ? Color.white : Color.primary)
                .padding(.horizontal, 14)
                .padding(.vertical, 9)
        }
        .buttonStyle(.plain)
        .glassEffect(on ? .regular.tint(.brand).interactive() : .regular.interactive(), in: .capsule)
    }
}

private struct PlaceRow: View {
    let place: Place
    let showCategory: Bool
    /// Shown after the category while every area is listed.
    var areaName: String? = nil
    let now: (day: Int, minutes: Int)

    var body: some View {
        HStack(spacing: 14) {
            IconTile(category: place.category)
            VStack(alignment: .leading, spacing: 3) {
                Text(verbatim: place.name).font(.body.weight(.semibold)).lineLimit(2)
                let status = OpenLine(place.hoursSpec, now: now, short: true)
                if status != nil || showCategory || areaName != nil {
                    HStack(spacing: 5) {
                        if let status {
                            Circle().fill(status.color).frame(width: 6, height: 6)
                            Text(status.label).foregroundStyle(status.color).fontWeight(.medium)
                        }
                        if status != nil && showCategory { Text(verbatim: "·").foregroundStyle(.secondary) }
                        if showCategory { Text(verbatim: place.category.name).foregroundStyle(.secondary) }
                        if let areaName { Text(verbatim: (showCategory || status != nil ? "· " : "") + areaName).foregroundStyle(.secondary) }
                    }
                    .font(.subheadline)
                    .lineLimit(1)
                }
            }
        }
        .padding(.vertical, 2)
    }
}
