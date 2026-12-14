import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const b = await chromium.launch({ args: ["--no-sandbox"] });
const url = process.argv[2]
  ? pathToFileURL(process.argv[2]).href
  : "http://localhost:5173";
const errors = [];
try {
  for (const width of [1280, 1920]) {
    const p = await b.newPage({
      viewport: { width, height: (width * 9) / 16 },
    });
    p.setDefaultTimeout(4000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await p.addInitScript((large) => {
      Math.random = () => (large ? 0.8 : 0.4);
      if (large && !localStorage.getItem("bluff-v1"))
        localStorage.setItem(
          "bluff-v1",
          JSON.stringify({ total: 1, wins: 0, ids: [9], fast: 14 }),
        );
    }, width === 1920);
    await p.goto(url, { waitUntil: "networkidle" });
    async function checkLayout() {
      for (const [w, h] of [
        [1280, 720],
        [1280, 570],
        [1024, 768],
        [820, 680],
        [390, 844],
        [360, 640],
        [844, 390],
        [1440, 900],
      ]) {
        await p.setViewportSize({ width: w, height: h });
        const collisions = await p.evaluate(() => {
          const targets = [
            "nav",
            ".meter",
            ".pressure",
            ".speaker>span:first-child",
            ".incident",
            ".excel",
            ".answers",
            ".interview h1",
            ".response",
            ".tools",
            ".guest",
            ".interviewer",
          ];
          const problems = [];
          for (const [i, a] of targets.entries()) {
            const rect = document.querySelector(a)?.getBoundingClientRect();
            if (!rect?.width) continue;
            if (
              rect.left < -1 ||
              rect.right > innerWidth + 1 ||
              rect.top < -1 ||
              rect.bottom > innerHeight + 1
            )
              problems.push(a + " clipped");
            for (const z of targets.slice(i + 1)) {
              if (a === ".guest" && z === ".interviewer") continue;
              const other = document.querySelector(z)?.getBoundingClientRect();
              if (
                other &&
                Math.min(rect.right, other.right) -
                  Math.max(rect.left, other.left) >
                  1 &&
                Math.min(rect.bottom, other.bottom) -
                  Math.max(rect.top, other.top) >
                  1
              )
                problems.push(a + " overlaps " + z);
            }
          }
          return problems;
        });
        assert.deepEqual(collisions, [], w + "x" + h + " " + collisions);
      }
      await p.setViewportSize({ width, height: (width * 9) / 16 });
    }
    const snap = async (name) => {
      await p.evaluate(() =>
        Promise.all([...document.images].map((i) => i.decode())),
      );
      await p.screenshot({ path: "/tmp/story-" + name + width + ".png" });
    };
    await snap("resume");
    await p.locator(".pitch .go").click();
    const name = await p.locator(".speaker").textContent();
    async function next() {
      await p.locator(".next:enabled").click();
    }
    async function answer(text) {
      await p.locator(".countdown:not(.talk)").waitFor();
      if (await p.locator(".hush").count()) await p.keyboard.press("f");
      if (await p.locator(".verify").count()) await p.keyboard.press("d");
      if ((await p.locator(".job:enabled").count()) && width === 1920)
        await p.keyboard.press("q");
      await p.locator(".answers button").filter({ hasText: text }).click();
      await next();
    }
    await p.locator(".tools button").first().click();
    await next();
    assert(await p.locator(".tools button").first().isDisabled());
    await p.locator(".alter.safe").waitFor();
    await p.keyboard.press("e");
    await p.locator(".alter").waitFor({ state: "detached" });
    if (width === 1280) {
      await answer("중학교 때");
      await answer("급식 메뉴");
      await answer("100원");
      assert.match(await p.locator(".incident").innerText(), /급식 메뉴/);
      await p.waitForTimeout(700);
      await snap("witness");
      await checkLayout();
      await answer("금요일은");
      await answer("제 번호");
      await p.waitForTimeout(750);
      await snap("phone");
      await checkLayout();
      await answer("받는다.");
      await p.waitForTimeout(720);
      await snap("rush");
      await answer("learning");
      await answer("月曜日");
    } else {
      await answer("해외 직구");
      await answer("무료 배송");
      await answer("택배사");
      await answer("한 분입니다");
      await answer("기초만");
      const total = await p
        .locator("tbody tr td:last-child")
        .evaluateAll((cells) =>
          cells
            .slice(0, 3)
            .reduce((sum, cell) => sum + Number(cell.innerText), 0),
        );
      await p.locator("input").fill(String(total));
      await p.waitForTimeout(700);
      await snap("excel");
      await checkLayout();
      await p.keyboard.press("Enter");
      await next();
      await answer("제 번호");
      await answer("받는다.");
    }
    await p.waitForTimeout(600);
    await snap("rival");
    await answer("실력으로");
    await answer("사실만");
    await p.locator(".stamp").waitFor();
    await p.waitForTimeout(350);
    await snap("end");
    assert.match(
      await p.locator(".result").innerText(),
      width === 1280 ? /최종 합격/ : /진엔딩/,
    );
    await p.locator(".retry").click();
    await p.keyboard.press("Enter");
    assert.notEqual(await p.locator(".speaker").textContent(), name);
    await p.reload({ waitUntil: "networkidle" });
    await p.locator(".book").click();
    assert.equal(await p.locator(".found").count(), width === 1280 ? 1 : 2);
    console.log("passed", width);
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
