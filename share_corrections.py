"""Share counts that went out of date because of a split or an ADR change.

A split changes the number of shares and the price together. The daily run
always picks up the new price, but nothing updated the share count for
companies the fundamentals feed does not cover, or where the feed's count was
rejected as "too different from the stored one". The fair value per share was
then divided by far too few shares: Tokio Marine showed +1,128% upside and
Tokyo Electron +231%, when neither is true.

Each entry: ticker -> (old count, new count, why). Counts are in billions, on
the same basis as the price the site shows. An entry only applies while
companies/*.py still holds the old count, so once you update the number there
the entry here simply stops doing anything and can be deleted.
"""

CORRECTIONS = {
    "8766":  (1.95,  28.00,  "15-for-1 split, 29 Sep 2026"),
    "8035":  (0.46,  2.27,   "5-for-1 split, 29 Sep 2026"),
    "6861":  (0.243, 1.2126, "5-for-1 split, record date 20 Nov 2026"),
    "CRWD":  (0.25,  1.0239, "4-for-1 split, 2 Jul 2026"),
    "HON":   (0.635, 0.3174, "reverse split with the aerospace spin-off, Jun 2026"),
    "ERJ":   (0.184, 0.7405, "one US share now equals one ordinary share, 16 Nov 2026"),
    "INTU":  (0.56,  0.2672, "stored count was double the real one"),
    "TCEHY": (6.20,  9.0926, "stored count was too low; one ADR is one share"),
    "BYDDY": (2.92,  9.1172, "count from before the 2025 bonus issue and split"),
}


def apply_share_corrections(companies):
    """Fix stale counts in place. Returns the tickers that were changed."""
    done = []
    for c in companies:
        fix = CORRECTIONS.get(c["t"])
        if fix and abs(c["shares"] - fix[0]) < 1e-9:
            # Keep the stored reference price on the new basis too: build.py
            # compares it with the market price to recognise future splits.
            if "split" in fix[2] or "now equals" in fix[2]:
                if c["t"] not in ("CRWD", "HON"):       # already on the new basis
                    c["price"] = round(c["price"] * fix[0] / fix[1], 4)
            c["shares"] = fix[1]
            done.append(c["t"])
    return done
