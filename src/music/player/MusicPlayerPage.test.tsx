import "fake-indexeddb/auto";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../App";

describe("Phase 11.3 Music Player route", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/music/player");
  });

  it("opens an empty Player state without starting audio automatically", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);

    render(<App />);

    expect(await screen.findByRole("heading", { name: "พร้อมเปิดเพลงหรือยัง?" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "เปิด Music Library" })).toBeTruthy();
    expect(play).not.toHaveBeenCalled();

    play.mockRestore();
  });

  it("opens Full Player from Home Settings without adding a permanent Home entry", async () => {
    window.history.replaceState({}, "", "/");
    render(<App />);

    expect(screen.queryByRole("button", { name: "Music Player" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "เปิดการตั้งค่า" }));
    fireEvent.click(screen.getByRole("button", { name: "Music Player" }));

    expect(await screen.findByRole("heading", { name: "พร้อมเปิดเพลงหรือยัง?" })).toBeTruthy();
  });
});
