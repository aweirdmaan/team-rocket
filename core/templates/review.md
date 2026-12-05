---
kind: <challenge|critique>
story: <story id>
status: draft
verdict: <findings|none>
reviewer: jessie
round: 1
---

# <Challenge|Critique> of <story id>

## Attacks tried

At least five bullets, even when you find nothing: what you attacked, what you
ran or opened, what you saw. An empty review without this list is refused.

- <attack>: <what you checked> -> <what you found>

## F1 BLOCKER | <where: file#section or file:line> | <what is wrong, one sentence>
Failure: <the concrete failure it allows: input, state, wrong outcome>
Change: <the smallest change that fixes it>
Evidence: <file:line, doc, or command output that shows it>
Disposition:

<!--
Severity: BLOCKER builds the wrong thing or cannot be fixed later; MAJOR causes rework
or a defect; MINOR costs clarity only. Delete this comment and the example entry.
The author fills `Disposition:` (never the reviewer):
  ACCEPTED: <what changed, and where>
  REJECTED: <evidence it is wrong>       (not allowed for a BLOCKER)
  ESCALATED: Q<n>                        (a question in questions.md for the human)
-->
