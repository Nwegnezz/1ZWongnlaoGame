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

test("Home displays Finger Picker cover in the Hero and Game Cards", async ({ page }, testInfo) => {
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
  const heroSlide = hero.locator(".hero-game-slide:has(.game-card-cover--finger-picker)").nth(1);
  const heroButton = heroSlide.locator(".hero-game-card");
  await heroButton.scrollIntoViewIfNeeded();
  await expect(heroButton).toHaveAttribute("aria-label", "เปิดเกม Finger Picker");

  const heroCover = heroButton.locator(".game-card-cover--finger-picker");
  await expect(heroCover).toBeVisible();

  const heroKingsCupButton = hero
    .locator(".hero-game-slide:has(.game-card-cover--playing-card) .hero-game-card")
    .nth(1);
  const gameCard = gameCards.locator(".game-card:has(.game-card-cover--finger-picker)");
  const kingsCupCard = gameCards.locator(".game-card:has(.game-card-cover--playing-card)");
  const spinWheelCard = gameCards.getByRole("button", { name: "เปิดเกม Spin Wheel" });
  await expect(gameCard).toHaveCount(1);
  await expect(gameCard).toBeVisible();
  await expect(gameCard.locator(".game-card-cover--finger-picker")).toBeVisible();
  await expect(kingsCupCard).toHaveCount(1);
  await expect(spinWheelCard).toHaveCount(1);

  const homeBackgroundColor = await page
    .locator(".home-screen")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  const coverSurfaceColors = await Promise.all([
    heroKingsCupButton.evaluate((element) => getComputedStyle(element).backgroundColor),
    heroButton.evaluate((element) => getComputedStyle(element).backgroundColor),
    kingsCupCard.evaluate((element) => getComputedStyle(element).backgroundColor),
    spinWheelCard.evaluate((element) => getComputedStyle(element).backgroundColor),
    gameCard.evaluate((element) => getComputedStyle(element).backgroundColor),
  ]);
  expect(homeBackgroundColor).toBe("rgb(25, 24, 20)");
  expect(coverSurfaceColors).toEqual([
    "rgb(228, 182, 79)",
    "rgb(105, 108, 72)",
    "rgb(228, 182, 79)",
    "rgb(185, 87, 64)",
    "rgb(105, 108, 72)",
  ]);

  const gameCardStyle = await gameCard.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      color: style.color,
      borderColor: style.borderTopColor,
      borderWidth: style.borderTopWidth,
    };
  });
  expect(gameCardStyle).toEqual({
    color: "rgb(248, 243, 232)",
    borderColor: "rgb(25, 24, 20)",
    borderWidth: "2px",
  });
  await expect(gameCard.locator(".game-cover__finger-picker-plate")).toHaveCount(1);
  await expect(gameCard.locator(".game-cover__finger-picker-selected")).toHaveCount(1);
  await expect
    .poll(() =>
      gameCard
        .locator(".game-cover__finger-picker-plate")
        .evaluate((element) => getComputedStyle(element).fill),
    )
    .toBe("rgb(25, 24, 20)");

  const geometry = await Promise.all([
    heroButton.evaluate((button) => {
      const buttonRect = button.getBoundingClientRect();
      const cover = button.querySelector(".game-card-cover--finger-picker");
      if (!cover) throw new Error("Finger Picker Hero cover is missing.");
      const coverRect = cover.getBoundingClientRect();
      return {
        button: {
          x: buttonRect.x,
          y: buttonRect.y,
          width: buttonRect.width,
          height: buttonRect.height,
        },
        cover: { x: coverRect.x, y: coverRect.y, width: coverRect.width, height: coverRect.height },
        coverInsideButton:
          coverRect.width > 0 &&
          coverRect.height > 0 &&
          coverRect.left >= buttonRect.left - 1 &&
          coverRect.top >= buttonRect.top - 1 &&
          coverRect.right <= buttonRect.right + 1 &&
          coverRect.bottom <= buttonRect.bottom + 1,
      };
    }),
    gameCard.evaluate((card) => {
      const cardRect = card.getBoundingClientRect();
      const cover = card.querySelector(".game-card-cover--finger-picker");
      if (!cover) throw new Error("Finger Picker Game Card cover is missing.");
      const coverRect = cover.getBoundingClientRect();
      return {
        card: { x: cardRect.x, y: cardRect.y, width: cardRect.width, height: cardRect.height },
        cover: { x: coverRect.x, y: coverRect.y, width: coverRect.width, height: coverRect.height },
        coverInsideCard:
          coverRect.width > 0 &&
          coverRect.height > 0 &&
          coverRect.left >= cardRect.left - 1 &&
          coverRect.top >= cardRect.top - 1 &&
          coverRect.right <= cardRect.right + 1 &&
          coverRect.bottom <= cardRect.bottom + 1,
      };
    }),
  ]);

  expect(geometry[0].coverInsideButton).toBe(true);
  expect(geometry[1].coverInsideCard).toBe(true);

  await testInfo.attach("home-hero-kings-cup.png", {
    body: await heroKingsCupButton.screenshot({ animations: "disabled" }),
    contentType: "image/png",
  });
  await testInfo.attach("home-hero-finger-picker.png", {
    body: await heroButton.screenshot({ animations: "disabled" }),
    contentType: "image/png",
  });
  await testInfo.attach("home-card-kings-cup.png", {
    body: await kingsCupCard.screenshot({ animations: "disabled" }),
    contentType: "image/png",
  });
  await testInfo.attach("home-card-finger-picker.png", {
    body: await gameCard.screenshot({ animations: "disabled" }),
    contentType: "image/png",
  });
  await testInfo.attach("home-finger-picker-cover-geometry.json", {
    body: JSON.stringify(
      {
        viewport: page.viewportSize(),
        coverSurfaceColors,
        hero: geometry[0],
        gameCard: geometry[1],
      },
      null,
      2,
    ),
    contentType: "application/json",
  });

  expect(diagnostics, `Unexpected browser diagnostics:\n${diagnostics.join("\n")}`).toEqual([]);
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
