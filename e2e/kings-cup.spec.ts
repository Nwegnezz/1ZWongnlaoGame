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

test("the fourth King ends the game and restart clears the saved deck", async ({ page }) => {
  const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  const suits = ["spades", "hearts", "diamonds", "clubs"];
  const orderedDeck = suits.flatMap((suit) =>
    ranks.map((rank) => ({ id: `${rank}-${suit}`, rank, suit })),
  );
  const kings = orderedDeck.filter((card) => card.rank === "K");
  const nonKings = orderedDeck.filter((card) => card.rank !== "K");
  const kingFirstDeck = [...kings, ...nonKings];

  await page.addInitScript(
    ({ storageKey, deck }) => {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({
          version: 1,
          deck,
          drawnCardIds: [],
          currentCardId: null,
          kingCount: 0,
          stage: "ready",
          activeRules: {
            thumbMasterCardId: null,
            buddyCardId: null,
            houseRuleCardId: null,
          },
        }),
      );
    },
    { storageKey: "1z:kings-cup:session:v1", deck: kingFirstDeck },
  );

  await page.goto("/games/kings-cup");
  const card = page.getByTestId("playing-card");

  for (let kingNumber = 1; kingNumber <= 3; kingNumber += 1) {
    await card.click();
    await expect(
      page.getByRole("heading", { name: new RegExp(`King #${kingNumber}`) }),
    ).toBeVisible();
    await card.click();
  }

  await card.click();
  await expect(page.getByRole("heading", { name: "The Final King", exact: true })).toBeVisible();
  await expect(page.getByText(/ดื่มเครื่องดื่มแอลกอฮอล์ในแก้วกลางให้หมด/)).toBeVisible();
  await expect(page.getByRole("button", { name: "เริ่มเกมใหม่" })).toBeVisible();

  await page.getByRole("button", { name: "เริ่มเกมใหม่" }).click();
  const restartDialog = page.getByRole("alertdialog");
  await expect(restartDialog).toBeVisible();
  await restartDialog.getByRole("button", { name: "เริ่มเกมใหม่" }).click();

  await expect(card).toHaveAttribute("aria-label", /ไพ่คว่ำ/);
  await expect(page.getByText("0 / 52")).toBeVisible();
});
