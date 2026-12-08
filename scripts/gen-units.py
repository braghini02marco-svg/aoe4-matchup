"""Rigenera src/data/units.js dai dati pubblici di aoe4world.
Uso: python3 scripts/gen-units.py path/a/all-optimized.json > src/data/units.js
Scarica il JSON da https://raw.githubusercontent.com/aoe4world/data/main/units/all-optimized.json
"""
import json, sys
data = json.load(open(sys.argv[1]))["data"]
CIVS = {"kt": "knights_templar", "ot": "ottomans"}
SKIP = {"dhow", "galley", "hulk", "carrack", "grand-galley", "venetian-galley", "fishing-boat"}
out = {}
for code, civ in CIVS.items():
    t = {}
    for u in data:
        if code not in u.get("civs", []) or "ship" in u["id"] or u["id"] in SKIP:
            continue
        c = dict(u.get("costs", {}))
        vs = [v for v in u["variations"] if code in v.get("civs", [])]
        if vs and "costs" in vs[0]:
            c.update(vs[0]["costs"])
        t[u["id"]] = {k: c.get(k, 0) for k in ("food", "wood", "gold", "stone")} | {"name": u["name"], "time": c.get("time", 20)}
    out[civ] = t
print("// Costi e tempi di produzione delle unità, estratti dai dati di aoe4world")
print("// (github.com/aoe4world/data, units/all-optimized.json). Rigenerabili con scripts/gen-units.py.")
print("export const UNITS = " + json.dumps(out, ensure_ascii=False, indent=1) + ";")
