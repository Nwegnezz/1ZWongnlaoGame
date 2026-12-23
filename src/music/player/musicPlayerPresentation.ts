export type TrackDisplayMetadataInput = {
  title: string;
  artist: string | null;
  album: string | null;
};

function normalizeMetadataText(value: string | null | undefined): string {
  return (value ?? "").normalize("NFKC").replace(/\s+/gu, " ").trim().toLocaleLowerCase();
}

function stripLeadingArtist(album: string, artist: string): string {
  if (normalizeMetadataText(album.slice(0, artist.length)) !== normalizeMetadataText(artist)) {
    return album;
  }

  return album
    .slice(artist.length)
    .replace(/^[\s\-–—:|·]+/u, "")
    .trim();
}

/**
 * Return only album metadata that adds information beyond the displayed title/artist.
 * This is presentation-only: it never mutates the Library record or IndexedDB.
 */
export function getDisplayAlbum(
  album: string | null,
  title: string,
  artist: string | null,
): string | null {
  const value = album?.trim();
  if (!value) return null;

  const normalizedAlbum = normalizeMetadataText(value);
  if (!normalizedAlbum) return null;

  if (
    normalizedAlbum === normalizeMetadataText(title) ||
    normalizedAlbum === normalizeMetadataText(artist)
  ) {
    return null;
  }

  if (artist?.trim()) {
    const withoutArtist = stripLeadingArtist(value, artist.trim());
    if (
      withoutArtist !== value &&
      normalizeMetadataText(withoutArtist) === normalizeMetadataText(title)
    ) {
      return null;
    }
  }

  return value;
}

export function formatTrackTitle(title: string): string {
  return title.trim().replace(/(\s+(?:W\/|feat\.?|ft\.?))\s+/giu, "$1\u00a0");
}

export function getTrackByline({ title, artist, album }: TrackDisplayMetadataInput): string {
  const displayArtist = artist?.trim() || "ไม่ทราบศิลปิน";
  const displayAlbum = getDisplayAlbum(album, title, artist);
  return displayAlbum ? `${displayArtist} · ${displayAlbum}` : displayArtist;
}
