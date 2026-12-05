import { jsxs as s, Fragment as C, jsx as i } from "react/jsx-runtime";
import { useAppApi as A } from "@kirocrew/app-sdk";
import { PageHeader as E, Card as w, CardTitle as N, EmptyState as j, Badge as T } from "@kirocrew/app-sdk/ui";
import { useState as p, useCallback as P, useEffect as $ } from "react";
const x = [
  "gather",
  "discover",
  "groom",
  "design",
  "critique",
  "revise",
  "specs",
  "grapes",
  "approval",
  "handover",
  "implement",
  "verify",
  "fix",
  "confirm",
  "pr",
  "report",
  "retro"
];
function _(e, r) {
  const n = x.indexOf(e), o = {};
  return x.forEach((c, l) => {
    o[c] = r === "done" || l < n ? "done" : l === n ? "current" : "todo";
  }), o;
}
function b(e) {
  const { state: r, reason: n } = e.pipeline;
  return r === "needs_human" || r === "failed" ? n || "The pipeline stopped; open the story." : r === "awaiting_approval" ? e.questions.open.length > 0 ? `Answer ${e.questions.open.join(", ")}` : e.approved ? null : "Approve the plan" : null;
}
function R(e) {
  return e.pipeline.running ? "pause" : e.pipeline.state === "done" || e.pipeline.state === "awaiting_approval" && !e.approved ? null : "play";
}
function B(e) {
  return e.pipeline.state === "awaiting_approval" && !e.approved && e.questions.open.length === 0;
}
const d = "/api/apps/team-rocket";
function F() {
  const e = A(), [r, n] = p([]), [o, c] = p([]), [l, a] = p(null), [u, m] = p(""), [g, y] = p(""), h = P(async () => {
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
  }, S = () => f(async () => {
    const t = await e.post(`${d}/stories`, { text: g });
    y(""), await e.post(`${d}/stories/${t.story}/pipeline`, { action: "play" });
  }), k = r.filter((t) => b(t)).length;
  return /* @__PURE__ */ s(C, { children: [
    /* @__PURE__ */ i(E, { title: "Timeline", subtitle: `${r.length} stories · ${k} waiting on you` }),
    /* @__PURE__ */ s("div", { className: "px-6 pb-8 overflow-y-auto flex-1 min-h-0", children: [
      u && /* @__PURE__ */ i("p", { className: "text-sm text-red-500 mb-3", children: u }),
      /* @__PURE__ */ s(w, { children: [
        /* @__PURE__ */ i(N, { children: "New story" }),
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
        /* @__PURE__ */ i("button", { className: "mt-2 text-sm underline", disabled: !g.trim(), onClick: S, children: "Start planning" })
      ] }),
      r.length === 0 && /* @__PURE__ */ i(j, { title: "No stories yet", description: "Start one above." }),
      r.map((t) => /* @__PURE__ */ i(D, { s: t, api: e, open: l === t.id, onToggle: () => a(l === t.id ? null : t.id), act: f, onError: m, version: r }, t.id)),
      o.length > 0 && /* @__PURE__ */ s(w, { children: [
        /* @__PURE__ */ i(N, { children: "Learning proposals" }),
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
function D(e) {
  const { api: r } = e, { s: n } = e, o = R(n), c = b(n), l = _(n.pipeline.step, n.pipeline.state);
  return /* @__PURE__ */ s(w, { children: [
    /* @__PURE__ */ s("div", { className: "flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ s("button", { className: "text-left font-medium", onClick: e.onToggle, children: [
        n.id,
        " ",
        /* @__PURE__ */ i("span", { className: "text-muted font-normal", children: n.title })
      ] }),
      /* @__PURE__ */ s("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ i(T, { children: n.pipeline.state.replace("_", " ") }),
        o && /* @__PURE__ */ i("button", { onClick: () => e.act(() => r.post(`${d}/stories/${n.id}/pipeline`, { action: o })), children: o === "play" ? "Play" : "Pause" })
      ] })
    ] }),
    /* @__PURE__ */ i("div", { className: "flex gap-1 mt-2", "aria-label": "pipeline", children: x.map((a) => /* @__PURE__ */ i(
      "span",
      {
        title: `${a}: ${l[a]}`,
        className: "h-2 flex-1 rounded",
        style: { background: l[a] === "done" ? "var(--color-accent, #2a9d8f)" : l[a] === "current" ? "#e9c46a" : "#ccc4" }
      },
      a
    )) }),
    c && /* @__PURE__ */ s("p", { className: "text-sm mt-2", children: [
      "⚠ ",
      c
    ] }),
    e.open && /* @__PURE__ */ i(L, { id: n.id, api: r, act: e.act, onError: e.onError, version: e.version })
  ] });
}
function L(e) {
  const { api: r } = e, [n, o] = p(null), [c, l] = p({});
  return $(() => {
    r.get(`${d}/stories/${e.id}`).then(o).catch((a) => e.onError(String(a)));
  }, [e.id, e.version]), n ? /* @__PURE__ */ s("div", { className: "mt-3 text-sm", children: [
    n.questionList.map((a) => /* @__PURE__ */ s("div", { className: "mb-2", children: [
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
          onChange: (u) => l({ ...c, [a.id]: u.target.value }),
          onBlur: () => c[a.id] !== void 0 && e.act(() => r.post(`${d}/stories/${n.id}/answers`, { question: a.id, answer: c[a.id] }))
        }
      )
    ] }, a.id)),
    B(n) && /* @__PURE__ */ i("button", { className: "underline", onClick: () => e.act(() => r.post(`${d}/stories/${n.id}/approve`)), children: "Approve the plan" }),
    n.files["grapes.md"] && /* @__PURE__ */ i("pre", { className: "mt-2 whitespace-pre-wrap", children: n.files["grapes.md"] })
  ] }) : /* @__PURE__ */ i("p", { className: "text-sm text-muted mt-2", children: "Loading…" });
}
export {
  F as default
};
