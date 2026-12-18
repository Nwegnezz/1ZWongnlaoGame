import { expect, test } from "@playwright/test";

test("King's Cup reveals from the card itself and restores the session after reload", async ({ page }) => {
  await page.goto("/games/kings-cup");

  const card = page.getByRole("button", { name: /ไพ่คว่ำ/ });
  await expect(card).toBeVisible();
  await expect(page.getByRole("button", { name: /จั่วไพ่/ })).toHaveCount(0);

  await card.click();
  await expect(page.locator(".playing-card")).toHaveClass(/is-flipped/);
  await expect(page.getByText("เปิดแล้ว").first()).toBeVisible();

  const drawnRank = await page.locator(".card-rank-main, .card-ace-label, .card-corner--top strong").first().innerText();
  await page.reload();

  await expect(page.locator(".playing-card")).toHaveClass(/is-flipped/);
  await expect(page.getByText("เปิดแล้ว").first()).toBeVisible();
  await expect(page.locator(".card-rank-main, .card-ace-label, .card-corner--top strong").first()).toHaveText(drawnRank);
});

test("King's Cup supports an upward swipe directly on the card", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/games/kings-cup");

  const card = page.getByTestId("playing-card");
  await expect(card).toBeVisible();
  const bounds = await card.boundingBox();
  if (!bounds) throw new Error("Playing card has no bounding box");

  const x = bounds.x + bounds.width / 2;
  await page.mouse.move(x, bounds.y + bounds.height * 0.68);
  await page.mouse.down();
  await page.mouse.move(x, bounds.y + bounds.height * 0.32, { steps: 5 });
  await page.mouse.up();

  await expect(card).toHaveClass(/is-flipped/);
});
