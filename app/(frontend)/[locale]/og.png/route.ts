import Image from "../opengraph-image";

/**
 * The site's share card at a stable address (/en/og.png). Pages that set their own Open Graph
 * title would otherwise lose the image, and the file-based one's address changes every build.
 */
export const revalidate = 86400;

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  return Image({ params });
}
