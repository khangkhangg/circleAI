"""Final finding: how each key result a project serves ended, with one line of why from its own data."""

PARTLY = 50


def verdict(result, today=None):
    if result["state"] in ("achieved", "done"):
        return "met"
    percent = result.get("percent")
    due = (result.get("due") or "")[:10]
    if percent is None and today and due > str(today)[:10] and result["state"] != "missed":
        return "not_started"  # no value yet and not due: not a miss
    return "partly" if percent is not None and percent >= PARTLY and result["state"] != "missed" else "missed"


def why(done, total, late, moves):
    parts = [f"{done} of {total} tasks done"]
    if late:
        parts.append(f"{late} late")
    if moves:
        parts.append(f"{moves} date move" + ("" if moves == 1 else "s"))
    return ", ".join(parts)


def finding(objectives, done, total, late, moves, finished=True, today=None):
    line = why(done, total, late, moves)
    return {"final": finished, "results": [
        {"objective": o["name"], "objective_id": o["id"], "id": k["id"], "name": k["name"], "unit": k["unit"], "verdict": verdict(k, today),
         "actual": k.get("actual"), "target": k.get("target"), "due": k.get("due"), "checked_at": k["history"][0]["at"][:10] if k.get("history") else None, "why": line}
        for o in objectives for k in o["key_results"]]}


def needs_check_in(objectives, today, days=14):
    """Typed key results still open whose last value is more than `days` old."""
    from datetime import datetime
    count = 0
    for o in objectives:
        for k in o["key_results"]:
            if k["how"] != "typed" or k.get("target") is None or k["state"] in ("done", "achieved", "missed") or not k.get("history"):
                continue
            last = datetime.fromisoformat(k["history"][0]["at"].replace("Z", "+00:00")).date()
            count += (today - last).days > days
    return count
