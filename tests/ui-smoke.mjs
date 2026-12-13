#!/usr/bin/env node
// Headless Chromium smoke test for TokenForge Arena. Usage: node tests/ui-smoke.mjs [--screenshot docs/screenshots/hero.png]
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { serve, launch } from "./cdp.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { server, url } = await serve(ROOT);
const b = await launch({ width: 1440, height: 900 });
const checks = [];
const check = async (name, expr) => { const ok = await b.evaluate(expr); checks.push([name, !!ok]); if (!ok) console.error("FAIL " + name); };
try {
  await b.goto(url);
  await b.waitFor("window.__TOKENFORGE_READY__ === true");
  await check("15 skill cards", "document.querySelectorAll('#grid .sk').length === 15");
  await check("arena counters populated", "parseInt(document.querySelector('#stdTok').textContent.replace(/\\D/g,'')) > parseInt(document.querySelector('#tfTok').textContent.replace(/\\D/g,''))");
  await check("cost table rows", "document.querySelectorAll('#costTable tbody tr').length === 5");
  await check("benchmark rows", "document.querySelectorAll('#benchTable tbody tr').length >= 7");
  await check("creator credit in footer", "!!document.querySelector('footer a[href=\"https://t.me/qyyur\"]')");
  await b.evaluate("document.querySelector('#search').value='unity'; document.querySelector('#search').dispatchEvent(new Event('input'))");
  await check("search filters", "document.querySelectorAll('#grid .sk').length < 15 && !!document.querySelector('#grid [data-skill=unity-lean]')");
  await b.evaluate("document.querySelector('#search').value=''; document.querySelector('#search').dispatchEvent(new Event('input'))");
  await b.evaluate("[...document.querySelectorAll('#cats .chip')].find(c=>c.textContent.startsWith('Game Dev')).click()");
  await check("category filter", "document.querySelectorAll('#grid .sk').length === 3");
  await b.evaluate("document.querySelector('#grid .sk').click()");
  await check("skill dialog opens with SKILL.md", "document.querySelector('#skillDlg').open && document.querySelector('#dlgBody').textContent.startsWith('---')");
  await b.evaluate("document.querySelector('#dlgClose').click()");
  await b.evaluate("[...document.querySelectorAll('#presets .chip')][2].click()");
  await check("preset switch", "document.querySelector('#task').textContent.includes('CI')");
  await b.evaluate("document.querySelector('#tfText').value='x'; document.querySelector('#tfText').dispatchEvent(new Event('input'))");
  await new Promise((r) => setTimeout(r, 300));
  await check("live recount", "document.querySelector('#tfTok').textContent.startsWith('1 ')");
  await b.evaluate("document.querySelector('#selAll').click()");
  await check("bundle commands", "document.querySelector('#cmdNpx').textContent.includes('--all') && document.querySelector('#cmdCurl').textContent.includes('install.sh')");
  await b.evaluate("document.querySelector('#agent').value='cursor'; document.querySelector('#agent').dispatchEvent(new Event('change'))");
  await check("agent switch", "document.querySelector('#bundleInfo').textContent.includes('.cursor/rules')");
  const shotIdx = process.argv.indexOf("--screenshot");
  if (shotIdx > 0) {
    await b.goto(url); await b.waitFor("window.__TOKENFORGE_READY__ === true");
    await b.evaluate("[...document.querySelectorAll('#presets .chip')][0].click(); window.scrollTo(0,0)");
    await new Promise((r) => setTimeout(r, 700));
    const out = join(ROOT, process.argv[shotIdx + 1]); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, await b.screenshot()); console.log("screenshot -> " + out);
  }
} catch (e) { console.error(String(e)); console.error(b.errors.join("\n")); checks.push(["run", false]); } finally { await b.close(); server.close(); }
const failed = checks.filter(([, ok]) => !ok);
console.log(checks.map(([n, ok]) => (ok ? "ok   " : "FAIL ") + n).join("\n"));
if (b.errors.length) console.error("console errors:\n" + b.errors.join("\n"));
console.log("\nUI smoke: " + (checks.length - failed.length) + "/" + checks.length + " passed, " + b.errors.length + " console errors");
process.exit(failed.length || b.errors.length ? 1 : 0);
