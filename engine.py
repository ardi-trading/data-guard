from datetime import datetime, timezone
from pathlib import Path
import json


def stream(broken: bool) -> list[dict]:
    rows = []
    for i in range(12):
        for kind in ("quote", "candle", "trade"):
            if broken and kind == "quote" and i in (6, 7):
                continue
            t = i * 60
            row = dict(
                kind=kind,
                instrument="SIM",
                tick=0.01,
                time=datetime.fromtimestamp(t, timezone.utc).isoformat(),
                values={
                    "quote": [99 + i, 101 + i],
                    "candle": [99 + i, 101 + i, 98 + i, 100 + i],
                    "trade": [100 + i],
                }[kind],
            )
            if broken and kind == "candle":
                if i == 1:
                    rows.append(row.copy())
                if i == 2:
                    continue
                if i == 4:
                    row["values"][1] = 90
                if i == 5:
                    row["time"] = row["time"][:-6]
                if i == 8:
                    row["tick"] = 0.1
                if i == 9:
                    row["time"] = None
            rows.append(row)
    if broken:
        rows[-2], rows[-5] = rows[-5], rows[-2]
    return rows


def validate(rows: list[dict]) -> list[dict]:
    seen, valid, result = set(), {"quote": [], "candle": []}, []
    last = {}
    for seq, row in enumerate(rows):
        k = row["kind"]
        flags, links = [], {}
        try:
            stamp = datetime.fromisoformat(row["time"])
            if stamp.utcoffset() is None or stamp.utcoffset().total_seconds():
                flags.append("timezone")
            t = int(stamp.timestamp()) if not flags else None
        except (ValueError, TypeError):
            t = None
            flags.append("missing timestamp")
        if (row["instrument"], row["tick"]) != ("SIM", 0.01):
            flags.append("metadata")
        if k == "candle":
            o, h, l, c = row["values"]
            if not l <= min(o, c) <= max(o, c) <= h:
                flags.append("OHLC")
        if t is not None:
            prev = last.get(k, t)
            if (k, t) in seen:
                flags.append("duplicate")
            if t < prev:
                flags.append("out of order")
            if t - prev > 60:
                flags.append("gap")
            seen.add((k, t))
            last[k] = max(t, prev)
            if k == "trade":
                for name, items in valid.items():
                    match = max((x for x in items if x[0] <= t), default=None)
                    links[name] = match[1] if match else None
                    if not match or t - match[0] > 60:
                        flags.append("stale " + name)
            elif not set(flags) - {"gap", "out of order"}:
                valid[k].append((t, seq))
        result.append(dict(row=row, seq=seq, utc=t, flags=flags, links=links))
    return result


if __name__ == "__main__":
    Path("docs/sample.js").write_text(
        "const data=" + json.dumps([validate(stream(b)) for b in (True, False)])
    )
