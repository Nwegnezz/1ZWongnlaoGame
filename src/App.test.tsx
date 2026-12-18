import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("Phase 1 app shell", () => {
  it("shows the home headline and both launch games", () => {
    window.history.replaceState({}, "", "/");
    render(<App />);
    expect(screen.getByRole("heading", { name: /พร้อมยัง.*วงนี้ใครจะซวย/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: "เปิดเกม King's Cup" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "เปิดเกม Spin Wheel" })).toBeTruthy();
  });

  it("opens a game shell and supports cancelling the return confirmation", () => {
    window.history.replaceState({}, "", "/");
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "เปิดเกม King's Cup" }));
    expect(screen.getByRole("heading", { name: "King's Cup" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "กลับหน้าแรก" }));
    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "อยู่ต่อ" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByRole("heading", { name: "King's Cup" })).toBeTruthy();
  });

  it("uses shared SVG icons on the home and game screens", () => {
    window.history.replaceState({}, "", "/");
    render(<App />);

    const kingCard = screen.getByRole("button", { name: "เปิดเกม King's Cup" });
    expect(kingCard.querySelector("svg")).toBeTruthy();

    fireEvent.click(kingCard);
    const backButton = screen.getByRole("button", { name: "กลับหน้าแรก" });
    expect(backButton.querySelector("svg")).toBeTruthy();
    expect(document.querySelector(".game-shell-art svg")).toBeTruthy();
  });

  it("returns home after explicit confirmation", () => {
    window.history.replaceState({}, "", "/");
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "เปิดเกม Spin Wheel" }));
    fireEvent.click(screen.getByRole("button", { name: "กลับหน้าแรก" }));
    const dialog = screen.getByRole("alertdialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "กลับหน้าแรก" }));
    expect(screen.getByRole("heading", { name: "คืนนี้เล่นอะไรดี?" })).toBeTruthy();
  });
});
