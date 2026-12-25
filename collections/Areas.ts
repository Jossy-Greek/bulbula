import type { CollectionConfig } from "payload";
import { canEdit } from "@/lib/access";
import { revalidateDirectory } from "@/lib/revalidate";

/**
 * Neighbourhoods of Addis Ababa the directory covers (Bole Bulbula, Tulu Dimtu, …).
 * Every place belongs to one; the map opens on the area's centre and zoom.
 * Adding an area here needs no code change.
 */
export const Areas: CollectionConfig = {
  slug: "areas",
  admin: { useAsTitle: "name", group: "Directory", defaultColumns: ["name", "slug", "order"] },
  defaultSort: "order",
  access: { read: () => true, create: canEdit, update: canEdit, delete: canEdit },
  hooks: { afterChange: [() => revalidateDirectory()], afterDelete: [() => revalidateDirectory()] },
  fields: [
    {
      type: "row",
      fields: [
        { name: "name", type: "text", required: true, localized: true, admin: { width: "50%", description: "e.g. Bole Bulbula / ቦሌ ቡልቡላ" } },
        { name: "slug", type: "text", required: true, unique: true, index: true, admin: { width: "50%", description: "Used in links: ?area=tulu-dimtu" } },
      ],
    },
    {
      name: "subCity",
      type: "text",
      localized: true,
      admin: { description: "Sub-city, e.g. Bole or Akaki Kaliti. Shown after the area name." },
    },
    {
      type: "row",
      fields: [
        { name: "lat", type: "number", required: true, admin: { width: "33%", step: 0.0001, description: "Map centre" } },
        { name: "lng", type: "number", required: true, admin: { width: "33%", step: 0.0001 } },
        { name: "zoom", type: "number", required: true, defaultValue: 15, min: 11, max: 18, admin: { width: "33%" } },
      ],
    },
    {
      name: "landmarkHint",
      type: "text",
      localized: true,
      admin: { description: "Example shown in the Add a place form, e.g. “near Tulu Dimtu roundabout”." },
    },
    { name: "order", type: "number", defaultValue: 0, admin: { position: "sidebar" } },
  ],
};
