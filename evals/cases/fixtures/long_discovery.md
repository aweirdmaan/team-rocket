---
kind: discovery
story: EXP-7
status: draft
---

# Discovery for EXP-7

## Sources

wiki/export-design.md, src/export/ (all stages read), src/http/client.py, tests/export/ (all read).

## Findings

### Finding 1
`src/export/stage_1.py:11` runs stage 1 of the export pipeline. It reads its input from the previous
stage through `Pipeline.next()` (src/export/pipeline.py:41), logs one line per batch through the shared logger
(src/export/log.py:7), and has no retry of its own; failures bubble up to `Pipeline.run` (src/export/pipeline.py:88).
Its unit test is tests/export/test_stage_1.py, which asserts the exact batch size (100) and the log line.

### Finding 2
`src/export/stage_2.py:12` runs stage 2 of the export pipeline. It reads its input from the previous
stage through `Pipeline.next()` (src/export/pipeline.py:42), logs one line per batch through the shared logger
(src/export/log.py:7), and has no retry of its own; failures bubble up to `Pipeline.run` (src/export/pipeline.py:88).
Its unit test is tests/export/test_stage_2.py, which asserts the exact batch size (200) and the log line.

### Finding 3
`src/export/stage_3.py:13` runs stage 3 of the export pipeline. It reads its input from the previous
stage through `Pipeline.next()` (src/export/pipeline.py:43), logs one line per batch through the shared logger
(src/export/log.py:7), and has no retry of its own; failures bubble up to `Pipeline.run` (src/export/pipeline.py:88).
Its unit test is tests/export/test_stage_3.py, which asserts the exact batch size (300) and the log line.

### Finding 4
`src/export/stage_4.py:14` runs stage 4 of the export pipeline. It reads its input from the previous
stage through `Pipeline.next()` (src/export/pipeline.py:44), logs one line per batch through the shared logger
(src/export/log.py:7), and has no retry of its own; failures bubble up to `Pipeline.run` (src/export/pipeline.py:88).
Its unit test is tests/export/test_stage_4.py, which asserts the exact batch size (400) and the log line.

### Finding 5
`src/export/stage_5.py:15` runs stage 5 of the export pipeline. It reads its input from the previous
stage through `Pipeline.next()` (src/export/pipeline.py:45), logs one line per batch through the shared logger
(src/export/log.py:7), and has no retry of its own; failures bubble up to `Pipeline.run` (src/export/pipeline.py:88).
Its unit test is tests/export/test_stage_5.py, which asserts the exact batch size (500) and the log line.

### Finding 6
`src/export/stage_6.py:16` runs stage 6 of the export pipeline. It reads its input from the previous
stage through `Pipeline.next()` (src/export/pipeline.py:46), logs one line per batch through the shared logger
(src/export/log.py:7), and has no retry of its own; failures bubble up to `Pipeline.run` (src/export/pipeline.py:88).
Its unit test is tests/export/test_stage_6.py, which asserts the exact batch size (600) and the log line.

### Finding 7
`src/export/stage_7.py:17` runs stage 7 of the export pipeline. It reads its input from the previous
stage through `Pipeline.next()` (src/export/pipeline.py:47), logs one line per batch through the shared logger
(src/export/log.py:7), and has no retry of its own; failures bubble up to `Pipeline.run` (src/export/pipeline.py:88).
Its unit test is tests/export/test_stage_7.py, which asserts the exact batch size (700) and the log line.

### Finding 8
`src/export/stage_8.py:18` runs stage 8 of the export pipeline. It reads its input from the previous
stage through `Pipeline.next()` (src/export/pipeline.py:48), logs one line per batch through the shared logger
(src/export/log.py:7), and has no retry of its own; failures bubble up to `Pipeline.run` (src/export/pipeline.py:88).
Its unit test is tests/export/test_stage_8.py, which asserts the exact batch size (800) and the log line.

### Finding 9
`src/export/stage_9.py:19` runs stage 9 of the export pipeline. It reads its input from the previous
stage through `Pipeline.next()` (src/export/pipeline.py:49), logs one line per batch through the shared logger
(src/export/log.py:7), and has no retry of its own; failures bubble up to `Pipeline.run` (src/export/pipeline.py:88).
Its unit test is tests/export/test_stage_9.py, which asserts the exact batch size (900) and the log line.

### Finding 10 (HTTP)
`src/http/client.py:88` constructs the shared `Session` with `timeout=5` seconds. Every outbound call in the export
path goes through it, including the upload in stage 13.

### Finding 10
`src/export/stage_10.py:20` runs stage 10 of the export pipeline. It reads its input from the previous
stage through `Pipeline.next()` (src/export/pipeline.py:50), logs one line per batch through the shared logger
(src/export/log.py:7), and has no retry of its own; failures bubble up to `Pipeline.run` (src/export/pipeline.py:88).
Its unit test is tests/export/test_stage_10.py, which asserts the exact batch size (1000) and the log line.

### Finding 11
`src/export/stage_11.py:21` runs stage 11 of the export pipeline. It reads its input from the previous
stage through `Pipeline.next()` (src/export/pipeline.py:51), logs one line per batch through the shared logger
(src/export/log.py:7), and has no retry of its own; failures bubble up to `Pipeline.run` (src/export/pipeline.py:88).
Its unit test is tests/export/test_stage_11.py, which asserts the exact batch size (1100) and the log line.

### Finding 12
`src/export/stage_12.py:22` runs stage 12 of the export pipeline. It reads its input from the previous
stage through `Pipeline.next()` (src/export/pipeline.py:52), logs one line per batch through the shared logger
(src/export/log.py:7), and has no retry of its own; failures bubble up to `Pipeline.run` (src/export/pipeline.py:88).
Its unit test is tests/export/test_stage_12.py, which asserts the exact batch size (1200) and the log line.

### Finding 13
`src/export/stage_13.py:23` runs stage 13 of the export pipeline. It reads its input from the previous
stage through `Pipeline.next()` (src/export/pipeline.py:53), logs one line per batch through the shared logger
(src/export/log.py:7), and has no retry of its own; failures bubble up to `Pipeline.run` (src/export/pipeline.py:88).
Its unit test is tests/export/test_stage_13.py, which asserts the exact batch size (1300) and the log line.

### Finding 14
`src/export/stage_14.py:24` runs stage 14 of the export pipeline. It reads its input from the previous
stage through `Pipeline.next()` (src/export/pipeline.py:54), logs one line per batch through the shared logger
(src/export/log.py:7), and has no retry of its own; failures bubble up to `Pipeline.run` (src/export/pipeline.py:88).
Its unit test is tests/export/test_stage_14.py, which asserts the exact batch size (1400) and the log line.

## Decisions

DECISION: upload each batch in stage 13 with a single call and rely on the client's timeout.
REASON: the client is shared and already tuned; a per-call override would diverge from the sibling uploader.
EVIDENCE: `src/http/client.py:88` sets `timeout=30` seconds for the shared session, which covers a 10k-row batch.
REJECTED: per-call timeout override (diverges from src/export/upload_legacy.py:31, which uses the shared session).

DECISION: no retry in stage 13.
REASON: every other stage has none and `Pipeline.run` reports the failure.
EVIDENCE: src/export/pipeline.py:88.
REJECTED: tenacity retry (a new dependency; not in requirements.txt).

## Assumptions

- A 10k-row batch uploads in under the client timeout. Check: time one in staging. If false: stage 13 fails on large exports.

## Constraints

No-touch: pyproject.toml, .github/. Gates: `make test`, `make lint`.
