"use client";

import { useEffect } from "react";
import { saveArea } from "@/lib/area-pref";

/** Opening an area's page makes it the visitor's area (header switch, home, search). */
export default function RememberArea({ slug }: { slug: string }) {
  useEffect(() => saveArea(slug), [slug]);
  return null;
}
