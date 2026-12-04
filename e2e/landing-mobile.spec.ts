import { expect, test } from "@playwright/test";
import { DEMO, signIn } from "./helpers";

test("scene 1 — immersive landing with live figures @mobile", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Surf\. Connect\. Protect\./ })).toBeVisible();
  await expect(page.getByText("surf sessions logged")).toBeVisible();
  await expect(page.getByRole("link", { name: "Join the swell" })).toBeVisible();
  await page.waitForTimeout(1500); // let the lazy 3D scene mount
  await page.screenshot({ path: `test-results/landing-${info.project.name}.png` });
});

for (const path of ["/", "/explore", "/campaigns", "/gear/velo-gravel-grvl-af?level=expert", "/quest", "/challenges", "/surf/new", "/reports/new", "/me"]) {
  test(`no horizontal scroll on ${path} @mobile`, async ({ page }) => {
    test.skip(test.info().project.name !== "mobile", "phone-width check");
    await signIn(page, DEMO.lina.email, "/me");
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
}
