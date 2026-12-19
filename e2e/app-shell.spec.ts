import { expect, test } from "@playwright/test";

test("home cards open the game shell and the exit confirmation works", async ({
  page,
}, testInfo) => {
  const diagnostics: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      diagnostics.push(`console.${message.type()}: ${message.text()}`);
    }
  });
  page.on("pageerror", (error) => diagnostics.push(`pageerror: ${error.message}`));
  page.on("requestfailed", (request) => {
    diagnostics.push(`requestfailed: ${request.method()} ${new URL(request.url()).origin}`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400) {
      diagnostics.push(`http.${response.status()}: ${new URL(response.url()).origin}`);
    }
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: /พร้อมยัง/ })).toBeVisible();

  const hero = page.getByRole("region", { name: "เลือกเกม" });
  const gameCards = page.getByRole("region", { name: "คืนนี้เล่นอะไรดี?" });

  await expect(hero.getByRole("button", { name: "เปิดเกม King's Cup" })).toBeVisible();
  await expect(gameCards.getByRole("button", { name: "เปิดเกม King's Cup" })).toBeVisible();
  await expect(gameCards.getByRole("button", { name: "เปิดเกม Spin Wheel" })).toBeVisible();
  await expect(gameCards.getByRole("button", { name: "เปิดเกม Finger Picker" })).toBeVisible();

  await gameCards.getByRole("button", { name: "เปิดเกม King's Cup" }).click();
  await expect(page.getByTestId("playing-card")).toBeVisible();
  await expect(page.getByRole("heading", { name: "ส่งมือถือให้คนถัดไป" })).toBeVisible();
  await expect(page.getByRole("button", { name: /จั่วไพ่/ })).toHaveCount(0);
  await page.getByRole("button", { name: /ไพ่คว่ำ/ }).click();
  await expect(page.locator(".playing-card")).toHaveClass(/is-flipped/);
  await page.getByRole("button", { name: "กลับหน้าแรก" }).click();

  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "กลับหน้าแรก" }).click();
  await expect(page.getByRole("heading", { name: "คืนนี้เล่นอะไรดี?" })).toBeVisible();

  await testInfo.attach("browser-diagnostics.json", {
    body: JSON.stringify(
      { browser: testInfo.project.name, viewport: page.viewportSize(), diagnostics },
      null,
      2,
    ),
    contentType: "application/json",
  });
  expect(diagnostics, `Unexpected diagnostics: ${diagnostics.join("\n")}`).toEqual([]);
});

test("game shell stays within both supported desktop viewports", async ({ page }) => {
  for (const viewport of [
    { width: 1366, height: 768 },
    { width: 1920, height: 1080 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/games/spin-wheel");
    const setupScreen = page.locator(".spin-wheel-setup-screen");
    await expect(setupScreen).toBeVisible();
    const metrics = await setupScreen.evaluate((element) => ({
      scrollWidth: element.scrollWidth,
      scrollHeight: element.scrollHeight,
      clientWidth: element.clientWidth,
      clientHeight: element.clientHeight,
    }));
    expect(
      metrics.scrollWidth,
      `Horizontal overflow at ${viewport.width}×${viewport.height}`,
    ).toBeLessThanOrEqual(metrics.clientWidth);
    expect(
      metrics.scrollHeight,
      `Vertical overflow at ${viewport.width}×${viewport.height}`,
    ).toBeLessThanOrEqual(metrics.clientHeight);
  }
});

test("narrow mobile landscape shows the rotate-device notice", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");
  await expect(page.getByRole("status")).toContainText("กลับมาแนวตั้งกันเถอะ");
});
