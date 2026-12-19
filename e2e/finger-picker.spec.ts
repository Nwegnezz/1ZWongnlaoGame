import { expect, test, type Page, type TestInfo } from "@playwright/test";

function collectDiagnostics(page: Page): string[] {
  const diagnostics: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      diagnostics.push(`console.${message.type()}: ${message.text()}`);
    }
  });

  page.on("pageerror", (error) => {
    diagnostics.push(`pageerror: ${error.message}`);
  });

  page.on("requestfailed", (request) => {
    diagnostics.push(
      `requestfailed: ${request.method()} ${new URL(request.url()).origin}`,
    );
  });

  page.on("response", (response) => {
    if (response.status() >= 400) {
      diagnostics.push(
        `http.${response.status()}: ${response.request().method()} ${new URL(response.url()).origin}`,
      );
    }
  });

  return diagnostics;
}

async function attachDiagnostics(
  diagnostics: string[],
  page: Page,
  testInfo: TestInfo,
): Promise<void> {
  await testInfo.attach("browser-diagnostics.json", {
    body: JSON.stringify(
      {
        browser: testInfo.project.name,
        viewport: page.viewportSize(),
        diagnostics,
      },
      null,
      2,
    ),
    contentType: "application/json",
  });

  expect(diagnostics, `Unexpected browser diagnostics:\n${diagnostics.join("\n")}`).toEqual([]);
}

async function openFingerPicker(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "เปิดเกม Finger Picker" })).toBeVisible();
  await page.getByRole("button", { name: "เปิดเกม Finger Picker" }).click();
  await expect(page).toHaveURL(/\/games\/finger-picker$/);
  await expect(page.getByRole("heading", { name: "Finger Picker" })).toBeVisible();
  await expect(page.getByRole("group", { name: "พื้นที่เล่น Finger Picker" })).toBeVisible();
}

async function addTwoTouchMarkers(page: Page): Promise<void> {
  const surface = page.locator(".finger-picker-surface");
  await surface.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    const createContact = (pointerId: number, x: number, y: number) =>
      new PointerEvent("pointerdown", {
        bubbles: true,
        cancelable: true,
        pointerId,
        pointerType: "touch",
        isPrimary: pointerId === 1,
        button: 0,
        clientX: bounds.left + bounds.width * x,
        clientY: bounds.top + bounds.height * y,
      });

    element.dispatchEvent(createContact(101, 0.28, 0.32));
    element.dispatchEvent(createContact(102, 0.72, 0.68));
  });
}

async function addTwoMouseMarkers(page: Page): Promise<void> {
  const bounds = await page.locator(".finger-picker-surface").boundingBox();
  if (!bounds) {
    throw new Error("Finger Picker play surface has no bounding box.");
  }

  await page.mouse.click(bounds.x + bounds.width * 0.28, bounds.y + bounds.height * 0.32);
  await page.mouse.click(bounds.x + bounds.width * 0.72, bounds.y + bounds.height * 0.68);
}

test("Finger Picker collects contacts, selects a result, and replays on desktop and mobile", async ({
  page,
}, testInfo) => {
  const diagnostics = collectDiagnostics(page);
  await openFingerPicker(page);

  if (testInfo.project.name === "chromium-mobile") {
    await addTwoTouchMarkers(page);
  } else {
    await addTwoMouseMarkers(page);
  }

  await expect(page.locator(".finger-picker-marker")).toHaveCount(2);
  const status = testInfo.project.name === "chromium-mobile"
    ? page.locator(".finger-picker-mobile-status .finger-picker-status-copy")
    : page.locator(".finger-picker-side-status .finger-picker-status-copy");
  await expect(status).toHaveText("รับนิ้วแล้ว 2 จุด");

  const countdown = testInfo.project.name === "chromium-mobile"
    ? page.locator(".finger-picker-mobile-status .finger-picker-countdown")
    : page.locator(".finger-picker-side-status .finger-picker-countdown");
  await expect(countdown).toHaveText(/^[1-3]$/, { timeout: 6_000 });

  await expect(page.locator(".finger-picker-marker.is-selected")).toHaveCount(1, {
    timeout: 6_000,
  });
  await expect(page.locator(".finger-picker-task-copy:visible")).toHaveText(/\S+/);
  await expect(page.getByRole("button", { name: "เล่นอีกรอบ" })).toBeVisible();

  await page.getByRole("button", { name: "เล่นอีกรอบ" }).click();

  await expect(page.locator(".finger-picker-marker")).toHaveCount(0);
  await expect(page.locator(".finger-picker-task-copy:visible")).toHaveCount(0);
  await expect(status).toHaveText("จิ้มพร้อมกัน แล้วกดค้างไว้");

  await attachDiagnostics(diagnostics, page, testInfo);
});

test("Desktop mouse adds on empty space and removes the nearest marker within 32 CSS px", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop virtual-marker behavior.");

  const diagnostics = collectDiagnostics(page);
  await openFingerPicker(page);

  const surface = page.locator(".finger-picker-surface");
  const bounds = await surface.boundingBox();
  if (!bounds) {
    throw new Error("Finger Picker play surface has no bounding box.");
  }

  const centerX = bounds.x + bounds.width * 0.5;
  const centerY = bounds.y + bounds.height * 0.5;

  await page.mouse.click(centerX, centerY);
  await expect(page.locator(".finger-picker-marker")).toHaveCount(1);

  await page.mouse.click(centerX + 24, centerY);
  await expect(page.locator(".finger-picker-marker")).toHaveCount(0);

  await page.mouse.click(centerX + 90, centerY + 80);
  await expect(page.locator(".finger-picker-marker")).toHaveCount(1);

  await attachDiagnostics(diagnostics, page, testInfo);
});

test("Finger Picker game shell remains viewport-bound on both desktop sizes", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop viewport overflow checks.");

  const diagnostics = collectDiagnostics(page);

  for (const viewport of [
    { width: 1366, height: 768 },
    { width: 1920, height: 1080 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/games/finger-picker");

    const metrics = await page.locator(".game-screen").evaluate((element) => ({
      scrollWidth: element.scrollWidth,
      scrollHeight: element.scrollHeight,
      clientWidth: element.clientWidth,
      clientHeight: element.clientHeight,
    }));

    expect(
      metrics.scrollWidth,
      `Horizontal Finger Picker overflow at ${viewport.width}×${viewport.height}`,
    ).toBeLessThanOrEqual(metrics.clientWidth);
    expect(
      metrics.scrollHeight,
      `Vertical Finger Picker overflow at ${viewport.width}×${viewport.height}`,
    ).toBeLessThanOrEqual(metrics.clientHeight);
  }

  await attachDiagnostics(diagnostics, page, testInfo);
});
