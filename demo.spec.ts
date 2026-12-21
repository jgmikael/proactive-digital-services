import { test, expect } from "@playwright/test";
for (const [i, name] of [
  "Register employment",
  "Register move",
  "Publish opportunity",
].entries()) {
  test(name, async ({ page }, info) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("./");
    const click = (s: string) =>
      page.getByRole("button", { name: s, exact: true }).first().click();
    const layout = async () =>
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBeTruthy();
    await layout();
    if (!i && process.env.SCREENSHOTS)
      await page.screenshot({
        path: "docs/" + info.project.name + ".png",
        fullPage: true,
      });
    await click("Explore the architecture →");
    await page.getByLabel("Scenario", { exact: true }).selectOption(String(i));
    await page.getByLabel("Speed").selectOption("5");
    await click(name);
    if (i) await click("Approve");
    await expect(page.getByText(/LIVE ACTIVITY.*Completed/)).toBeVisible();
    await layout();
    if (!i) {
      if (process.env.SCREENSHOTS)
        await page.screenshot({
          path: "docs/flow-" + info.project.name + ".png",
          fullPage: true,
        });
      await page.getByRole("button", { name: /days · 90/ }).click();
      await expect(page.getByText(/LIVE ACTIVITY.*Completed/)).toBeVisible();
    }
    await page.locator("nav button").nth(1).click();
    await expect(
      page
        .getByText(
          new RegExp(["PostingReceipt", "HomeReceipt", "BidReceipt"][i]),
        )
        .first(),
    ).toBeVisible();
    await page.locator("nav button").nth(5).click();
    const dl = page.waitForEvent("download");
    await page.getByText("profiles.ttl", { exact: true }).click();
    expect((await dl).suggestedFilename()).toBe("profiles.ttl");
    await page.locator("nav button").nth(2).click();
    await click("Revoke mandate");
    await click("Ecosystem");
    await expect(page.getByText(/LIVE ACTIVITY.*Denied/)).toBeVisible();
    expect(errors).toEqual([]);
  });
}
test("manual control, history and scope changes", async ({ page }) => {
  await page.goto("./");
  await page.getByText("Experience as a business").click();
  await page.getByLabel("Automation").selectOption("0");
  await page.getByText("Register employment").click();
  await page.getByText("Step", { exact: true }).click();
  await expect(page.getByText(/LIVE ACTIVITY.*Delivered/)).toBeVisible();
  await page.locator("nav button").nth(2).click();
  await page.getByLabel("submit", { exact: true }).uncheck();
  await page.locator("nav button").first().click();
  await page.getByLabel("Speed").selectOption("5");
  await page.getByLabel("Automation").selectOption("5");
  await expect(page.getByText(/LIVE ACTIVITY.*Attention/)).toBeVisible();
  await page.locator("nav button").nth(7).click();
  await expect(
    page.getByText(/submission or presentation forbidden/).first(),
  ).toBeVisible();
});
test("landing and ecosystem accessibility", async ({ page }) => {
  const { AxeBuilder } = await import("@axe-core/playwright");
  await page.goto("./");
  await page.getByText("Experience as a citizen").waitFor();
  for (const screen of ["Home", "Ecosystem"]) {
    if (screen === "Ecosystem")
      await page.getByText("Experience as a citizen").click();
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    ).toEqual([]);
  }
});

test("Finnish service journey, role boundaries and replay", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("link", { name: /Finland ·/ }).click();
  const click = async (a: string) => {
    await page
      .locator('[data-a="' + a + '"]')
      .first()
      .click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  };
  await page.selectOption("#profile", "2");
  for (let i = 0; i < 5; i++) await click("act");
  await click("tab2");
  await expect(
    page.getByText("Specialist needs details").first(),
  ).toBeVisible();
  for (let i = 0; i < 4; i++) await click("act");
  await click("tab4");
  const cards = page.locator("article");
  const n = await cards.count();
  expect(n).toBeGreaterThan(4);
  await click("tab1");
  await click("play");
  await click("play");
  await click("tab5");
  await page.selectOption("#choice", "2");
  await click("tab4");
  await expect(cards).toHaveCount(n);
  await page.selectOption("#role", "3");
  await expect(page.locator('[data-a="tab4"]')).toHaveCount(0);
  await page.selectOption("#role", "0");
  await click("income2");
  await click("act");
  await click("revoke");
  await expect(page.locator('[data-a="act"]')).toHaveCount(0);
});
