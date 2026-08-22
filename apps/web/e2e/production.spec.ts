import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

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
  await expect(page.getByText("Signals reviewed", { exact: true }).first()).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/demo|hackathon/iu);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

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
  await page.getByLabel("Your question").fill("What changed recently and why does it matter?");
  await page.locator("form").getByRole("button", { name: "Ask Consera", exact: true }).click();
  await expect(page.locator(".ask-turn > header > span:first-child")).toContainText(
    "Cited answer",
    { timeout: 55_000 },
  );
  await expect(page.getByText("Supporting evidence")).toBeVisible({ timeout: 10_000 });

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
});
