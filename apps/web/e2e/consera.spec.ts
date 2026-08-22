import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function settleVisual(page: Page): Promise<void> {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
  });
}

test("private access is clear, keyboard-ready, and accessible", async ({ page }) => {
  await page.goto("/access");

  await expect(page.getByRole("heading", { name: "Enter the signal room." })).toBeVisible();
  await expect(page.getByText("Protected workspace")).toBeVisible();
  await expect(page.getByRole("link", { name: "ginej.neupane@grimnej.com" })).toBeVisible();
  await page.getByLabel("Four-digit passkey").fill("1357");
  await page.getByRole("button", { name: "Open Consera" }).click();
  await expect(page).toHaveURL(/\/$/u);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("The market moves");

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);
});

test("landing page communicates the product and passes accessibility checks", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("The market moves");
  await expect(page.getByText("Silence-first project intelligence")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Consera" })).toBeVisible();
  await settleVisual(page);
  await expect(page).toHaveScreenshot("landing-desktop.png", { fullPage: true });

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);
});

test("appearance follows the visitor across every product surface", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");

  await page.getByRole("button", { name: "Choose appearance" }).click();
  await page.getByRole("menuitemradio", { name: "Light" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.goto("/access");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.goto("/console");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);
});

test("page tours, workflow guidance, and the global product assistant stay contextual", async ({
  page,
}) => {
  await page.goto("/console");

  await expect(page.getByRole("region", { name: "Overview workflow" })).toBeVisible();
  await page.getByRole("button", { name: "Open Overview guide" }).click();
  await expect(page.getByRole("heading", { name: "Read the signal funnel" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Watch product guide/ })).toHaveAttribute(
    "href",
    "https://youtu.be/uySUg5y46ss",
  );
  await page.getByRole("button", { exact: true, name: "Next" }).click();
  await expect(page.getByRole("heading", { name: "Start with the consequence" })).toBeVisible();
  await page.getByRole("button", { name: "Close page guide" }).click();

  await page.getByRole("button", { name: "Open Ask Consera guide" }).click();
  await page.getByRole("button", { name: "How does a focused scan work?" }).click();
  await expect(page.getByText(/choose an active project and one dependency/)).toBeVisible();
  await page.getByRole("button", { name: /Open Intelligence/ }).click();
  await expect(page.getByRole("heading", { name: /See the consequence/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "Intelligence workflow" })).toBeVisible();
  await page.getByLabel("About On-demand signal scan").click();
  await expect(page.getByText(/does not bypass evidence or cost gates/)).toBeVisible();

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);
});

test("workspace exposes the silence-first overview and complete consequence dossier", async ({
  page,
}) => {
  await page.goto("/console");

  await expect(page.getByRole("heading", { name: /One consequence/ })).toBeVisible();
  await expect(page.getByText("Dismissed quietly")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Daily AI budget" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Where the noise disappeared" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Recent pipeline activity" })).toBeVisible();
  const budgetPosition = await page.locator(".budget-panel").boundingBox();
  const visualBoardPosition = await page.locator(".overview-visual-board").boundingBox();
  const consequencePosition = await page.locator(".consequence-feature--wide").boundingBox();
  const activityPosition = await page.locator(".activity-panel--wide").boundingBox();
  expect(budgetPosition?.y).toBeLessThan(activityPosition?.y ?? 0);
  expect(visualBoardPosition?.y).toBeLessThan(consequencePosition?.y ?? 0);
  await page.getByRole("button", { name: "Intelligence" }).click();
  await expect(page.getByRole("heading", { name: /See the consequence/ })).toBeVisible();
  expect(
    await page.locator(".verdict-stack").evaluate((element) => getComputedStyle(element).position),
  ).toBe("sticky");
  await page.getByRole("button", { name: /Open dossier/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("What protects the project")).toBeVisible();
  await expect(page.getByText("Uncertainty and limitation")).toBeVisible();
  await page.getByRole("button", { name: "Flag dependency at risk" }).click();
  await page.getByRole("button", { name: "Schedule vendor review" }).click();
  await expect(page.getByText("Review dependency exposure: Snowflake")).toBeVisible();
  await expect(page.getByText("Vendor review: Anthropic")).toBeVisible();

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);
});

test("email dossier links open the exact published consequence", async ({ page }) => {
  await page.goto("/console?verdict=88bd1a0e-4aa9-41d6-99a8-55d8c25e6db0#intelligence");

  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("What protects the project")).toBeVisible();
  await expect(page.getByText("Uncertainty and limitation")).toBeVisible();
});

test("medium-width intelligence controls stay separated and themed", async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 1200 });
  await page.goto("/console#intelligence");

  const project = await page.getByLabel("Project", { exact: true }).boundingBox();
  const dependency = await page.getByLabel("Dependency to scan", { exact: true }).boundingBox();
  const control = await page.locator(".manual-run-control").boundingBox();
  const action = await page.getByRole("button", { name: "Check for new signals" }).boundingBox();

  expect(project).not.toBeNull();
  expect(dependency).not.toBeNull();
  expect(control).not.toBeNull();
  expect(action).not.toBeNull();
  expect((project?.x ?? 0) + (project?.width ?? 0)).toBeLessThan(dependency?.x ?? 0);
  expect(action?.x ?? 0).toBeGreaterThanOrEqual(control?.x ?? 0);
  expect((action?.x ?? 0) + (action?.width ?? 0)).toBeLessThanOrEqual(
    (control?.x ?? 0) + (control?.width ?? 0),
  );

  await expect(page.getByRole("img", { name: "Northstar project emblem" })).toBeVisible();
  const launcher = page.getByRole("button", { name: "Open Ask Consera guide" });
  await expect(launcher).toHaveCSS("color", "rgb(3, 17, 25)");
  expect(await launcher.evaluate((element) => getComputedStyle(element).backgroundImage)).toContain(
    "linear-gradient",
  );

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);
});

test("manual ingestion, project onboarding, alerts, and cited questions are interactive", async ({
  page,
}) => {
  await page.goto("/console");

  await page.getByRole("button", { name: "Intelligence" }).click();
  await expect(page.getByLabel("Dependency to scan")).toHaveValue("Next.js");
  await page.getByRole("button", { name: "Check for new signals" }).click();
  await expect(page.getByRole("button", { name: "Run queued" })).toBeVisible();

  await page.getByRole("button", { name: "Projects" }).click();
  await page.locator(".surface-heading").getByRole("button", { name: "Add project" }).click();
  await page.getByLabel("Project name").fill("Compass");
  const projectBrief =
    "# Compass\nCompass helps engineering teams evaluate model providers with repeatable benchmarks and human review.";
  await page.getByLabel("Upload Markdown or plain-text project brief").setInputFiles({
    buffer: Buffer.from(projectBrief),
    mimeType: "text/markdown",
    name: "compass.md",
  });
  await expect(page.getByLabel("README or project brief")).toHaveValue(projectBrief);
  await expect(page.getByText("compass.md")).toBeVisible();
  await page
    .getByLabel("I confirm this document contains no credentials or private secrets")
    .check();
  await page.getByRole("button", { name: /Create reviewed context/ }).click();
  await expect(
    page.getByRole("heading", { name: "Compass is ready for profile review" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "View project" }).click();
  await expect(page.getByText("Compass")).toBeVisible();
  await page.getByRole("button", { name: "Open Compass" }).click();
  await expect(
    page.getByRole("heading", { name: "Confirm what Consera should treat as authoritative" }),
  ).toBeVisible();
  await expect(page.getByText("Exact admitted source excerpt")).toBeVisible();
  await page.getByRole("button", { name: "Approve and begin monitoring" }).click();
  await expect(page.getByText("Active profile v2")).toBeVisible();
  await page.getByRole("button", { name: "Close project profile" }).click();

  await page.getByRole("button", { name: /Alerts/ }).click();
  await expect(page.getByRole("heading", { name: /Every alert justified/ })).toBeVisible();
  await expect(page.getByText("Low Relevance")).toBeVisible();

  await page.getByRole("button", { exact: true, name: "Ask Consera" }).click();
  await page.getByLabel("Your question").fill("What should this project investigate today?");
  await page.locator("form").getByRole("button", { name: "Ask Consera", exact: true }).click();
  await expect(page.getByText("Connecting to Snowflake")).toBeVisible();
  await expect(page.locator(".ask-turn > header > span:first-child")).toContainText("Cited answer");
  await expect(page.getByText("Supporting evidence")).toBeVisible();
  await page.getByRole("button", { name: "Ask a follow-up" }).click();
  await page
    .getByLabel("Follow-up question")
    .fill("Which supporting source should I validate first?");
  await page.getByRole("button", { name: "Ask within this answer" }).click();
  await expect(page.getByText("Follow-up", { exact: true })).toBeVisible();
  await expect(page.locator(".ask-turn > header > span:first-child")).toHaveCount(2);
  await settleVisual(page);
  await page.locator(".console-topbar, .assistant-launcher").evaluateAll((elements) => {
    for (const element of elements) (element as HTMLElement).style.visibility = "hidden";
  });
  await expect(page.locator(".ask-surface")).toHaveScreenshot("ask-nested-desktop.png");
});

test("project deletion requires the exact name and removes owned workspace records", async ({
  page,
}) => {
  await page.goto("/console");
  await page.getByRole("button", { name: "Projects" }).click();
  await page.getByRole("button", { name: "Open Northstar" }).click();
  await page.getByRole("button", { name: "Delete project", exact: true }).click();

  const confirmDelete = page.getByRole("button", { name: "Delete project and records" });
  await expect(confirmDelete).toBeDisabled();
  await page.getByLabel("Type Northstar to confirm").fill("northstar");
  await expect(confirmDelete).toBeDisabled();
  await page.getByLabel("Type Northstar to confirm").fill("Northstar");

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);
  await confirmDelete.click();

  await expect(page.getByRole("dialog", { name: "Northstar project profile" })).toBeHidden();
  await expect(page.getByRole("button", { name: "Open Northstar" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Open Ledgerlane" })).toBeVisible();
});

test("mobile navigation and intelligence remain readable at 390 px", async ({ page }) => {
  await page.setViewportSize({ height: 844, width: 390 });
  await page.goto("/console");

  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.getByRole("navigation", { name: "Workspace navigation" })).toBeVisible();
  await page.getByRole("button", { name: "Intelligence" }).click();
  await expect(page.getByRole("heading", { name: /See the consequence/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Check for new signals" })).toBeVisible();
  await settleVisual(page);
  await expect(page).toHaveScreenshot("intelligence-mobile.png", {
    clip: { height: 2000, width: 390, x: 0, y: 0 },
  });
});
