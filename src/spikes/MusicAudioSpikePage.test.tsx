import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../App";

describe("Phase 11.1 Music Audio Spike route", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/__spikes/music-audio");
  });

  it("opens the isolated audio test page without adding a Home entry", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "Music Audio Spike" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "เส้นทางการเล่นเสียง" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "เลือกไฟล์จากเครื่อง" })).toBeTruthy();
  });
});
