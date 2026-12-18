import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";

describe("Phase 1 app shell and Phase 2 King's Cup", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("shows the home headline and both launch games", () => {
    window.history.replaceState({}, "", "/");
    render(<App />);
    expect(screen.getByRole("heading", { name: /พร้อมยัง.*วงนี้ใครจะซวย/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: "เปิดเกม King's Cup" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "เปิดเกม Spin Wheel" })).toBeTruthy();
  });

  it("uses shared SVG icons on the home and Spin Wheel screens", () => {
    window.history.replaceState({}, "", "/");
    render(<App />);
    const gameCard = screen.getByRole("button", { name: "เปิดเกม Spin Wheel" });
    expect(gameCard.querySelector("svg")).toBeTruthy();

    fireEvent.click(gameCard);
    const backButton = screen.getByRole("button", { name: "กลับหน้าแรก" });
    expect(backButton.querySelector("svg")).toBeTruthy();
    expect(document.querySelector(".game-shell-art svg")).toBeTruthy();
  });

  it("opens King's Cup and reveals by interacting with the card itself", () => {
    window.history.replaceState({}, "", "/");
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "เปิดเกม King's Cup" }));

    const faceDownCard = screen.getByRole("button", { name: /ไพ่คว่ำ/ });
    expect(faceDownCard).toBeTruthy();
    expect(screen.queryByRole("button", { name: /จั่วไพ่/ })).toBeNull();

    fireEvent.click(faceDownCard);
    expect(screen.getByText("1 / 52")).toBeTruthy();
    expect(screen.getByText(/แตะหรือปัดขึ้นบนไพ่เพื่อเก็บใบนี้/)).toBeTruthy();
  });

  it("opens Spin Wheel shell and supports cancelling the return confirmation", () => {
    window.history.replaceState({}, "", "/");
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "เปิดเกม Spin Wheel" }));
    expect(screen.getByRole("heading", { name: "Spin Wheel" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "กลับหน้าแรก" }));
    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "อยู่ต่อ" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByRole("heading", { name: "Spin Wheel" })).toBeTruthy();
  });

  it("returns home after explicit confirmation from the Spin Wheel shell", () => {
    window.history.replaceState({}, "", "/");
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "เปิดเกม Spin Wheel" }));
    fireEvent.click(screen.getByRole("button", { name: "กลับหน้าแรก" }));
    const dialog = screen.getByRole("alertdialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "กลับหน้าแรก" }));
    expect(screen.getByRole("heading", { name: "คืนนี้เล่นอะไรดี?" })).toBeTruthy();
  });
});
