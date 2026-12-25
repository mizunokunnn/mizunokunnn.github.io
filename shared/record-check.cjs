// 道具4つの play.cjs で使う、提出用の記録の確認。画面、できた画像、印刷、書き直しがもどることを見る。
const fs = require("node:fs");
module.exports = async (page, ok, { name, wants, why, out }) => {
  await page.click("#record");
  await page.waitForSelector("#rec");
  const text = await page.evaluate(() => document.querySelector("#rec").innerText + [...document.querySelectorAll("#rec textarea")].map((area) => area.value).join("\n"));
  for (const want of wants) ok(text.includes(want), `${name} 記録に「${want}」`, text.includes(want) ? "" : text.slice(0, 400));
  await page.fill("#rec-who", "1年2組3番 情報花子");
  const [file] = await Promise.all([page.waitForEvent("download"), page.click("#rec .rec-bar button >> nth=0")]);
  const image = fs.readFileSync(await file.path());
  ok(image.length > 10000 && image.readUInt32BE(16) >= 300, `${name} 画像`, `${file.suggestedFilename()} ${image.readUInt32BE(16)}x${image.readUInt32BE(20)}`);
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector("#rec").scrollWidth <= innerWidth), `${name} 記録が横にはみ出さない`);
  if (out) {
    fs.writeFileSync(`${out}/record-${name}.png`, image);
    await page.screenshot({ path: `${out}/record-screen-${name}.png` });
    await page.pdf({ path: `${out}/record-${name}.pdf`, format: "A4" }).catch(() => {});
  }
  const last = page.locator("#rec textarea").last();
  await last.fill(why);
  await page.fill("#rec-reflect", "つまずいた所のためし書き。");
  await page.click("#rec .rec-bar button >> nth=2");
  ok((await page.locator("#rec").count()) === 0, `${name} 記録を閉じる`);
  await page.click("#record");
  ok((await page.locator("#rec textarea").last().inputValue()) === why, `${name} 記録で書き直した文が残る`);
  ok((await page.inputValue("#rec-reflect")) === "つまずいた所のためし書き。" && !(await page.textContent("#rec .rec-read")).includes("まだ書かれていない"), `${name} 評価欄のふり返りと理由が残る`);
  await page.click("#rec .rec-bar button >> nth=2");
};
