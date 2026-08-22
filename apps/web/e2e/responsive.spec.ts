import { expect, test, type Page } from "@playwright/test";

const viewports = [
  { height: 568, label: "compact phone", width: 320 },
  { height: 740, label: "narrow phone", width: 360 },
  { height: 844, label: "standard phone", width: 390 },
  { height: 1024, label: "portrait tablet", width: 768 },
  { height: 600, label: "short laptop", width: 1024 },
  { height: 820, label: "breakpoint laptop", width: 1180 },
  { height: 900, label: "medium desktop", width: 1200 },
  { height: 720, label: "short desktop", width: 1280 },
  { height: 864, label: "high density desktop", width: 1536 },
  { height: 1080, label: "ultrawide desktop", width: 2560 },
] as const;

const consoleViews = [
  { hash: "overview", heading: /One consequence/u },
  { hash: "projects", heading: /Teach Consera/u },
  { hash: "intelligence", heading: /See the consequence/u },
  { hash: "alerts", heading: /Every alert justified/u },
  { hash: "ask", heading: /Ask the consequence/u },
] as const;

async function expectViewportIntegrity(page: Page): Promise<void> {
  const result = await page.evaluate(() => {
    const root = document.documentElement;
    const clippedControls = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".surface button, .surface input, .surface select, .surface textarea",
      ),
    )
      .filter((element) => {
        const style = getComputedStyle(element);
        if (
          style.display === "none" ||
          style.visibility === "hidden" ||
          element.getClientRects().length === 0
        ) {
          return false;
        }
        const rect = element.getBoundingClientRect();
        return rect.left < -1 || rect.right > window.innerWidth + 1;
      })
      .map((element) => ({
        label:
          element.getAttribute("aria-label") ||
          element.textContent?.trim().replace(/\s+/gu, " ").slice(0, 80) ||
          element.tagName,
        rect: element.getBoundingClientRect().toJSON(),
      }));

    return {
      bodyWidth: document.body.scrollWidth,
      clippedControls,
      rootWidth: root.scrollWidth,
      viewportWidth: window.innerWidth,
    };
  });

  expect(result.rootWidth, JSON.stringify(result)).toBeLessThanOrEqual(result.viewportWidth + 1);
  expect(result.bodyWidth, JSON.stringify(result)).toBeLessThanOrEqual(result.viewportWidth + 1);
  expect(result.clippedControls).toEqual([]);
}

test.describe("responsive product matrix", () => {
  for (const viewport of viewports) {
    test(
      viewport.label + " " + viewport.width + "x" + viewport.height + " keeps every page usable",
      async ({ page }) => {
        await page.setViewportSize({ height: viewport.height, width: viewport.width });

        await page.goto("/");
        await expect(page.getByRole("heading", { level: 1 })).toContainText("The market moves");
        await expectViewportIntegrity(page);

        await page.goto("/access");
        await expect(page.getByRole("heading", { name: "Enter the signal room." })).toBeVisible();
        await expectViewportIntegrity(page);

        for (const view of consoleViews) {
          await page.goto("/console#" + view.hash);
          await expect(page.getByRole("heading", { level: 1, name: view.heading })).toBeVisible();
          await expectViewportIntegrity(page);
        }
      },
    );
  }
});
