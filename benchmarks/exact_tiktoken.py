#!/usr/bin/env python3
"""Cross-check benchmark prompts with tiktoken's o200k_base (pip install tiktoken).

Usage: node benchmarks/dump-prompts.mjs /tmp/tf && python3 benchmarks/exact_tiktoken.py /tmp/tf
"""
import json, os, sys
import tiktoken

d = sys.argv[1] if len(sys.argv) > 1 else "/tmp/tokenforge-prompts"
enc = tiktoken.get_encoding("o200k_base")
rows = []
for f in sorted(os.listdir(d)):
    if not f.endswith(".standard.txt"):
        continue
    sid = f[: -len(".standard.txt")]
    std = len(enc.encode(open(os.path.join(d, f), encoding="utf8").read()))
    tf = len(enc.encode(open(os.path.join(d, sid + ".tokenforge.txt"), encoding="utf8").read()))
    rows.append({"id": sid, "standard_o200k": std, "tokenforge_o200k": tf, "reduction_pct": round((1 - tf / std) * 100, 1)})
print(json.dumps(rows, indent=2))
