import { jsxs as s, Fragment as R, jsx as i } from "react/jsx-runtime";
import { useAppApi as A } from "@kirocrew/app-sdk";
import { PageHeader as E, Card as w, CardTitle as b, EmptyState as P, Badge as j } from "@kirocrew/app-sdk/ui";
import { useState as u, useCallback as T, useEffect as y } from "react";
const _ = [
  "gather",
  "discover",
  "groom",
  "challenge",
  "reconcile",
  "design",
  "critique",
  "revise",
  "specs",
  "grapes",
  "amigo-product",
  "amigo-dev",
  "amigo-test",
  "amigos-answer"
], L = [
  "approval",
  "handover",
  "implement",
  "verify",
  "fix",
  "confirm",
  "pr",
  "report",
  "retro",
  "dev-done"
], $ = {
  plan: _,
  build: L
}, x = [...$.plan, ...$.build];
function B(e, r) {
  const t = x.indexOf(e), o = {};
  return x.forEach((p, l) => {
    o[p] = r === "done" || l < t ? "done" : l === t ? "current" : "todo";
  }), o;
}
function S(e) {
  const { state: r, reason: t } = e.pipeline;
  return r === "needs_human" || r === "failed" ? t || "The pipeline stopped; open the story." : r === "awaiting_approval" ? e.questions.open.length > 0 ? `Answer ${e.questions.open.join(", ")}` : e.approved ? null : "Approve the plan" : null;
}
function D(e) {
  return e.pipeline.running ? "pause" : e.pipeline.state === "done" || e.pipeline.state === "awaiting_approval" && !e.approved ? null : "play";
}
function O(e) {
  return e.pipeline.state === "awaiting_approval" && !e.approved && e.questions.open.length === 0;
}
const d = "/api/apps/team-rocket";
function z() {
  const e = A(), [r, t] = u([]), [o, p] = u([]), [l, c] = u(null), [h, a] = u(""), [m, N] = u(""), v = T(async () => {
    try {
      const n = await e.get(`${d}/stories`);
      t(n.stories);
      const f = await e.get(`${d}/proposals`).catch(() => ({ proposals: [] }));
      p(f.proposals), a("");
    } catch (n) {
      a(String(n));
    }
  }, [e]);
  y(() => {
    v();
    const n = setInterval(() => void v(), 4e3);
    return () => clearInterval(n);
  }, [v]);
  const g = async (n) => {
    try {
      await n();
    } catch (f) {
      a(String(f));
    }
    await v();
  }, k = () => g(async () => {
    const n = await e.post(`${d}/stories`, { text: m });
    N(""), await e.post(`${d}/stories/${n.story}/pipeline`, { action: "play" });
  }), C = r.filter((n) => S(n)).length;
  return /* @__PURE__ */ s(R, { children: [
    /* @__PURE__ */ i(E, { title: "Timeline", subtitle: `${r.length} stories · ${C} waiting on you` }),
    /* @__PURE__ */ s("div", { className: "px-6 pb-8 overflow-y-auto flex-1 min-h-0", children: [
      h && /* @__PURE__ */ i("p", { className: "text-sm text-red-500 mb-3", children: h }),
      /* @__PURE__ */ s(w, { children: [
        /* @__PURE__ */ i(b, { children: "New story" }),
        /* @__PURE__ */ i(
          "textarea",
          {
            className: "w-full rounded border p-2 text-sm",
            rows: 2,
            placeholder: "A Jira key (PROJ-123) or a description",
            value: m,
            onChange: (n) => N(n.target.value)
          }
        ),
        /* @__PURE__ */ i("button", { className: "mt-2 text-sm underline", disabled: !m.trim(), onClick: k, children: "Start planning" })
      ] }),
      r.length === 0 && /* @__PURE__ */ i(P, { title: "No stories yet", description: "Start one above." }),
      r.map((n) => /* @__PURE__ */ i(H, { s: n, api: e, open: l === n.id, onToggle: () => c(l === n.id ? null : n.id), act: g, onError: a, version: r }, n.id)),
      o.length > 0 && /* @__PURE__ */ s(w, { children: [
        /* @__PURE__ */ i(b, { children: "Learning proposals" }),
        o.map((n) => /* @__PURE__ */ s("div", { className: "flex items-start justify-between gap-3 py-2 text-sm", children: [
          /* @__PURE__ */ s("div", { children: [
            /* @__PURE__ */ i("div", { className: "font-medium", children: n.title }),
            n.description && /* @__PURE__ */ i("div", { className: "text-muted whitespace-pre-wrap", children: n.description })
          ] }),
          /* @__PURE__ */ s("div", { className: "flex gap-3 shrink-0", children: [
            /* @__PURE__ */ i("button", { onClick: () => g(() => e.post(`${d}/proposals/${n.id}/approve`)), children: "Approve" }),
            /* @__PURE__ */ i("button", { onClick: () => g(() => e.post(`${d}/proposals/${n.id}/reject`)), children: "Reject" })
          ] })
        ] }, n.id))
      ] })
    ] })
  ] });
}
function H(e) {
  const { api: r } = e, { s: t } = e, o = D(t), p = S(t), l = B(t.pipeline.step, t.pipeline.state);
  return /* @__PURE__ */ s(w, { children: [
    /* @__PURE__ */ s("div", { className: "flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ s("button", { className: "text-left font-medium", onClick: e.onToggle, children: [
        t.id,
        " ",
        /* @__PURE__ */ i("span", { className: "text-muted font-normal", children: t.title })
      ] }),
      /* @__PURE__ */ s("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ i(j, { children: t.pipeline.state.replace("_", " ") }),
        o && /* @__PURE__ */ i("button", { onClick: () => e.act(() => r.post(`${d}/stories/${t.id}/pipeline`, { action: o })), children: o === "play" ? "Play" : "Pause" })
      ] })
    ] }),
    /* @__PURE__ */ i("div", { className: "flex gap-1 mt-2", "aria-label": "pipeline", children: x.map((c) => /* @__PURE__ */ i(
      "span",
      {
        title: `${c}: ${l[c]}`,
        className: "h-2 flex-1 rounded",
        style: { background: l[c] === "done" ? "var(--color-accent, #2a9d8f)" : l[c] === "current" ? "#e9c46a" : "#ccc4" }
      },
      c
    )) }),
    p && /* @__PURE__ */ s("p", { className: "text-sm mt-2", children: [
      "⚠ ",
      p
    ] }),
    e.open && /* @__PURE__ */ i(I, { id: t.id, api: r, act: e.act, onError: e.onError, version: e.version })
  ] });
}
function I(e) {
  const { api: r } = e, [t, o] = u(null), [p, l] = u({}), [c, h] = u("");
  return y(() => {
    r.get(`${d}/stories/${e.id}`).then(o).catch((a) => e.onError(String(a)));
  }, [e.id, e.version]), t ? /* @__PURE__ */ s("div", { className: "mt-3 text-sm", children: [
    t.questionList.map((a) => /* @__PURE__ */ s("div", { className: "mb-2", children: [
      /* @__PURE__ */ s("div", { children: [
        /* @__PURE__ */ i("b", { children: a.id }),
        " ",
        a.text
      ] }),
      /* @__PURE__ */ i(
        "input",
        {
          className: "w-full rounded border p-1",
          defaultValue: a.answer,
          onChange: (m) => l({ ...p, [a.id]: m.target.value }),
          onBlur: () => p[a.id] !== void 0 && e.act(() => r.post(`${d}/stories/${t.id}/answers`, { question: a.id, answer: p[a.id] }))
        }
      )
    ] }, a.id)),
    O(t) && /* @__PURE__ */ i("button", { className: "underline", onClick: () => e.act(() => r.post(`${d}/stories/${t.id}/approve`)), children: "Approve the plan" }),
    t.pipeline.state === "done" && /* @__PURE__ */ s("div", { className: "mt-2", children: [
      /* @__PURE__ */ i("input", { className: "w-2/3 rounded border p-1", placeholder: "PR URL with review comments", value: c, onChange: (a) => h(a.target.value) }),
      " ",
      /* @__PURE__ */ i(
        "button",
        {
          className: "underline",
          disabled: !c.trim(),
          onClick: () => e.act(() => r.post(`${d}/stories/${t.id}/reviews`, { pr: c.trim() })),
          children: "Process review comments"
        }
      ),
      t.reviewRound && /* @__PURE__ */ s("p", { className: "mt-1", children: [
        "Review round: ",
        t.reviewRound.state.replace("_", " "),
        t.reviewRound.reason ? ` (${t.reviewRound.reason})` : ""
      ] })
    ] }),
    t.files["planning/grapes.md"] && /* @__PURE__ */ i("pre", { className: "mt-2 whitespace-pre-wrap", children: t.files["planning/grapes.md"] })
  ] }) : /* @__PURE__ */ i("p", { className: "text-sm text-muted mt-2", children: "Loading…" });
}
export {
  z as default
};
