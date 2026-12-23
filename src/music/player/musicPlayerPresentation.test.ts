import { describe, expect, it } from "vitest";
import { formatTrackTitle, getDisplayAlbum, getTrackByline } from "./musicPlayerPresentation";

describe("music player presentation metadata", () => {
  it("hides an album tag that repeats the artist and title", () => {
    expect(
      getDisplayAlbum("GUZT - DIRTYTALK W/ YUNGTARR", "DIRTYTALK W/ YUNGTARR", "GUZT"),
    ).toBeNull();
  });

  it("hides an album tag that repeats the title or artist", () => {
    expect(getDisplayAlbum("Dirtytalk", "Dirtytalk", "GUZT")).toBeNull();
    expect(getDisplayAlbum("GUZT", "Dirtytalk", "GUZT")).toBeNull();
  });

  it("keeps a distinct album name", () => {
    expect(getDisplayAlbum("Late Night Sessions", "Dirtytalk", "GUZT")).toBe(
      "Late Night Sessions",
    );
  });

  it("builds a concise artist-first byline without duplicate metadata", () => {
    expect(
      getTrackByline({
        title: "DIRTYTALK W/ YUNGTARR",
        artist: "GUZT",
        album: "GUZT - DIRTYTALK W/ YUNGTARR",
      }),
    ).toBe("GUZT");
  });

  it("keeps collaboration markers attached to the following name", () => {
    expect(formatTrackTitle("DIRTYTALK W/ YUNGTARR")).toBe("DIRTYTALK W/\u00a0YUNGTARR");
    expect(formatTrackTitle("Song feat. Guest")).toBe("Song feat.\u00a0Guest");
  });
});
