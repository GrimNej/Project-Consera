import AxeBuilder from "@axe-core/playwright";
import { workspaceSchema } from "@consera/contracts";
import { expect, test } from "@playwright/test";
import { z } from "zod";

const productionViewports = [
  { height: 568, width: 320 },
  { height: 1024, width: 768 },
  { height: 600, width: 1024 },
  { height: 820, width: 1180 },
  { height: 864, width: 1536 },
  { height: 1080, width: 2560 },
] as const;

const productionViews = [
  { hash: "overview", heading: /One consequence/u },
  { hash: "projects", heading: /Teach Consera/u },
  { hash: "intelligence", heading: /See the consequence/u },
  { hash: "alerts", heading: /Every alert justified/u },
  { hash: "ask", heading: /Ask the consequence/u },
] as const;

test.skip(
  !process.env.CONSERA_PRODUCTION_URL,
  "The production URL is required for this release gate.",
);

test("production serves the private live intelligence workspace", async ({ page }) => {
  const accessPasscode = process.env.CONSERA_ACCESS_PASSCODE;
  if (!accessPasscode) throw new Error("CONSERA_ACCESS_PASSCODE is required");

  const landing = await page.goto("/");
  expect(landing?.status()).toBe(200);
  await expect(page).toHaveURL(/\/access\?next=/u);
  await expect(page.getByRole("heading", { name: "Enter the signal room." })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByLabel("Four-digit passkey").fill(accessPasscode);
  await page.getByRole("button", { name: "Open Consera" }).click();
  await expect(page).toHaveURL(/\/$/u);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("The market moves");
  await expect(page.locator("body")).not.toContainText(/demo|hackathon/iu);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.goto("/console");
  await expect(page.getByRole("heading", { name: /One consequence/ })).toBeVisible({
    timeout: 60_000,
  });
  await expect(page.getByText("Intelligence online")).toBeVisible();
  await expect(page.locator(".sync-banner")).toHaveCount(0);
  await expect(page.getByText("Signals reviewed", { exact: true }).first()).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/demo|hackathon/iu);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const forcedRefresh = await page.request.get("/api/v1/workspace?refresh=1");
  expect(forcedRefresh.status()).toBe(200);
  const refreshedWorkspace = z
    .object({ data: workspaceSchema, ok: z.literal(true), requestId: z.string().uuid() })
    .parse(await forcedRefresh.json()).data;
  expect(refreshedWorkspace.sync).toMatchObject({ mode: "LIVE", stale: false });
  expect(
    refreshedWorkspace.dashboard.projects.find((project) => project.name === "LM-Comment"),
  ).toMatchObject({ profileState: "ACTIVE", version: 3 });
  for (const projectName of ["Open Proto", "Adaptive Persona Discord AI Bot"]) {
    expect(
      refreshedWorkspace.dashboard.projects.find((project) => project.name === projectName),
    ).toMatchObject({ alertsEnabled: true, profileState: "ACTIVE", version: 3 });
  }

  await page.screenshot({
    fullPage: true,
    path: "../../output/playwright/consera-production-overview.png",
  });

  await page.getByRole("button", { name: "Intelligence" }).click();
  await expect(page.getByRole("heading", { name: /See the consequence/ })).toBeVisible();
  await page.getByRole("button", { name: /Open dossier/ }).click();
  await expect(page.getByText("Move from decision to action")).toBeVisible();
  expect(await page.getByRole("button", { name: "Created" }).count()).toBeGreaterThanOrEqual(1);
  await expect(page.getByRole("button", { name: "Schedule vendor review" })).toBeVisible();

  if (process.env.CONSERA_ALLOW_PRODUCTION_ACTION === "true") {
    const riskAction = page.getByRole("button", { name: "Flag dependency at risk" });
    if (await riskAction.isVisible()) await riskAction.click();
    await expect(page.getByText(/Review dependency exposure:/u)).toBeVisible({ timeout: 30_000 });
  }

  await page.getByRole("button", { name: "Close consequence dossier" }).click();
  await page.getByRole("button", { name: "Ask Consera", exact: true }).click();
  await expect(page.getByLabel("Your question")).toBeVisible();
  if (process.env.CONSERA_ALLOW_PRODUCTION_AI === "true") {
    await page.getByLabel("Your question").fill("What changed recently and why does it matter?");
    await page.locator("form").getByRole("button", { name: "Ask Consera", exact: true }).click();
    await expect(page.locator(".ask-turn > header > span:first-child")).toContainText(
      "Cited answer",
      { timeout: 55_000 },
    );
    await expect(page.getByText("Supporting evidence")).toBeVisible({ timeout: 10_000 });
  }

  await page.getByRole("button", { name: "Intelligence" }).click();
  await expect(page.getByLabel("Dependency to scan")).not.toHaveValue("");
  const manualCheck = page.getByRole("button", { name: "Check for new signals" });
  await expect(manualCheck).toBeVisible();

  if (process.env.CONSERA_ALLOW_PRODUCTION_DISPATCH === "true") {
    await manualCheck.click();
    await expect(page.getByRole("button", { name: "Run queued" })).toBeVisible({
      timeout: 30_000,
    });
  }

  for (const viewport of productionViewports) {
    await page.setViewportSize(viewport);
    for (const view of productionViews) {
      await page.evaluate((hash) => {
        window.location.hash = hash;
      }, view.hash);
      await expect(page.getByRole("heading", { level: 1, name: view.heading })).toBeVisible();
      const integrity = await page.evaluate(() => ({
        clippedControls: Array.from(
          document.querySelectorAll<HTMLElement>(
            ".surface button, .surface input, .surface select, .surface textarea",
          ),
        ).filter((element) => {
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
        }).length,
        pageWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
      }));
      expect(
        integrity.pageWidth,
        JSON.stringify({ integrity, view, viewport }),
      ).toBeLessThanOrEqual(integrity.viewportWidth + 1);
      expect(integrity.clippedControls, JSON.stringify({ integrity, view, viewport })).toBe(0);
    }
  }
});
