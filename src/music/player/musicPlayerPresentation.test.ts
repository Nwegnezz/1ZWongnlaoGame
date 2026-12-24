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
    expect(getDisplayAlbum("Late Night Sessions", "Dirtytalk", "GUZT")).toBe("Late Night Sessions");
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

  it("removes a duplicated leading artist from filename-derived titles", () => {
    expect(
      formatTrackTitle(
        "Fieldddd - MUIC ft.YUNGTARR (Prod. By TPondabeat) [Official Audio]",
        "Fieldddd",
      ),
    ).toBe("MUIC ft.\u00a0YUNGTARR (Prod. By TPondabeat) [Official Audio]");
  });

  it("does not remove an artist name without an explicit separator", () => {
    expect(formatTrackTitle("FielddddMUIC", "Fieldddd")).toBe("FielddddMUIC");
  });

  it("matches the leading artist exactly and ignores case", () => {
    expect(formatTrackTitle("FIELDDDD — MUIC", "Fieldddd")).toBe("MUIC");
    expect(formatTrackTitle("Fielddddd - MUIC", "Fieldddd")).toBe("Fielddddd - MUIC");
  });

  it("keeps collaboration markers attached with or without a source space", () => {
    expect(formatTrackTitle("DIRTYTALK W/ YUNGTARR")).toBe("DIRTYTALK W/\u00a0YUNGTARR");
    expect(formatTrackTitle("Song feat. Guest")).toBe("Song feat.\u00a0Guest");
    expect(formatTrackTitle("Song ft.YUNGTARR")).toBe("Song ft.\u00a0YUNGTARR");
  });
});
