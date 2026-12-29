import { getPublicGallery } from "@/lib/dal/public";
import { jsonError, safeJsonResponse } from "@/lib/http/responses";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawAlbum = searchParams.get("album")?.trim();
  const albumSlug = rawAlbum && /^[a-z0-9-]+$/.test(rawAlbum) ? rawAlbum : undefined;

  const result = await getPublicGallery(albumSlug);
  if (!result.configured) {
    return safeJsonResponse({ configured: false, albums: [], items: [] });
  }
  if (result.error) {
    return jsonError("Unable to load gallery right now.", 500, "DB_ERROR");
  }

  return safeJsonResponse({
    configured: true,
    albums: result.data.albums,
    items: result.data.items,
  });
}
