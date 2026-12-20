"""Checks for the LBO check (docs/lbo.js) and the LBO sheet of the Excel model.

    python3 lbo_test.py

1. The model itself, run in node over every company:
   - banks and insurers, and companies with no free cash flow next year, are left out
   - every other company gets finite numbers
   - the IRR falls as the offer price rises (so the bisection is valid)
   - at the LBO value, the IRR equals the target
   - the free cash flow path is the DCF's own (FF_ENGINE.project in case.js)
2. The Excel LBO sheet, recalculated in LibreOffice, reproduces the website's
   IRR, money multiple and LBO value for a spread of companies, has no Excel
   errors, and is absent for banks.

Part 2 needs exceljs (set FF_NODE_MODULES) and LibreOffice; without them it
says so and skips.
"""
import json, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(HERE, "docs")
MODS = os.environ.get("FF_NODE_MODULES", "")
passed = failed = 0


def check(name, ok, detail=""):
    global passed, failed
    if ok:
        passed += 1
        print(f"  ok    {name}")
    else:
        failed += 1
        print(f"  FAIL  {name}  -> {detail}")


UNIT = r"""
const fs = require('fs'), vm = require('vm'), path = require('path');
const docs = process.argv[2];
const L = require(path.join(docs, 'lbo.js'));
const s = fs.readFileSync(path.join(docs, 'data.js'), 'utf8');
const D = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
const ctx = { console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(docs, 'case.js'), 'utf8').split('/* ====')[0] + ';this.FF_ENGINE=FF_ENGINE;', ctx);
const out = { banksOut: true, nonfinite: [], nonmono: [], offTarget: [], projDiff: 0, ok: 0, na: 0 };
for (const c of D.companies) {
  const r = L.run(c);
  if (c.ri && r.ok) out.banksOut = false;
  if (!r.ok) { out.na++; continue; }
  out.ok++;
  const nums = [r.base.irr, r.base.moic, r.base.exitEV, r.base.debt5, r.value];
  if (nums.some(v => v != null && !isFinite(v))) out.nonfinite.push(c.t);
  let prev = Infinity;
  for (let k = 1; k <= 30; k++) {
    const ir = L.deal(c, r.f, c.price * k / 10, L.DEF).irr;
    if (isFinite(ir) && ir > prev + 1e-12) { out.nonmono.push(c.t); break; }
    if (isFinite(ir)) prev = ir;
  }
  if (r.value != null && r.value < c.price * 19.9) {
    const ir = L.deal(c, r.f, r.value, L.DEF).irr;
    if (Math.abs(ir - L.DEF.target) > 1e-6) out.offTarget.push(c.t);
  }
  const e = ctx.FF_ENGINE.project(c.rev, c.growth, c.m0, c.m1, c.tg);
  for (let i = 0; i < 10; i++) out.projDiff = Math.max(out.projDiff, Math.abs(e[i].fcf - r.f[i].fcf));
}
console.log(JSON.stringify(out));
"""

GEN = r"""
const fs = require('fs'), path = require('path'), ExcelJS = require('exceljs');
const docs = process.argv[2], dir = process.argv[3], picks = process.argv.slice(4);
const X = require(path.join(docs, 'xlsx.js')), L = require(path.join(docs, 'lbo.js'));
const s = fs.readFileSync(path.join(docs, 'data.js'), 'utf8');
const D = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
const by = {}; D.companies.forEach(c => by[c.t] = c);
const exp = {};
(async () => {
  for (const t of picks) {
    const c = by[t]; if (!c) continue;
    const peers = (c.peers || []).map(p => by[p]).filter(Boolean);
    const wb = X.build(ExcelJS, c, peers, { scenario: 2, rate: 1, date: '2026-12-20' });
    await wb.xlsx.writeFile(path.join(dir, t.replace(/[^A-Za-z0-9]/g, '_') + '.xlsx'));
    const r = L.run(c);
    exp[t] = r.ok ? { irr: r.base.irr, moic: r.base.moic, value: r.value } : { na: r.why };
  }
  fs.writeFileSync(path.join(dir, 'exp.json'), JSON.stringify(exp));
})().catch(e => { console.error(e); process.exit(1); });
"""


def main():
    print("LBO model (node, every company)")
    tmp = tempfile.mkdtemp(prefix="fflbo_")
    u = os.path.join(tmp, "unit.js"); open(u, "w").write(UNIT)
    r = subprocess.run(["node", u, DOCS], capture_output=True, text=True)
    if r.returncode:
        check("unit script runs", False, r.stderr[-400:])
    else:
        o = json.loads(r.stdout)
        check(f"runs for {o['ok']} companies, {o['na']} left out", o["ok"] > 400, o)
        check("banks and insurers are left out", o["banksOut"])
        check("all numbers finite", not o["nonfinite"], o["nonfinite"][:5])
        check("IRR falls as the offer price rises", not o["nonmono"], o["nonmono"][:5])
        check("at the LBO value the IRR equals the target", not o["offTarget"], o["offTarget"][:5])
        check("free cash flow path equals the DCF engine's", o["projDiff"] < 1e-9, o["projDiff"])

    print("Excel LBO sheet (LibreOffice)")
    env = dict(os.environ, NODE_PATH=MODS)
    if not shutil.which("soffice") or subprocess.run(["node", "-e", "require('exceljs')"], env=env, capture_output=True).returncode:
        print("  skipped: needs LibreOffice and exceljs (FF_NODE_MODULES)")
    else:
        picks = ["AAPL", "META", "TSLA", "PFE", "XOM", "KO", "NVDA", "RNO", "UBER", "WMT", "005930", "SAP", "JPM", "PGR"]
        g = os.path.join(tmp, "gen.js"); open(g, "w").write(GEN)
        subprocess.run(["node", g, DOCS, tmp, *picks], env=env, check=True)
        files = [os.path.join(tmp, f) for f in os.listdir(tmp) if f.endswith(".xlsx")]
        out = os.path.join(tmp, "out")
        subprocess.run(["soffice", "--headless", "--calc", "--convert-to", "xlsx", "--outdir", out, *files], capture_output=True, timeout=600)
        import openpyxl
        exp = json.load(open(os.path.join(tmp, "exp.json")))
        for t, e in exp.items():
            wb = openpyxl.load_workbook(os.path.join(out, t.replace(".", "_") + ".xlsx"), data_only=True)
            if "na" in e:
                check(f"{t}: no LBO sheet ({e['na']})", "LBO" not in wb.sheetnames, wb.sheetnames)
                continue
            ws = wb["LBO"]
            errs = [c.coordinate for row in ws.iter_rows() for c in row if isinstance(c.value, str) and c.value.startswith("#")]
            irr, moic, val = ws["B49"].value, ws["B48"].value, ws["B52"].value
            okv = (e["value"] is None and val == "n/m") or (isinstance(val, (int, float)) and e["value"] is not None and abs(val - e["value"]) <= max(0.01, 1e-5 * e["value"]))
            check(f"{t}: IRR, multiple and LBO value match the website, no errors",
                  isinstance(irr, (int, float)) and abs(irr - e["irr"]) < 1e-6 and abs(moic - e["moic"]) < 1e-6 and okv and not errs,
                  (irr, e["irr"], val, e["value"], errs[:3]))
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"\nlbo_test: {passed} passed, {failed} failed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
