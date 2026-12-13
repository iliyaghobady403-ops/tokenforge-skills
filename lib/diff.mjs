// delta-coding / review-delta: Myers line diff -> unified diff hunks.
export function diffLines(a, b) {
  const A = String(a).split("\n"), B = String(b).split("\n");
  const N = A.length, M = B.length, max = N + M, off = max;
  const v = new Int32Array(2 * max + 2); const trace = [];
  outer: for (let d = 0; d <= max; d++) {
    trace.push(v.slice());
    for (let k = -d; k <= d; k += 2) {
      let x = (k === -d || (k !== d && v[off + k - 1] < v[off + k + 1])) ? v[off + k + 1] : v[off + k - 1] + 1;
      let y = x - k;
      while (x < N && y < M && A[x] === B[y]) { x++; y++; }
      v[off + k] = x;
      if (x >= N && y >= M) { trace.push(v.slice()); break outer; }
    }
  }
  const ops = []; let x = N, y = M;
  for (let d = trace.length - 2; d >= 0 && (x > 0 || y > 0); d--) {
    const vv = trace[d], k = x - y;
    const prevK = (k === -d || (k !== d && vv[off + k - 1] < vv[off + k + 1])) ? k + 1 : k - 1;
    const px = vv[off + prevK], py = px - prevK;
    while (x > px && y > py) { ops.push({ t: " ", s: A[--x] }); y--; }
    if (d === 0) break;
    if (x === px) ops.push({ t: "+", s: B[--y] }); else ops.push({ t: "-", s: A[--x] });
  }
  while (x > 0 && y > 0) { ops.push({ t: " ", s: A[--x] }); y--; }
  return ops.reverse();
}

export function unifiedDiff(a, b, { file = "file", context = 3 } = {}) {
  const ops = diffLines(a, b);
  const hunks = []; let i = 0, la = 1, lb = 1;
  const pos = ops.map((o) => { const p = { a: la, b: lb }; if (o.t !== "+") la++; if (o.t !== "-") lb++; return p; });
  while (i < ops.length) {
    if (ops[i].t === " ") { i++; continue; }
    let s = Math.max(0, i - context), e = i;
    while (e < ops.length) {
      if (ops[e].t !== " ") { e++; continue; }
      let run = 0; while (e + run < ops.length && ops[e + run].t === " ") run++;
      if (e + run >= ops.length || run > context * 2) { e = Math.min(ops.length, e + context); break; }
      e += run;
    }
    const slice = ops.slice(s, e);
    const ca = slice.filter((o) => o.t !== "+").length, cb = slice.filter((o) => o.t !== "-").length;
    hunks.push("@@ -" + pos[s].a + "," + ca + " +" + pos[s].b + "," + cb + " @@\n" + slice.map((o) => o.t + o.s).join("\n"));
    i = e;
  }
  return hunks.length ? "--- a/" + file + "\n+++ b/" + file + "\n" + hunks.join("\n") : "";
}

export const diffStat = (a, b) => { const o = diffLines(a, b); return { added: o.filter((x) => x.t === "+").length, removed: o.filter((x) => x.t === "-").length }; };
