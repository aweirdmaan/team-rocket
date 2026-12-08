import { jsxs as s, Fragment as A, jsx as i } from "react/jsx-runtime";
import { useAppApi as E } from "@kirocrew/app-sdk";
import { PageHeader as j, Card as w, CardTitle as b, EmptyState as T, Badge as P } from "@kirocrew/app-sdk/ui";
import { useState as p, useCallback as _, useEffect as $ } from "react";
const R = [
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
], B = [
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
], N = {
  plan: R,
  build: B
}, x = [...N.plan, ...N.build];
function D(e, a) {
  const n = x.indexOf(e), o = {};
  return x.forEach((c, l) => {
    o[c] = a === "done" || l < n ? "done" : l === n ? "current" : "todo";
  }), o;
}
function S(e) {
  const { state: a, reason: n } = e.pipeline;
  return a === "needs_human" || a === "failed" ? n || "The pipeline stopped; open the story." : a === "awaiting_approval" ? e.questions.open.length > 0 ? `Answer ${e.questions.open.join(", ")}` : e.approved ? null : "Approve the plan" : null;
}
function L(e) {
  return e.pipeline.running ? "pause" : e.pipeline.state === "done" || e.pipeline.state === "awaiting_approval" && !e.approved ? null : "play";
}
function O(e) {
  return e.pipeline.state === "awaiting_approval" && !e.approved && e.questions.open.length === 0;
}
const d = "/api/apps/team-rocket";
function G() {
  const e = E(), [a, n] = p([]), [o, c] = p([]), [l, r] = p(null), [u, m] = p(""), [g, y] = p(""), h = _(async () => {
    try {
      const t = await e.get(`${d}/stories`);
      n(t.stories);
      const v = await e.get(`${d}/proposals`).catch(() => ({ proposals: [] }));
      c(v.proposals), m("");
    } catch (t) {
      m(String(t));
    }
  }, [e]);
  $(() => {
    h();
    const t = setInterval(() => void h(), 4e3);
    return () => clearInterval(t);
  }, [h]);
  const f = async (t) => {
    try {
      await t();
    } catch (v) {
      m(String(v));
    }
    await h();
  }, k = () => f(async () => {
    const t = await e.post(`${d}/stories`, { text: g });
    y(""), await e.post(`${d}/stories/${t.story}/pipeline`, { action: "play" });
  }), C = a.filter((t) => S(t)).length;
  return /* @__PURE__ */ s(A, { children: [
    /* @__PURE__ */ i(j, { title: "Timeline", subtitle: `${a.length} stories · ${C} waiting on you` }),
    /* @__PURE__ */ s("div", { className: "px-6 pb-8 overflow-y-auto flex-1 min-h-0", children: [
      u && /* @__PURE__ */ i("p", { className: "text-sm text-red-500 mb-3", children: u }),
      /* @__PURE__ */ s(w, { children: [
        /* @__PURE__ */ i(b, { children: "New story" }),
        /* @__PURE__ */ i(
          "textarea",
          {
            className: "w-full rounded border p-2 text-sm",
            rows: 2,
            placeholder: "A Jira key (PROJ-123) or a description",
            value: g,
            onChange: (t) => y(t.target.value)
          }
        ),
        /* @__PURE__ */ i("button", { className: "mt-2 text-sm underline", disabled: !g.trim(), onClick: k, children: "Start planning" })
      ] }),
      a.length === 0 && /* @__PURE__ */ i(T, { title: "No stories yet", description: "Start one above." }),
      a.map((t) => /* @__PURE__ */ i(H, { s: t, api: e, open: l === t.id, onToggle: () => r(l === t.id ? null : t.id), act: f, onError: m, version: a }, t.id)),
      o.length > 0 && /* @__PURE__ */ s(w, { children: [
        /* @__PURE__ */ i(b, { children: "Learning proposals" }),
        o.map((t) => /* @__PURE__ */ s("div", { className: "flex items-start justify-between gap-3 py-2 text-sm", children: [
          /* @__PURE__ */ s("div", { children: [
            /* @__PURE__ */ i("div", { className: "font-medium", children: t.title }),
            t.description && /* @__PURE__ */ i("div", { className: "text-muted whitespace-pre-wrap", children: t.description })
          ] }),
          /* @__PURE__ */ s("div", { className: "flex gap-3 shrink-0", children: [
            /* @__PURE__ */ i("button", { onClick: () => f(() => e.post(`${d}/proposals/${t.id}/approve`)), children: "Approve" }),
            /* @__PURE__ */ i("button", { onClick: () => f(() => e.post(`${d}/proposals/${t.id}/reject`)), children: "Reject" })
          ] })
        ] }, t.id))
      ] })
    ] })
  ] });
}
function H(e) {
  const { api: a } = e, { s: n } = e, o = L(n), c = S(n), l = D(n.pipeline.step, n.pipeline.state);
  return /* @__PURE__ */ s(w, { children: [
    /* @__PURE__ */ s("div", { className: "flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ s("button", { className: "text-left font-medium", onClick: e.onToggle, children: [
        n.id,
        " ",
        /* @__PURE__ */ i("span", { className: "text-muted font-normal", children: n.title })
      ] }),
      /* @__PURE__ */ s("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ i(P, { children: n.pipeline.state.replace("_", " ") }),
        o && /* @__PURE__ */ i("button", { onClick: () => e.act(() => a.post(`${d}/stories/${n.id}/pipeline`, { action: o })), children: o === "play" ? "Play" : "Pause" })
      ] })
    ] }),
    /* @__PURE__ */ i("div", { className: "flex gap-1 mt-2", "aria-label": "pipeline", children: x.map((r) => /* @__PURE__ */ i(
      "span",
      {
        title: `${r}: ${l[r]}`,
        className: "h-2 flex-1 rounded",
        style: { background: l[r] === "done" ? "var(--color-accent, #2a9d8f)" : l[r] === "current" ? "#e9c46a" : "#ccc4" }
      },
      r
    )) }),
    c && /* @__PURE__ */ s("p", { className: "text-sm mt-2", children: [
      "⚠ ",
      c
    ] }),
    e.open && /* @__PURE__ */ i(I, { id: n.id, api: a, act: e.act, onError: e.onError, version: e.version })
  ] });
}
function I(e) {
  const { api: a } = e, [n, o] = p(null), [c, l] = p({});
  return $(() => {
    a.get(`${d}/stories/${e.id}`).then(o).catch((r) => e.onError(String(r)));
  }, [e.id, e.version]), n ? /* @__PURE__ */ s("div", { className: "mt-3 text-sm", children: [
    n.questionList.map((r) => /* @__PURE__ */ s("div", { className: "mb-2", children: [
      /* @__PURE__ */ s("div", { children: [
        /* @__PURE__ */ i("b", { children: r.id }),
        " ",
        r.text
      ] }),
      /* @__PURE__ */ i(
        "input",
        {
          className: "w-full rounded border p-1",
          defaultValue: r.answer,
          onChange: (u) => l({ ...c, [r.id]: u.target.value }),
          onBlur: () => c[r.id] !== void 0 && e.act(() => a.post(`${d}/stories/${n.id}/answers`, { question: r.id, answer: c[r.id] }))
        }
      )
    ] }, r.id)),
    O(n) && /* @__PURE__ */ i("button", { className: "underline", onClick: () => e.act(() => a.post(`${d}/stories/${n.id}/approve`)), children: "Approve the plan" }),
    n.files["planning/grapes.md"] && /* @__PURE__ */ i("pre", { className: "mt-2 whitespace-pre-wrap", children: n.files["planning/grapes.md"] })
  ] }) : /* @__PURE__ */ i("p", { className: "text-sm text-muted mt-2", children: "Loading…" });
}
export {
  G as default
};
