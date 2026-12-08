# Evals

Two layers, split by whether a model is involved.

| Layer | Where | Needs | Runs |
|---|---|---|---|
| Gate cases (`tr.py`'s deterministic gates) | `tests/test_gate_cases.py` | Python 3.9, nothing else | every PR, against the core and the generated `tr.py` |
| Case, task and report plumbing | `tests/test_eval_checks.py`, `tests/test_inspect_tasks.py` | Inspect (3.10+), mock model | every PR |
| Step prompts, judged | `tasks.py@steps` | a model and its key | on demand and weekly (`evals-judged.yml`) |
| Judge calibration | `tasks.py@calibration` | a model and its key | with the judged run |
| Agent runs with real tools | `tasks.py@agents` | a model and its key | with the judged run |

## Run

```bash
cd evals && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
export ANTHROPIC_API_KEY=...
.venv/bin/inspect eval tasks.py@steps --model anthropic/<model> [-T step=challenge] [-T split=dev] [-T epochs=3]
.venv/bin/inspect eval tasks.py@calibration --model anthropic/<model> --model-role grader=anthropic/<stronger>
.venv/bin/inspect eval tasks.py@agents --model anthropic/<model>
.venv/bin/python report.py logs/*.eval --baseline baseline.json --max-tokens 3000000
.venv/bin/python discriminate.py --model anthropic/<model>
.venv/bin/inspect view
```

`tasks.py@agents` runs the model's shell commands in a container (`sandbox/compose.yaml`: no network, no
capabilities, bounded memory and processes, nothing of the host mounted). It needs Docker with the compose
plugin. `-T sandbox=local` runs them on this machine instead and refuses unless `TR_ALLOW_LOCAL_SANDBOX=1`;
a temporary directory is not isolation.

The holdout split is sealed: a run without `-T split=` reads `dev` only, and `-T split=holdout` (or
`TR_HOLDOUT=1` for everything) is refused unless `TR_HOLDOUT=1` is set. The weekly judged workflow sets it.
`tests/test_eval_checks.py` also fails if a holdout fixture's text appears in `core/steps/`.

No API key? `claude-cli/<model>` runs the text-only tasks (`steps`, `calibration`, `discriminate.py`) on your
logged-in `claude` CLI: `python inspect_cc.py eval tasks.py@steps --model claude-cli/sonnet` (the stock
`inspect` resolves `--model` before it imports a provider, hence the wrapper). It cannot serve `agents`,
which needs tool calls and an API model.

Baseline (`baseline.json`) was recorded from one full run on `claude-cli/sonnet`, 3 epochs, all 12+2 cases:
judge calibration 100%, steps 95%. It is a floor for this model, not a target for another one.

There is no default model. Give the judge its own with `--model-role grader=...`; by default the model
under test grades.

## The practices, and where each lives

- **Cheap checks first.** Gates are plain tests. In a step case, string and review-format checks
  (`verdict`, `attacks-min`, `findings-min`, `finding-matches`, `dispositions-empty`,
  `blocker-not-rejected`; they use `tr.py`'s own parser) run before any rubric reaches the judge.
- **Test the artifact that ships.** `checks.step_prompt` reads the interface's generated prompt.
- **Outcomes, not prose.** `tasks.py@agents` runs the step with bash and a text editor in a throwaway
  directory with a seeded work item, and passes only if `tr.py`'s gates and the files agree.
- **Both directions.** Every review step has a case that must catch a seeded defect and one that must
  not invent one. Each case carries a `good` and a `bad` output.
- **The evals are themselves tested.** `test_eval_checks.py` asserts the non-model checks accept every
  `good` and reject every `bad`. `calibration` feeds `good` and `bad` to the judge: it must pass the first
  and fail the second. `discriminate.py` runs each case against the shipped prompt and against a prompt
  with its instructions removed; a case that passes both is not testing the prompt.
- **Variance.** `-T epochs=N` (default 3 for steps) repeats each case and reports a pass rate.
- **Dev and holdout.** Tune prompts against `split: dev`; look at `split: holdout` only before you
  merge a prompt change. Never move a case between splits to make a number pass.
- **Real failures.** `cases/regressions.yaml` is for incidents (`source: real`, `split: holdout`). A plan
  that was approved and wrong, a review comment the team keeps writing: turn each into a case.
  It is empty until the team's failure-modes content is collected (decision Q15).
- **Realistic size.** `cases/fixtures/` holds fixtures of real length (`challenge-finds-buried-contradiction`
  buries one contradiction in 120 lines). Add more rather than shrinking them.
- **Baseline and budget.** `report.py` compares pass rates with `baseline.json` (tolerance 0.15), fails on
  a drop, and fails when a run spends more than `--max-tokens`. Update the baseline only from a run you
  trust (judge calibrated, no errored samples): `report.py logs/*.eval --update-baseline`.

## Adding a case

1. Write it in `cases/steps.yaml` (schema in its header) with `id`, `split`, `source`, `good` and `bad`.
   Prefer a structural check to a rubric; write a rubric only for meaning a check cannot see.
2. `python3 -m unittest discover -s tests -p test_eval_checks.py`: it must tell `good` from `bad`.
3. With a model: `discriminate.py --step <step>`, then `inspect eval tasks.py@calibration`.
4. Add it to the baseline after a trusted run.
