import { expect, test } from "@playwright/test";

for (const viewportWidth of [390, 440]) {
  test(`Croc Dentist touch targets stay at least 44px at ${viewportWidth}px`, async ({ page }) => {
    await page.setViewportSize({ width: viewportWidth, height: 844 });
    await page.goto("/");
    await page
      .getByRole("region", { name: "คืนนี้เล่นอะไรดี?" })
      .getByRole("button", { name: "เปิดเกม Croc Dentist" })
      .click();

    for (const toothCount of [8, 10, 12, 16]) {
      await page.getByRole("button", { name: `${toothCount} ซี่` }).click();

      const toothBoxes = await page.locator(".croc-tooth").evaluateAll((elements) =>
        elements.map((element) => {
          const rect = element.getBoundingClientRect();
          return {
            width: rect.width,
            height: rect.height,
            left: rect.left,
            right: rect.right,
          };
        }),
      );

      expect(toothBoxes).toHaveLength(toothCount);
      expect(
        toothBoxes.every(
          (box) =>
            box.width >= 44 && box.height >= 44 && box.left >= 0 && box.right <= viewportWidth,
        ),
      ).toBe(true);

      const screenGeometry = await page.locator(".game-screen").evaluate((element) => ({
        clientWidth: element.clientWidth,
        scrollWidth: element.scrollWidth,
      }));
      expect(screenGeometry.scrollWidth).toBeLessThanOrEqual(screenGeometry.clientWidth);
    }
  });
}

test("Croc Dentist snap animation follows the specification and reduced-motion setting", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0.21;
  });
  await page.goto("/");
  await page
    .getByRole("region", { name: "คืนนี้เล่นอะไรดี?" })
    .getByRole("button", { name: "เปิดเกม Croc Dentist" })
    .click();

  const motionDurations = await page
    .locator(".croc-snout-upper, .croc-cavity, .croc-jaw-lower")
    .evaluateAll((elements) =>
      elements.map((element) => Number.parseFloat(getComputedStyle(element).transitionDuration)),
    );
  expect(motionDurations).toEqual([0.38, 0.38, 0.38]);

  await page.emulateMedia({ reducedMotion: "reduce" });
  const reducedDurations = await page
    .locator(".croc-snout-upper, .croc-cavity, .croc-jaw-lower")
    .evaluateAll((elements) =>
      elements.map((element) => Number.parseFloat(getComputedStyle(element).transitionDuration)),
    );
  expect(reducedDurations.every((duration) => duration <= 0.001)).toBe(true);

  await page.getByRole("button", { name: "ซี่ที่ 3" }).click();
  await expect(page.getByText("งับแล้ว!")).toBeVisible();
  await expect(page.getByRole("button", { name: "เล่นรอบใหม่" })).toBeVisible();
});

test("Croc Dentist marks safe teeth, locks after snap, and replays the selected tooth count", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.goto("/");
  await page
    .getByRole("region", { name: "คืนนี้เล่นอะไรดี?" })
    .getByRole("button", { name: "เปิดเกม Croc Dentist" })
    .click();

  await page.getByRole("button", { name: "12 ซี่" }).click();
  const safeTooth = page.getByRole("button", { name: "ซี่ที่ 2", exact: true });
  await safeTooth.click();
  await expect(page.getByRole("button", { name: "ซี่ที่ 2 กดแล้ว", exact: true })).toBeDisabled();
  await expect(page.getByText("เหลือ 11 ซี่")).toBeVisible();

  await page.getByRole("button", { name: "ซี่ที่ 1", exact: true }).click();
  await expect(page.getByText("งับแล้ว!")).toBeVisible();
  await expect(page.getByText("ซี่ที่ 1 · กับดัก!")).toBeVisible();
  await expect(page.locator(".croc-tooth:disabled")).toHaveCount(12);

  await page.getByRole("button", { name: "เล่นรอบใหม่" }).click();
  await expect(page.getByText("เหลือ 12 ซี่")).toBeVisible();
  await expect(page.locator(".croc-mouth-board.is-snapped")).toHaveCount(0);
  await expect(page.locator(".croc-tooth")).toHaveCount(12);
  await expect(page.locator(".croc-tooth:disabled")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "ซี่ที่ 2", exact: true })).toBeEnabled();
});


test("Croc Dentist snapped result meets WCAG AA contrast and keeps its Mustard border", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.goto("/");
  await page
    .getByRole("region", { name: "คืนนี้เล่นอะไรดี?" })
    .getByRole("button", { name: "เปิดเกม Croc Dentist" })
    .click();
  await page.getByRole("button", { name: "ซี่ที่ 1", exact: true }).click();
  await expect(page.getByText("งับแล้ว!")).toBeVisible();

  const styles = await page.locator(".croc-result-card.is-snapped").evaluate((element) => {
    const card = getComputedStyle(element);
    const description = getComputedStyle(element.querySelector(".croc-result-desc") as Element);
    const channels = (value: string) => {
      const matches = value.match(/\\d+(?:\\.\\d+)?/g);
      if (!matches || matches.length < 3) throw new Error(`Unsupported color value: ${value}`);
      return matches.slice(0, 3).map(Number);
    };
    const luminance = (value: string) => {
      const [red, green, blue] = channels(value).map((channel) => {
        const srgb = channel / 255;
        return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    const [lighter, darker] = [luminance(description.color), luminance(card.backgroundColor)].sort(
      (a, b) => b - a,
    );
    return {
      foreground: description.color,
      background: card.backgroundColor,
      border: card.borderTopColor,
      contrast: (lighter + 0.05) / (darker + 0.05),
    };
  });

  expect(styles.foreground).toBe("rgb(248, 243, 232)");
  expect(styles.background).toBe("rgb(36, 34, 29)");
  expect(styles.border).toBe("rgb(228, 182, 79)");
  expect(styles.contrast).toBeGreaterThanOrEqual(4.5);
});
