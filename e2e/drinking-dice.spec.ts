import { expect, test, type Page } from "@playwright/test";

async function openDrinkingDice(page: Page) {
  await page.goto("/");
  await page
    .getByRole("region", { name: "คืนนี้เล่นอะไรดี?" })
    .getByRole("button", { name: "เปิดเกม Drinking Dice" })
    .click();
  await expect(page.getByRole("heading", { name: "Drinking Dice" })).toBeVisible();
}

async function tapAndExpectRule(
  page: Page,
  badge: string,
  title: string,
  randomSamples: [number, number, number],
) {
  await page.evaluate((samples: number[]) => {
    let cursor = 0;
    Math.random = () => samples[cursor++] ?? 0;
  }, randomSamples);

  const tray = page.locator(".dice-tray");
  await tray.click();
  await expect(tray).toBeDisabled();
  await expect(page.locator(".dice-result-title")).toHaveText("รอลุ้นลูกสุดท้าย…");
  await expect(page.getByText(badge, { exact: true })).toBeVisible({ timeout: 4000 });
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  await expect(tray).toBeEnabled({ timeout: 4000 });
}

test("Drinking Dice rolls three dice, locks during animation, and displays each rule category", async ({
  page,
}, testInfo) => {
  test.setTimeout(30_000);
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

  await openDrinkingDice(page);
  await expect(page.locator(".die-scene")).toHaveCount(3);

  await tapAndExpectRule(page, "ตองเอี่ยว 1-1-1", "ซวยรับจบ", [0, 0, 0]);
  await tapAndExpectRule(page, "11 ไฮโล", "ทั้งวงมีเฮ!", [0.67, 0.67, 0]);
  await tapAndExpectRule(page, "คู่ 2", "คู่หูชนแก้ว", [0.17, 0.17, 0.67]);
  await tapAndExpectRule(page, "ต่ำ · 7 แต้ม", "เลขอาถรรพ์", [0, 0.17, 0.5]);
  await tapAndExpectRule(page, "สูง · 15 แต้ม", "ยกทั้งวง", [0.5, 0.67, 0.84]);

  const shellGeometry = await page.locator(".game-screen").evaluate((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
    clientHeight: element.clientHeight,
    scrollHeight: element.scrollHeight,
  }));
  expect(shellGeometry.scrollWidth).toBeLessThanOrEqual(shellGeometry.clientWidth);
  expect(shellGeometry.scrollHeight).toBeLessThanOrEqual(shellGeometry.clientHeight);

  await testInfo.attach("drinking-dice-result.png", {
    body: await page.locator(".dice-result-card").screenshot({ animations: "disabled" }),
    contentType: "image/png",
  });
  await testInfo.attach("drinking-dice-geometry.json", {
    body: JSON.stringify({ viewport: page.viewportSize(), shellGeometry }, null, 2),
    contentType: "application/json",
  });
  await testInfo.attach("drinking-dice-browser-diagnostics.json", {
    body: JSON.stringify({ browser: testInfo.project.name, diagnostics }, null, 2),
    contentType: "application/json",
  });
  expect(diagnostics, `Unexpected browser diagnostics:\n${diagnostics.join("\n")}`).toEqual([]);
});

test("Drinking Dice grants motion permission and starts a roll from accelerometer events", async ({
  page,
}) => {
  await page.addInitScript(() => {
    class MockDeviceMotionEvent extends Event {}
    Object.defineProperty(MockDeviceMotionEvent, "requestPermission", {
      configurable: true,
      value: async () => "granted",
    });
    Object.defineProperty(window, "DeviceMotionEvent", {
      configurable: true,
      value: MockDeviceMotionEvent,
    });
    Math.random = () => 0.1;
  });

  await openDrinkingDice(page);
  await page.getByRole("button", { name: "เปิดโหมดเขย่า" }).click();
  await expect(page.getByRole("button", { name: "เขย่าทอยเปิดอยู่" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.evaluate(() => {
    const dispatchMotion = (x: number) => {
      const event = new Event("devicemotion");
      Object.defineProperty(event, "accelerationIncludingGravity", {
        value: { x, y: 0, z: 0 },
      });
      Object.defineProperty(event, "acceleration", { value: null });
      window.dispatchEvent(event);
    };
    dispatchMotion(0);
    dispatchMotion(20);
  });

  await expect(page.locator(".dice-tray")).toBeDisabled();
  await expect(page.getByText("ซวยรับจบ", { exact: true })).toBeVisible({ timeout: 4000 });
});

test("Drinking Dice keeps tap-to-roll available when motion permission is denied", async ({
  page,
}) => {
  await page.addInitScript(() => {
    class MockDeviceMotionEvent extends Event {}
    Object.defineProperty(MockDeviceMotionEvent, "requestPermission", {
      configurable: true,
      value: async () => "denied",
    });
    Object.defineProperty(window, "DeviceMotionEvent", {
      configurable: true,
      value: MockDeviceMotionEvent,
    });
    Math.random = () => 0.1;
  });

  await openDrinkingDice(page);
  await page.getByRole("button", { name: "เปิดโหมดเขย่า" }).click();
  await expect(page.getByRole("button", { name: "ไม่ได้รับสิทธิ์เขย่า" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.locator(".dice-tray").click();
  await expect(page.locator(".dice-tray")).toBeDisabled();
  await expect(page.getByText("ซวยรับจบ", { exact: true })).toBeVisible({ timeout: 4000 });
});

test("Drinking Dice respects reduced motion and remains inside the viewport", async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.1;
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDrinkingDice(page);
  await page.locator(".dice-tray").click();

  await expect(page.locator(".die-scene.is-rolling")).toHaveCount(3);
  const animationNames = await page
    .locator(".die-scene.is-rolling")
    .evaluateAll((elements) => elements.map((element) => getComputedStyle(element).animationName));
  expect(animationNames.every((name) => name === "none")).toBe(true);
  await expect(page.getByText("ซวยรับจบ", { exact: true })).toBeVisible({ timeout: 1500 });

  const geometry = await page.locator(".game-screen").evaluate((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
    clientHeight: element.clientHeight,
    scrollHeight: element.scrollHeight,
  }));
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth);
  expect(geometry.scrollHeight).toBeLessThanOrEqual(geometry.clientHeight);
});


test("Drinking Dice Brick result meets WCAG AA contrast and keeps its Brick accent", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await openDrinkingDice(page);
  await page.locator(".dice-tray").click();
  await expect(page.getByText("ซวยรับจบ", { exact: true })).toBeVisible({ timeout: 4000 });

  const styles = await page.locator(".dice-result-card--brick").evaluate((element) => {
    const card = getComputedStyle(element);
    const description = getComputedStyle(element.querySelector(".dice-result-desc") as Element);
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
  expect(styles.border).toBe("rgb(185, 87, 64)");
  expect(styles.contrast).toBeGreaterThanOrEqual(4.5);
});
