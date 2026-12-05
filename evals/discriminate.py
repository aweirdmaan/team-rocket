#!/usr/bin/env python3
"""Prove each step case can tell a working prompt from a missing one.

  discriminate.py --model <provider/model> [--grader <provider/model>] [--split dev] [--epochs 3]

Runs the steps task twice: once with the prompt the interface ships, once with a prompt whose
instructions are removed (checks.step_prompt variant `broken`). A case that scores nearly the same on
both is not testing the prompt (a lenient rubric, a check the fixture already satisfies); the script
lists them and exits 1. Run it after writing or changing a case, and before trusting its baseline.
"""
import argparse
import sys
import tempfile
from pathlib import Path
from typing import Optional, Sequence

sys.path.insert(0, str(Path(__file__).resolve().parent))
import checks  # noqa: E402
import report  # noqa: E402


def main(argv: Optional[Sequence[str]] = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--model", required=True)
    ap.add_argument("--grader", help="judge model (default: the model under test)")
    ap.add_argument("--interface", default="archon")
    ap.add_argument("--split")
    ap.add_argument("--step")
    ap.add_argument("--epochs", type=int, default=3)
    ap.add_argument("--margin", type=float, default=0.5, help="shipped must beat broken by at least this")
    args = ap.parse_args(argv)

    from inspect_ai import eval as inspect_eval

    import tasks

    jobs = [
        tasks.steps(interface=args.interface, step=args.step, split=args.split, variant=v, epochs=args.epochs)
        for v in checks.VARIANTS
    ]
    roles = {"grader": args.grader} if args.grader else None
    with tempfile.TemporaryDirectory() as logs:
        done = inspect_eval(jobs, model=args.model, model_roles=roles, log_dir=logs, display="none")
        rate = {}
        for log, variant in zip(done, checks.VARIANTS):
            log.eval.task_args = {**(log.eval.task_args or {}), "variant": "shipped"}  # rate both the same way
            rate[variant] = report.sample_rates(log)[0]
    flat = {v: {k.split("/", 1)[1]: r for k, r in rate[v].items()} for v in rate}
    weak = []
    for case in sorted(flat["shipped"]):
        s, b = flat["shipped"][case], flat["broken"].get(case, 0.0)
        ok = checks.discriminates(s, b, args.margin)
        print(f"{'ok  ' if ok else 'WEAK'} {case}: shipped {s:.2f} vs broken {b:.2f}")
        if not ok:
            weak.append(case)
    if weak:
        print(f"\n{len(weak)} case(s) do not discriminate: {', '.join(weak)}", file=sys.stderr)
    return 1 if weak else 0


if __name__ == "__main__":
    sys.exit(main())
