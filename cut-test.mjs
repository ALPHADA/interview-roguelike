import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch();
try {
  const url = pathToFileURL("interview.html").href;
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  await page.addInitScript(() => {
    Math.random = () => 0.03;
  });
  await page.goto(url, { waitUntil: "load" });
  await page.locator(".pitch .go").click();
  await page.keyboard.press("1");
  await page.locator(".film0").waitFor({ timeout: 6500 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: "/tmp/live-cut.png" });
  await page.locator(".cut").click();
  assert.match(await page.locator(".result").innerText(), /면접관보다 먼저/);
  await page.locator(".retry").click();
  await page.locator(".pitch .go").click();
  await page.keyboard.press("e");
  await page.locator(".next:enabled").click();
  await page.locator(".film2").waitFor();
  await page.locator(".stamp").waitFor();
  assert.match(await page.locator(".result").innerText(), /위조/);
  await page.locator(".book").click();
  assert.equal(await page.locator(".found").count(), 2);
  console.log(
    "cutscenes, instant rejection, skipping, automatic transition and collection passed",
  );
} finally {
  await browser.close();
}
