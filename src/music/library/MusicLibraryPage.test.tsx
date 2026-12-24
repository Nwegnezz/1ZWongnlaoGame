import "fake-indexeddb/auto";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../../App";

describe("Phase 11.2 Music Library route", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/music/library");
  });

  it("opens the local Music Library without adding a permanent Home entry", async () => {
    render(<App />);
    expect(await screen.findByRole("heading", { name: "คลังเพลงของเรา" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /เลือกไฟล์เพลง/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /เลือกทั้งโฟลเดอร์/ })).toBeTruthy();
    expect(screen.getByText(/ไม่ได้อัปโหลดไป Server/)).toBeTruthy();
  });
});
