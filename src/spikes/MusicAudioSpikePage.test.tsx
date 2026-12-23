import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../App";

describe("Phase 11.1 Music Audio Spike retirement", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/__spikes/music-audio");
  });

  it("keeps the experimental Spike out of the production route and shows Home instead", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "คืนนี้เล่นอะไรดี?" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Music Audio Spike" })).toBeNull();
  });
});
