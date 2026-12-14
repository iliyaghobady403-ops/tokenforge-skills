import { DATA } from "./data.js";
import { countTokens, formatTokens } from "../lib/tokens.mjs";
import { makeZip } from "../lib/zip.mjs";

const $ = (s) => document.querySelector(s);
const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === "class") e.className = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } for (const k of kids) e.append(k); return e; };
const REPO = "iliyaghobady403-ops/tokenforge-skills";
// Input list prices, USD per 1M tokens, from the vendor pricing pages on 2026-12-15.
const MODELS = [["GPT-6.3 Astra", 8], ["GPT-6.2 Sol", 2], ["Claude Opus 5.5", 4], ["Claude Sonnet 5.5", 2], ["Gemini 4 Carbon", 4], ["GPT-6 Luna", 0.1]];
const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 1400); };
async function copy(text) { try { await navigator.clipboard.writeText(text); } catch { const ta = el("textarea"); ta.value = text; document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove(); } toast("Copied"); }
const download = (name, data, type) => { const a = el("a", { href: URL.createObjectURL(new Blob([data], { type })), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
const catClass = (c) => c.split(/[ /]/)[0];

// ---------- stats ----------
const B = DATA.benchmarks, S = B.reduce((a, r) => a + r.standardTokens, 0), T = B.reduce((a, r) => a + r.tokenforgeTokens, 0);
$("#stats").append(
  el("div", { class: "stat hl" }, el("b", {}, (Math.round((1 - T / S) * 1000) / 10) + "%"), el("span", {}, "measured context reduction")),
  el("div", { class: "stat" }, el("b", {}, String(DATA.skills.length)), el("span", {}, "skills · 300–800 tokens each")),
  el("div", { class: "stat" }, el("b", {}, String(B.length)), el("span", {}, "reproducible scenarios")),
);

// ---------- arena ----------
const state = { preset: DATA.presets[0].id, runs: 200, prices: Object.fromEntries(MODELS) };
function renderPresets() {
  $("#presets").replaceChildren(...DATA.presets.map((p) => el("button", { class: "chip", role: "tab", "aria-selected": String(p.id === state.preset), "data-id": p.id, onclick: () => loadPreset(p.id) }, p.title)));
}
function loadPreset(id) {
  state.preset = id; const p = DATA.presets.find((x) => x.id === id);
  $("#task").textContent = p.task; $("#usedSkills").textContent = "· " + p.skills.join(" + ");
  $("#stdText").value = p.standard; $("#tfText").value = p.tokenforge; renderPresets(); recount();
}
function recount() {
  const a = countTokens($("#stdText").value), b = countTokens($("#tfText").value);
  $("#stdTok").textContent = a.toLocaleString() + " tok"; $("#tfTok").textContent = b.toLocaleString() + " tok";
  const pct = a ? Math.max(0, (1 - b / a) * 100) : 0;
  $("#meterBar").style.width = pct.toFixed(1) + "%";
  $("#meterLabel").textContent = pct.toFixed(1) + "% fewer tokens · " + (b ? (a / b).toFixed(1) : "∞") + "× smaller prompt";
  const rows = MODELS.map(([m]) => {
    const price = state.prices[m], ca = a / 1e6 * price, cb = b / 1e6 * price, month = (ca - cb) * state.runs * 30;
    const inp = el("input", { type: "number", step: "0.05", min: "0", value: String(price), "aria-label": m + " price" });
    inp.addEventListener("change", () => { state.prices[m] = Number(inp.value) || 0; recount(); });
    return el("tr", {}, el("td", {}, m), el("td", {}, inp), el("td", { class: "num" }, "$" + ca.toFixed(4)), el("td", { class: "num" }, "$" + cb.toFixed(4)), el("td", { class: "num save" }, "$" + month.toLocaleString(undefined, { maximumFractionDigits: 0 })));
  });
  $("#costTable tbody").replaceChildren(...rows);
}
let rt; for (const id of ["#stdText", "#tfText"]) $(id).addEventListener("input", () => { clearTimeout(rt); rt = setTimeout(recount, 120); });
$("#runs").addEventListener("input", () => { state.runs = Math.max(1, Number($("#runs").value) || 1); recount(); });

// ---------- explorer ----------
const CATS = ["All", ...DATA.skills.map((s) => s.category).filter((c, i, a) => a.indexOf(c) === i)];
let cat = "All";
function renderCats() { $("#cats").replaceChildren(...CATS.map((c) => el("button", { class: "chip" + (c === cat ? " on" : ""), onclick: () => { cat = c; renderCats(); renderGrid(); } }, c + (c === "All" ? "" : " · " + DATA.skills.filter((s) => s.category === c).length)))); }
function renderGrid() {
  const q = $("#search").value.trim().toLowerCase();
  const list = DATA.skills.filter((s) => (cat === "All" || s.category === cat) && (!q || (s.name + " " + s.description + " " + s.category).toLowerCase().includes(q)));
  $("#grid").replaceChildren(...(list.length ? list.map((s) => el("button", { class: "sk", "data-skill": s.name, onclick: () => openSkill(s.name) },
    el("div", { class: "sk-top" }, el("b", {}, s.name), el("span", { class: "badge " + catClass(s.category) }, s.category)),
    el("p", {}, s.description), el("div", { class: "muted sk-meta" }, s.tokens + " tokens · " + s.agents.length + " agents"))) : [el("p", { class: "muted" }, "No skills match.")]));
}
$("#search").addEventListener("input", renderGrid);
function openSkill(name) {
  const s = DATA.skills.find((x) => x.name === name);
  $("#dlgName").textContent = s.name; $("#dlgCat").textContent = s.category; $("#dlgCat").className = "badge " + catClass(s.category);
  $("#dlgTok").textContent = s.tokens + " tokens"; $("#dlgBody").textContent = s.md; $("#dlgLink").href = "https://github.com/" + REPO + "/blob/main/skills/" + s.dir + "/SKILL.md";
  $("#dlgCopy").onclick = () => copy(s.md); $("#skillDlg").showModal();
}
$("#dlgClose").addEventListener("click", () => $("#skillDlg").close());
$("#skillDlg").addEventListener("click", (e) => { if (e.target.id === "skillDlg") $("#skillDlg").close(); });

// ---------- bundle ----------
const picked = new Set(["context-router", "delta-coding", "log-distiller", "unity-lean"]);
function renderPicks() {
  const groups = CATS.slice(1).flatMap((c) => [el("h4", {}, c), ...DATA.skills.filter((s) => s.category === c).map((s) => {
    const cb = el("input", { type: "checkbox", value: s.name }); cb.checked = picked.has(s.name);
    cb.addEventListener("change", () => { cb.checked ? picked.add(s.name) : picked.delete(s.name); renderBundle(); });
    return el("label", {}, cb, el("span", {}, s.name), el("span", { class: "muted pk-tok" }, s.tokens + " tok"));
  })]);
  $("#picks").replaceChildren(...groups);
}
const AGENT_PATH = { claude: (n) => ".claude/skills/" + n + "/SKILL.md", codex: (n) => ".codex/skills/" + n + "/SKILL.md", cursor: (n) => ".cursor/rules/" + n + ".mdc", windsurf: (n) => ".windsurf/rules/" + n + ".md" };
const SKILLS_AGENT = { claude: "claude-code", codex: "codex", cursor: "cursor", windsurf: "windsurf" };
function renderBundle() {
  const names = DATA.skills.map((s) => s.name).filter((n) => picked.has(n)); const agent = $("#agent").value;
  const tok = DATA.skills.filter((s) => picked.has(s.name)).reduce((a, s) => a + s.tokens, 0);
  $("#bundleInfo").textContent = names.length + " skill" + (names.length === 1 ? "" : "s") + " · " + formatTokens(tok) + " tokens total (loaded on demand) → " + (names[0] ? AGENT_PATH[agent](names[0]) : "—");
  const all = names.length === DATA.skills.length;
  $("#cmdSkills").textContent = "npx skills add " + REPO + (all ? "" : names.map((n) => " --skill " + n).join("")) + " -a " + SKILLS_AGENT[agent];
  $("#cmdNpx").textContent = "npx -y github:" + REPO + " install " + (all ? "--all" : names.join(" ")) + " --agent " + agent;
  $("#cmdCurl").textContent = "curl -fsSL https://raw.githubusercontent.com/" + REPO + "/main/install.sh | sh -s -- --agent " + agent + (all ? "" : " " + names.join(" "));
  for (const b of ["#dlZip", "#dlAgents"]) $(b).disabled = !names.length;
}
$("#agent").addEventListener("change", renderBundle);
document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => copy($("#" + b.dataset.copy).textContent)));
$("#selAll").addEventListener("click", () => { DATA.skills.forEach((s) => picked.add(s.name)); renderPicks(); renderBundle(); });
$("#selNone").addEventListener("click", () => { picked.clear(); renderPicks(); renderBundle(); });
function cursorize(s) { return "---\ndescription: " + JSON.stringify(s.description) + "\nalwaysApply: false\n---\n" + s.md.replace(/^---\n[\s\S]*?\n---\n/, ""); }
$("#dlZip").addEventListener("click", () => {
  const agent = $("#agent").value; const list = DATA.skills.filter((s) => picked.has(s.name));
  const files = list.map((s) => ({ name: AGENT_PATH[agent](s.name), content: agent === "cursor" ? cursorize(s) : s.md }));
  files.push({ name: "TOKENFORGE.md", content: "# TokenForge bundle\n\nAgent: " + agent + "\nSkills: " + list.map((s) => s.name).join(", ") + "\nSource: https://github.com/" + REPO + "\nCreated by @qyyur (https://t.me/qyyur)\n" });
  download("tokenforge-" + agent + "-bundle.zip", makeZip(files), "application/zip"); toast("Bundle downloaded");
});
$("#dlAgents").addEventListener("click", () => {
  const list = DATA.skills.filter((s) => picked.has(s.name));
  const md = "# AGENTS.md — TokenForge skills\n\n> Less context. More code. Source: https://github.com/" + REPO + " · by @qyyur (https://t.me/qyyur)\n\n" + list.map((s) => "<!-- skill: " + s.name + " -->\n" + s.md.replace(/^---\n[\s\S]*?\n---\n/, "")).join("\n---\n\n");
  download("AGENTS.md", md, "text/markdown"); toast("AGENTS.md downloaded");
});

// ---------- benchmarks ----------
$("#benchTable tbody").replaceChildren(...B.map((r) => el("tr", {}, el("td", {}, r.title), el("td", { class: "muted" }, r.skills.join(", ")), el("td", { class: "num" }, r.standardTokens.toLocaleString()), el("td", { class: "num" }, r.tokenforgeTokens.toLocaleString()), el("td", { class: "num save" }, r.reductionPct + "%"))));

renderCats(); renderGrid(); renderPicks(); renderBundle(); loadPreset(state.preset);
window.__TOKENFORGE_READY__ = true;
