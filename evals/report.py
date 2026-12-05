#!/usr/bin/env python3
"""Summarise Inspect eval logs, compare them with baseline.json, and enforce a budget.

  report.py logs/*.eval                                 pass rate per case, tokens, wall time
  report.py logs/*.eval --baseline baseline.json        exit 1 if a case fell below its baseline
  report.py logs/*.eval --max-tokens 2000000            exit 1 if the run spent more than that
  report.py logs/*.eval --update-baseline               record this run's rates as the new baseline

A case's rate is the mean over its epochs (1.0 = every epoch held). Only the shipped prompt is
compared: a `variant=broken` log (discriminate.py) is ignored here. Update the baseline only from a
run you trust, with the rubric judge calibrated (the calibration task) and no errored samples.
"""
import argparse
import json
import sys
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Tuple

sys.path.insert(0, str(Path(__file__).resolve().parent))
import checks  # noqa: E402


def sample_rates(log) -> Tuple[Dict[str, float], List[str]]:
    """({`task/case`: pass rate}, [errored samples]) for one log; empty for a non-shipped variant."""
    if (log.eval.task_args or {}).get("variant", "shipped") != "shipped":
        return {}, []
    per_case: Dict[str, List[float]] = {}
    errored: List[str] = []
    for s in log.samples or []:
        key = f"{log.eval.task}/{s.id}"
        if s.error:
            errored.append(key)
            per_case.setdefault(key, []).append(0.0)
            continue
        score = next(iter((s.scores or {}).values()), None)
        per_case.setdefault(key, []).append(1.0 if score is not None and score.value == "C" else 0.0)
    return {k: sum(v) / len(v) for k, v in per_case.items()}, errored


def usage(log) -> Tuple[int, float]:
    """(total tokens, wall seconds) for one log."""
    stats = log.stats
    tokens = sum(u.total_tokens or 0 for u in (stats.model_usage or {}).values())
    seconds = 0.0
    if stats.started_at and stats.completed_at:
        from datetime import datetime

        seconds = (datetime.fromisoformat(stats.completed_at) - datetime.fromisoformat(stats.started_at)).total_seconds()
    return tokens, seconds


def main(argv: Optional[Sequence[str]] = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("logs", nargs="+")
    ap.add_argument("--baseline", nargs="?", const=str(checks.BASELINE_FILE), help="compare with this file")
    ap.add_argument("--tolerance", type=float, default=0.15)
    ap.add_argument("--max-tokens", type=int)
    ap.add_argument("--update-baseline", action="store_true")
    args = ap.parse_args(argv)

    from inspect_ai.log import read_eval_log

    rates: Dict[str, float] = {}
    errored: List[str] = []
    tokens, seconds = 0, 0.0
    for path in args.logs:
        log = read_eval_log(path)
        r, e = sample_rates(log)
        rates.update(r)
        errored += e
        t, s = usage(log)
        tokens, seconds = tokens + t, seconds + s
    for key in sorted(rates):
        print(f"{rates[key]:5.2f}  {key}")
    print(f"\n{len(rates)} cases, {tokens:,} tokens, {seconds:.0f}s wall")
    code = 0
    if errored:
        print("ERRORED samples (counted as 0): " + ", ".join(sorted(set(errored))), file=sys.stderr)
        code = 1
    if args.max_tokens is not None and tokens > args.max_tokens:
        print(f"over budget: {tokens:,} > {args.max_tokens:,} tokens", file=sys.stderr)
        code = 1
    if args.update_baseline:
        if errored:
            print("refusing to update the baseline from a run with errors", file=sys.stderr)
            return 1
        base = json.loads(checks.BASELINE_FILE.read_text()) if checks.BASELINE_FILE.is_file() else {}
        base.update(rates)
        checks.BASELINE_FILE.write_text(json.dumps(dict(sorted(base.items())), indent=2) + "\n")
        print(f"baseline updated: {len(base)} cases")
    elif args.baseline:
        base = json.loads(Path(args.baseline).read_text())
        regressions, notes = checks.compare(rates, base, args.tolerance)
        for n in notes:
            print("note:", n)
        for r in regressions:
            print("REGRESSION:", r, file=sys.stderr)
        code = 1 if regressions else code
    return code


if __name__ == "__main__":
    sys.exit(main())
