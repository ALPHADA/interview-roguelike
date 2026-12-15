import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  page.setDefaultTimeout(8000);
  const url = process.argv[2] || pathToFileURL("interview.html").href;
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const win of [false, true]) {
    await page.goto(url + "?interviewer=cat");
    await page.click(".pitch .go");
    const focus = await page.innerText(".incident");
    const sequence = focus.includes("상자")
      ? ["빈 상자", "시범"]
      : focus.includes("펜")
        ? ["공처럼", "굴린다"]
        : ["방석", "블라인드"];
    sequence.push(win ? "천천히" : "개처럼");
    for (let i = 0; i < 3; i++) {
      if (!win && i === 0) await page.screenshot({ path: "/tmp/meeting.png" });
      await page
        .locator(".answers button")
        .filter({ hasText: sequence[i] })
        .click();
      await page.waitForSelector(".next:enabled");
      if (!win && i === 2) {
        await page.waitForTimeout(700);
        await page.screenshot({ path: "/tmp/yawn.png" });
      }
      await page.click(".next:enabled");
    }
    assert.equal(await page.innerText(".stamp"), win ? "합격" : "불합격");
    await page.click(".result .reviewsLink");
    await page.waitForSelector(".post");
    assert.match(await page.innerText("dialog"), /개처럼/);
    await page.click(".close");
    await page.click(".retry");
    assert.doesNotMatch(await page.innerText(".pitch"), /골골물산/);
  }
  assert.deepEqual(errors, []);
  console.log("cat win, loss, reviews, retry passed", url);
} finally {
  await browser.close();
}
