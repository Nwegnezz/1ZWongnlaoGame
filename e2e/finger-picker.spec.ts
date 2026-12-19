import { expect, test, type Page, type TestInfo } from "@playwright/test";

function sanitizeDiagnosticText(value: string): string {
  return value.replace(/([?&])[^\s"'<>]*/g, "");
}

const diagnosticsByPage = new WeakMap<Page, string[]>();

async function attachScreenState(
  page: Page,
  testInfo: TestInfo,
  state: "waiting" | "collecting" | "countdown" | "result" | "result-upper" | "result-lower",
): Promise<void> {
  await testInfo.attach(`finger-picker-${testInfo.project.name}-${state}.png`, {
    body: await page.screenshot({ animations: "disabled" }),
    contentType: "image/png",
  });

  const layout = await page.evaluate(() => {
    const measure = (element: Element | null) => {
      if (!element) {
        return null;
      }

      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);

      return {
        rect: {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
        },
        display: style.display,
        visibility: style.visibility,
        opacity: style.opacity,
        position: style.position,
        zIndex: style.zIndex,
        color: style.color,
        backgroundColor: style.backgroundColor,
        inlineLeft: (element as HTMLElement).style.left,
        inlineTop: (element as HTMLElement).style.top,
        offsetParent: measure((element as HTMLElement).offsetParent),
      };
    };

    return {
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
        devicePixelRatio: window.devicePixelRatio,
      },
      mobileBreakpoint: window.matchMedia("(max-width: 900px)").matches,
      surface: measure(document.querySelector(".finger-picker-surface")),
      markers: Array.from(document.querySelectorAll(".finger-picker-marker"), (element) =>
        measure(element),
      ),
      markerRings: Array.from(document.querySelectorAll(".finger-picker-marker-ring"), (element) =>
        measure(element),
      ),
      taskPanels: Array.from(document.querySelectorAll(".finger-picker-task-panel"), (element) =>
        measure(element),
      ),
      taskCopies: Array.from(document.querySelectorAll(".finger-picker-task-copy"), (element) =>
        measure(element),
      ),
      replayButtons: Array.from(
        document.querySelectorAll(".finger-picker-replay-button"),
        (element) => measure(element),
      ),
    };
  });

  await testInfo.attach(`finger-picker-${testInfo.project.name}-${state}-layout.json`, {
    body: JSON.stringify(layout, null, 2),
    contentType: "application/json",
  });
}

test.beforeEach(async ({ page }, testInfo) => {
  diagnosticsByPage.set(page, collectDiagnostics(page));

  if (testInfo.project.name === "chromium-mobile") {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "maxTouchPoints", {
        configurable: true,
        value: 5,
      });
    });
  }
});

test.afterEach(async ({ page }, testInfo) => {
  const diagnostics = diagnosticsByPage.get(page) ?? [];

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
});

function collectDiagnostics(page: Page): string[] {
  const diagnostics: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      diagnostics.push(`console.${message.type()}: ${sanitizeDiagnosticText(message.text())}`);
    }
  });

  page.on("pageerror", (error) => {
    diagnostics.push(`pageerror: ${sanitizeDiagnosticText(error.message)}`);
  });

  page.on("requestfailed", (request) => {
    diagnostics.push(`requestfailed: ${request.method()} ${new URL(request.url()).origin}`);
  });

  page.on("response", (response) => {
    if (response.status() >= 400) {
      const origin = new URL(response.url()).origin;
      diagnostics.push(`http.${response.status()}: ${response.request().method()} ${origin}`);
    }
  });

  return diagnostics;
}

async function openFingerPicker(page: Page): Promise<void> {
  await page.goto("/");
  const hero = page.getByRole("region", { name: "เลือกเกม" });
  const gameCards = page.getByRole("region", { name: "คืนนี้เล่นอะไรดี?" });
  const heroLaunch = hero.getByRole("button", { name: "เปิดเกม Finger Picker" });
  const cardLaunch = gameCards.getByRole("button", { name: "เปิดเกม Finger Picker" });

  await expect(heroLaunch).toBeVisible();
  await expect(cardLaunch).toBeVisible();
  await cardLaunch.click();
  await expect(page).toHaveURL(/\/games\/finger-picker$/);
  await expect(page.getByRole("heading", { name: "Finger Picker" })).toBeVisible();
  await expect(page.getByRole("region", { name: "พื้นที่เล่น Finger Picker" })).toBeVisible();
}

async function runMobileTouchResult(page: Page, randomValue: number): Promise<void> {
  await page.addInitScript((value) => {
    Math.random = () => value;
  }, randomValue);

  await openFingerPicker(page);
  await addTwoTouchMarkers(page);
  await expect(page.locator(".finger-picker-marker")).toHaveCount(2);

  const countdown = page.locator(".finger-picker-mobile-status .finger-picker-countdown");
  await expect(countdown).toHaveText(/^[1-3]$/, { timeout: 6_000 });
  await expect(page.locator(".finger-picker-marker.is-selected")).toHaveCount(1, {
    timeout: 6_000,
  });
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
        isPrimary: pointerId === 101,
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

async function expectMarkersInsidePlaySurface(page: Page): Promise<void> {
  const bounds = await page.locator(".finger-picker-surface").boundingBox();
  const markers = await page.locator(".finger-picker-marker").evaluateAll((elements) =>
    elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
      };
    }),
  );

  if (!bounds) {
    throw new Error("Finger Picker play surface has no bounding box.");
  }

  for (const marker of markers) {
    expect(marker.left).toBeGreaterThanOrEqual(bounds.x - 1);
    expect(marker.top).toBeGreaterThanOrEqual(bounds.y - 1);
    expect(marker.right).toBeLessThanOrEqual(bounds.x + bounds.width + 1);
    expect(marker.bottom).toBeLessThanOrEqual(bounds.y + bounds.height + 1);
  }
}

async function expectResultTaskPanelGeometry(
  page: Page,
  requireSurfaceContainment: boolean,
): Promise<void> {
  const taskPanel = page.locator(".finger-picker-task-panel:visible");
  const taskBounds = await taskPanel.boundingBox();
  const viewport = page.viewportSize();
  const surfaceBounds = requireSurfaceContainment
    ? await page.locator(".finger-picker-surface").boundingBox()
    : null;
  const selectedMarker = await page
    .locator(".finger-picker-marker.is-selected")
    .evaluate((element) => {
      const marker = element.getBoundingClientRect();
      const label = element.querySelector(".finger-picker-marker-label")?.getBoundingClientRect();

      return {
        left: Math.min(marker.left, label?.left ?? marker.left),
        top: Math.min(marker.top, label?.top ?? marker.top),
        right: Math.max(marker.right, label?.right ?? marker.right),
        bottom: Math.max(marker.bottom, label?.bottom ?? marker.bottom),
      };
    });

  if (!taskBounds || !viewport) {
    throw new Error("Task Panel or viewport bounds could not be measured.");
  }

  expect(taskBounds.x).toBeGreaterThanOrEqual(0);
  expect(taskBounds.y).toBeGreaterThanOrEqual(0);
  expect(taskBounds.x + taskBounds.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(taskBounds.y + taskBounds.height).toBeLessThanOrEqual(viewport.height + 1);

  const taskRight = taskBounds.x + taskBounds.width;
  const taskBottom = taskBounds.y + taskBounds.height;
  const minimumGap = 16;
  const separatedHorizontally =
    taskRight <= selectedMarker.left - minimumGap ||
    taskBounds.x >= selectedMarker.right + minimumGap;
  const separatedVertically =
    taskBottom <= selectedMarker.top - minimumGap ||
    taskBounds.y >= selectedMarker.bottom + minimumGap;

  expect(separatedHorizontally || separatedVertically).toBe(true);

  if (requireSurfaceContainment) {
    if (!surfaceBounds) {
      throw new Error("The Mobile play surface bounds could not be measured.");
    }

    expect(taskBounds.x).toBeGreaterThanOrEqual(surfaceBounds.x);
    expect(taskBounds.y).toBeGreaterThanOrEqual(surfaceBounds.y);
    expect(taskRight).toBeLessThanOrEqual(surfaceBounds.x + surfaceBounds.width);
    expect(taskBottom).toBeLessThanOrEqual(surfaceBounds.y + surfaceBounds.height);
  }
}


test("Desktop keyboard controls add and remove markers with Enter and Space", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop keyboard-controls evidence.");

  await page.setViewportSize({ width: 1366, height: 768 });
  await openFingerPicker(page);

  const surface = page.locator(".finger-picker-surface");
  const addButton = page.getByRole("button", { name: "เพิ่ม Marker" });
  const markers = page.locator(".finger-picker-marker");

  await addButton.focus();
  await expect(addButton).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(markers).toHaveCount(1);
  await expect(markers.first()).toHaveClass(/is-source-keyboard/);
  await expect(page.getByRole("button", { name: "ลบ Marker 1" })).toBeVisible();

  await addButton.focus();
  await page.keyboard.press("Space");
  await expect(markers).toHaveCount(2);
  await expect(markers.nth(0)).toHaveClass(/is-source-keyboard/);
  await expect(markers.nth(1)).toHaveClass(/is-source-keyboard/);
  await expect(page.getByRole("button", { name: "ลบ Marker 1" })).toBeVisible();
  const removeSecond = page.getByRole("button", { name: "ลบ Marker 2" });
  await expect(removeSecond).toBeVisible();

  const geometry = await surface.evaluate((element) => {
    const surfaceRect = element.getBoundingClientRect();
    const markers = Array.from(document.querySelectorAll(".finger-picker-marker"));
    const markerRects = markers.map((marker) => {
      const rect = marker.getBoundingClientRect();
      return {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        source: Array.from(marker.classList).find((name) => name.startsWith("is-source-")) ?? null,
      };
    });
    return {
      surface: {
        x: surfaceRect.x,
        y: surfaceRect.y,
        width: surfaceRect.width,
        height: surfaceRect.height,
        left: surfaceRect.left,
        top: surfaceRect.top,
        right: surfaceRect.right,
        bottom: surfaceRect.bottom,
      },
      markers: markerRects,
      markerCentersInsideSurface: markerRects.every(
        (rect) =>
          rect.left >= surfaceRect.left - 1 &&
          rect.top >= surfaceRect.top - 1 &&
          rect.right <= surfaceRect.right + 1 &&
          rect.bottom <= surfaceRect.bottom + 1,
      ),
    };
  });

  expect(geometry.markerCentersInsideSurface).toBe(true);
  await testInfo.attach("finger-picker-keyboard-two-markers.png", {
    body: await page.screenshot({ animations: "disabled" }),
    contentType: "image/png",
  });
  await testInfo.attach("finger-picker-keyboard-two-markers-layout.json", {
    body: JSON.stringify({ viewport: page.viewportSize(), ...geometry }, null, 2),
    contentType: "application/json",
  });

  await removeSecond.focus();
  await expect(removeSecond).toBeFocused();
  await page.keyboard.press("Space");
  await expect(markers).toHaveCount(1);
  await expect(page.getByRole("button", { name: "ลบ Marker 1" })).toBeVisible();

  const removeFirst = page.getByRole("button", { name: "ลบ Marker 1" });
  await removeFirst.focus();
  await page.keyboard.press("Enter");
  await expect(markers).toHaveCount(0);
  await expect(page.getByRole("button", { name: /ลบ Marker/ })).toHaveCount(0);
});

test("Finger Picker selects a result and replays on desktop and mobile", async ({
  page,
}, testInfo) => {
  await openFingerPicker(page);
  await attachScreenState(page, testInfo, "waiting");

  if (testInfo.project.name === "chromium-mobile") {
    await addTwoTouchMarkers(page);
  } else {
    await addTwoMouseMarkers(page);
  }

  const markers = page.locator(".finger-picker-marker");
  await expect(markers).toHaveCount(2);
  await expect(markers.first()).toBeVisible();
  await expect(markers.nth(1)).toBeVisible();
  await expectMarkersInsidePlaySurface(page);
  const status =
    testInfo.project.name === "chromium-mobile"
      ? page.locator(".finger-picker-mobile-status .finger-picker-status-copy")
      : page.locator(".finger-picker-side-status .finger-picker-status-copy");
  await expect(status).toHaveText("รับนิ้วแล้ว 2 จุด");
  await attachScreenState(page, testInfo, "collecting");

  const countdown =
    testInfo.project.name === "chromium-mobile"
      ? page.locator(".finger-picker-mobile-status .finger-picker-countdown")
      : page.locator(".finger-picker-side-status .finger-picker-countdown");
  await expect(countdown).toHaveText(/^[1-3]$/, { timeout: 6_000 });
  await attachScreenState(page, testInfo, "countdown");

  await expect(page.locator(".finger-picker-marker.is-selected")).toHaveCount(1, {
    timeout: 6_000,
  });
  await expectMarkersInsidePlaySurface(page);
  const visibleTaskPanel = page.locator(".finger-picker-task-panel:visible");
  await expect(visibleTaskPanel).toHaveCount(1);
  await expect(visibleTaskPanel.locator(".finger-picker-task-copy")).toHaveText(/\S+/);

  await expectResultTaskPanelGeometry(page, testInfo.project.name === "chromium-mobile");

  const mobileReplay = page.locator(".finger-picker-mobile-replay");
  const desktopReplay = page.locator(".finger-picker-desktop-replay");
  const replayButton = testInfo.project.name === "chromium-mobile" ? mobileReplay : desktopReplay;

  await expect(replayButton).toBeVisible();
  await expect(
    testInfo.project.name === "chromium-mobile" ? desktopReplay : mobileReplay,
  ).toBeHidden();

  await attachScreenState(page, testInfo, "result");

  await replayButton.click();

  await expect(page.locator(".finger-picker-marker")).toHaveCount(0);
  await expect(page.locator(".finger-picker-task-copy:visible")).toHaveCount(0);
  await expect(status).toHaveText("จิ้มพร้อมกัน แล้วกดค้างไว้");
});

test("Mobile positions the Task Panel opposite a winner in the upper half", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile winner-placement regression.");

  await runMobileTouchResult(page, 0);

  const selected = page.locator(".finger-picker-marker.is-selected");
  await expect(selected).toHaveClass(/is-selected--label-top/);
  await expect(selected.evaluate((element) => (element as HTMLElement).style.top)).resolves.toBe(
    "32%",
  );

  const taskPanel = page.locator(".finger-picker-task-panel--mobile");
  await expect(taskPanel).toHaveClass(/finger-picker-task-panel--bottom/);
  await expectResultTaskPanelGeometry(page, true);
  await attachScreenState(page, testInfo, "result-upper");
});

test("Mobile positions the Task Panel opposite a winner in the lower half", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile winner-placement regression.");

  await runMobileTouchResult(page, 0.999999);

  const selected = page.locator(".finger-picker-marker.is-selected");
  await expect(selected).not.toHaveClass(/is-selected--label-top/);
  await expect(selected.evaluate((element) => (element as HTMLElement).style.top)).resolves.toBe(
    "68%",
  );

  const taskPanel = page.locator(".finger-picker-task-panel--mobile");
  await expect(taskPanel).toHaveClass(/finger-picker-task-panel--top/);
  await expectResultTaskPanelGeometry(page, true);
  await attachScreenState(page, testInfo, "result-lower");
});

test("Desktop mouse adds on empty space and removes the nearest marker within 32 CSS px", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop virtual-marker behavior.");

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
});

test("Finger Picker game shell remains viewport-bound on desktop and mobile", async ({
  page,
}, testInfo) => {
  const configuredViewport = page.viewportSize();
  if (testInfo.project.name === "chromium-mobile" && !configuredViewport) {
    throw new Error("Mobile Playwright project must define its emulated viewport.");
  }

  const viewports =
    testInfo.project.name === "chromium-mobile"
      ? [configuredViewport as { width: number; height: number }]
      : [
          { width: 1366, height: 768 },
          { width: 1920, height: 1080 },
        ];

  for (const viewport of viewports) {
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
});
