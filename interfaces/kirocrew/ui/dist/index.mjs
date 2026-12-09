var za = (e) => {
  throw TypeError(e);
};
var qi = (e, t, n) => t.has(e) || za("Cannot " + n);
var k = (e, t, n) => (qi(e, t, "read from private field"), n ? n.call(e) : t.get(e)), H = (e, t, n) => t.has(e) ? za("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), j = (e, t, n, r) => (qi(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n), J = (e, t, n) => (qi(e, t, "access private method"), n);
var Vr = (e, t, n, r) => ({
  set _(i) {
    j(e, t, i, n);
  },
  get _() {
    return k(e, t, r);
  }
});
import { jsx as f, jsxs as A, Fragment as Le } from "react/jsx-runtime";
import * as Ie from "react";
import Ve, { useRef as le, useMemo as ee, useLayoutEffect as Rc, useEffect as oe, useCallback as Me, useState as U, createContext as Lr, memo as zc, useReducer as Oc, useContext as kn, forwardRef as Il } from "react";
import * as ai from "@kirocrew/app-sdk";
import { unstable_batchedUpdates as Kr, createPortal as Lc } from "react-dom";
import { Check as Cn, X as Wn, Shield as Mc, Wrench as Pl, Lock as Fc, Hourglass as Oa, Pause as Rl, Square as jc, SkipForward as $c, Loader2 as Si, Play as Bc, MessageSquare as qc, ChevronDown as on, Copy as Uc, ChevronRight as _i, NotebookPen as Hc, FileText as Qc, RotateCcw as Vc, Pencil as di, AlertTriangle as uo, RefreshCw as Kc, HelpCircle as Wc, Send as zl, Eye as Yc, Plus as Ol, Trash2 as Xc, GanttChart as Gc, Lightbulb as Jc, Settings as Zc, GripVertical as ed, CheckCircle2 as td, XCircle as nd, Undo2 as rd, CalendarPlus as id } from "lucide-react";
const Ll = Ie.createContext(!1), od = () => Ie.useContext(Ll);
Ll.Provider;
const Ml = Ie.createContext(void 0), tt = (e) => {
  const t = Ie.useContext(Ml);
  if (!t) throw new Error("No QueryClient set, use QueryClientProvider to set one");
  return t;
}, ad = ({ client: e, children: t }) => (Ie.useEffect(() => (e.mount(), () => {
  e.unmount();
}), [e]), /* @__PURE__ */ f(Ml.Provider, {
  value: e,
  children: t
}));
function sd() {
  let e = !1;
  return {
    /**
    * Clears the reset state, so queries know not to try again until the boundary is reset again.
    */
    clearReset: () => {
      e = !1;
    },
    /**
    * Resets any query errors within the boundary, so queries know they can try again.
    */
    reset: () => {
      e = !0;
    },
    /**
    * Returns whether the boundary has been reset and not yet cleared.
    * @returns `true` if the boundary has been reset and not yet cleared.
    */
    isReset: () => e
  };
}
const ld = Ie.createContext(sd()), ud = () => Ie.useContext(ld);
var Xn = class {
  constructor() {
    this.listeners = /* @__PURE__ */ new Set(), this.subscribe = this.subscribe.bind(this);
  }
  /**
  * Registers a listener to be called on every update this object notifies about. Returns a function
  * that removes the listener again — call it to stop listening. The base class never drops a listener
  * on its own, though some subclasses clear all of theirs in `destroy()`.
  * @param listener - Called on each update, with whatever the subclass passes to its subscribers.
  * @returns A function that removes the listener.
  * @example
  * ```ts
  * const unsubscribe = subscribable.subscribe(() => {
  *   // react to the update
  * })
  *
  * unsubscribe()
  * ```
  */
  subscribe(e) {
    return this.listeners.add(e), this.onSubscribe(), () => {
      this.listeners.delete(e), this.onUnsubscribe();
    };
  }
  /**
  * Returns `true` while at least one listener is registered, `false` once they have all unsubscribed.
  * @returns `true` if at least one listener is registered.
  */
  hasListeners() {
    return this.listeners.size > 0;
  }
  /**
  * Called after a listener is added. Does nothing here; subclasses override it, e.g. to start
  * tracking what they observe once the first listener subscribes.
  */
  onSubscribe() {
  }
  /**
  * Called after a listener is removed. Does nothing here; subclasses override it, e.g. to clean up
  * once the last listener unsubscribes.
  */
  onUnsubscribe() {
  }
}, pn, Wt, On, wl, cd = (wl = class extends Xn {
  constructor() {
    super();
    H(this, pn);
    H(this, Wt);
    H(this, On);
    j(this, On, (t) => {
      if (typeof window < "u" && window.addEventListener) {
        const n = () => t();
        return window.addEventListener("visibilitychange", n, !1), () => {
          window.removeEventListener("visibilitychange", n);
        };
      }
    });
  }
  onSubscribe() {
    k(this, Wt) || this.setEventListener(k(this, On));
  }
  onUnsubscribe() {
    var t;
    this.hasListeners() || ((t = k(this, Wt)) == null || t.call(this), j(this, Wt, void 0));
  }
  /**
  * `setEventListener` can be used to set a custom event listener that will
  * be used to determine the focus state. The provided `setup` function
  * receives a `setFocused` callback: call it with a `boolean` to manually
  * set the focus state, or with no arguments to re-evaluate the current
  * focus state and notify subscribers.
  * @param setup - Receives the `setFocused` callback, registers the event listener, and may return
  * a cleanup function that is called when the listener is replaced or no longer needed.
  * @example
  * ```ts
  * import { focusManager } from '@tanstack/query-core'
  *
  * focusManager.setEventListener((handleFocus) => {
  *   const listener = () => handleFocus()
  *   // Listen to visibilitychange
  *   if (typeof window !== 'undefined' && window.addEventListener) {
  *     window.addEventListener('visibilitychange', listener, false)
  *   }
  *
  *   return () => {
  *     // Be sure to unsubscribe if a new handler is set
  *     window.removeEventListener('visibilitychange', listener)
  *   }
  * })
  * ```
  */
  setEventListener(t) {
    var n;
    j(this, On, t), (n = k(this, Wt)) == null || n.call(this), j(this, Wt, t((r) => {
      typeof r == "boolean" ? this.setFocused(r) : this.onFocus();
    }));
  }
  /**
  * `setFocused` can be used to manually set the focus state. Set `undefined`
  * to fall back to the default focus check.
  * @param focused - The focus state, or `undefined` to use the default focus check.
  * @example
  * ```ts
  * import { focusManager } from '@tanstack/query-core'
  *
  * // Set focused
  * focusManager.setFocused(true)
  *
  * // Set unfocused
  * focusManager.setFocused(false)
  *
  * // Fallback to the default focus check
  * focusManager.setFocused(undefined)
  * ```
  */
  setFocused(t) {
    k(this, pn) !== t && (j(this, pn, t), this.onFocus());
  }
  /**
  * `onFocus` notifies all subscribed listeners with the current focus state.
  */
  onFocus() {
    const t = this.isFocused();
    this.listeners.forEach((n) => {
      n(t);
    });
  }
  /**
  * `isFocused` can be used to get the current focus state.
  * @returns The focus state set with `setFocused`, or otherwise whether the document is visible.
  */
  isFocused() {
    var t;
    return typeof k(this, pn) == "boolean" ? k(this, pn) : ((t = globalThis.document) == null ? void 0 : t.visibilityState) !== "hidden";
  }
}, pn = new WeakMap(), Wt = new WeakMap(), On = new WeakMap(), wl);
const Wo = new cd(), dd = {
  setTimeout: (e, t) => setTimeout(e, t),
  clearTimeout: (e) => clearTimeout(e),
  setInterval: (e, t) => setInterval(e, t),
  clearInterval: (e) => clearInterval(e)
};
var Yt, Ko, vl, pd = (vl = class {
  constructor() {
    H(this, Yt, dd);
    H(this, Ko, !1);
  }
  /**
  * `setTimeoutProvider` can be used to set a custom implementation of the
  * `setTimeout`, `clearTimeout`, `setInterval`, `clearInterval` functions,
  * called a `TimeoutProvider`.
  *
  * This may be useful if you notice event loop performance issues with
  * thousands of queries. A custom TimeoutProvider could also support timer
  * delays longer than the global `setTimeout` maximum delay value of about
  * 24 days.
  *
  * It is important to call `setTimeoutProvider` before creating a
  * QueryClient or queries, so that the same provider is used consistently
  * for all timers in the application, since different TimeoutProviders
  * cannot cancel each others' timers.
  * @param provider - The `TimeoutProvider` to use for all timers from now on.
  * @example
  * ```ts
  * import { timeoutManager, QueryClient } from '@tanstack/query-core'
  * import { CustomTimeoutProvider } from './CustomTimeoutProvider'
  *
  * timeoutManager.setTimeoutProvider(new CustomTimeoutProvider())
  *
  * export const queryClient = new QueryClient()
  * ```
  */
  setTimeoutProvider(e) {
    j(this, Yt, e);
  }
  /**
  * `setTimeout` schedules a callback to run after approximately `delay`
  * milliseconds, like the global `setTimeout` function. The callback can be
  * canceled with `clearTimeout`.
  *
  * It returns a timer ID, which may be a number or an object that can be
  * coerced to a number via `Symbol.toPrimitive`.
  * @param callback - The function to call when the timeout elapses.
  * @param delay - The time to wait before calling `callback`, in milliseconds.
  * @returns The timer ID, to pass to {@link TimeoutManager#clearTimeout}.
  * @example
  * ```ts
  * import { timeoutManager } from '@tanstack/query-core'
  *
  * const timeoutId = timeoutManager.setTimeout(
  *   () => console.log('ran at:', new Date()),
  *   1000,
  * )
  *
  * const timeoutIdNumber: number = Number(timeoutId)
  * ```
  */
  setTimeout(e, t) {
    return k(this, Yt).setTimeout(e, t);
  }
  /**
  * `clearTimeout` cancels a timeout callback scheduled with `setTimeout`,
  * like the global `clearTimeout` function. It should be called with a
  * timer ID returned by `setTimeout`.
  * @param timeoutId - The timer ID returned by `setTimeout`, or `undefined`.
  * @example
  * ```ts
  * import { timeoutManager } from '@tanstack/query-core'
  *
  * const timeoutId = timeoutManager.setTimeout(
  *   () => console.log('ran at:', new Date()),
  *   1000,
  * )
  *
  * timeoutManager.clearTimeout(timeoutId)
  * ```
  */
  clearTimeout(e) {
    k(this, Yt).clearTimeout(e);
  }
  /**
  * `setInterval` schedules a callback to be called approximately every
  * `delay` milliseconds, like the global `setInterval` function.
  *
  * Like `setTimeout`, it returns a timer ID, which may be a number or an
  * object that can be coerced to a number via `Symbol.toPrimitive`.
  * @param callback - The function to call on every interval.
  * @param delay - The time between calls, in milliseconds.
  * @returns The timer ID, to pass to {@link TimeoutManager#clearInterval}.
  * @example
  * ```ts
  * import { timeoutManager } from '@tanstack/query-core'
  *
  * const intervalId = timeoutManager.setInterval(
  *   () => console.log('ran at:', new Date()),
  *   1000,
  * )
  * ```
  */
  setInterval(e, t) {
    return k(this, Yt).setInterval(e, t);
  }
  /**
  * `clearInterval` can be used to cancel an interval, like the global
  * `clearInterval` function. It should be called with an interval ID
  * returned by `setInterval`.
  * @param intervalId - The timer ID returned by `setInterval`, or `undefined`.
  * @example
  * ```ts
  * import { timeoutManager } from '@tanstack/query-core'
  *
  * const intervalId = timeoutManager.setInterval(
  *   () => console.log('ran at:', new Date()),
  *   1000,
  * )
  *
  * timeoutManager.clearInterval(intervalId)
  * ```
  */
  clearInterval(e) {
    k(this, Yt).clearInterval(e);
  }
}, Yt = new WeakMap(), Ko = new WeakMap(), vl);
const dn = new pd();
function hd(e) {
  setTimeout(e, 0);
}
const fd = typeof window > "u" || "Deno" in globalThis;
function qe() {
}
function gd(e, t) {
  return typeof e == "function" ? e(t) : e;
}
function Fl(e) {
  return typeof e == "number" && e >= 0 && e !== 1 / 0;
}
function jl(e, t) {
  return Math.max(e + (t || 0) - Date.now(), 0);
}
function be(e, t) {
  return typeof e == "function" ? e(t) : e;
}
function La(e, t) {
  const { type: n = "all", exact: r, fetchStatus: i, predicate: o, queryKey: a, stale: s } = e;
  if (a) {
    if (r) {
      if (t.queryHash !== Yo(a, t.options)) return !1;
    } else if (!Yn(t.queryKey, a)) return !1;
  }
  if (n !== "all") {
    const l = t.isActive();
    if (n === "active" && !l || n === "inactive" && l) return !1;
  }
  return !(typeof s == "boolean" && t.isStale() !== s || i && i !== t.state.fetchStatus || o && !o(t));
}
function Ma(e, t) {
  const { exact: n, status: r, predicate: i, mutationKey: o } = e;
  if (o) {
    if (!t.options.mutationKey) return !1;
    if (n) {
      if (Sn(t.options.mutationKey) !== Sn(o)) return !1;
    } else if (!Yn(t.options.mutationKey, o)) return !1;
  }
  return !(r && t.state.status !== r || i && !i(t));
}
function Yo(e, t) {
  return ((t == null ? void 0 : t.queryKeyHashFn) || Sn)(e);
}
function Sn(e) {
  return JSON.stringify(e, (t, n) => co(n) ? Object.keys(n).sort().reduce((r, i) => (r[i] = n[i], r), {}) : n);
}
function Yn(e, t) {
  if (e === t) return !0;
  if (typeof e != typeof t) return !1;
  if (e && t && typeof e == "object" && typeof t == "object") {
    if (Array.isArray(e) !== Array.isArray(t)) return !1;
    if (Array.isArray(e) && Array.isArray(t)) {
      if (t.length > e.length) return !1;
      for (let r = 0; r < t.length; r++) if (!Yn(e[r], t[r])) return !1;
      return !0;
    }
    const n = Object.keys(t);
    for (const r of n) if (!Yn(e[r], t[r])) return !1;
    return !0;
  }
  return !1;
}
const $l = Object.prototype.hasOwnProperty;
function Bl(e, t, n = 0) {
  if (e === t) return e;
  if (n > 500) return t;
  const r = Fa(e) && Fa(t);
  if (!r && !(co(e) && co(t))) return t;
  const i = (r ? e : Object.keys(e)).length, o = r ? t : Object.keys(t), a = o.length, s = r ? new Array(a) : {};
  let l = 0;
  for (let u = 0; u < a; u++) {
    const d = r ? u : o[u], c = e[d], h = t[d];
    if (c === h) {
      s[d] = c, (r ? u < i : $l.call(e, d)) && l++;
      continue;
    }
    if (c === null || h === null || typeof c != "object" || typeof h != "object") {
      s[d] = h;
      continue;
    }
    const p = Bl(c, h, n + 1);
    s[d] = p, p === c && l++;
  }
  return i === a && l === i ? e : s;
}
function si(e, t) {
  if (!t || Object.keys(e).length !== Object.keys(t).length) return !1;
  for (const n of Object.keys(e)) if (!$l.call(t, n) || e[n] !== t[n]) return !1;
  return !0;
}
function Fa(e) {
  return Array.isArray(e) && e.length === Object.keys(e).length;
}
function co(e) {
  if (!ja(e)) return !1;
  const t = Object.getPrototypeOf(e), n = t == null ? void 0 : t.constructor;
  if (n === void 0) return !0;
  if (typeof n != "function") return !1;
  const r = n.prototype;
  return !(!ja(r) || !r.hasOwnProperty("isPrototypeOf") || t !== Object.prototype);
}
function ja(e) {
  return Object.prototype.toString.call(e) === "[object Object]";
}
function md(e) {
  return new Promise((t) => {
    dn.setTimeout(t, e);
  });
}
function po(e, t, n) {
  return typeof n.structuralSharing == "function" ? n.structuralSharing(e, t) : n.structuralSharing !== !1 ? Bl(e, t) : t;
}
function $a(e, t, n, r) {
  const i = r ? [t, ...e] : [...e, t];
  return n && i.length > n ? r ? i.slice(0, n) : i.slice(-n) : i;
}
const Xo = Symbol();
function ql(e, t) {
  return !e.queryFn && (t != null && t.initialPromise) ? () => t.initialPromise : !e.queryFn || e.queryFn === Xo ? () => Promise.reject(/* @__PURE__ */ new Error(`Missing queryFn: '${e.queryHash}'`)) : e.queryFn;
}
function Go(e, t) {
  return typeof e == "function" ? e(...t) : !!e;
}
const Jo = Symbol();
function bd(e, t, n, r) {
  let i = !1, o;
  return Object.defineProperties(e, {
    [Jo]: { value: r },
    signal: {
      enumerable: !0,
      get: () => (o ?? (o = t()), i || (i = !0, o.aborted ? n() : o.addEventListener("abort", n, { once: !0 })), o)
    }
  }), e;
}
let yd = () => fd;
const Zo = () => yd();
function xd(e) {
  return { onFetch: (t, n) => {
    var d, c, h, p, g;
    const r = t.options, i = (h = (c = (d = t.fetchOptions) == null ? void 0 : d.meta) == null ? void 0 : c.fetchMore) == null ? void 0 : h.direction, o = ((p = t.state.data) == null ? void 0 : p.pages) || [], a = ((g = t.state.data) == null ? void 0 : g.pageParams) || [];
    let s = {
      pages: [],
      pageParams: []
    }, l = 0;
    const u = async () => {
      let y = !1;
      const C = t, v = (E) => {
        bd(E, () => t.signal, () => y = !0, C[Jo]);
      }, _ = ql(t.options, t.fetchOptions), b = async (E, D, x) => {
        if (y) return Promise.reject(t.signal.reason);
        if (D == null && E.pages.length) return Promise.resolve(E);
        const R = (() => {
          const I = {
            client: t.client,
            queryKey: t.queryKey,
            pageParam: D,
            direction: x ? "backward" : "forward",
            meta: t.options.meta
          };
          return v(I), I;
        })(), F = await _(R), { maxPages: S } = t.options;
        return {
          pages: $a(E.pages, F, S, x),
          pageParams: $a(E.pageParams, D, S, x)
        };
      };
      if (i && o.length) {
        const E = i === "backward", D = E ? wd : Ba, x = {
          pages: o,
          pageParams: a
        };
        s = await b(x, D(r, x), E);
      } else {
        const E = e ?? o.length;
        do {
          const D = l === 0 ? a[0] === void 0 ? r.initialPageParam : a[0] : Ba(r, s);
          if (l > 0 && D == null) break;
          s = await b(s, D), l++;
        } while (l < E);
      }
      return s;
    };
    t.options.persister ? t.fetchFn = () => {
      var y, C;
      return (C = (y = t.options).persister) == null ? void 0 : C.call(y, u, {
        client: t.client,
        queryKey: t.queryKey,
        meta: t.options.meta,
        signal: t.signal
      }, n);
    } : t.fetchFn = u;
  } };
}
function Ba(e, { pages: t, pageParams: n }) {
  const r = t.length - 1;
  return t.length > 0 ? e.getNextPageParam(t[r], t, n[r], n) : void 0;
}
function wd(e, { pages: t, pageParams: n }) {
  var r;
  return t.length > 0 ? (r = e.getPreviousPageParam) == null ? void 0 : r.call(e, t[0], t, n[0], n) : void 0;
}
const vd = hd;
function kd() {
  let e = [], t = 0, n = (s) => {
    s();
  }, r = (s) => {
    s();
  }, i = vd;
  const o = (s) => {
    t ? e.push(s) : i(() => {
      n(s);
    });
  }, a = () => {
    const s = e;
    e = [], s.length && i(() => {
      r(() => {
        s.forEach((l) => {
          n(l);
        });
      });
    });
  };
  return {
    /**
    * Batches all updates scheduled inside the passed callback.
    * This is mainly used internally to optimize query client updating.
    * Batches can be nested; the queue is only flushed once the outermost `batch` call finishes.
    * The return value of `callback` is passed through.
    * @param callback - The function to run in the batch.
    * @returns The return value of `callback`.
    */
    batch: (s) => {
      let l;
      t++;
      try {
        l = s();
      } finally {
        t--, t || a();
      }
      return l;
    },
    /**
    * All calls to the wrapped function will be batched.
    * @param callback - The function to wrap.
    * @returns A function that schedules a call to `callback` with the given arguments.
    */
    batchCalls: (s) => (...l) => {
      o(() => {
        s(...l);
      });
    },
    /**
    * Schedules a function to be run on the next batch.
    * By default, the batch is run with a `setTimeout`, but this can be configured via `setScheduler`.
    */
    schedule: o,
    /**
    * Use this method to set a custom notify function.
    * This can be used to for example wrap notifications with `React.act` while running tests.
    * @param fn - Receives each notification callback and must call it.
    */
    setNotifyFunction: (s) => {
      n = s;
    },
    /**
    * Use this method to set a custom function to batch notifications together into a single tick.
    * Framework adapters use this to plug in their own batching primitive, so that a single query
    * update only triggers one re-render instead of one per subscriber.
    * @param fn - Receives a function that runs a batch of notifications and must call it.
    * @example
    * ```ts
    * import { notifyManager } from '@tanstack/query-core'
    * import { batch } from 'solid-js'
    *
    * notifyManager.setBatchNotifyFunction(batch)
    * ```
    */
    setBatchNotifyFunction: (s) => {
      r = s;
    },
    /**
    * Configures a custom callback that schedules when the next batch runs.
    * The default behavior is `setTimeout(callback, 0)`.
    * @param fn - Receives a callback that runs the next batch, and schedules it.
    * @example
    * ```ts
    * import { notifyManager } from '@tanstack/query-core'
    *
    * // Schedule batches in the next microtask
    * notifyManager.setScheduler(queueMicrotask)
    *
    * // Schedule batches before the next frame is rendered
    * notifyManager.setScheduler(requestAnimationFrame)
    *
    * // Schedule batches some time in the future
    * notifyManager.setScheduler((cb) => setTimeout(cb, 10))
    * ```
    */
    setScheduler: (s) => {
      i = s;
    }
  };
}
const Ee = kd();
var hn, kl, Ul = (kl = class {
  constructor() {
    H(this, hn);
  }
  /**
  * Clears the pending garbage collection timeout, so the entry is no longer scheduled for removal.
  * A subclass may override this to release what it holds on to as well — `Query` also cancels any
  * in-flight fetch.
  */
  destroy() {
    this.clearGcTimeout();
  }
  /**
  * Schedules the entry to be removed from its cache after `gcTime`, replacing any timeout scheduled
  * before. Nothing is scheduled if `gcTime` is `Infinity`.
  */
  scheduleGc() {
    this.clearGcTimeout(), Fl(this.gcTime) && j(this, hn, dn.setTimeout(() => {
      this.optionalRemove();
    }, this.gcTime));
  }
  /**
  * Updates `gcTime`, keeping the longest one seen so far. Without a value, it defaults to 5 minutes
  * on the client and `Infinity` on the server.
  * @param newGcTime - The `gcTime` from the latest options, if any.
  */
  updateGcTime(e) {
    this.gcTime = Math.max(this.gcTime || 0, e ?? (Zo() ? 1 / 0 : 3e5));
  }
  /**
  * Cancels the scheduled removal, if there is one.
  */
  clearGcTimeout() {
    k(this, hn) !== void 0 && (dn.clearTimeout(k(this, hn)), j(this, hn, void 0));
  }
}, hn = new WeakMap(), kl), Ln, Xt, Mn, Cl, Cd = (Cl = class extends Xn {
  constructor() {
    super();
    H(this, Ln, !0);
    H(this, Xt);
    H(this, Mn);
    j(this, Mn, (t) => {
      if (typeof window < "u" && window.addEventListener) {
        const n = () => t(!0), r = () => t(!1);
        return window.addEventListener("online", n, !1), window.addEventListener("offline", r, !1), () => {
          window.removeEventListener("online", n), window.removeEventListener("offline", r);
        };
      }
    });
  }
  onSubscribe() {
    k(this, Xt) || this.setEventListener(k(this, Mn));
  }
  onUnsubscribe() {
    var t;
    this.hasListeners() || ((t = k(this, Xt)) == null || t.call(this), j(this, Xt, void 0));
  }
  /**
  * `setEventListener` can be used to set a custom event listener that will
  * be used to determine the online state. The provided `setup` function
  * receives a `setOnline` callback that should be called with a `boolean`
  * whenever the online state changes.
  * @param setup - Receives the `setOnline` callback, registers the event listener, and may return
  * a cleanup function that is called when the listener is replaced or no longer needed.
  * @example
  * ```ts
  * import NetInfo from '@react-native-community/netinfo'
  * import { onlineManager } from '@tanstack/query-core'
  *
  * onlineManager.setEventListener((setOnline) => {
  *   return NetInfo.addEventListener((state) => {
  *     setOnline(!!state.isConnected)
  *   })
  * })
  * ```
  */
  setEventListener(t) {
    var n;
    j(this, Mn, t), (n = k(this, Xt)) == null || n.call(this), j(this, Xt, t(this.setOnline.bind(this)));
  }
  /**
  * `setOnline` can be used to manually set the online state.
  * @param online - The online state.
  * @example
  * ```ts
  * import { onlineManager } from '@tanstack/query-core'
  *
  * // Set to online
  * onlineManager.setOnline(true)
  *
  * // Set to offline
  * onlineManager.setOnline(false)
  * ```
  */
  setOnline(t) {
    k(this, Ln) !== t && (j(this, Ln, t), this.listeners.forEach((n) => {
      n(t);
    }));
  }
  /**
  * `isOnline` can be used to get the current online state.
  * @returns `true` if online.
  */
  isOnline() {
    return k(this, Ln);
  }
}, Ln = new WeakMap(), Xt = new WeakMap(), Mn = new WeakMap(), Cl);
const pi = new Cd();
function Sd(e) {
  return Math.min(1e3 * 2 ** e, 3e4);
}
function Hl(e) {
  return (e ?? "online") === "online" ? pi.isOnline() : !0;
}
var ho = class extends Error {
  constructor(e) {
    super("CancelledError"), this.revert = e == null ? void 0 : e.revert, this.silent = e == null ? void 0 : e.silent;
  }
};
function Ql(e) {
  let t = !1, n = 0, r, i = "pending", o, a;
  const s = new Promise((_, b) => {
    o = _, a = b;
  });
  s.catch(qe);
  const l = () => i !== "pending", u = (_) => {
    var b;
    if (!l()) {
      const E = new ho(_);
      y(E), (b = e.onCancel) == null || b.call(e, E);
    }
  }, d = () => {
    t = !0;
  }, c = () => {
    t = !1;
  }, h = () => Wo.isFocused() && (e.networkMode === "always" || pi.isOnline()) && e.canRun(), p = () => Hl(e.networkMode) && e.canRun(), g = (_) => {
    l() || (r == null || r(), i = "resolved", o(_));
  }, y = (_) => {
    l() || (r == null || r(), i = "rejected", a(_));
  }, C = (_) => new Promise((b) => {
    var E;
    r = (D) => {
      (l() || _()) && b(D);
    }, (E = e.onPause) == null || E.call(e);
  }).then(() => {
    var b;
    r = void 0, l() || (b = e.onContinue) == null || b.call(e);
  }), v = () => {
    if (l()) return;
    let _;
    const b = n === 0 ? e.initialPromise : void 0;
    try {
      _ = b ?? e.fn();
    } catch (E) {
      _ = Promise.reject(E);
    }
    Promise.resolve(_).then(g).catch((E) => {
      var F;
      if (l()) return;
      const D = e.retry ?? (Zo() ? 0 : 3), x = e.retryDelay ?? Sd, N = typeof x == "function" ? x(n, E) : x, R = D === !0 || typeof D == "number" && n < D || typeof D == "function" && D(n, E);
      if (t || !R) {
        y(E);
        return;
      }
      n++, (F = e.onFail) == null || F.call(e, n, E), md(N).then(() => l() || h() ? void 0 : C(h)).then(() => {
        t ? y(E) : v();
      });
    });
  };
  return {
    promise: s,
    status: () => i,
    cancel: u,
    continue: () => (r == null || r(), s),
    cancelRetry: d,
    continueRetry: c,
    canStart: p,
    start: () => (p() ? v() : C(p).then(v), s)
  };
}
var Fn, fn, jn, et, gn, De, It, Tr, mn, Qe, fo, At, Sl, _d = (Sl = class extends Ul {
  constructor(t) {
    super();
    H(this, Qe);
    H(this, Fn);
    H(this, fn);
    H(this, jn);
    H(this, et);
    H(this, gn);
    H(this, De);
    H(this, It);
    H(this, Tr);
    H(this, mn);
    j(this, mn, !1), j(this, Tr, t.defaultOptions), this.setOptions(t.options), this.observers = [], j(this, gn, t.client), j(this, et, k(this, gn).getQueryCache()), this.queryKey = t.queryKey, this.queryHash = t.queryHash, j(this, fn, Ua(this.options)), this.state = t.state ?? k(this, fn), this.scheduleGc();
  }
  /**
  * The `meta` object passed in the query's options, if any.
  * @returns The query's `meta`, or `undefined` if none was set.
  */
  get meta() {
    return this.options.meta;
  }
  /**
  * `'infinite'` for an infinite query, otherwise `undefined`.
  * @internal
  * @returns The type of the query, set from the `_type` option (e.g. `'infinite'`).
  */
  get queryType() {
    return k(this, Fn);
  }
  /**
  * The promise for the currently in-flight fetch, if the query is fetching.
  * `undefined` when the query is not fetching.
  * @returns The promise of the in-flight fetch, or `undefined`.
  */
  get promise() {
    var t;
    return (t = k(this, De)) == null ? void 0 : t.promise;
  }
  /**
  * Replaces the query's options and applies their `gcTime`. If the query has no data yet, it gets
  * the `initialData` from the new options, if any.
  * @internal
  * @param options - The new query options, merged on top of the query's default options.
  */
  setOptions(t) {
    if (this.options = {
      ...k(this, Tr),
      ...t
    }, t != null && t._type && j(this, Fn, t._type), this.updateGcTime(this.options.gcTime), this.state && this.state.data === void 0) {
      const n = Ua(this.options);
      n.data !== void 0 && (this.setState(qa(n.data, n.dataUpdatedAt)), j(this, fn, n));
    }
  }
  optionalRemove() {
    !this.observers.length && this.state.fetchStatus === "idle" && k(this, et).remove(this);
  }
  /**
  * Writes new data to the query and marks it as successfully fetched.
  * @internal
  * @param newData - The data to write. Structural sharing with the current data is applied.
  * @param options - Set `updatedAt` to override the timestamp, and `manual` to mark the write as
  * manual (e.g. from `queryClient.setQueryData`).
  * @returns The data that was written.
  */
  setData(t, n) {
    const r = po(this.state.data, t, this.options);
    return J(this, Qe, At).call(this, {
      data: r,
      type: "success",
      dataUpdatedAt: n == null ? void 0 : n.updatedAt,
      manual: n == null ? void 0 : n.manual
    }), r;
  }
  /**
  * Merges the given partial state directly into this query's state, notifying observers. Used
  * by persistence and broadcast plugins to restore a state snapshot, and by devtools to let a
  * user manually trigger a loading/error state or edit the cached data.
  * @param state - The partial state to merge into the query's state.
  */
  setState(t) {
    J(this, Qe, At).call(this, {
      type: "setState",
      state: t
    });
  }
  /**
  * Cancels the query's currently in-flight fetch, if any.
  * - Returns a promise that resolves once the cancellation has settled.
  * - If no fetch is in progress, resolves immediately.
  * @param options - Set `revert` to restore the state from before the fetch started, and `silent`
  * to suppress the cancellation error when a new fetch replaces the cancelled one.
  * @returns A promise that resolves once the cancellation has settled.
  * @example
  * ```ts
  * await query.cancel()
  * ```
  */
  cancel(t) {
    var r, i;
    const n = (r = k(this, De)) == null ? void 0 : r.promise;
    return (i = k(this, De)) == null || i.cancel(t), n ? n.then(qe).catch(qe) : Promise.resolve();
  }
  /**
  * Silently cancels any in-flight fetch, then clears the query's garbage
  * collection timeout. Called by `QueryCache` when the query is removed from
  * the cache.
  * @see {@link Query#cancel}
  */
  destroy() {
    this.cancel({ silent: !0 }), super.destroy();
  }
  /**
  * The state the query was created with.
  * @internal
  * @returns The state the query had when it was first created, used by {@link Query#reset}.
  */
  get resetState() {
    return k(this, fn);
  }
  /**
  * Resets the query back to its initial state (the state it had when it was
  * first created, e.g. any `initialData`), destroying it first to cancel any
  * in-flight fetch.
  */
  reset() {
    this.destroy(), this.setState(this.resetState);
  }
  /**
  * Returns `true` if the query has at least one observer for which `enabled`
  * does not resolve to `false`.
  * @returns `true` if the query has an enabled observer.
  */
  isActive() {
    return this.observers.some((t) => be(t.options.enabled, this) !== !1);
  }
  /**
  * Returns `true` if the query is disabled, meaning it will not fetch
  * automatically.
  * - If the query has observers, it is disabled when none of them are active
  *   (see `isActive`).
  * - If the query has no observers, it is disabled when its `queryFn` is
  *   `skipToken` or it has never been fetched.
  * @returns `true` if the query is disabled.
  */
  isDisabled() {
    return this.getObserversCount() > 0 ? !this.isActive() : this.options.queryFn === Xo || !this.isFetched();
  }
  /**
  * Returns `true` if the query has been fetched, i.e. it has resolved with
  * either data or an error at least once.
  * @returns `true` if the query has been fetched.
  */
  isFetched() {
    return this.state.dataUpdateCount + this.state.errorUpdateCount > 0;
  }
  /**
  * Returns `true` if the query has data and at least one observer configured with
  * `staleTime: 'static'`, meaning it is treated as never stale.
  * @returns `true` if the query is static.
  */
  isStatic() {
    return this.state.data === void 0 ? !1 : this.getObserversCount() > 0 ? this.observers.some((t) => be(t.options.staleTime, this) === "static") : !1;
  }
  /**
  * Returns `true` if the query is stale.
  * - If the query has observers, defers to whether any observer's current
  *   result reports `isStale` (which accounts for each observer's own
  *   `staleTime` and `enabled` state).
  * - If the query has no observers, it is considered stale when it has no
  *   data or has been invalidated.
  * @returns `true` if the query is stale.
  * @see {@link Query#isStaleByTime}
  * @example
  * ```ts
  * if (query.isStale()) {
  *   // refetch or otherwise treat the cached data as outdated
  * }
  * ```
  */
  isStale() {
    return this.getObserversCount() > 0 ? this.observers.some((t) => t.getCurrentResult().isStale) : this.state.data === void 0 || this.state.isInvalidated;
  }
  /**
  * Returns `true` if the query's data is stale relative to the given
  * `staleTime` (defaults to `0`).
  * - A query with no data is always stale.
  * - `staleTime: 'static'` is never stale.
  * - An invalidated query is always stale.
  * - Otherwise, staleness is based on elapsed time since `dataUpdatedAt`.
  * @param staleTime - The time, in milliseconds, after which data is considered stale, or
  * `'static'` to never treat existing data as stale. A query without data is stale either way.
  * @returns `true` if the query's data is stale.
  * @see {@link Query#isStale}
  * @example
  * ```ts
  * const isStale = query.isStaleByTime(60 * 1000)
  * ```
  */
  isStaleByTime(t = 0) {
    return this.state.data === void 0 ? !0 : t === "static" ? !1 : this.state.isInvalidated ? !0 : !jl(this.state.dataUpdatedAt, t);
  }
  /**
  * Refetches the query when the window regains focus, if an observer wants that, and continues a
  * paused fetch.
  * @internal
  */
  onFocus() {
    var t, n;
    (t = this.observers.find((r) => r.shouldFetchOnWindowFocus())) == null || t.refetch({ cancelRefetch: !1 }), (n = k(this, De)) == null || n.continue();
  }
  /**
  * Refetches the query when the app reconnects, if an observer wants that, and continues a paused
  * fetch.
  * @internal
  */
  onOnline() {
    var t, n;
    (t = this.observers.find((r) => r.shouldFetchOnReconnect())) == null || t.refetch({ cancelRefetch: !1 }), (n = k(this, De)) == null || n.continue();
  }
  /**
  * Subscribes an observer to the query and stops its garbage collection.
  * @internal
  * @param observer - The observer to add. Adding an observer that is already subscribed does
  * nothing.
  */
  addObserver(t) {
    this.observers.includes(t) || (this.observers.push(t), this.clearGcTimeout(), k(this, et).notify({
      type: "observerAdded",
      query: this,
      observer: t
    }));
  }
  /**
  * Unsubscribes an observer from the query.
  * @internal
  * @param observer - The observer to remove. When the last observer is removed, the in-flight
  * fetch is cancelled if its abort signal was consumed (otherwise only its retries are stopped),
  * and garbage collection is scheduled if the query is still in the cache.
  */
  removeObserver(t) {
    const n = this.observers.indexOf(t);
    n !== -1 && (this.observers.splice(n, 1), this.observers.length || (k(this, De) && (k(this, mn) || this.state.fetchStatus === "paused" && this.state.status === "pending" ? k(this, De).cancel({ revert: !0 }) : k(this, De).cancelRetry()), J(this, Qe, fo).call(this)), k(this, et).notify({
      type: "observerRemoved",
      query: this,
      observer: t
    }));
  }
  /**
  * Returns the number of observers currently subscribed to this query.
  * @returns The number of observers.
  * @example
  * ```ts
  * if (query.getObserversCount() === 0) {
  *   // no component is currently watching this query
  * }
  * ```
  */
  getObserversCount() {
    return this.observers.length;
  }
  /**
  * Marks the query as invalidated, unless it is already invalidated. This
  * updates `state.isInvalidated` and notifies observers, but does not by
  * itself trigger a refetch.
  * @example
  * ```ts
  * query.invalidate()
  * ```
  */
  invalidate() {
    this.state.isInvalidated || J(this, Qe, At).call(this, { type: "invalidate" });
  }
  /**
  * Fetches the query, i.e. runs its `queryFn` (through any configured
  * retryer/behavior) and updates the query's state with the result.
  * - If a fetch is already in flight, returns its promise instead of
  *   starting a new one, unless `fetchOptions.cancelRefetch` is set and the
  *   query already has data, in which case the current fetch is silently
  *   cancelled first.
  * - If `options` is passed, it replaces the query's current options
  *   before fetching.
  * @param options - Query options that replace the query's current options before fetching. They
  * are not applied when an in-flight fetch is reused.
  * @param fetchOptions - Set `cancelRefetch` to cancel an in-flight fetch first (only if the query
  * already has data), and `meta` to pass extra information to the query's behavior.
  * @returns A promise that resolves with the fetched data, or rejects with the fetch error. If the
  * fetch is cancelled with `revert` while the query has data, it resolves with the restored data
  * instead.
  */
  async fetch(t, n) {
    var d, c, h, p;
    if (this.state.fetchStatus !== "idle" && ((d = k(this, De)) == null ? void 0 : d.status()) !== "rejected") {
      if (this.state.data !== void 0 && (n != null && n.cancelRefetch)) this.cancel({ silent: !0 });
      else if (k(this, De) && k(this, It))
        return k(this, De).continueRetry(), k(this, It);
    }
    if (t && this.setOptions(t), !this.options.queryFn) {
      const g = this.observers.find((y) => y.options.queryFn);
      g && this.setOptions(g.options);
    }
    const r = new AbortController(), i = (g) => {
      Object.defineProperties(g, {
        [Jo]: {
          value: r.signal,
          enumerable: !0
        },
        signal: {
          enumerable: !0,
          get: () => (j(this, mn, !0), r.signal)
        }
      });
    }, o = () => {
      const g = ql(this.options, n), C = (() => {
        const v = {
          client: k(this, gn),
          queryKey: this.queryKey,
          meta: this.meta
        };
        return i(v), v;
      })();
      return j(this, mn, !1), this.options.persister ? this.options.persister(g, C, this) : g(C);
    }, s = (() => {
      const g = {
        fetchOptions: n,
        options: this.options,
        queryKey: this.queryKey,
        client: k(this, gn),
        state: this.state,
        fetchFn: o
      };
      return i(g), g;
    })();
    (c = k(this, Fn) === "infinite" ? xd(this.options.pages) : this.options.behavior) == null || c.onFetch(s, this), j(this, jn, this.state), (this.state.fetchStatus === "idle" || this.state.fetchMeta !== ((h = s.fetchOptions) == null ? void 0 : h.meta)) && J(this, Qe, At).call(this, {
      type: "fetch",
      meta: (p = s.fetchOptions) == null ? void 0 : p.meta
    });
    const l = j(this, De, Ql({
      initialPromise: n == null ? void 0 : n.initialPromise,
      fn: s.fetchFn,
      onCancel: (g) => {
        g instanceof ho && g.revert && this.setState({
          ...k(this, jn),
          fetchStatus: "idle"
        }), r.abort();
      },
      onFail: (g, y) => {
        J(this, Qe, At).call(this, {
          type: "failed",
          failureCount: g,
          error: y
        });
      },
      onPause: () => {
        J(this, Qe, At).call(this, { type: "pause" });
      },
      onContinue: () => {
        J(this, Qe, At).call(this, { type: "continue" });
      },
      retry: s.options.retry,
      retryDelay: s.options.retryDelay,
      networkMode: s.options.networkMode,
      canRun: () => !0
    })), u = (async () => {
      var g, y, C, v, _, b, E, D;
      try {
        const x = await l.promise;
        if (x === void 0)
          throw new Error(`${this.queryHash} data is undefined`);
        return this.setData(x), (y = (g = k(this, et).config).onSuccess) == null || y.call(g, x, this), (v = (C = k(this, et).config).onSettled) == null || v.call(C, x, this.state.error, this), x;
      } catch (x) {
        if (x instanceof ho) {
          if (x.silent) {
            if (k(this, De) !== l && k(this, It)) return k(this, It);
            throw x;
          } else if (x.revert) {
            if (this.state.data === void 0) throw x;
            return this.state.data;
          }
        }
        throw J(this, Qe, At).call(this, {
          type: "error",
          error: x
        }), (b = (_ = k(this, et).config).onError) == null || b.call(_, x, this), (D = (E = k(this, et).config).onSettled) == null || D.call(E, this.state.data, x, this), x;
      } finally {
        k(this, De) === l && (j(this, De, void 0), j(this, It, void 0)), J(this, Qe, fo).call(this);
      }
    })();
    return j(this, It, u), l.start(), u;
  }
}, Fn = new WeakMap(), fn = new WeakMap(), jn = new WeakMap(), et = new WeakMap(), gn = new WeakMap(), De = new WeakMap(), It = new WeakMap(), Tr = new WeakMap(), mn = new WeakMap(), Qe = new WeakSet(), fo = function() {
  k(this, et).get(this.queryHash) === this && this.scheduleGc();
}, At = function(t) {
  const n = (r) => {
    switch (t.type) {
      case "failed":
        return {
          ...r,
          fetchFailureCount: t.failureCount,
          fetchFailureReason: t.error
        };
      case "pause":
        return {
          ...r,
          fetchStatus: "paused"
        };
      case "continue":
        return {
          ...r,
          fetchStatus: "fetching"
        };
      case "fetch":
        return {
          ...r,
          ...Vl(r.data, this.options),
          fetchMeta: t.meta ?? null
        };
      case "success": {
        const i = {
          ...r,
          ...qa(t.data, t.dataUpdatedAt),
          dataUpdateCount: r.dataUpdateCount + 1,
          ...!t.manual && {
            fetchStatus: "idle",
            fetchFailureCount: 0,
            fetchFailureReason: null
          }
        };
        return j(this, jn, t.manual ? i : void 0), i;
      }
      case "error": {
        const i = t.error;
        return {
          ...r,
          error: i,
          errorUpdateCount: r.errorUpdateCount + 1,
          errorUpdatedAt: Date.now(),
          fetchFailureCount: r.fetchFailureCount + 1,
          fetchFailureReason: i,
          fetchStatus: "idle",
          status: "error",
          isInvalidated: !0
        };
      }
      case "invalidate":
        return {
          ...r,
          isInvalidated: !0
        };
      case "setState":
        return {
          ...r,
          ...t.state
        };
    }
  };
  this.state = n(this.state), Ee.batch(() => {
    this.observers.slice().forEach((r) => {
      r.onQueryUpdate();
    }), k(this, et).notify({
      query: this,
      type: "updated",
      action: t
    });
  });
}, Sl);
function Vl(e, t) {
  return {
    fetchFailureCount: 0,
    fetchFailureReason: null,
    fetchStatus: Hl(t.networkMode) ? "fetching" : "paused",
    ...e === void 0 && {
      error: null,
      status: "pending"
    }
  };
}
function qa(e, t) {
  return {
    data: e,
    dataUpdatedAt: t ?? Date.now(),
    error: null,
    isInvalidated: !1,
    status: "success"
  };
}
function Ua(e) {
  const t = typeof e.initialData == "function" ? e.initialData() : e.initialData, n = t !== void 0, r = n ? typeof e.initialDataUpdatedAt == "function" ? e.initialDataUpdatedAt() : e.initialDataUpdatedAt : 0;
  return {
    data: t,
    dataUpdateCount: 0,
    dataUpdatedAt: n ? r ?? Date.now() : 0,
    error: null,
    errorUpdateCount: 0,
    errorUpdatedAt: 0,
    fetchFailureCount: 0,
    fetchFailureReason: null,
    fetchMeta: null,
    isInvalidated: !1,
    status: n ? "success" : "pending",
    fetchStatus: "idle"
  };
}
var $e, ie, Ir, Be, $n, Pt, Pr, bn, Bn, qn, yn, xn, Gt, Un, ue, fr, go, mo, bo, yo, xo, wo, vo, ko, _l, Ed = (_l = class extends Xn {
  constructor(t, n) {
    super();
    H(this, ue);
    H(this, $e);
    H(this, ie);
    H(this, Ir);
    H(this, Be);
    H(this, $n);
    H(this, Pt);
    H(this, Pr);
    H(this, bn);
    H(this, Bn);
    H(this, qn);
    H(this, yn);
    H(this, xn);
    H(this, Gt);
    H(this, Un, /* @__PURE__ */ new Set());
    this.options = n, j(this, $e, t), j(this, Pt, null), this.bindMethods(), this.setOptions(n);
  }
  /**
  * Binds the methods of the result (`refetch`) to the observer, so they keep working when destructured
  * from it. Subclasses override it to bind their own result methods as well.
  */
  bindMethods() {
    this.refetch = this.refetch.bind(this);
  }
  onSubscribe() {
    this.listeners.size === 1 && (k(this, ie).addObserver(this), Ha(k(this, ie), this.options) ? J(this, ue, fr).call(this) : this.updateResult(), J(this, ue, xo).call(this));
  }
  onUnsubscribe() {
    this.hasListeners() || this.destroy();
  }
  /**
  * Returns whether the observed query is currently stale and configured
  * (via the `refetchOnReconnect` option) to refetch when the network
  * reconnects.
  * @returns `true` if the observer should refetch the query on reconnect.
  */
  shouldFetchOnReconnect() {
    return Co(k(this, ie), this.options, this.options.refetchOnReconnect);
  }
  /**
  * Returns whether the observed query is currently stale and configured
  * (via the `refetchOnWindowFocus` option) to refetch when the window
  * regains focus.
  * @returns `true` if the observer should refetch the query on window focus.
  */
  shouldFetchOnWindowFocus() {
    return Co(k(this, ie), this.options, this.options.refetchOnWindowFocus);
  }
  /**
  * Stops observing the current query: clears all listeners, cancels the
  * stale and refetch-interval timers, and removes this observer from the
  * query it was observing.
  */
  destroy() {
    this.listeners = /* @__PURE__ */ new Set(), J(this, ue, wo).call(this), J(this, ue, vo).call(this), k(this, ie).removeObserver(this);
  }
  /**
  * Updates the observer's options. This will re-resolve the query being
  * observed (switching to a different query if the `queryKey` changed),
  * trigger a fetch if the new options require one and the observer has
  * subscribers, recompute the current result, and reschedule the stale and
  * refetch-interval timers as needed.
  * @param options - The new observer options. They are defaulted with {@link
  * QueryClient#defaultQueryOptions} before being applied.
  * @throws {Error} If `enabled` is neither a boolean nor a function.
  * @example
  * ```ts
  * observer.setOptions({ queryKey: ['posts', 1], queryFn: () => fetchPost(1) })
  * // later: switch to a different query, reusing the same observer
  * observer.setOptions({ queryKey: ['posts', 2], queryFn: () => fetchPost(2) })
  * ```
  */
  setOptions(t) {
    const n = this.options, r = k(this, ie);
    if (this.options = k(this, $e).defaultQueryOptions(t), this.options.enabled !== void 0 && typeof this.options.enabled != "boolean" && typeof this.options.enabled != "function" && typeof be(this.options.enabled, k(this, ie)) != "boolean") throw new Error("Expected enabled to be a boolean or a callback that returns a boolean");
    J(this, ue, ko).call(this), k(this, ie).setOptions(this.options), n._defaulted && !si(this.options, n) && k(this, $e).getQueryCache().notify({
      type: "observerOptionsUpdated",
      query: k(this, ie),
      observer: this
    });
    const i = this.hasListeners();
    i && Qa(k(this, ie), r, this.options, n) && J(this, ue, fr).call(this), this.updateResult(), i && (k(this, ie) !== r || be(this.options.enabled, k(this, ie)) !== be(n.enabled, k(this, ie)) || be(this.options.staleTime, k(this, ie)) !== be(n.staleTime, k(this, ie))) && J(this, ue, mo).call(this);
    const o = J(this, ue, bo).call(this);
    i && (k(this, ie) !== r || be(this.options.enabled, k(this, ie)) !== be(n.enabled, k(this, ie)) || o !== k(this, Gt)) && J(this, ue, yo).call(this, o);
  }
  /**
  * Computes the result the observer would produce for the given (already-defaulted) options
  * right now, building the underlying `Query` if it doesn't exist yet, without waiting for a
  * subscription callback. Called by framework adapters on every render (e.g. `useQuery`) so the
  * returned value is available synchronously, ahead of `setOptions` triggering an actual fetch.
  * @param options - The defaulted observer options to compute the result for.
  * @returns The result for the given options.
  */
  getOptimisticResult(t) {
    const n = k(this, $e).getQueryCache().build(k(this, $e), t), r = this.createResult(n, t);
    return si(this.getCurrentResult(), r) || (j(this, Be, r), j(this, $n, t)), r;
  }
  /**
  * Returns the most recently computed `QueryObserverResult` for the
  * observed query. This is a point-in-time read; to be notified of updates
  * as they happen, subscribe to the observer instead (its inherited
  * `subscribe` method).
  * @returns The observer's latest result.
  * @example
  * ```ts
  * const result = observer.getCurrentResult()
  * console.log(result.status, result.data)
  * ```
  */
  getCurrentResult() {
    return k(this, Be);
  }
  /**
  * Wraps a `QueryObserverResult` in a `Proxy` that records which properties are read, via
  * {@link QueryObserver#trackProp} (and an optional `onPropTracked` callback). Used by framework
  * adapters when `notifyOnChangeProps` is not set, to implement its default "only re-render on
  * properties you actually read" behavior.
  * @param result - The result to wrap.
  * @param onPropTracked - Called with the name of each property that is read.
  * @returns A proxy of `result` that tracks property reads.
  */
  trackResult(t, n) {
    return new Proxy(t, { get: (r, i) => (this.trackProp(i), n == null || n(i), Reflect.get(r, i)) });
  }
  /**
  * Records that the given `QueryObserverResult` property was read, so a subsequent update only
  * notifies this observer if a tracked property actually changed. Normally called indirectly via
  * {@link QueryObserver#trackResult}'s proxy; exposed directly for adapters that track property
  * access themselves (e.g. through their own reactivity system) instead of via the proxy.
  * @param key - The name of the property that was read.
  */
  trackProp(t) {
    k(this, Un).add(t);
  }
  /**
  * Returns the `Query` instance this observer is currently observing.
  * @returns The observed query.
  */
  getCurrentQuery() {
    return k(this, ie);
  }
  /**
  * Refetches the observed query and returns a promise that resolves with
  * the resulting `QueryObserverResult`.
  * @param options - Set `cancelRefetch` to `false` to keep a running fetch instead of cancelling
  * it, and `throwOnError` to `true` to reject when the refetch fails.
  * @returns A promise that resolves with the result after the refetch.
  * @example
  * ```ts
  * const result = await observer.refetch({ cancelRefetch: false })
  * console.log(result.data)
  * ```
  */
  refetch({ ...t } = {}) {
    return this.fetch({ ...t });
  }
  /**
  * Fetches a query defined by the given options without affecting this
  * observer's own tracked query or result, and returns a promise that
  * resolves with the `QueryObserverResult` for that fetch. This is useful
  * for prefetching data that another observer (e.g. a query about to be
  * navigated to) will need, ahead of time.
  * @param options - The observer options of the query to fetch.
  * @returns A promise that resolves with the result for the fetched query.
  * @example
  * ```ts
  * const result = await observer.fetchOptimistic({
  *   queryKey: ['posts', 2],
  *   queryFn: () => fetchPost(2),
  * })
  * console.log(result.data)
  * ```
  */
  fetchOptimistic(t) {
    const n = k(this, $e).defaultQueryOptions(t), r = k(this, $e).getQueryCache().build(k(this, $e), n);
    let i = () => {
    }, o;
    const a = new Promise((s) => {
      o = s, i = k(this, $e).getQueryCache().subscribe((l) => {
        l.type === "updated" && l.query.queryHash === r.queryHash && r.state.data !== void 0 && (i(), s(this.createResult(r, n)));
      });
    });
    return Promise.race([r.fetch(n).then(() => {
      const s = this.createResult(r, n);
      return o == null || o(s), s;
    }).finally(() => {
      i();
    }), a]);
  }
  /**
  * Fetches the observed query and updates the result once the fetch settles. Used by `refetch` and,
  * in `InfiniteQueryObserver`, to fetch more pages.
  * @param fetchOptions - Options for this fetch. `cancelRefetch` defaults to `true`.
  * @returns A promise that resolves with the updated result.
  */
  fetch(t) {
    return J(this, ue, fr).call(this, {
      ...t,
      cancelRefetch: t.cancelRefetch ?? !0
    }).then(() => (this.updateResult(), k(this, Be)));
  }
  /**
  * Computes the result for a query and options from the query's state, applying `select`,
  * `placeholderData`, and the derived flags. Subclasses override it to add their own fields.
  * @param query - The query to compute the result for.
  * @param options - The observer options to compute the result with.
  * @returns The computed result.
  */
  createResult(t, n) {
    var D;
    const r = k(this, ie), i = this.options, o = k(this, Be), a = k(this, $n), s = t !== r ? t.state : k(this, Ir), { state: l } = t;
    let u = { ...l }, d = !1, c;
    if (n._optimisticResults) {
      const x = this.hasListeners(), N = !x && Ha(t, n), R = x && Qa(t, r, n, i);
      (N || R) && (u = {
        ...u,
        ...Vl(l.data, t.options)
      }), n._optimisticResults === "isRestoring" && (u.fetchStatus = "idle");
    }
    let { error: h, errorUpdatedAt: p, status: g } = u;
    c = u.data;
    let y = !1;
    if (n.placeholderData !== void 0 && c === void 0 && g === "pending") {
      let x;
      const N = (o == null ? void 0 : o.isPlaceholderData) && n.placeholderData === (a == null ? void 0 : a.placeholderData);
      N ? (x = o.data, y = !0) : x = typeof n.placeholderData == "function" ? n.placeholderData((D = k(this, qn)) == null ? void 0 : D.state.data, k(this, qn)) : n.placeholderData, (N || x !== void 0) && (g = "success", c = po(n.select && !y ? k(this, bn) : o == null ? void 0 : o.data, x, n), d = !0);
    }
    if (n.select && c !== void 0 && !y)
      if (c === k(this, bn) && n.select === k(this, Pr)) c = k(this, Bn);
      else try {
        j(this, Pr, n.select), j(this, bn, c), c = n.select(c), c = po(o == null ? void 0 : o.data, c, n), j(this, Bn, c), j(this, Pt, null);
      } catch (x) {
        j(this, Pt, x);
      }
    else c === void 0 && (j(this, bn, void 0), j(this, Pt, null));
    k(this, Pt) && (h = k(this, Pt), c = k(this, Bn), p = (o == null ? void 0 : o.error) === h ? o.errorUpdatedAt : Date.now(), g = "error", d = !1);
    const C = u.fetchStatus === "fetching", v = g === "pending", _ = g === "error", b = v && C, E = c !== void 0;
    return {
      status: g,
      fetchStatus: u.fetchStatus,
      isPending: v,
      isSuccess: g === "success",
      isError: _,
      isInitialLoading: b,
      isLoading: b,
      data: c,
      dataUpdatedAt: u.dataUpdatedAt,
      error: h,
      errorUpdatedAt: p,
      failureCount: u.fetchFailureCount,
      failureReason: u.fetchFailureReason,
      errorUpdateCount: u.errorUpdateCount,
      isFetched: t.isFetched(),
      isFetchedAfterMount: u.dataUpdateCount > s.dataUpdateCount || u.errorUpdateCount > s.errorUpdateCount,
      isFetching: C,
      isRefetching: C && !v,
      isLoadingError: _ && !E,
      isPaused: u.fetchStatus === "paused",
      isPlaceholderData: d,
      isRefetchError: _ && E,
      isStale: ea(t, n),
      refetch: this.refetch,
      isEnabled: be(n.enabled, t) !== !1
    };
  }
  /**
  * Recomputes and stores the current result from the current query/options, notifying listeners
  * if it changed. Framework adapters call this right after subscribing to make sure no query
  * update was missed in the gap between creating the observer and subscribing to it.
  */
  updateResult() {
    const t = k(this, Be), n = this.createResult(k(this, ie), this.options);
    if (j(this, $n, this.options), k(this, ie).state.data !== void 0 && j(this, qn, k(this, ie)), si(n, t)) return;
    j(this, Be, n);
    const i = (() => {
      if (!t) return !0;
      const { notifyOnChangeProps: o } = this.options, a = typeof o == "function" ? o() : o;
      if (a === "all" || !a && !k(this, Un).size || this.options.throwOnError && k(this, Be).error !== t.error) return !0;
      for (const s of a ?? k(this, Un)) if (k(this, Be)[s] !== t[s]) return !0;
      return !1;
    })();
    Ee.batch(() => {
      i && this.listeners.forEach((o) => {
        o(k(this, Be));
      }), k(this, $e).getQueryCache().notify({
        query: k(this, ie),
        type: "observerResultsUpdated"
      });
    });
  }
  /**
  * Updates the observer's result when the observed query changes, and reschedules its timers if it
  * has listeners.
  * @internal
  */
  onQueryUpdate() {
    this.updateResult(), this.hasListeners() && J(this, ue, xo).call(this);
  }
}, $e = new WeakMap(), ie = new WeakMap(), Ir = new WeakMap(), Be = new WeakMap(), $n = new WeakMap(), Pt = new WeakMap(), Pr = new WeakMap(), bn = new WeakMap(), Bn = new WeakMap(), qn = new WeakMap(), yn = new WeakMap(), xn = new WeakMap(), Gt = new WeakMap(), Un = new WeakMap(), ue = new WeakSet(), fr = function(t) {
  J(this, ue, ko).call(this);
  let n = k(this, ie).fetch(this.options, t);
  return t != null && t.throwOnError || (n = n.catch(qe)), n;
}, go = function(t) {
  return !Zo() && be(this.options.enabled, k(this, ie)) !== !1 && Fl(t);
}, mo = function() {
  J(this, ue, wo).call(this);
  const t = be(this.options.staleTime, k(this, ie));
  if (k(this, Be).isStale || !J(this, ue, go).call(this, t)) return;
  const n = jl(k(this, Be).dataUpdatedAt, t) + 1;
  j(this, yn, dn.setTimeout(() => {
    k(this, Be).isStale || this.updateResult();
  }, n));
}, bo = function() {
  return be(this.options.refetchInterval, k(this, ie)) ?? !1;
}, yo = function(t) {
  J(this, ue, vo).call(this), j(this, Gt, t), !(k(this, Gt) === 0 || !J(this, ue, go).call(this, k(this, Gt))) && j(this, xn, dn.setInterval(() => {
    (this.options.refetchIntervalInBackground || Wo.isFocused()) && J(this, ue, fr).call(this);
  }, k(this, Gt)));
}, xo = function() {
  J(this, ue, mo).call(this), J(this, ue, yo).call(this, J(this, ue, bo).call(this));
}, wo = function() {
  k(this, yn) !== void 0 && (dn.clearTimeout(k(this, yn)), j(this, yn, void 0));
}, vo = function() {
  k(this, xn) !== void 0 && (dn.clearInterval(k(this, xn)), j(this, xn, void 0));
}, ko = function() {
  const t = k(this, $e).getQueryCache().build(k(this, $e), this.options);
  if (t === k(this, ie)) return;
  const n = k(this, ie);
  j(this, ie, t), j(this, Ir, t.state), this.hasListeners() && (n == null || n.removeObserver(this), t.addObserver(this));
}, _l);
function Dd(e, t) {
  return be(t.enabled, e) !== !1 && e.state.data === void 0 && !(e.state.status === "error" && be(t.retryOnMount, e) === !1);
}
function Ha(e, t) {
  return Dd(e, t) || e.state.data !== void 0 && Co(e, t, t.refetchOnMount);
}
function Co(e, t, n) {
  if (be(t.enabled, e) !== !1 && be(t.staleTime, e) !== "static") {
    const r = be(n, e);
    return r === "always" || r !== !1 && ea(e, t);
  }
  return !1;
}
function Qa(e, t, n, r) {
  return (e !== t || be(r.enabled, e) === !1) && (!n.suspense || e.state.status !== "error") && ea(e, n);
}
function ea(e, t) {
  return be(t.enabled, e) !== !1 && e.isStaleByTime(be(t.staleTime, e));
}
var Rr, xt, Te, wn, wt, Qt, El, Nd = (El = class extends Ul {
  constructor(t) {
    super();
    H(this, wt);
    H(this, Rr);
    H(this, xt);
    H(this, Te);
    H(this, wn);
    j(this, Rr, t.client), this.mutationId = t.mutationId, j(this, Te, t.mutationCache), j(this, xt, []), this.state = t.state || Kl(), this.setOptions(t.options), this.scheduleGc();
  }
  /**
  * Replaces the mutation's options and applies their `gcTime`.
  * @internal
  * @param options - The new mutation options.
  */
  setOptions(t) {
    this.options = t, this.updateGcTime(this.options.gcTime);
  }
  /**
  * The `meta` object passed in the mutation's options, if any.
  * @returns The mutation's `meta`, or `undefined` if none was set.
  */
  get meta() {
    return this.options.meta;
  }
  /**
  * Subscribes an observer to the mutation and stops its garbage collection.
  * @internal
  * @param observer - The observer to add. Adding an observer that is already subscribed does
  * nothing.
  */
  addObserver(t) {
    k(this, xt).includes(t) || (k(this, xt).push(t), this.clearGcTimeout(), k(this, Te).notify({
      type: "observerAdded",
      mutation: this,
      observer: t
    }));
  }
  /**
  * Unsubscribes an observer from the mutation.
  * @internal
  * @param observer - The observer to remove. Schedules garbage collection if the mutation
  * is still in the cache.
  */
  removeObserver(t) {
    j(this, xt, k(this, xt).filter((n) => n !== t)), k(this, Te).has(this) && this.scheduleGc(), k(this, Te).notify({
      type: "observerRemoved",
      mutation: this,
      observer: t
    });
  }
  optionalRemove() {
    k(this, xt).length || (this.state.status === "pending" ? this.scheduleGc() : k(this, Te).remove(this));
  }
  /**
  * Resumes a mutation that is currently paused or was restored from a
  * dehydrated, still-`pending` state.
  *
  * - If this mutation has an active retryer (it paused mid-attempt, e.g. due
  *   to the network mode or scope-based queuing), its retryer is resumed.
  * - Otherwise, if the mutation's status is still `pending` (e.g. it was
  *   dehydrated while an attempt was in flight and never got a retryer in
  *   this instance), `execute` is called again with the last known variables.
  * - Otherwise the mutation has already settled and this resolves immediately
  *   without running anything again.
  * @returns A promise that settles with the resumed mutation: it rejects if the mutation fails.
  * It resolves immediately if the mutation has already settled.
  * @see {@link Mutation#execute}
  * @example
  * ```ts
  * // typically driven by reconnect handling, e.g. queryClient.resumePausedMutations()
  * const mutation = mutationCache.find({ mutationKey: ['addPost'] })
  * await mutation?.continue()
  * ```
  */
  continue() {
    var t;
    return ((t = k(this, wn)) == null ? void 0 : t.continue()) ?? (this.state.status === "pending" ? this.execute(this.state.variables) : Promise.resolve());
  }
  /**
  * Runs the mutation function for the given variables through a retryer, and
  * drives the mutation's state and lifecycle callbacks through to settlement.
  *
  * If this mutation's state is already `pending` when `execute` is called
  * (i.e. it was restored, still in-flight, from a dehydrated state), the
  * `onMutate` step is skipped and a `continue` action is dispatched to
  * unpause it; otherwise a `pending` action is dispatched first, then the
  * mutation cache's `onMutate` and the mutation's own `onMutate` option are
  * awaited in that order, and the resulting context is stored.
  *
  * The mutation function is then run (subject to `retry`/`retryDelay`/
  * `networkMode`, and to the mutation cache's scope-based serialization).
  * On success, the cache's `onSuccess`/`onSettled` callbacks run before the
  * mutation's own `onSuccess`/`onSettled` options, a `success` action is
  * dispatched, and the resolved data is returned. On failure, the same
  * cache-then-option ordering is used for `onError`/`onSettled`, but each of
  * those four callbacks is individually caught so that a throwing callback
  * cannot mask the original error; an `error` action is then dispatched and
  * the original error is re-thrown.
  * @param variables - The variables passed to the `mutationFn`.
  * @returns A promise that resolves with the mutation's data, or rejects with its error.
  * @see {@link Mutation#continue}
  * @example
  * ```ts
  * // Called internally by `MutationObserver.mutate` and `Mutation.continue` —
  * // applications normally trigger mutations through those, not this method.
  * const data = await mutation.execute(variables)
  * ```
  */
  async execute(t) {
    var s, l, u, d, c, h, p, g, y, C, v, _, b, E, D, x, N, R;
    const n = () => {
      J(this, wt, Qt).call(this, { type: "continue" });
    }, r = {
      client: k(this, Rr),
      meta: this.options.meta,
      mutationKey: this.options.mutationKey
    }, i = j(this, wn, Ql({
      fn: () => this.options.mutationFn ? this.options.mutationFn(t, r) : Promise.reject(/* @__PURE__ */ new Error("No mutationFn found")),
      onFail: (F, S) => {
        J(this, wt, Qt).call(this, {
          type: "failed",
          failureCount: F,
          error: S
        });
      },
      onPause: () => {
        J(this, wt, Qt).call(this, { type: "pause" });
      },
      onContinue: n,
      retry: this.options.retry ?? 0,
      retryDelay: this.options.retryDelay,
      networkMode: this.options.networkMode,
      canRun: () => k(this, Te).canRun(this)
    })), o = this.state.status === "pending", a = !i.canStart();
    try {
      if (o) n();
      else {
        J(this, wt, Qt).call(this, {
          type: "pending",
          variables: t,
          isPaused: a
        }), k(this, Te).config.onMutate && await k(this, Te).config.onMutate(t, this, r);
        const S = await ((l = (s = this.options).onMutate) == null ? void 0 : l.call(s, t, r));
        S !== this.state.context && J(this, wt, Qt).call(this, {
          type: "pending",
          context: S,
          variables: t,
          isPaused: a
        });
      }
      this.state.isPaused && i.canStart() && n();
      const F = await i.start();
      return await ((d = (u = k(this, Te).config).onSuccess) == null ? void 0 : d.call(u, F, t, this.state.context, this, r)), await ((h = (c = this.options).onSuccess) == null ? void 0 : h.call(c, F, t, this.state.context, r)), await ((g = (p = k(this, Te).config).onSettled) == null ? void 0 : g.call(p, F, null, this.state.variables, this.state.context, this, r)), await ((C = (y = this.options).onSettled) == null ? void 0 : C.call(y, F, null, t, this.state.context, r)), J(this, wt, Qt).call(this, {
        type: "success",
        data: F
      }), F;
    } catch (F) {
      try {
        await ((_ = (v = k(this, Te).config).onError) == null ? void 0 : _.call(v, F, t, this.state.context, this, r));
      } catch (S) {
        Promise.reject(S);
      }
      try {
        await ((E = (b = this.options).onError) == null ? void 0 : E.call(b, F, t, this.state.context, r));
      } catch (S) {
        Promise.reject(S);
      }
      try {
        await ((x = (D = k(this, Te).config).onSettled) == null ? void 0 : x.call(D, void 0, F, this.state.variables, this.state.context, this, r));
      } catch (S) {
        Promise.reject(S);
      }
      try {
        await ((R = (N = this.options).onSettled) == null ? void 0 : R.call(N, void 0, F, t, this.state.context, r));
      } catch (S) {
        Promise.reject(S);
      }
      throw J(this, wt, Qt).call(this, {
        type: "error",
        error: F
      }), F;
    } finally {
      k(this, wn) === i && j(this, wn, void 0), k(this, Te).runNext(this);
    }
  }
}, Rr = new WeakMap(), xt = new WeakMap(), Te = new WeakMap(), wn = new WeakMap(), wt = new WeakSet(), Qt = function(t) {
  const n = (r) => {
    switch (t.type) {
      case "failed":
        return {
          ...r,
          failureCount: t.failureCount,
          failureReason: t.error
        };
      case "pause":
        return {
          ...r,
          isPaused: !0
        };
      case "continue":
        return {
          ...r,
          isPaused: !1
        };
      case "pending":
        return {
          ...r,
          context: t.context,
          data: void 0,
          failureCount: 0,
          failureReason: null,
          error: null,
          isPaused: t.isPaused,
          status: "pending",
          variables: t.variables,
          submittedAt: Date.now()
        };
      case "success":
        return {
          ...r,
          data: t.data,
          failureCount: 0,
          failureReason: null,
          error: null,
          status: "success",
          isPaused: !1
        };
      case "error":
        return {
          ...r,
          data: void 0,
          error: t.error,
          failureCount: r.failureCount + 1,
          failureReason: t.error,
          isPaused: !1,
          status: "error"
        };
    }
  };
  this.state = n(this.state), Ee.batch(() => {
    k(this, xt).forEach((r) => {
      r.onMutationUpdate(t);
    }), k(this, Te).notify({
      mutation: this,
      type: "updated",
      action: t
    });
  });
}, El);
function Kl() {
  return {
    context: void 0,
    data: void 0,
    error: null,
    failureCount: 0,
    failureReason: null,
    isPaused: !1,
    status: "idle",
    variables: void 0,
    submittedAt: 0
  };
}
var Rt, pt, zr, Dl, Ad = (Dl = class extends Xn {
  constructor(t = {}) {
    super();
    H(this, Rt);
    H(this, pt);
    H(this, zr);
    this.config = t, j(this, Rt, /* @__PURE__ */ new Set()), j(this, pt, /* @__PURE__ */ new Map()), j(this, zr, 0);
  }
  /**
  * Creates a mutation and adds it to the cache.
  * @internal
  * @param client - The client the mutation belongs to, used to default its options.
  * @param options - The mutation options. They are defaulted with {@link
  * QueryClient#defaultMutationOptions}.
  * @param state - The initial state of the mutation, e.g. when restoring a dehydrated mutation.
  * @returns The new mutation, already added to the cache.
  */
  build(t, n, r) {
    const i = new Nd({
      client: t,
      mutationCache: this,
      mutationId: ++Vr(this, zr)._,
      options: t.defaultMutationOptions(n),
      state: r
    });
    return this.add(i), i;
  }
  /**
  * Adds a mutation to the cache.
  * @internal
  * @param mutation - The mutation to add. If it has a `scope`, it is queued in that scope.
  */
  add(t) {
    k(this, Rt).add(t);
    const n = Wr(t);
    if (typeof n == "string") {
      const r = k(this, pt).get(n);
      r ? r.push(t) : k(this, pt).set(n, [t]);
    }
    this.notify({
      type: "added",
      mutation: t
    });
  }
  /**
  * Removes a mutation from the cache and clears its garbage collection timer.
  * @internal
  * @param mutation - The mutation to remove, also from its scope's queue.
  */
  remove(t) {
    if (k(this, Rt).delete(t)) {
      t.destroy();
      const n = Wr(t);
      if (typeof n == "string") {
        const r = k(this, pt).get(n);
        if (r)
          if (r.length > 1) {
            const i = r.indexOf(t);
            i !== -1 && r.splice(i, 1);
          } else r[0] === t && k(this, pt).delete(n);
      }
    }
    this.notify({
      type: "removed",
      mutation: t
    });
  }
  /**
  * Checks whether this cache still holds the given mutation.
  * @internal
  * @param mutation - The mutation to check.
  * @returns Whether the mutation is in the cache.
  */
  has(t) {
    return k(this, Rt).has(t);
  }
  /**
  * Checks whether a mutation can run now, given the other mutations in its `scope`.
  * @internal
  * @param mutation - The mutation to check.
  * @returns `true` if the mutation has no `scope`, or no other mutation in its scope is pending
  * ahead of it.
  */
  canRun(t) {
    var r;
    const n = Wr(t);
    if (typeof n == "string") {
      const i = (r = k(this, pt).get(n)) == null ? void 0 : r.find((o) => o.state.status === "pending");
      return !i || i === t;
    } else return !0;
  }
  /**
  * Continues the next paused mutation in the same `scope` after a mutation finishes.
  * @internal
  * @param mutation - The mutation that finished.
  * @returns A promise that resolves once the next paused mutation in the same scope has continued,
  * or immediately if there is none.
  */
  runNext(t) {
    var r, i;
    const n = Wr(t);
    return typeof n == "string" ? ((i = (r = k(this, pt).get(n)) == null ? void 0 : r.find((o) => o !== t && o.state.isPaused)) == null ? void 0 : i.continue()) ?? Promise.resolve() : Promise.resolve();
  }
  /**
  * Removes all mutations and clears their garbage collection timers.
  * Mutations that are already running continue to execute.
  * @example
  * ```ts
  * const mutationCache = queryClient.getMutationCache()
  *
  * mutationCache.clear()
  * ```
  */
  clear() {
    Ee.batch(() => {
      const t = this.getAll();
      k(this, Rt).clear(), k(this, pt).clear(), t.forEach((n) => n.destroy()), t.forEach((n) => {
        this.notify({
          type: "removed",
          mutation: n
        });
      });
    });
  }
  /**
  * Returns all mutations within the cache.
  *
  * This is not typically needed for most applications, but can come in handy when needing more
  * information about a mutation in rare scenarios.
  * @returns Every mutation in the cache.
  * @example
  * ```ts
  * const mutationCache = queryClient.getMutationCache()
  *
  * const mutations = mutationCache.getAll()
  * ```
  */
  getAll() {
    return Array.from(k(this, Rt));
  }
  /**
  * A slightly more advanced method that can be used to get an existing mutation instance from
  * the cache. If the mutation does not exist, `undefined` is returned.
  *
  * This is not typically needed for most applications, but can come in handy when needing more
  * information about a mutation in rare scenarios.
  * @param filters - The filters to match. `exact` defaults to `true`.
  * @returns The first matching mutation, or `undefined`.
  * @see {@link MutationCache#findAll}
  * @example
  * ```ts
  * const mutationCache = queryClient.getMutationCache()
  *
  * const mutation = mutationCache.find({ mutationKey: ['addPost'] })
  * ```
  */
  find(t) {
    const n = {
      exact: !0,
      ...t
    };
    return this.getAll().find((r) => Ma(n, r));
  }
  /**
  * An even more advanced method that can be used to get existing mutation instances from the
  * cache that match the given filters. If no mutations match, an empty array is returned.
  *
  * This is not typically needed for most applications, but can come in handy when needing more
  * information about mutations in rare scenarios.
  * @param filters - The filters to match. Without filters, every mutation is returned.
  * @returns The matching mutations.
  * @see {@link MutationCache#find}
  * @example
  * ```ts
  * const mutationCache = queryClient.getMutationCache()
  *
  * const mutations = mutationCache.findAll({ mutationKey: ['addPost'] })
  * ```
  */
  findAll(t = {}) {
    return this.getAll().filter((n) => Ma(t, n));
  }
  /**
  * Notifies every cache listener of an event, in one batch.
  * @internal
  * @param event - The event passed to every listener.
  */
  notify(t) {
    Ee.batch(() => {
      this.listeners.forEach((n) => {
        n(t);
      });
    });
  }
  /**
  * Continues every paused mutation, e.g. when the app comes back online.
  * @internal
  * @returns A promise that resolves once every paused mutation has continued and settled.
  */
  resumePausedMutations() {
    const t = this.getAll().filter((n) => n.state.isPaused);
    return Ee.batch(() => Promise.all(t.map((n) => n.continue().catch(qe))));
  }
}, Rt = new WeakMap(), pt = new WeakMap(), zr = new WeakMap(), Dl);
function Wr(e) {
  var t;
  return (t = e.options.scope) == null ? void 0 : t.id;
}
var zt, Jt, Oe, Or, kt, gr, So, Nl, Td = (Nl = class extends Xn {
  constructor(t, n) {
    super();
    H(this, kt);
    H(this, zt);
    H(this, Jt);
    H(this, Oe);
    H(this, Or);
    j(this, zt, t), this.setOptions(n), this.bindMethods(), J(this, kt, gr).call(this);
  }
  /**
  * Binds the methods of the result (`mutate` and `reset`) to the observer, so they keep working when
  * destructured from it.
  */
  bindMethods() {
    this.mutate = this.mutate.bind(this), this.reset = this.reset.bind(this);
  }
  /**
  * Updates the observer's options.
  *
  * If the new `mutationKey` differs from the previous one (and both were
  * defined), the observer is reset, detaching it from the mutation it was
  * observing. Otherwise, if the currently observed mutation is still
  * `pending`, its options are updated in place as well.
  * @param options - The new mutation observer options. They are defaulted with {@link
  * QueryClient#defaultMutationOptions} before being applied.
  * @example
  * ```ts
  * observer.setOptions({
  *   mutationFn: (variables: { title: string }) => addPost(variables),
  *   onSuccess: (data) => console.log(data),
  * })
  * ```
  */
  setOptions(t) {
    var r;
    const n = this.options;
    this.options = k(this, zt).defaultMutationOptions(t), n && !si(this.options, n) && k(this, zt).getMutationCache().notify({
      type: "observerOptionsUpdated",
      mutation: k(this, Oe),
      observer: this
    }), n != null && n.mutationKey && this.options.mutationKey && Sn(n.mutationKey) !== Sn(this.options.mutationKey) ? this.reset() : ((r = k(this, Oe)) == null ? void 0 : r.state.status) === "pending" && k(this, Oe).setOptions(this.options);
  }
  onSubscribe() {
    this.listeners.size === 1 && k(this, Oe) && (k(this, Oe).addObserver(this), J(this, kt, gr).call(this));
  }
  onUnsubscribe() {
    var t;
    this.hasListeners() || (t = k(this, Oe)) == null || t.removeObserver(this);
  }
  /**
  * Updates the observer's result when the observed mutation changes, and notifies its listeners.
  * @internal
  * @param action - The action that updated the observed mutation, passed on to the observer's
  * callbacks.
  */
  onMutationUpdate(t) {
    J(this, kt, gr).call(this), J(this, kt, So).call(this, t);
  }
  /**
  * Returns the observer's current result, derived from the observed
  * mutation's state (or the default, `idle` state if no mutation has been
  * built yet, e.g. before the first `mutate()` call or after `reset()`).
  * @returns The observer's latest result.
  */
  getCurrentResult() {
    return k(this, Jt);
  }
  /**
  * Detaches the observer from the mutation it is currently observing (if
  * any) and resets the observed result back to its default, `idle` state.
  *
  * This does not cancel an in-flight mutation; the mutation itself keeps
  * running to completion and its own callbacks still fire, but this
  * observer stops reflecting its state and a subsequent `mutate()` call
  * will build a brand new mutation.
  * @see {@link MutationObserver#mutate}
  * @example
  * ```ts
  * observer.reset()
  * ```
  */
  reset() {
    var t;
    (t = k(this, Oe)) == null || t.removeObserver(this), j(this, Oe, void 0), J(this, kt, gr).call(this), J(this, kt, So).call(this);
  }
  /**
  * Builds a new `Mutation` in the `MutationCache` using the observer's
  * current options, detaches this observer from any previously observed
  * mutation, attaches it to the new one, and executes it with the given
  * variables.
  *
  * The optional per-call `options` (`onSuccess`/`onError`/`onSettled`) are
  * invoked once the mutation settles, in addition to any callbacks defined
  * on the observer's own options.
  * @param variables - The variables passed to the `mutationFn`.
  * @param options - Per-call `onSuccess`, `onError`, and `onSettled` callbacks.
  * @returns A promise that resolves with the mutation's data, or rejects with its error.
  * @example
  * ```ts
  * await observer.mutate(
  *   { title: 'New post' },
  *   { onSuccess: (data) => console.log(data) },
  * )
  * ```
  */
  mutate(t, n) {
    var r;
    return j(this, Or, n), (r = k(this, Oe)) == null || r.removeObserver(this), j(this, Oe, k(this, zt).getMutationCache().build(k(this, zt), this.options)), k(this, Oe).addObserver(this), k(this, Oe).execute(t);
  }
}, zt = new WeakMap(), Jt = new WeakMap(), Oe = new WeakMap(), Or = new WeakMap(), kt = new WeakSet(), gr = function() {
  var n;
  const t = ((n = k(this, Oe)) == null ? void 0 : n.state) ?? Kl();
  j(this, Jt, {
    ...t,
    isPending: t.status === "pending",
    isSuccess: t.status === "success",
    isError: t.status === "error",
    isIdle: t.status === "idle",
    mutate: this.mutate,
    reset: this.reset
  });
}, So = function(t) {
  Ee.batch(() => {
    var r, i, o, a;
    const n = k(this, Or);
    if (n && this.hasListeners()) {
      const s = k(this, Jt).variables, l = k(this, Jt).context, u = {
        client: k(this, zt),
        meta: this.options.meta,
        mutationKey: this.options.mutationKey
      };
      if ((t == null ? void 0 : t.type) === "success") {
        try {
          (r = n.onSuccess) == null || r.call(n, t.data, s, l, u);
        } catch (d) {
          Promise.reject(d);
        }
        try {
          (i = n.onSettled) == null || i.call(n, t.data, null, s, l, u);
        } catch (d) {
          Promise.reject(d);
        }
      } else if ((t == null ? void 0 : t.type) === "error") {
        try {
          (o = n.onError) == null || o.call(n, t.error, s, l, u);
        } catch (d) {
          Promise.reject(d);
        }
        try {
          (a = n.onSettled) == null || a.call(n, void 0, t.error, s, l, u);
        } catch (d) {
          Promise.reject(d);
        }
      }
    }
    this.listeners.forEach((s) => {
      s(k(this, Jt));
    });
  });
}, Nl), vt, Al, Id = (Al = class extends Xn {
  constructor(t = {}) {
    super();
    H(this, vt);
    this.config = t, j(this, vt, /* @__PURE__ */ new Map());
  }
  /**
  * Returns the existing `Query` instance for the given options' `queryKey`/`queryHash`, or
  * builds and adds a new one to the cache if none exists yet. Used by framework adapters and
  * plugins (e.g. broadcast/persistence) that need to get-or-create a `Query` directly, bypassing
  * the reactive `QueryObserver` machinery.
  * @param client - The client the query belongs to, used to default its options.
  * @param options - The query options, including the `queryKey`. A new query is created with the
  * options defaulted by {@link QueryClient#defaultQueryOptions}.
  * @param state - The initial state of a newly created query, e.g. when hydrating. Ignored if the
  * query already exists.
  * @returns The existing or newly created query.
  * @example
  * ```ts
  * const queryCache = queryClient.getQueryCache()
  *
  * const query = queryCache.build(queryClient, {
  *   queryKey: ['posts'],
  *   queryFn: fetchPosts,
  * })
  * ```
  */
  build(t, n, r) {
    const i = n.queryKey, o = n.queryHash ?? Yo(i, n);
    let a = this.get(o);
    return a || (a = new _d({
      client: t,
      queryKey: i,
      queryHash: o,
      options: t.defaultQueryOptions(n),
      state: r,
      defaultOptions: t.getQueryDefaults(i)
    }), this.add(a)), a;
  }
  /**
  * Adds a query to the cache.
  * @internal
  * @param query - The query to add. If a query with the same hash is already cached, nothing
  * happens.
  */
  add(t) {
    k(this, vt).has(t.queryHash) || (k(this, vt).set(t.queryHash, t), this.notify({
      type: "added",
      query: t
    }));
  }
  /**
  * Destroys the given `Query` and removes it from the cache, notifying subscribers with a
  * `'removed'` event. A no-op if the query is no longer the one currently stored under its hash
  * (e.g. it was already replaced). Used by plugins (e.g. the broadcast client) that mirror
  * removals across `QueryCache` instances.
  * @param query - The query to remove.
  * @example
  * ```ts
  * const queryCache = queryClient.getQueryCache()
  * const query = queryCache.find({ queryKey: ['posts'] })
  *
  * if (query) {
  *   queryCache.remove(query)
  * }
  * ```
  */
  remove(t) {
    k(this, vt).get(t.queryHash) === t && (t.destroy(), k(this, vt).delete(t.queryHash), this.notify({
      type: "removed",
      query: t
    }));
  }
  /**
  * Removes all queries from the cache.
  * @example
  * ```ts
  * const queryCache = queryClient.getQueryCache()
  *
  * queryCache.clear()
  * ```
  */
  clear() {
    Ee.batch(() => {
      this.getAll().forEach((t) => {
        this.remove(t);
      });
    });
  }
  /**
  * Returns the `Query` instance stored under the given `queryHash`, or `undefined` if none
  * exists. Unlike {@link QueryCache#find}, this looks up by the already-computed hash rather
  * than by `QueryFilters`. Used by plugins (e.g. broadcast/hydration) that already have a hash
  * to look up directly.
  * @param queryHash - The hash of the query to look up.
  * @returns The query stored under the hash, or `undefined`.
  * @example
  * ```ts
  * const queryCache = queryClient.getQueryCache()
  * const queryHash = hashKey(['posts'])
  *
  * const query = queryCache.get(queryHash)
  * ```
  */
  get(t) {
    return k(this, vt).get(t);
  }
  /**
  * Returns all queries within the cache.
  * @returns Every query in the cache.
  * @example
  * ```ts
  * const queryCache = queryClient.getQueryCache()
  *
  * const queries = queryCache.getAll()
  * ```
  */
  getAll() {
    return [...k(this, vt).values()];
  }
  /**
  * A slightly more advanced method that can be used to get an existing query instance from the
  * cache. This instance not only contains all the state for the query, but all of the instances,
  * and underlying guts of the query as well. If the query does not exist, `undefined` is
  * returned.
  *
  * This is not typically needed for most applications, but can come in handy when needing more
  * information about a query in rare scenarios (e.g. looking at `query.state.dataUpdatedAt` to
  * decide whether a query is fresh enough to be used as an initial value).
  * @param filters - The filters to match, including the required `queryKey`. `exact` defaults to
  * `true`.
  * @returns The first matching query, or `undefined`.
  * @see {@link QueryCache#findAll}
  * @example
  * ```ts
  * const queryCache = queryClient.getQueryCache()
  *
  * const query = queryCache.find({ queryKey: ['posts'] })
  * ```
  */
  find(t) {
    const n = {
      exact: !0,
      ...t
    };
    return this.getAll().find((r) => La(n, r));
  }
  /**
  * An even more advanced method that can be used to get existing query instances from the cache
  * that partially match a query key. If no queries match, an empty array is returned.
  *
  * This is not typically needed for most applications, but can come in handy when needing more
  * information about queries in rare scenarios.
  * @param filters - The filters to match. Without filters, every query is returned.
  * @returns The matching queries.
  * @see {@link QueryCache#find}
  * @example
  * ```ts
  * const queryCache = queryClient.getQueryCache()
  *
  * const queries = queryCache.findAll({ queryKey: ['posts'] })
  * ```
  */
  findAll(t = {}) {
    const n = this.getAll();
    return Object.keys(t).length > 0 ? n.filter((r) => La(t, r)) : n;
  }
  /**
  * Notifies every cache listener of an event, in one batch.
  * @internal
  * @param event - The event passed to every listener.
  */
  notify(t) {
    Ee.batch(() => {
      this.listeners.forEach((n) => {
        n(t);
      });
    });
  }
  /**
  * Calls {@link Query#onFocus} on every cached query, in one batch.
  * @internal
  */
  onFocus() {
    Ee.batch(() => {
      this.getAll().forEach((t) => {
        t.onFocus();
      });
    });
  }
  /**
  * Calls {@link Query#onOnline} on every cached query, in one batch.
  * @internal
  */
  onOnline() {
    Ee.batch(() => {
      this.getAll().forEach((t) => {
        t.onOnline();
      });
    });
  }
}, vt = new WeakMap(), Al), ve, Zt, en, Hn, Qn, tn, Vn, Kn, Tl, Pd = (Tl = class {
  constructor(e = {}) {
    H(this, ve);
    H(this, Zt);
    H(this, en);
    H(this, Hn);
    H(this, Qn);
    H(this, tn);
    H(this, Vn);
    H(this, Kn);
    j(this, ve, e.queryCache || new Id()), j(this, Zt, e.mutationCache || new Ad()), j(this, en, e.defaultOptions || {}), j(this, Hn, /* @__PURE__ */ new Map()), j(this, Qn, /* @__PURE__ */ new Map()), j(this, tn, 0);
  }
  /**
  * Called by a framework adapter's `QueryClientProvider`-equivalent when it mounts, to start
  * listening for focus/online events and resume paused mutations. Ref-counted via an internal
  * mount count, so nested or multiple providers sharing the same `QueryClient` don't tear down
  * the shared listeners until the last one unmounts.
  */
  mount() {
    Vr(this, tn)._++, k(this, tn) === 1 && (j(this, Vn, Wo.subscribe(async (e) => {
      e && (await this.resumePausedMutations(), k(this, ve).onFocus());
    })), j(this, Kn, pi.subscribe(async (e) => {
      e && (await this.resumePausedMutations(), k(this, ve).onOnline());
    })));
  }
  /**
  * The inverse of {@link QueryClient#mount} — called by a framework adapter's
  * `QueryClientProvider`-equivalent when it unmounts. Only tears down the focus/online
  * listeners once the mount count returns to `0`.
  */
  unmount() {
    var e, t;
    Vr(this, tn)._--, k(this, tn) === 0 && ((e = k(this, Vn)) == null || e.call(this), j(this, Vn, void 0), (t = k(this, Kn)) == null || t.call(this), j(this, Kn, void 0));
  }
  /**
  * Returns the number of queries in the cache that are currently fetching, optionally
  * matching a set of filters. This includes background-fetching, loading new pages, and
  * loading more infinite query results.
  * @param filters - Narrows down which fetching queries are counted. Without filters, every
  * fetching query is counted.
  * @returns The number of matching queries whose `fetchStatus` is `'fetching'`.
  * @example
  * ```ts
  * if (queryClient.isFetching()) {
  *   console.log('At least one query is fetching!')
  * }
  * ```
  */
  isFetching(e) {
    return k(this, ve).findAll({
      ...e,
      fetchStatus: "fetching"
    }).length;
  }
  /**
  * Returns the number of mutations in the cache that are currently pending, optionally
  * matching a set of filters.
  * @param filters - Narrows down which pending mutations are counted. Without filters, every
  * pending mutation is counted.
  * @returns The number of matching mutations whose `status` is `'pending'`.
  * @example
  * ```ts
  * if (queryClient.isMutating()) {
  *   console.log('At least one mutation is pending!')
  * }
  * ```
  */
  isMutating(e) {
    return k(this, Zt).findAll({
      ...e,
      status: "pending"
    }).length;
  }
  /**
  * Imperative (non-reactive) way to retrieve data for a QueryKey.
  * Should only be used in callbacks or functions where reading the latest data is necessary, e.g. for optimistic updates.
  *
  * Hint: Do not use this function inside a component, because it won't receive updates.
  * Use `useQuery` to create a `QueryObserver` that subscribes to changes.
  * @param queryKey - The query key of the query to read.
  * @returns The cached data for the query, or `undefined` if no query with this key has been observed yet.
  * @see {@link QueryClient#getQueriesData}
  */
  getQueryData(e) {
    var n;
    const t = this.defaultQueryOptions({ queryKey: e });
    return (n = k(this, ve).get(t.queryHash)) == null ? void 0 : n.state.data;
  }
  /**
  * Returns the cached data of a query, or fetches it if there is none. With `revalidateIfStale`,
  * stale cached data is also refetched in the background.
  * @param options - The query options. If the query has no cached data yet, it is fetched with
  * these options.
  * @returns A promise that resolves to the cached data, or to the fetched data if nothing was
  * cached yet.
  * @deprecated Use queryClient.query({ ...options, staleTime: 'static' }) instead. This method will be removed in the next major version.
  */
  ensureQueryData(e) {
    const t = this.defaultQueryOptions(e), n = k(this, ve).build(this, t), r = n.state.data;
    return r === void 0 ? this.fetchQuery(e) : (e.revalidateIfStale && n.isStaleByTime(be(t.staleTime, n)) && this.prefetchQuery(t), Promise.resolve(r));
  }
  /**
  * Imperative (non-reactive) way to retrieve the cached data of multiple queries at once.
  * Only queries matching the given filters are returned; if none match, an empty array is
  * returned.
  *
  * Because the matched queries can hold data of different shapes (e.g. a broad filter can match
  * queries with unrelated data types), the `TQueryFnData` generic defaults to `unknown` rather
  * than being inferred. Passing a more specific type is a convenience for call sites that know
  * every matched query holds the same shape — it is not checked against the actual cache
  * contents.
  * @param filters - The filters that select which queries to read.
  * @returns An array of query key and data pairs. The data is `undefined` for a query with no cached data.
  * @see {@link QueryClient#getQueryData}
  * @example
  * ```ts
  * const data = queryClient.getQueriesData({ queryKey: ['posts'] })
  * ```
  */
  getQueriesData(e) {
    return k(this, ve).findAll(e).map(({ queryKey: t, state: n }) => [t, n.data]);
  }
  /**
  * Synchronous way to immediately update a query's cached data. If the updater (or the value
  * passed) resolves to `undefined`, the cache is left untouched and no query is created;
  * otherwise, if the query does not exist yet, it will be created. To update multiple queries
  * at once by partially matching query keys, use {@link QueryClient#setQueriesData} instead.
  *
  * Updates must be performed immutably: do not mutate `oldData`, or data previously retrieved
  * via {@link QueryClient#getQueryData}, in place.
  * @param queryKey - The query key to set data for.
  * @param updater - Either the new data, or a function that receives the current data (which
  * may be `undefined`) and returns the new data. The new data can be `null` if the query data
  * type includes `null`.
  * @param options - Set `updatedAt` to override the timestamp the written data is recorded with.
  * @returns The data that was written, or `undefined` if the updater returned `undefined` — in that case
  * the write is skipped and the cache is left unchanged.
  * @example
  * ```ts
  * queryClient.setQueryData(['posts'], newPosts)
  *
  * // Or, using an updater function that receives the current data:
  * queryClient.setQueryData(['posts'], (oldPosts) => [...oldPosts, newPost])
  * ```
  */
  setQueryData(e, t, n) {
    var a;
    const r = this.defaultQueryOptions({ queryKey: e }), i = (a = k(this, ve).get(r.queryHash)) == null ? void 0 : a.state.data, o = gd(t, i);
    if (o !== void 0)
      return k(this, ve).build(this, r).setData(o, {
        ...n,
        manual: !0
      });
  }
  /**
  * Synchronous way to immediately update the cached data of multiple queries at once, using
  * filters or partial query key matching. Only queries that already exist and match the given
  * filters are updated; no new cache entries are created. Internally this calls
  * {@link QueryClient#setQueryData} for each matching query.
  * @param filters - The filters that select which existing queries to update.
  * @param updater - Either the new data, or a function that receives each matched query's current
  * data (which may be `undefined`) and returns the new data.
  * @param options - Set `updatedAt` to override the timestamp the written data is recorded with.
  * @returns One `[queryKey, data]` tuple per matched query, in the same shape and with the same
  * `undefined` case as {@link QueryClient#setQueryData}.
  * @example
  * ```ts
  * queryClient.setQueriesData({ queryKey: ['posts'] }, (oldPosts) =>
  *   oldPosts ? oldPosts.filter((post) => post.id !== deletedId) : oldPosts,
  * )
  * ```
  */
  setQueriesData(e, t, n) {
    return Ee.batch(() => k(this, ve).findAll(e).map(({ queryKey: r }) => [r, this.setQueryData(r, t, n)]));
  }
  /**
  * Imperative (non-reactive) way to retrieve an existing query's state. If the query does not
  * exist, `undefined` is returned.
  * @param queryKey - The query key of the query to read.
  * @returns The query's state, or `undefined` if no query with this key exists.
  * @example
  * ```ts
  * const state = queryClient.getQueryState(['posts'])
  * console.log(state?.dataUpdatedAt)
  * ```
  */
  getQueryState(e) {
    var n;
    const t = this.defaultQueryOptions({ queryKey: e });
    return (n = k(this, ve).get(t.queryHash)) == null ? void 0 : n.state;
  }
  /**
  * Removes queries from the cache that match the given filters. Unlike
  * {@link QueryClient#invalidateQueries} or {@link QueryClient#refetchQueries}, this removes
  * matching queries from the cache instead of refetching them. Without filters, every query in
  * the cache is removed.
  * @param filters - The filters that select which queries to remove. Without filters, every query
  * is removed.
  * @example
  * ```ts
  * queryClient.removeQueries({ queryKey: ['posts'], exact: true })
  * ```
  */
  removeQueries(e) {
    const t = k(this, ve);
    Ee.batch(() => {
      t.findAll(e).forEach((n) => {
        t.remove(n);
      });
    });
  }
  /**
  * Resets queries matching the given filters back to their initial state (e.g. any
  * `initialData`), notifying subscribers rather than removing them. Active queries among the
  * matched set are then refetched, and the returned promise resolves once that refetch settles.
  * @param filters - The filters that select which queries to reset. Without filters, every query
  * is reset.
  * @param options - Passed to the refetch of the active matched queries, e.g. `cancelRefetch` and
  * `throwOnError`.
  * @returns A promise that resolves once the refetch of the active matched queries settles.
  * @example
  * ```ts
  * await queryClient.resetQueries({ queryKey: ['posts'], exact: true })
  * ```
  */
  resetQueries(e, t) {
    const n = k(this, ve);
    return Ee.batch(() => {
      const r = n.findAll(e), i = new Set(r);
      return r.forEach((o) => {
        o.reset();
      }), this.refetchQueries({
        type: "active",
        predicate: (o) => i.has(o)
      }, t);
    });
  }
  /**
  * Cancels outgoing fetches for queries matching the given filters. Most useful when performing
  * optimistic updates, since any outgoing refetch that resolves afterwards would otherwise
  * overwrite the optimistic update. By default (`revert: true`), a cancelled query's data is
  * reverted to its state before the outgoing fetch started.
  *
  * The returned promise never rejects, even if individual cancellations fail.
  * @param filters - The filters that select which queries to cancel. Without filters, every query
  * is cancelled.
  * @param cancelOptions - Passed to each matched query's cancellation. `revert` defaults to
  * `true`.
  * @returns A promise that resolves once every cancellation has settled.
  * @example
  * ```ts
  * await queryClient.cancelQueries({ queryKey: ['posts'], exact: true })
  * ```
  */
  cancelQueries(e, t = {}) {
    const n = {
      revert: !0,
      ...t
    }, r = Ee.batch(() => k(this, ve).findAll(e).map((i) => i.cancel(n)));
    return Promise.all(r).then(qe).catch(qe);
  }
  /**
  * Marks queries matching the given filters as invalidated. Unlike
  * {@link QueryClient#removeQueries}, invalidated queries stay in the cache.
  *
  * Unless `filters.refetchType` is `'none'`, matching queries are then refetched via
  * {@link QueryClient#refetchQueries}, using `filters.refetchType` if set, otherwise
  * `filters.type`, otherwise `'active'`.
  * @param filters - The filters that select which queries to invalidate, plus `refetchType` to
  * control which of them to refetch afterwards. Without filters, every query is invalidated.
  * @param options - Passed to {@link QueryClient#refetchQueries}, e.g. `cancelRefetch` and
  * `throwOnError`.
  * @returns A promise that resolves once the refetch settles, or immediately if `refetchType` is
  * `'none'`.
  * @example
  * ```ts
  * await queryClient.invalidateQueries({ queryKey: ['posts'], refetchType: 'active' })
  * ```
  */
  invalidateQueries(e, t = {}) {
    return Ee.batch(() => (k(this, ve).findAll(e).forEach((n) => {
      n.invalidate();
    }), (e == null ? void 0 : e.refetchType) === "none" ? Promise.resolve() : this.refetchQueries({
      ...e,
      type: (e == null ? void 0 : e.refetchType) ?? (e == null ? void 0 : e.type) ?? "active"
    }, t)));
  }
  /**
  * Refetches queries matching the given filters, regardless of whether they are stale. Without
  * filters, every query in the cache is refetched. Queries that are disabled, or static (only
  * have observers with a static `staleTime`), are never refetched.
  *
  * By default (`cancelRefetch: true`), a currently running fetch is cancelled before the new
  * one starts. The returned promise does not reject on individual query failures unless
  * `throwOnError` is `true`.
  *
  * Initially paused fetches do not delay the returned promise. Their later errors are handled
  * even when `throwOnError` is `true`.
  * @param filters - The filters that select which queries to refetch. Without filters, every query
  * in the cache is included.
  * @param options - Set `cancelRefetch` to `false` to keep a running fetch instead of cancelling
  * it, and `throwOnError` to `true` to reject when a refetch that was not initially paused fails.
  * @returns A promise that resolves once all matching refetches that were not initially paused
  * have settled.
  * @example
  * ```ts
  * // refetch all active queries partially matching a query key:
  * await queryClient.refetchQueries({ queryKey: ['posts'], type: 'active' })
  * ```
  */
  refetchQueries(e, t = {}) {
    const n = {
      ...t,
      cancelRefetch: t.cancelRefetch ?? !0
    }, r = Ee.batch(() => k(this, ve).findAll(e).filter((i) => !i.isDisabled() && !i.isStatic()).map((i) => {
      let o = i.fetch(void 0, n);
      const a = i.state.fetchStatus === "paused";
      return (!n.throwOnError || a) && (o = o.catch(qe)), a ? Promise.resolve() : o;
    }));
    return Promise.all(r).then(qe);
  }
  /**
  * Asynchronous method to fetch and cache a query, resolving with the data or throwing with
  * the error.
  *
  * If the query already exists in the cache and its data is not stale (per the given
  * `staleTime`), the cached data is returned without fetching. Otherwise, the query is fetched
  * and the promise resolves once the fetch settles. If a `select` function is provided, it is
  * applied to the data in both cases (cached or freshly fetched) before it is returned.
  *
  * Unlike a reactive observer, retries are disabled by default here (`retry: false`) unless
  * explicitly configured, since there is no component to catch a thrown error and retry through
  * re-render.
  *
  * The accepted options are `QueryObserverOptions` minus the fields that only make sense for a
  * reactive observer — `enabled`, `refetchInterval`, `refetchIntervalInBackground`,
  * `refetchOnWindowFocus`, `refetchOnReconnect`, `refetchOnMount`, `retryOnMount`,
  * `notifyOnChangeProps`, `throwOnError`, `suspense`, and `placeholderData` are not part of this
  * method's options.
  *
  * This method replaces the deprecated `fetchQuery`, and — combined with
  * `{ staleTime: 'static' }` — the deprecated `ensureQueryData`.
  * @param options - The query options, including the `queryKey` and the `queryFn` used if the
  * query needs to fetch.
  * @returns A promise that resolves to the data, or to the result of `select` if provided. It
  * rejects with the error from the fetch or from `select`.
  * @example
  * ```ts
  * try {
  *   const data = await queryClient.query({ queryKey, queryFn, staleTime: 10000 })
  * } catch (error) {
  *   console.log(error)
  * }
  * ```
  */
  async query(e) {
    const t = this.defaultQueryOptions(e);
    t.retry === void 0 && (t.retry = !1);
    const n = k(this, ve).build(this, t), r = n.isStaleByTime(be(t.staleTime, n)) ? await n.fetch(t) : n.state.data, i = t.select;
    return i ? i(r) : r;
  }
  /**
  * Fetches and caches a query, or returns its cached data if it isn't stale. Unlike in observers,
  * the fetch isn't retried unless `retry` is set.
  * @param options - The query options, including the `queryKey` and the `queryFn` used if the
  * query needs to fetch.
  * @returns A promise that resolves to the cached or fetched data, or rejects with the fetch
  * error.
  * @deprecated Use queryClient.query(options) instead. This method will be removed in the next major version.
  */
  fetchQuery(e) {
    const t = this.defaultQueryOptions(e);
    t.retry === void 0 && (t.retry = !1);
    const n = k(this, ve).build(this, t);
    return n.isStaleByTime(be(t.staleTime, n)) ? n.fetch(t) : Promise.resolve(n.state.data);
  }
  /**
  * Fetches and caches a query like {@link QueryClient#fetchQuery}, but ignores the result and any
  * error.
  * @param options - The query options, including the `queryKey` and the `queryFn` used if the
  * query needs to fetch.
  * @returns A promise that resolves once the fetch settles. It never rejects.
  * @deprecated Use queryClient.query(options) instead. You can swallow errors with `.catch(noop)`. This method will be removed in the next major version.
  */
  prefetchQuery(e) {
    return this.fetchQuery(e).then(qe).catch(qe);
  }
  /**
  * Asynchronous method to fetch and cache an infinite query, resolving with an
  * {@link InfiniteData} object or throwing with the error.
  *
  * Requires `initialPageParam` and `getNextPageParam`. Use `pages` to specify how many
  * pages to fetch. If you omit `pages`, the client fetches up to the number of cached
  * pages, or one page if the cache has no pages.
  *
  * This method replaces the deprecated `fetchInfiniteQuery`, and — combined with
  * `{ staleTime: 'static' }` — the deprecated `ensureInfiniteQueryData`.
  * @param options - The query to fetch and the options that control which pages to fetch.
  * @returns A promise that resolves to the {@link InfiniteData}, or to the result of `select` if
  * provided. It rejects with the error from the fetch or from `select`.
  * @example
  * ```ts
  * try {
  *   const data = await queryClient.infiniteQuery({
  *     queryKey,
  *     queryFn,
  *     initialPageParam: 0,
  *     getNextPageParam: (lastPage) => lastPage.nextCursor,
  *   })
  *   console.log(data.pages)
  * } catch (error) {
  *   console.log(error)
  * }
  * ```
  */
  infiniteQuery(e) {
    return e._type = "infinite", this.query(e);
  }
  /**
  * Fetches and caches an infinite query, or returns its cached data if it isn't stale.
  * @param options - The infinite query options, including `initialPageParam` and `getNextPageParam`.
  * @returns A promise that resolves to the cached or fetched {@link InfiniteData}, or rejects with
  * the fetch error.
  * @deprecated Use queryClient.infiniteQuery(options) instead. This method will be removed in the next major version.
  */
  fetchInfiniteQuery(e) {
    return e._type = "infinite", this.fetchQuery(e);
  }
  /**
  * Fetches and caches an infinite query like {@link QueryClient#fetchInfiniteQuery}, but ignores
  * the result and any error.
  * @param options - The infinite query options, including `initialPageParam` and `getNextPageParam`.
  * @returns A promise that resolves once the fetch settles. It never rejects.
  * @deprecated Use queryClient.infiniteQuery(options) instead. You can swallow errors with `.catch(noop)`. This method will be removed in the next major version.
  */
  prefetchInfiniteQuery(e) {
    return this.fetchInfiniteQuery(e).then(qe).catch(qe);
  }
  /**
  * Returns the cached data of an infinite query, or fetches it if there is none. With
  * `revalidateIfStale`, stale cached data is also refetched in the background.
  * @param options - The infinite query options, including `initialPageParam` and `getNextPageParam`.
  * @returns A promise that resolves to the cached {@link InfiniteData}, or to the fetched data if
  * nothing was cached yet.
  * @deprecated Use queryClient.infiniteQuery({ ...options, staleTime: 'static' }) instead. This method will be removed in the next major version.
  */
  ensureInfiniteQueryData(e) {
    return e._type = "infinite", this.ensureQueryData(e);
  }
  /**
  * Resumes mutations that were paused because there was no network connection. Does nothing
  * (resolving immediately) if the client is currently offline.
  * @returns A promise that resolves once the resumed mutations have settled.
  * @example
  * ```ts
  * import { QueryClient } from '@tanstack/query-core'
  *
  * const queryClient = new QueryClient()
  * await queryClient.resumePausedMutations()
  * ```
  */
  resumePausedMutations() {
    return pi.isOnline() ? k(this, Zt).resumePausedMutations() : Promise.resolve();
  }
  /**
  * Returns the query cache this client is connected to.
  * @returns The {@link QueryCache} instance.
  * @example
  * ```ts
  * import { QueryClient } from '@tanstack/query-core'
  *
  * const queryClient = new QueryClient()
  * const queryCache = queryClient.getQueryCache()
  * const queries = queryCache.findAll({ queryKey: ['posts'] })
  * ```
  */
  getQueryCache() {
    return k(this, ve);
  }
  /**
  * Returns the mutation cache this client is connected to.
  * @returns The {@link MutationCache} instance.
  * @example
  * ```ts
  * import { QueryClient } from '@tanstack/query-core'
  *
  * const queryClient = new QueryClient()
  * const mutationCache = queryClient.getMutationCache()
  * const mutations = mutationCache.findAll({ status: 'pending' })
  * ```
  */
  getMutationCache() {
    return k(this, Zt);
  }
  /**
  * Returns the default options that were set when creating the client, or via
  * {@link QueryClient#setDefaultOptions}.
  * @returns The client's current default options.
  * @example
  * ```ts
  * import { QueryClient } from '@tanstack/query-core'
  *
  * const queryClient = new QueryClient()
  * const defaultOptions = queryClient.getDefaultOptions()
  * ```
  */
  getDefaultOptions() {
    return k(this, en);
  }
  /**
  * Dynamically sets the default options for this client, overwriting any previously defined
  * default options.
  * @param options - The new default options for queries and mutations.
  * @see {@link QueryClient#getDefaultOptions}
  * @example
  * ```ts
  * import { QueryClient } from '@tanstack/query-core'
  *
  * const queryClient = new QueryClient()
  * queryClient.setDefaultOptions({
  *   queries: {
  *     staleTime: Infinity,
  *   },
  * })
  * ```
  */
  setDefaultOptions(e) {
    j(this, en, e);
  }
  /**
  * Sets default options for queries whose query key partially matches the given `queryKey`.
  *
  * If several registered query defaults match a given query key, they are merged together in
  * registration order by {@link QueryClient#getQueryDefaults}, so register defaults from the
  * most generic key to the least generic one — more specific defaults should be registered
  * after more generic ones so they take precedence.
  * @param queryKey - The query key that query keys are partially matched against.
  * @param options - The default options applied to matching queries.
  * @example
  * ```ts
  * queryClient.setQueryDefaults(['posts'], { queryFn: fetchPosts })
  *
  * await queryClient.query({ queryKey: ['posts'] })
  * ```
  */
  setQueryDefaults(e, t) {
    k(this, Hn).set(Sn(e), {
      queryKey: e,
      defaultOptions: t
    });
  }
  /**
  * Returns the default options registered for queries whose query key partially matches the
  * given `queryKey`, via {@link QueryClient#setQueryDefaults}. If multiple registered defaults
  * match, they are merged together in registration order.
  * @param queryKey - The query key to look up registered defaults for.
  * @returns The merged default options of every registration that matches, or an empty object if
  * none match.
  * @example
  * ```ts
  * const defaultOptions = queryClient.getQueryDefaults(['posts'])
  * ```
  */
  getQueryDefaults(e) {
    const t = [...k(this, Hn).values()], n = {};
    return t.forEach((r) => {
      Yn(e, r.queryKey) && Object.assign(n, r.defaultOptions);
    }), n;
  }
  /**
  * Sets default options for mutations whose mutation key partially matches the given
  * `mutationKey`. As with {@link QueryClient#setQueryDefaults}, the order of registration
  * matters when several registered defaults match the same mutation key.
  * @param mutationKey - The mutation key that mutation keys are partially matched against.
  * @param options - The default options applied to matching mutations.
  * @see {@link QueryClient#getMutationDefaults}
  * @example
  * ```ts
  * queryClient.setMutationDefaults(['addPost'], { mutationFn: addPost })
  * ```
  */
  setMutationDefaults(e, t) {
    k(this, Qn).set(Sn(e), {
      mutationKey: e,
      defaultOptions: t
    });
  }
  /**
  * Returns the default options registered for mutations whose mutation key partially matches
  * the given `mutationKey`, via {@link QueryClient#setMutationDefaults}. If multiple registered
  * defaults match, they are merged together in registration order.
  * @param mutationKey - The mutation key to look up registered defaults for.
  * @returns The merged default options of every registration that matches, or an empty object if
  * none match.
  * @example
  * ```ts
  * const defaultOptions = queryClient.getMutationDefaults(['addPost'])
  * ```
  */
  getMutationDefaults(e) {
    const t = [...k(this, Qn).values()], n = {};
    return t.forEach((r) => {
      Yn(e, r.mutationKey) && Object.assign(n, r.defaultOptions);
    }), n;
  }
  /**
  * Called by framework adapters (e.g. inside `useQuery`) to resolve the options passed by the
  * caller into their final, defaulted form: merging the client's own `defaultOptions.queries`,
  * then `queryClient.setQueryDefaults` for the given `queryKey`, then the caller's options on
  * top. A no-op if the options are already defaulted (`_defaulted: true`).
  * @param options - The query options passed by the caller.
  * @returns The defaulted options, with `queryHash` and dependent defaults (e.g.
  * `refetchOnReconnect`) filled in.
  */
  defaultQueryOptions(e) {
    if (e._defaulted) return e;
    const t = {
      ...k(this, en).queries,
      ...this.getQueryDefaults(e.queryKey),
      ...e,
      _defaulted: !0
    };
    return t.queryHash || (t.queryHash = Yo(t.queryKey, t)), t.refetchOnReconnect === void 0 && (t.refetchOnReconnect = t.networkMode !== "always"), t.throwOnError === void 0 && (t.throwOnError = !!t.suspense), !t.networkMode && t.persister && (t.networkMode = "offlineFirst"), t.queryFn === Xo && (t.enabled = !1), t;
  }
  /**
  * The mutation counterpart of {@link QueryClient#defaultQueryOptions}. Called by framework
  * adapters (e.g. inside `useMutation`) to merge the client's `defaultOptions.mutations`, then
  * `queryClient.setMutationDefaults` for the given `mutationKey`, then the caller's options on
  * top. A no-op if the options are already defaulted (`_defaulted: true`).
  * @param options - The mutation options passed by the caller.
  * @returns The defaulted options.
  */
  defaultMutationOptions(e) {
    return e != null && e._defaulted ? e : {
      ...k(this, en).mutations,
      ...(e == null ? void 0 : e.mutationKey) && this.getMutationDefaults(e.mutationKey),
      ...e,
      _defaulted: !0
    };
  }
  /**
  * Clears both the query cache and the mutation cache this client is connected to.
  * This clears their garbage collection timers and cancels in-flight query fetches.
  * Running mutations continue to execute.
  * @example
  * ```ts
  * import { QueryClient } from '@tanstack/query-core'
  *
  * const queryClient = new QueryClient()
  * queryClient.clear()
  * ```
  */
  clear() {
    k(this, ve).clear(), k(this, Zt).clear();
  }
}, ve = new WeakMap(), Zt = new WeakMap(), en = new WeakMap(), Hn = new WeakMap(), Qn = new WeakMap(), tn = new WeakMap(), Vn = new WeakMap(), Kn = new WeakMap(), Tl);
const Rd = (e, t, n) => {
  const r = (n == null ? void 0 : n.state.status) === "error" && typeof e.throwOnError == "function" ? Go(e.throwOnError, [n.state.error, n]) : e.throwOnError;
  (e.suspense || r) && (t.isReset() || (e.retryOnMount = !1));
}, zd = (e) => {
  Ie.useEffect(() => {
    e.clearReset();
  }, [e]);
}, Od = ({ result: e, errorResetBoundary: t, throwOnError: n, query: r, suspense: i }) => e.isError && !t.isReset() && !e.isFetching && r && (i && e.data === void 0 || Go(n, [e.error, r])), Ld = (e) => {
  if (e.suspense) {
    const n = (i) => i === "static" ? i : Math.max(i ?? 1e3, 1e3), r = e.staleTime;
    e.staleTime = typeof r == "function" ? (...i) => n(r(...i)) : n(r), typeof e.gcTime == "number" && (e.gcTime = Math.max(e.gcTime, 1e3));
  }
}, Md = (e, t) => (e == null ? void 0 : e.suspense) && t.isPending, Fd = (e, t, n) => t.fetchOptimistic(e).catch(() => {
  n.clearReset();
});
function jd(e, t, n) {
  const r = od(), i = ud(), o = tt(), a = o.defaultQueryOptions(e), s = o.getQueryCache().get(a.queryHash), l = e.subscribed !== !1;
  a._optimisticResults = r ? "isRestoring" : l ? "optimistic" : void 0, Ld(a), Rd(a, i, s), zd(i);
  const [u] = Ie.useState(() => new t(o, a)), d = u.getOptimisticResult(a);
  Ie.useEffect(() => {
    u.setOptions(a);
  }, [a, u]);
  const c = !r && l;
  if (Ie.useSyncExternalStore(Ie.useCallback((h) => {
    const p = c ? u.subscribe(Ee.batchCalls(h)) : qe;
    return u.updateResult(), p;
  }, [u, c]), () => u.getCurrentResult(), () => u.getCurrentResult()), Md(a, d)) throw Fd(a, u, i);
  if (Od({
    result: d,
    errorResetBoundary: i,
    throwOnError: a.throwOnError,
    query: s,
    suspense: a.suspense
  })) throw d.error;
  return a.notifyOnChangeProps ? d : u.trackResult(d);
}
function lt(e, t) {
  return jd(e, Ed);
}
function Ke(e, t) {
  const n = tt(), [r] = Ie.useState(() => new Td(n, e));
  Ie.useEffect(() => {
    r.setOptions(e);
  }, [r, e]);
  const i = Ie.useSyncExternalStore(Ie.useCallback((a) => r.subscribe(Ee.batchCalls(a)), [r]), () => r.getCurrentResult(), () => r.getCurrentResult()), o = Ie.useCallback((...a) => {
    r.mutate(a[0], a[1]).catch(qe);
  }, [r]);
  if (i.error && Go(r.options.throwOnError, [i.error])) throw i.error;
  return {
    ...i,
    mutate: o,
    mutateAsync: i.mutate
  };
}
function $d() {
  for (var e = arguments.length, t = new Array(e), n = 0; n < e; n++)
    t[n] = arguments[n];
  return ee(
    () => (r) => {
      t.forEach((i) => i(r));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    t
  );
}
const Ei = typeof window < "u" && typeof window.document < "u" && typeof window.document.createElement < "u";
function Gn(e) {
  const t = Object.prototype.toString.call(e);
  return t === "[object Window]" || // In Electron context the Window object serializes to [object global]
  t === "[object global]";
}
function ta(e) {
  return "nodeType" in e;
}
function We(e) {
  var t, n;
  return e ? Gn(e) ? e : ta(e) && (t = (n = e.ownerDocument) == null ? void 0 : n.defaultView) != null ? t : window : window;
}
function na(e) {
  const {
    Document: t
  } = We(e);
  return e instanceof t;
}
function Mr(e) {
  return Gn(e) ? !1 : e instanceof We(e).HTMLElement;
}
function Wl(e) {
  return e instanceof We(e).SVGElement;
}
function Jn(e) {
  return e ? Gn(e) ? e.document : ta(e) ? na(e) ? e : Mr(e) || Wl(e) ? e.ownerDocument : document : document : document;
}
const Ct = Ei ? Rc : oe;
function ra(e) {
  const t = le(e);
  return Ct(() => {
    t.current = e;
  }), Me(function() {
    for (var n = arguments.length, r = new Array(n), i = 0; i < n; i++)
      r[i] = arguments[i];
    return t.current == null ? void 0 : t.current(...r);
  }, []);
}
function Bd() {
  const e = le(null), t = Me((r, i) => {
    e.current = setInterval(r, i);
  }, []), n = Me(() => {
    e.current !== null && (clearInterval(e.current), e.current = null);
  }, []);
  return [t, n];
}
function Sr(e, t) {
  t === void 0 && (t = [e]);
  const n = le(e);
  return Ct(() => {
    n.current !== e && (n.current = e);
  }, t), n;
}
function Fr(e, t) {
  const n = le();
  return ee(
    () => {
      const r = e(n.current);
      return n.current = r, r;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [...t]
  );
}
function hi(e) {
  const t = ra(e), n = le(null), r = Me(
    (i) => {
      i !== n.current && (t == null || t(i, n.current)), n.current = i;
    },
    //eslint-disable-next-line
    []
  );
  return [n, r];
}
function _o(e) {
  const t = le();
  return oe(() => {
    t.current = e;
  }, [e]), t.current;
}
let Ui = {};
function jr(e, t) {
  return ee(() => {
    if (t)
      return t;
    const n = Ui[e] == null ? 0 : Ui[e] + 1;
    return Ui[e] = n, e + "-" + n;
  }, [e, t]);
}
function Yl(e) {
  return function(t) {
    for (var n = arguments.length, r = new Array(n > 1 ? n - 1 : 0), i = 1; i < n; i++)
      r[i - 1] = arguments[i];
    return r.reduce((o, a) => {
      const s = Object.entries(a);
      for (const [l, u] of s) {
        const d = o[l];
        d != null && (o[l] = d + e * u);
      }
      return o;
    }, {
      ...t
    });
  };
}
const Rn = /* @__PURE__ */ Yl(1), fi = /* @__PURE__ */ Yl(-1);
function qd(e) {
  return "clientX" in e && "clientY" in e;
}
function ia(e) {
  if (!e)
    return !1;
  const {
    KeyboardEvent: t
  } = We(e.target);
  return t && e instanceof t;
}
function Ud(e) {
  if (!e)
    return !1;
  const {
    TouchEvent: t
  } = We(e.target);
  return t && e instanceof t;
}
function Eo(e) {
  if (Ud(e)) {
    if (e.touches && e.touches.length) {
      const {
        clientX: t,
        clientY: n
      } = e.touches[0];
      return {
        x: t,
        y: n
      };
    } else if (e.changedTouches && e.changedTouches.length) {
      const {
        clientX: t,
        clientY: n
      } = e.changedTouches[0];
      return {
        x: t,
        y: n
      };
    }
  }
  return qd(e) ? {
    x: e.clientX,
    y: e.clientY
  } : null;
}
const _r = /* @__PURE__ */ Object.freeze({
  Translate: {
    toString(e) {
      if (!e)
        return;
      const {
        x: t,
        y: n
      } = e;
      return "translate3d(" + (t ? Math.round(t) : 0) + "px, " + (n ? Math.round(n) : 0) + "px, 0)";
    }
  },
  Scale: {
    toString(e) {
      if (!e)
        return;
      const {
        scaleX: t,
        scaleY: n
      } = e;
      return "scaleX(" + t + ") scaleY(" + n + ")";
    }
  },
  Transform: {
    toString(e) {
      if (e)
        return [_r.Translate.toString(e), _r.Scale.toString(e)].join(" ");
    }
  },
  Transition: {
    toString(e) {
      let {
        property: t,
        duration: n,
        easing: r
      } = e;
      return t + " " + n + "ms " + r;
    }
  }
}), Va = "a,frame,iframe,input:not([type=hidden]):not(:disabled),select:not(:disabled),textarea:not(:disabled),button:not(:disabled),*[tabindex]";
function Hd(e) {
  return e.matches(Va) ? e : e.querySelector(Va);
}
const Qd = {
  display: "none"
};
function Vd(e) {
  let {
    id: t,
    value: n
  } = e;
  return Ve.createElement("div", {
    id: t,
    style: Qd
  }, n);
}
function Kd(e) {
  let {
    id: t,
    announcement: n,
    ariaLiveType: r = "assertive"
  } = e;
  const i = {
    position: "fixed",
    top: 0,
    left: 0,
    width: 1,
    height: 1,
    margin: -1,
    border: 0,
    padding: 0,
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
    clipPath: "inset(100%)",
    whiteSpace: "nowrap"
  };
  return Ve.createElement("div", {
    id: t,
    style: i,
    role: "status",
    "aria-live": r,
    "aria-atomic": !0
  }, n);
}
function Wd() {
  const [e, t] = U("");
  return {
    announce: Me((r) => {
      r != null && t(r);
    }, []),
    announcement: e
  };
}
const Xl = /* @__PURE__ */ Lr(null);
function Yd(e) {
  const t = kn(Xl);
  oe(() => {
    if (!t)
      throw new Error("useDndMonitor must be used within a children of <DndContext>");
    return t(e);
  }, [e, t]);
}
function Xd() {
  const [e] = U(() => /* @__PURE__ */ new Set()), t = Me((r) => (e.add(r), () => e.delete(r)), [e]);
  return [Me((r) => {
    let {
      type: i,
      event: o
    } = r;
    e.forEach((a) => {
      var s;
      return (s = a[i]) == null ? void 0 : s.call(a, o);
    });
  }, [e]), t];
}
const Gd = {
  draggable: `
    To pick up a draggable item, press the space bar.
    While dragging, use the arrow keys to move the item.
    Press space again to drop the item in its new position, or press escape to cancel.
  `
}, Jd = {
  onDragStart(e) {
    let {
      active: t
    } = e;
    return "Picked up draggable item " + t.id + ".";
  },
  onDragOver(e) {
    let {
      active: t,
      over: n
    } = e;
    return n ? "Draggable item " + t.id + " was moved over droppable area " + n.id + "." : "Draggable item " + t.id + " is no longer over a droppable area.";
  },
  onDragEnd(e) {
    let {
      active: t,
      over: n
    } = e;
    return n ? "Draggable item " + t.id + " was dropped over droppable area " + n.id : "Draggable item " + t.id + " was dropped.";
  },
  onDragCancel(e) {
    let {
      active: t
    } = e;
    return "Dragging was cancelled. Draggable item " + t.id + " was dropped.";
  }
};
function Zd(e) {
  let {
    announcements: t = Jd,
    container: n,
    hiddenTextDescribedById: r,
    screenReaderInstructions: i = Gd
  } = e;
  const {
    announce: o,
    announcement: a
  } = Wd(), s = jr("DndLiveRegion"), [l, u] = U(!1);
  if (oe(() => {
    u(!0);
  }, []), Yd(ee(() => ({
    onDragStart(c) {
      let {
        active: h
      } = c;
      o(t.onDragStart({
        active: h
      }));
    },
    onDragMove(c) {
      let {
        active: h,
        over: p
      } = c;
      t.onDragMove && o(t.onDragMove({
        active: h,
        over: p
      }));
    },
    onDragOver(c) {
      let {
        active: h,
        over: p
      } = c;
      o(t.onDragOver({
        active: h,
        over: p
      }));
    },
    onDragEnd(c) {
      let {
        active: h,
        over: p
      } = c;
      o(t.onDragEnd({
        active: h,
        over: p
      }));
    },
    onDragCancel(c) {
      let {
        active: h,
        over: p
      } = c;
      o(t.onDragCancel({
        active: h,
        over: p
      }));
    }
  }), [o, t])), !l)
    return null;
  const d = Ve.createElement(Ve.Fragment, null, Ve.createElement(Vd, {
    id: r,
    value: i.draggable
  }), Ve.createElement(Kd, {
    id: s,
    announcement: a
  }));
  return n ? Lc(d, n) : d;
}
var _e;
(function(e) {
  e.DragStart = "dragStart", e.DragMove = "dragMove", e.DragEnd = "dragEnd", e.DragCancel = "dragCancel", e.DragOver = "dragOver", e.RegisterDroppable = "registerDroppable", e.SetDroppableDisabled = "setDroppableDisabled", e.UnregisterDroppable = "unregisterDroppable";
})(_e || (_e = {}));
function gi() {
}
function ep(e, t) {
  return ee(
    () => ({
      sensor: e,
      options: t ?? {}
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [e, t]
  );
}
function tp() {
  for (var e = arguments.length, t = new Array(e), n = 0; n < e; n++)
    t[n] = arguments[n];
  return ee(
    () => [...t].filter((r) => r != null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [...t]
  );
}
const gt = /* @__PURE__ */ Object.freeze({
  x: 0,
  y: 0
});
function np(e, t) {
  return Math.sqrt(Math.pow(e.x - t.x, 2) + Math.pow(e.y - t.y, 2));
}
function rp(e, t) {
  let {
    data: {
      value: n
    }
  } = e, {
    data: {
      value: r
    }
  } = t;
  return n - r;
}
function ip(e, t) {
  let {
    data: {
      value: n
    }
  } = e, {
    data: {
      value: r
    }
  } = t;
  return r - n;
}
function op(e, t) {
  if (!e || e.length === 0)
    return null;
  const [n] = e;
  return n[t];
}
function Ka(e, t, n) {
  return t === void 0 && (t = e.left), n === void 0 && (n = e.top), {
    x: t + e.width * 0.5,
    y: n + e.height * 0.5
  };
}
const ap = (e) => {
  let {
    collisionRect: t,
    droppableRects: n,
    droppableContainers: r
  } = e;
  const i = Ka(t, t.left, t.top), o = [];
  for (const a of r) {
    const {
      id: s
    } = a, l = n.get(s);
    if (l) {
      const u = np(Ka(l), i);
      o.push({
        id: s,
        data: {
          droppableContainer: a,
          value: u
        }
      });
    }
  }
  return o.sort(rp);
};
function sp(e, t) {
  const n = Math.max(t.top, e.top), r = Math.max(t.left, e.left), i = Math.min(t.left + t.width, e.left + e.width), o = Math.min(t.top + t.height, e.top + e.height), a = i - r, s = o - n;
  if (r < i && n < o) {
    const l = t.width * t.height, u = e.width * e.height, d = a * s, c = d / (l + u - d);
    return Number(c.toFixed(4));
  }
  return 0;
}
const lp = (e) => {
  let {
    collisionRect: t,
    droppableRects: n,
    droppableContainers: r
  } = e;
  const i = [];
  for (const o of r) {
    const {
      id: a
    } = o, s = n.get(a);
    if (s) {
      const l = sp(s, t);
      l > 0 && i.push({
        id: a,
        data: {
          droppableContainer: o,
          value: l
        }
      });
    }
  }
  return i.sort(ip);
};
function up(e, t, n) {
  return {
    ...e,
    scaleX: t && n ? t.width / n.width : 1,
    scaleY: t && n ? t.height / n.height : 1
  };
}
function Gl(e, t) {
  return e && t ? {
    x: e.left - t.left,
    y: e.top - t.top
  } : gt;
}
function cp(e) {
  return function(n) {
    for (var r = arguments.length, i = new Array(r > 1 ? r - 1 : 0), o = 1; o < r; o++)
      i[o - 1] = arguments[o];
    return i.reduce((a, s) => ({
      ...a,
      top: a.top + e * s.y,
      bottom: a.bottom + e * s.y,
      left: a.left + e * s.x,
      right: a.right + e * s.x
    }), {
      ...n
    });
  };
}
const dp = /* @__PURE__ */ cp(1);
function pp(e) {
  if (e.startsWith("matrix3d(")) {
    const t = e.slice(9, -1).split(/, /);
    return {
      x: +t[12],
      y: +t[13],
      scaleX: +t[0],
      scaleY: +t[5]
    };
  } else if (e.startsWith("matrix(")) {
    const t = e.slice(7, -1).split(/, /);
    return {
      x: +t[4],
      y: +t[5],
      scaleX: +t[0],
      scaleY: +t[3]
    };
  }
  return null;
}
function hp(e, t, n) {
  const r = pp(t);
  if (!r)
    return e;
  const {
    scaleX: i,
    scaleY: o,
    x: a,
    y: s
  } = r, l = e.left - a - (1 - i) * parseFloat(n), u = e.top - s - (1 - o) * parseFloat(n.slice(n.indexOf(" ") + 1)), d = i ? e.width / i : e.width, c = o ? e.height / o : e.height;
  return {
    width: d,
    height: c,
    top: u,
    right: l + d,
    bottom: u + c,
    left: l
  };
}
const fp = {
  ignoreTransform: !1
};
function Zn(e, t) {
  t === void 0 && (t = fp);
  let n = e.getBoundingClientRect();
  if (t.ignoreTransform) {
    const {
      transform: u,
      transformOrigin: d
    } = We(e).getComputedStyle(e);
    u && (n = hp(n, u, d));
  }
  const {
    top: r,
    left: i,
    width: o,
    height: a,
    bottom: s,
    right: l
  } = n;
  return {
    top: r,
    left: i,
    width: o,
    height: a,
    bottom: s,
    right: l
  };
}
function Wa(e) {
  return Zn(e, {
    ignoreTransform: !0
  });
}
function gp(e) {
  const t = e.innerWidth, n = e.innerHeight;
  return {
    top: 0,
    left: 0,
    right: t,
    bottom: n,
    width: t,
    height: n
  };
}
function mp(e, t) {
  return t === void 0 && (t = We(e).getComputedStyle(e)), t.position === "fixed";
}
function bp(e, t) {
  t === void 0 && (t = We(e).getComputedStyle(e));
  const n = /(auto|scroll|overlay)/;
  return ["overflow", "overflowX", "overflowY"].some((i) => {
    const o = t[i];
    return typeof o == "string" ? n.test(o) : !1;
  });
}
function oa(e, t) {
  const n = [];
  function r(i) {
    if (t != null && n.length >= t || !i)
      return n;
    if (na(i) && i.scrollingElement != null && !n.includes(i.scrollingElement))
      return n.push(i.scrollingElement), n;
    if (!Mr(i) || Wl(i) || n.includes(i))
      return n;
    const o = We(e).getComputedStyle(i);
    return i !== e && bp(i, o) && n.push(i), mp(i, o) ? n : r(i.parentNode);
  }
  return e ? r(e) : n;
}
function Jl(e) {
  const [t] = oa(e, 1);
  return t ?? null;
}
function Hi(e) {
  return !Ei || !e ? null : Gn(e) ? e : ta(e) ? na(e) || e === Jn(e).scrollingElement ? window : Mr(e) ? e : null : null;
}
function Zl(e) {
  return Gn(e) ? e.scrollX : e.scrollLeft;
}
function eu(e) {
  return Gn(e) ? e.scrollY : e.scrollTop;
}
function Do(e) {
  return {
    x: Zl(e),
    y: eu(e)
  };
}
var Ne;
(function(e) {
  e[e.Forward = 1] = "Forward", e[e.Backward = -1] = "Backward";
})(Ne || (Ne = {}));
function tu(e) {
  return !Ei || !e ? !1 : e === document.scrollingElement;
}
function nu(e) {
  const t = {
    x: 0,
    y: 0
  }, n = tu(e) ? {
    height: window.innerHeight,
    width: window.innerWidth
  } : {
    height: e.clientHeight,
    width: e.clientWidth
  }, r = {
    x: e.scrollWidth - n.width,
    y: e.scrollHeight - n.height
  }, i = e.scrollTop <= t.y, o = e.scrollLeft <= t.x, a = e.scrollTop >= r.y, s = e.scrollLeft >= r.x;
  return {
    isTop: i,
    isLeft: o,
    isBottom: a,
    isRight: s,
    maxScroll: r,
    minScroll: t
  };
}
const yp = {
  x: 0.2,
  y: 0.2
};
function xp(e, t, n, r, i) {
  let {
    top: o,
    left: a,
    right: s,
    bottom: l
  } = n;
  r === void 0 && (r = 10), i === void 0 && (i = yp);
  const {
    isTop: u,
    isBottom: d,
    isLeft: c,
    isRight: h
  } = nu(e), p = {
    x: 0,
    y: 0
  }, g = {
    x: 0,
    y: 0
  }, y = {
    height: t.height * i.y,
    width: t.width * i.x
  };
  return !u && o <= t.top + y.height ? (p.y = Ne.Backward, g.y = r * Math.abs((t.top + y.height - o) / y.height)) : !d && l >= t.bottom - y.height && (p.y = Ne.Forward, g.y = r * Math.abs((t.bottom - y.height - l) / y.height)), !h && s >= t.right - y.width ? (p.x = Ne.Forward, g.x = r * Math.abs((t.right - y.width - s) / y.width)) : !c && a <= t.left + y.width && (p.x = Ne.Backward, g.x = r * Math.abs((t.left + y.width - a) / y.width)), {
    direction: p,
    speed: g
  };
}
function wp(e) {
  if (e === document.scrollingElement) {
    const {
      innerWidth: o,
      innerHeight: a
    } = window;
    return {
      top: 0,
      left: 0,
      right: o,
      bottom: a,
      width: o,
      height: a
    };
  }
  const {
    top: t,
    left: n,
    right: r,
    bottom: i
  } = e.getBoundingClientRect();
  return {
    top: t,
    left: n,
    right: r,
    bottom: i,
    width: e.clientWidth,
    height: e.clientHeight
  };
}
function ru(e) {
  return e.reduce((t, n) => Rn(t, Do(n)), gt);
}
function vp(e) {
  return e.reduce((t, n) => t + Zl(n), 0);
}
function kp(e) {
  return e.reduce((t, n) => t + eu(n), 0);
}
function Cp(e, t) {
  if (t === void 0 && (t = Zn), !e)
    return;
  const {
    top: n,
    left: r,
    bottom: i,
    right: o
  } = t(e);
  Jl(e) && (i <= 0 || o <= 0 || n >= window.innerHeight || r >= window.innerWidth) && e.scrollIntoView({
    block: "center",
    inline: "center"
  });
}
const Sp = [["x", ["left", "right"], vp], ["y", ["top", "bottom"], kp]];
class aa {
  constructor(t, n) {
    this.rect = void 0, this.width = void 0, this.height = void 0, this.top = void 0, this.bottom = void 0, this.right = void 0, this.left = void 0;
    const r = oa(n), i = ru(r);
    this.rect = {
      ...t
    }, this.width = t.width, this.height = t.height;
    for (const [o, a, s] of Sp)
      for (const l of a)
        Object.defineProperty(this, l, {
          get: () => {
            const u = s(r), d = i[o] - u;
            return this.rect[l] + d;
          },
          enumerable: !0
        });
    Object.defineProperty(this, "rect", {
      enumerable: !1
    });
  }
}
class mr {
  constructor(t) {
    this.target = void 0, this.listeners = [], this.removeAll = () => {
      this.listeners.forEach((n) => {
        var r;
        return (r = this.target) == null ? void 0 : r.removeEventListener(...n);
      });
    }, this.target = t;
  }
  add(t, n, r) {
    var i;
    (i = this.target) == null || i.addEventListener(t, n, r), this.listeners.push([t, n, r]);
  }
}
function _p(e) {
  const {
    EventTarget: t
  } = We(e);
  return e instanceof t ? e : Jn(e);
}
function Qi(e, t) {
  const n = Math.abs(e.x), r = Math.abs(e.y);
  return typeof t == "number" ? Math.sqrt(n ** 2 + r ** 2) > t : "x" in t && "y" in t ? n > t.x && r > t.y : "x" in t ? n > t.x : "y" in t ? r > t.y : !1;
}
var ot;
(function(e) {
  e.Click = "click", e.DragStart = "dragstart", e.Keydown = "keydown", e.ContextMenu = "contextmenu", e.Resize = "resize", e.SelectionChange = "selectionchange", e.VisibilityChange = "visibilitychange";
})(ot || (ot = {}));
function Ya(e) {
  e.preventDefault();
}
function Ep(e) {
  e.stopPropagation();
}
var se;
(function(e) {
  e.Space = "Space", e.Down = "ArrowDown", e.Right = "ArrowRight", e.Left = "ArrowLeft", e.Up = "ArrowUp", e.Esc = "Escape", e.Enter = "Enter", e.Tab = "Tab";
})(se || (se = {}));
const iu = {
  start: [se.Space, se.Enter],
  cancel: [se.Esc],
  end: [se.Space, se.Enter, se.Tab]
}, Dp = (e, t) => {
  let {
    currentCoordinates: n
  } = t;
  switch (e.code) {
    case se.Right:
      return {
        ...n,
        x: n.x + 25
      };
    case se.Left:
      return {
        ...n,
        x: n.x - 25
      };
    case se.Down:
      return {
        ...n,
        y: n.y + 25
      };
    case se.Up:
      return {
        ...n,
        y: n.y - 25
      };
  }
};
class ou {
  constructor(t) {
    this.props = void 0, this.autoScrollEnabled = !1, this.referenceCoordinates = void 0, this.listeners = void 0, this.windowListeners = void 0, this.props = t;
    const {
      event: {
        target: n
      }
    } = t;
    this.props = t, this.listeners = new mr(Jn(n)), this.windowListeners = new mr(We(n)), this.handleKeyDown = this.handleKeyDown.bind(this), this.handleCancel = this.handleCancel.bind(this), this.attach();
  }
  attach() {
    this.handleStart(), this.windowListeners.add(ot.Resize, this.handleCancel), this.windowListeners.add(ot.VisibilityChange, this.handleCancel), setTimeout(() => this.listeners.add(ot.Keydown, this.handleKeyDown));
  }
  handleStart() {
    const {
      activeNode: t,
      onStart: n
    } = this.props, r = t.node.current;
    r && Cp(r), n(gt);
  }
  handleKeyDown(t) {
    if (ia(t)) {
      const {
        active: n,
        context: r,
        options: i
      } = this.props, {
        keyboardCodes: o = iu,
        coordinateGetter: a = Dp,
        scrollBehavior: s = "smooth"
      } = i, {
        code: l
      } = t;
      if (o.end.includes(l)) {
        this.handleEnd(t);
        return;
      }
      if (o.cancel.includes(l)) {
        this.handleCancel(t);
        return;
      }
      const {
        collisionRect: u
      } = r.current, d = u ? {
        x: u.left,
        y: u.top
      } : gt;
      this.referenceCoordinates || (this.referenceCoordinates = d);
      const c = a(t, {
        active: n,
        context: r.current,
        currentCoordinates: d
      });
      if (c) {
        const h = fi(c, d), p = {
          x: 0,
          y: 0
        }, {
          scrollableAncestors: g
        } = r.current;
        for (const y of g) {
          const C = t.code, {
            isTop: v,
            isRight: _,
            isLeft: b,
            isBottom: E,
            maxScroll: D,
            minScroll: x
          } = nu(y), N = wp(y), R = {
            x: Math.min(C === se.Right ? N.right - N.width / 2 : N.right, Math.max(C === se.Right ? N.left : N.left + N.width / 2, c.x)),
            y: Math.min(C === se.Down ? N.bottom - N.height / 2 : N.bottom, Math.max(C === se.Down ? N.top : N.top + N.height / 2, c.y))
          }, F = C === se.Right && !_ || C === se.Left && !b, S = C === se.Down && !E || C === se.Up && !v;
          if (F && R.x !== c.x) {
            const I = y.scrollLeft + h.x, M = C === se.Right && I <= D.x || C === se.Left && I >= x.x;
            if (M && !h.y) {
              y.scrollTo({
                left: I,
                behavior: s
              });
              return;
            }
            M ? p.x = y.scrollLeft - I : p.x = C === se.Right ? y.scrollLeft - D.x : y.scrollLeft - x.x, p.x && y.scrollBy({
              left: -p.x,
              behavior: s
            });
            break;
          } else if (S && R.y !== c.y) {
            const I = y.scrollTop + h.y, M = C === se.Down && I <= D.y || C === se.Up && I >= x.y;
            if (M && !h.x) {
              y.scrollTo({
                top: I,
                behavior: s
              });
              return;
            }
            M ? p.y = y.scrollTop - I : p.y = C === se.Down ? y.scrollTop - D.y : y.scrollTop - x.y, p.y && y.scrollBy({
              top: -p.y,
              behavior: s
            });
            break;
          }
        }
        this.handleMove(t, Rn(fi(c, this.referenceCoordinates), p));
      }
    }
  }
  handleMove(t, n) {
    const {
      onMove: r
    } = this.props;
    t.preventDefault(), r(n);
  }
  handleEnd(t) {
    const {
      onEnd: n
    } = this.props;
    t.preventDefault(), this.detach(), n();
  }
  handleCancel(t) {
    const {
      onCancel: n
    } = this.props;
    t.preventDefault(), this.detach(), n();
  }
  detach() {
    this.listeners.removeAll(), this.windowListeners.removeAll();
  }
}
ou.activators = [{
  eventName: "onKeyDown",
  handler: (e, t, n) => {
    let {
      keyboardCodes: r = iu,
      onActivation: i
    } = t, {
      active: o
    } = n;
    const {
      code: a
    } = e.nativeEvent;
    if (r.start.includes(a)) {
      const s = o.activatorNode.current;
      return s && e.target !== s ? !1 : (e.preventDefault(), i == null || i({
        event: e.nativeEvent
      }), !0);
    }
    return !1;
  }
}];
function Xa(e) {
  return !!(e && "distance" in e);
}
function Ga(e) {
  return !!(e && "delay" in e);
}
class sa {
  constructor(t, n, r) {
    var i;
    r === void 0 && (r = _p(t.event.target)), this.props = void 0, this.events = void 0, this.autoScrollEnabled = !0, this.document = void 0, this.activated = !1, this.initialCoordinates = void 0, this.timeoutId = null, this.listeners = void 0, this.documentListeners = void 0, this.windowListeners = void 0, this.props = t, this.events = n;
    const {
      event: o
    } = t, {
      target: a
    } = o;
    this.props = t, this.events = n, this.document = Jn(a), this.documentListeners = new mr(this.document), this.listeners = new mr(r), this.windowListeners = new mr(We(a)), this.initialCoordinates = (i = Eo(o)) != null ? i : gt, this.handleStart = this.handleStart.bind(this), this.handleMove = this.handleMove.bind(this), this.handleEnd = this.handleEnd.bind(this), this.handleCancel = this.handleCancel.bind(this), this.handleKeydown = this.handleKeydown.bind(this), this.removeTextSelection = this.removeTextSelection.bind(this), this.attach();
  }
  attach() {
    const {
      events: t,
      props: {
        options: {
          activationConstraint: n,
          bypassActivationConstraint: r
        }
      }
    } = this;
    if (this.listeners.add(t.move.name, this.handleMove, {
      passive: !1
    }), this.listeners.add(t.end.name, this.handleEnd), t.cancel && this.listeners.add(t.cancel.name, this.handleCancel), this.windowListeners.add(ot.Resize, this.handleCancel), this.windowListeners.add(ot.DragStart, Ya), this.windowListeners.add(ot.VisibilityChange, this.handleCancel), this.windowListeners.add(ot.ContextMenu, Ya), this.documentListeners.add(ot.Keydown, this.handleKeydown), n) {
      if (r != null && r({
        event: this.props.event,
        activeNode: this.props.activeNode,
        options: this.props.options
      }))
        return this.handleStart();
      if (Ga(n)) {
        this.timeoutId = setTimeout(this.handleStart, n.delay), this.handlePending(n);
        return;
      }
      if (Xa(n)) {
        this.handlePending(n);
        return;
      }
    }
    this.handleStart();
  }
  detach() {
    this.listeners.removeAll(), this.windowListeners.removeAll(), setTimeout(this.documentListeners.removeAll, 50), this.timeoutId !== null && (clearTimeout(this.timeoutId), this.timeoutId = null);
  }
  handlePending(t, n) {
    const {
      active: r,
      onPending: i
    } = this.props;
    i(r, t, this.initialCoordinates, n);
  }
  handleStart() {
    const {
      initialCoordinates: t
    } = this, {
      onStart: n
    } = this.props;
    t && (this.activated = !0, this.documentListeners.add(ot.Click, Ep, {
      capture: !0
    }), this.removeTextSelection(), this.documentListeners.add(ot.SelectionChange, this.removeTextSelection), n(t));
  }
  handleMove(t) {
    var n;
    const {
      activated: r,
      initialCoordinates: i,
      props: o
    } = this, {
      onMove: a,
      options: {
        activationConstraint: s
      }
    } = o;
    if (!i)
      return;
    const l = (n = Eo(t)) != null ? n : gt, u = fi(i, l);
    if (!r && s) {
      if (Xa(s)) {
        if (s.tolerance != null && Qi(u, s.tolerance))
          return this.handleCancel();
        if (Qi(u, s.distance))
          return this.handleStart();
      }
      if (Ga(s) && Qi(u, s.tolerance))
        return this.handleCancel();
      this.handlePending(s, u);
      return;
    }
    t.cancelable && t.preventDefault(), a(l);
  }
  handleEnd() {
    const {
      onAbort: t,
      onEnd: n
    } = this.props;
    this.detach(), this.activated || t(this.props.active), n();
  }
  handleCancel() {
    const {
      onAbort: t,
      onCancel: n
    } = this.props;
    this.detach(), this.activated || t(this.props.active), n();
  }
  handleKeydown(t) {
    t.code === se.Esc && this.handleCancel();
  }
  removeTextSelection() {
    var t;
    (t = this.document.getSelection()) == null || t.removeAllRanges();
  }
}
const Np = {
  cancel: {
    name: "pointercancel"
  },
  move: {
    name: "pointermove"
  },
  end: {
    name: "pointerup"
  }
};
class la extends sa {
  constructor(t) {
    const {
      event: n
    } = t, r = Jn(n.target);
    super(t, Np, r);
  }
}
la.activators = [{
  eventName: "onPointerDown",
  handler: (e, t) => {
    let {
      nativeEvent: n
    } = e, {
      onActivation: r
    } = t;
    return !n.isPrimary || n.button !== 0 ? !1 : (r == null || r({
      event: n
    }), !0);
  }
}];
const Ap = {
  move: {
    name: "mousemove"
  },
  end: {
    name: "mouseup"
  }
};
var No;
(function(e) {
  e[e.RightClick = 2] = "RightClick";
})(No || (No = {}));
class Tp extends sa {
  constructor(t) {
    super(t, Ap, Jn(t.event.target));
  }
}
Tp.activators = [{
  eventName: "onMouseDown",
  handler: (e, t) => {
    let {
      nativeEvent: n
    } = e, {
      onActivation: r
    } = t;
    return n.button === No.RightClick ? !1 : (r == null || r({
      event: n
    }), !0);
  }
}];
const Vi = {
  cancel: {
    name: "touchcancel"
  },
  move: {
    name: "touchmove"
  },
  end: {
    name: "touchend"
  }
};
class Ip extends sa {
  constructor(t) {
    super(t, Vi);
  }
  static setup() {
    return window.addEventListener(Vi.move.name, t, {
      capture: !1,
      passive: !1
    }), function() {
      window.removeEventListener(Vi.move.name, t);
    };
    function t() {
    }
  }
}
Ip.activators = [{
  eventName: "onTouchStart",
  handler: (e, t) => {
    let {
      nativeEvent: n
    } = e, {
      onActivation: r
    } = t;
    const {
      touches: i
    } = n;
    return i.length > 1 ? !1 : (r == null || r({
      event: n
    }), !0);
  }
}];
var br;
(function(e) {
  e[e.Pointer = 0] = "Pointer", e[e.DraggableRect = 1] = "DraggableRect";
})(br || (br = {}));
var mi;
(function(e) {
  e[e.TreeOrder = 0] = "TreeOrder", e[e.ReversedTreeOrder = 1] = "ReversedTreeOrder";
})(mi || (mi = {}));
function Pp(e) {
  let {
    acceleration: t,
    activator: n = br.Pointer,
    canScroll: r,
    draggingRect: i,
    enabled: o,
    interval: a = 5,
    order: s = mi.TreeOrder,
    pointerCoordinates: l,
    scrollableAncestors: u,
    scrollableAncestorRects: d,
    delta: c,
    threshold: h
  } = e;
  const p = zp({
    delta: c,
    disabled: !o
  }), [g, y] = Bd(), C = le({
    x: 0,
    y: 0
  }), v = le({
    x: 0,
    y: 0
  }), _ = ee(() => {
    switch (n) {
      case br.Pointer:
        return l ? {
          top: l.y,
          bottom: l.y,
          left: l.x,
          right: l.x
        } : null;
      case br.DraggableRect:
        return i;
    }
  }, [n, i, l]), b = le(null), E = Me(() => {
    const x = b.current;
    if (!x)
      return;
    const N = C.current.x * v.current.x, R = C.current.y * v.current.y;
    x.scrollBy(N, R);
  }, []), D = ee(() => s === mi.TreeOrder ? [...u].reverse() : u, [s, u]);
  oe(
    () => {
      if (!o || !u.length || !_) {
        y();
        return;
      }
      for (const x of D) {
        if ((r == null ? void 0 : r(x)) === !1)
          continue;
        const N = u.indexOf(x), R = d[N];
        if (!R)
          continue;
        const {
          direction: F,
          speed: S
        } = xp(x, R, _, t, h);
        for (const I of ["x", "y"])
          p[I][F[I]] || (S[I] = 0, F[I] = 0);
        if (S.x > 0 || S.y > 0) {
          y(), b.current = x, g(E, a), C.current = S, v.current = F;
          return;
        }
      }
      C.current = {
        x: 0,
        y: 0
      }, v.current = {
        x: 0,
        y: 0
      }, y();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      t,
      E,
      r,
      y,
      o,
      a,
      // eslint-disable-next-line react-hooks/exhaustive-deps
      JSON.stringify(_),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      JSON.stringify(p),
      g,
      u,
      D,
      d,
      // eslint-disable-next-line react-hooks/exhaustive-deps
      JSON.stringify(h)
    ]
  );
}
const Rp = {
  x: {
    [Ne.Backward]: !1,
    [Ne.Forward]: !1
  },
  y: {
    [Ne.Backward]: !1,
    [Ne.Forward]: !1
  }
};
function zp(e) {
  let {
    delta: t,
    disabled: n
  } = e;
  const r = _o(t);
  return Fr((i) => {
    if (n || !r || !i)
      return Rp;
    const o = {
      x: Math.sign(t.x - r.x),
      y: Math.sign(t.y - r.y)
    };
    return {
      x: {
        [Ne.Backward]: i.x[Ne.Backward] || o.x === -1,
        [Ne.Forward]: i.x[Ne.Forward] || o.x === 1
      },
      y: {
        [Ne.Backward]: i.y[Ne.Backward] || o.y === -1,
        [Ne.Forward]: i.y[Ne.Forward] || o.y === 1
      }
    };
  }, [n, t, r]);
}
function Op(e, t) {
  const n = t != null ? e.get(t) : void 0, r = n ? n.node.current : null;
  return Fr((i) => {
    var o;
    return t == null ? null : (o = r ?? i) != null ? o : null;
  }, [r, t]);
}
function Lp(e, t) {
  return ee(() => e.reduce((n, r) => {
    const {
      sensor: i
    } = r, o = i.activators.map((a) => ({
      eventName: a.eventName,
      handler: t(a.handler, r)
    }));
    return [...n, ...o];
  }, []), [e, t]);
}
var Er;
(function(e) {
  e[e.Always = 0] = "Always", e[e.BeforeDragging = 1] = "BeforeDragging", e[e.WhileDragging = 2] = "WhileDragging";
})(Er || (Er = {}));
var Ao;
(function(e) {
  e.Optimized = "optimized";
})(Ao || (Ao = {}));
const Ja = /* @__PURE__ */ new Map();
function Mp(e, t) {
  let {
    dragging: n,
    dependencies: r,
    config: i
  } = t;
  const [o, a] = U(null), {
    frequency: s,
    measure: l,
    strategy: u
  } = i, d = le(e), c = C(), h = Sr(c), p = Me(function(v) {
    v === void 0 && (v = []), !h.current && a((_) => _ === null ? v : _.concat(v.filter((b) => !_.includes(b))));
  }, [h]), g = le(null), y = Fr((v) => {
    if (c && !n)
      return Ja;
    if (!v || v === Ja || d.current !== e || o != null) {
      const _ = /* @__PURE__ */ new Map();
      for (let b of e) {
        if (!b)
          continue;
        if (o && o.length > 0 && !o.includes(b.id) && b.rect.current) {
          _.set(b.id, b.rect.current);
          continue;
        }
        const E = b.node.current, D = E ? new aa(l(E), E) : null;
        b.rect.current = D, D && _.set(b.id, D);
      }
      return _;
    }
    return v;
  }, [e, o, n, c, l]);
  return oe(() => {
    d.current = e;
  }, [e]), oe(
    () => {
      c || p();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [n, c]
  ), oe(
    () => {
      o && o.length > 0 && a(null);
    },
    //eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(o)]
  ), oe(
    () => {
      c || typeof s != "number" || g.current !== null || (g.current = setTimeout(() => {
        p(), g.current = null;
      }, s));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s, c, p, ...r]
  ), {
    droppableRects: y,
    measureDroppableContainers: p,
    measuringScheduled: o != null
  };
  function C() {
    switch (u) {
      case Er.Always:
        return !1;
      case Er.BeforeDragging:
        return n;
      default:
        return !n;
    }
  }
}
function au(e, t) {
  return Fr((n) => e ? n || (typeof t == "function" ? t(e) : e) : null, [t, e]);
}
function Fp(e, t) {
  return au(e, t);
}
function jp(e) {
  let {
    callback: t,
    disabled: n
  } = e;
  const r = ra(t), i = ee(() => {
    if (n || typeof window > "u" || typeof window.MutationObserver > "u")
      return;
    const {
      MutationObserver: o
    } = window;
    return new o(r);
  }, [r, n]);
  return oe(() => () => i == null ? void 0 : i.disconnect(), [i]), i;
}
function Di(e) {
  let {
    callback: t,
    disabled: n
  } = e;
  const r = ra(t), i = ee(
    () => {
      if (n || typeof window > "u" || typeof window.ResizeObserver > "u")
        return;
      const {
        ResizeObserver: o
      } = window;
      return new o(r);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [n]
  );
  return oe(() => () => i == null ? void 0 : i.disconnect(), [i]), i;
}
function $p(e) {
  return new aa(Zn(e), e);
}
function Za(e, t, n) {
  t === void 0 && (t = $p);
  const [r, i] = U(null);
  function o() {
    i((l) => {
      if (!e)
        return null;
      if (e.isConnected === !1) {
        var u;
        return (u = l ?? n) != null ? u : null;
      }
      const d = t(e);
      return JSON.stringify(l) === JSON.stringify(d) ? l : d;
    });
  }
  const a = jp({
    callback(l) {
      if (e)
        for (const u of l) {
          const {
            type: d,
            target: c
          } = u;
          if (d === "childList" && c instanceof HTMLElement && c.contains(e)) {
            o();
            break;
          }
        }
    }
  }), s = Di({
    callback: o
  });
  return Ct(() => {
    o(), e ? (s == null || s.observe(e), a == null || a.observe(document.body, {
      childList: !0,
      subtree: !0
    })) : (s == null || s.disconnect(), a == null || a.disconnect());
  }, [e]), r;
}
function Bp(e) {
  const t = au(e);
  return Gl(e, t);
}
const es = [];
function qp(e) {
  const t = le(e), n = Fr((r) => e ? r && r !== es && e && t.current && e.parentNode === t.current.parentNode ? r : oa(e) : es, [e]);
  return oe(() => {
    t.current = e;
  }, [e]), n;
}
function Up(e) {
  const [t, n] = U(null), r = le(e), i = Me((o) => {
    const a = Hi(o.target);
    a && n((s) => s ? (s.set(a, Do(a)), new Map(s)) : null);
  }, []);
  return oe(() => {
    const o = r.current;
    if (e !== o) {
      a(o);
      const s = e.map((l) => {
        const u = Hi(l);
        return u ? (u.addEventListener("scroll", i, {
          passive: !0
        }), [u, Do(u)]) : null;
      }).filter((l) => l != null);
      n(s.length ? new Map(s) : null), r.current = e;
    }
    return () => {
      a(e), a(o);
    };
    function a(s) {
      s.forEach((l) => {
        const u = Hi(l);
        u == null || u.removeEventListener("scroll", i);
      });
    }
  }, [i, e]), ee(() => e.length ? t ? Array.from(t.values()).reduce((o, a) => Rn(o, a), gt) : ru(e) : gt, [e, t]);
}
function ts(e, t) {
  t === void 0 && (t = []);
  const n = le(null);
  return oe(
    () => {
      n.current = null;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    t
  ), oe(() => {
    const r = e !== gt;
    r && !n.current && (n.current = e), !r && n.current && (n.current = null);
  }, [e]), n.current ? fi(e, n.current) : gt;
}
function Hp(e) {
  oe(
    () => {
      if (!Ei)
        return;
      const t = e.map((n) => {
        let {
          sensor: r
        } = n;
        return r.setup == null ? void 0 : r.setup();
      });
      return () => {
        for (const n of t)
          n == null || n();
      };
    },
    // TO-DO: Sensors length could theoretically change which would not be a valid dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
    e.map((t) => {
      let {
        sensor: n
      } = t;
      return n;
    })
  );
}
function Qp(e, t) {
  return ee(() => e.reduce((n, r) => {
    let {
      eventName: i,
      handler: o
    } = r;
    return n[i] = (a) => {
      o(a, t);
    }, n;
  }, {}), [e, t]);
}
function su(e) {
  return ee(() => e ? gp(e) : null, [e]);
}
const ns = [];
function Vp(e, t) {
  t === void 0 && (t = Zn);
  const [n] = e, r = su(n ? We(n) : null), [i, o] = U(ns);
  function a() {
    o(() => e.length ? e.map((l) => tu(l) ? r : new aa(t(l), l)) : ns);
  }
  const s = Di({
    callback: a
  });
  return Ct(() => {
    s == null || s.disconnect(), a(), e.forEach((l) => s == null ? void 0 : s.observe(l));
  }, [e]), i;
}
function Kp(e) {
  if (!e)
    return null;
  if (e.children.length > 1)
    return e;
  const t = e.children[0];
  return Mr(t) ? t : e;
}
function Wp(e) {
  let {
    measure: t
  } = e;
  const [n, r] = U(null), i = Me((u) => {
    for (const {
      target: d
    } of u)
      if (Mr(d)) {
        r((c) => {
          const h = t(d);
          return c ? {
            ...c,
            width: h.width,
            height: h.height
          } : h;
        });
        break;
      }
  }, [t]), o = Di({
    callback: i
  }), a = Me((u) => {
    const d = Kp(u);
    o == null || o.disconnect(), d && (o == null || o.observe(d)), r(d ? t(d) : null);
  }, [t, o]), [s, l] = hi(a);
  return ee(() => ({
    nodeRef: s,
    rect: n,
    setRef: l
  }), [n, s, l]);
}
const Yp = [{
  sensor: la,
  options: {}
}, {
  sensor: ou,
  options: {}
}], Xp = {
  current: {}
}, li = {
  draggable: {
    measure: Wa
  },
  droppable: {
    measure: Wa,
    strategy: Er.WhileDragging,
    frequency: Ao.Optimized
  },
  dragOverlay: {
    measure: Zn
  }
};
class yr extends Map {
  get(t) {
    var n;
    return t != null && (n = super.get(t)) != null ? n : void 0;
  }
  toArray() {
    return Array.from(this.values());
  }
  getEnabled() {
    return this.toArray().filter((t) => {
      let {
        disabled: n
      } = t;
      return !n;
    });
  }
  getNodeFor(t) {
    var n, r;
    return (n = (r = this.get(t)) == null ? void 0 : r.node.current) != null ? n : void 0;
  }
}
const Gp = {
  activatorEvent: null,
  active: null,
  activeNode: null,
  activeNodeRect: null,
  collisions: null,
  containerNodeRect: null,
  draggableNodes: /* @__PURE__ */ new Map(),
  droppableRects: /* @__PURE__ */ new Map(),
  droppableContainers: /* @__PURE__ */ new yr(),
  over: null,
  dragOverlay: {
    nodeRef: {
      current: null
    },
    rect: null,
    setRef: gi
  },
  scrollableAncestors: [],
  scrollableAncestorRects: [],
  measuringConfiguration: li,
  measureDroppableContainers: gi,
  windowRect: null,
  measuringScheduled: !1
}, Jp = {
  activatorEvent: null,
  activators: [],
  active: null,
  activeNodeRect: null,
  ariaDescribedById: {
    draggable: ""
  },
  dispatch: gi,
  draggableNodes: /* @__PURE__ */ new Map(),
  over: null,
  measureDroppableContainers: gi
}, Ni = /* @__PURE__ */ Lr(Jp), lu = /* @__PURE__ */ Lr(Gp);
function Zp() {
  return {
    draggable: {
      active: null,
      initialCoordinates: {
        x: 0,
        y: 0
      },
      nodes: /* @__PURE__ */ new Map(),
      translate: {
        x: 0,
        y: 0
      }
    },
    droppable: {
      containers: new yr()
    }
  };
}
function eh(e, t) {
  switch (t.type) {
    case _e.DragStart:
      return {
        ...e,
        draggable: {
          ...e.draggable,
          initialCoordinates: t.initialCoordinates,
          active: t.active
        }
      };
    case _e.DragMove:
      return e.draggable.active == null ? e : {
        ...e,
        draggable: {
          ...e.draggable,
          translate: {
            x: t.coordinates.x - e.draggable.initialCoordinates.x,
            y: t.coordinates.y - e.draggable.initialCoordinates.y
          }
        }
      };
    case _e.DragEnd:
    case _e.DragCancel:
      return {
        ...e,
        draggable: {
          ...e.draggable,
          active: null,
          initialCoordinates: {
            x: 0,
            y: 0
          },
          translate: {
            x: 0,
            y: 0
          }
        }
      };
    case _e.RegisterDroppable: {
      const {
        element: n
      } = t, {
        id: r
      } = n, i = new yr(e.droppable.containers);
      return i.set(r, n), {
        ...e,
        droppable: {
          ...e.droppable,
          containers: i
        }
      };
    }
    case _e.SetDroppableDisabled: {
      const {
        id: n,
        key: r,
        disabled: i
      } = t, o = e.droppable.containers.get(n);
      if (!o || r !== o.key)
        return e;
      const a = new yr(e.droppable.containers);
      return a.set(n, {
        ...o,
        disabled: i
      }), {
        ...e,
        droppable: {
          ...e.droppable,
          containers: a
        }
      };
    }
    case _e.UnregisterDroppable: {
      const {
        id: n,
        key: r
      } = t, i = e.droppable.containers.get(n);
      if (!i || r !== i.key)
        return e;
      const o = new yr(e.droppable.containers);
      return o.delete(n), {
        ...e,
        droppable: {
          ...e.droppable,
          containers: o
        }
      };
    }
    default:
      return e;
  }
}
function th(e) {
  let {
    disabled: t
  } = e;
  const {
    active: n,
    activatorEvent: r,
    draggableNodes: i
  } = kn(Ni), o = _o(r), a = _o(n == null ? void 0 : n.id);
  return oe(() => {
    if (!t && !r && o && a != null) {
      if (!ia(o) || document.activeElement === o.target)
        return;
      const s = i.get(a);
      if (!s)
        return;
      const {
        activatorNode: l,
        node: u
      } = s;
      if (!l.current && !u.current)
        return;
      requestAnimationFrame(() => {
        for (const d of [l.current, u.current]) {
          if (!d)
            continue;
          const c = Hd(d);
          if (c) {
            c.focus();
            break;
          }
        }
      });
    }
  }, [r, t, i, a, o]), null;
}
function nh(e, t) {
  let {
    transform: n,
    ...r
  } = t;
  return e != null && e.length ? e.reduce((i, o) => o({
    transform: i,
    ...r
  }), n) : n;
}
function rh(e) {
  return ee(
    () => ({
      draggable: {
        ...li.draggable,
        ...e == null ? void 0 : e.draggable
      },
      droppable: {
        ...li.droppable,
        ...e == null ? void 0 : e.droppable
      },
      dragOverlay: {
        ...li.dragOverlay,
        ...e == null ? void 0 : e.dragOverlay
      }
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [e == null ? void 0 : e.draggable, e == null ? void 0 : e.droppable, e == null ? void 0 : e.dragOverlay]
  );
}
function ih(e) {
  let {
    activeNode: t,
    measure: n,
    initialRect: r,
    config: i = !0
  } = e;
  const o = le(!1), {
    x: a,
    y: s
  } = typeof i == "boolean" ? {
    x: i,
    y: i
  } : i;
  Ct(() => {
    if (!a && !s || !t) {
      o.current = !1;
      return;
    }
    if (o.current || !r)
      return;
    const u = t == null ? void 0 : t.node.current;
    if (!u || u.isConnected === !1)
      return;
    const d = n(u), c = Gl(d, r);
    if (a || (c.x = 0), s || (c.y = 0), o.current = !0, Math.abs(c.x) > 0 || Math.abs(c.y) > 0) {
      const h = Jl(u);
      h && h.scrollBy({
        top: c.y,
        left: c.x
      });
    }
  }, [t, a, s, r, n]);
}
const uu = /* @__PURE__ */ Lr({
  ...gt,
  scaleX: 1,
  scaleY: 1
});
var Vt;
(function(e) {
  e[e.Uninitialized = 0] = "Uninitialized", e[e.Initializing = 1] = "Initializing", e[e.Initialized = 2] = "Initialized";
})(Vt || (Vt = {}));
const oh = /* @__PURE__ */ zc(function(t) {
  var n, r, i, o;
  let {
    id: a,
    accessibility: s,
    autoScroll: l = !0,
    children: u,
    sensors: d = Yp,
    collisionDetection: c = lp,
    measuring: h,
    modifiers: p,
    ...g
  } = t;
  const y = Oc(eh, void 0, Zp), [C, v] = y, [_, b] = Xd(), [E, D] = U(Vt.Uninitialized), x = E === Vt.Initialized, {
    draggable: {
      active: N,
      nodes: R,
      translate: F
    },
    droppable: {
      containers: S
    }
  } = C, I = N != null ? R.get(N) : null, M = le({
    initial: null,
    translated: null
  }), B = ee(() => {
    var fe;
    return N != null ? {
      id: N,
      // It's possible for the active node to unmount while dragging
      data: (fe = I == null ? void 0 : I.data) != null ? fe : Xp,
      rect: M
    } : null;
  }, [N, I]), q = le(null), [X, he] = U(null), [te, ye] = U(null), me = Sr(g, Object.values(g)), m = jr("DndDescribedBy", a), K = ee(() => S.getEnabled(), [S]), Q = rh(h), {
    droppableRects: w,
    measureDroppableContainers: V,
    measuringScheduled: z
  } = Mp(K, {
    dragging: x,
    dependencies: [F.x, F.y],
    config: Q.droppable
  }), $ = Op(R, N), xe = ee(() => te ? Eo(te) : null, [te]), ge = $t(), Ce = Fp($, Q.draggable.measure);
  ih({
    activeNode: N != null ? R.get(N) : null,
    config: ge.layoutShiftCompensation,
    initialRect: Ce,
    measure: Q.draggable.measure
  });
  const re = Za($, Q.draggable.measure, Ce), nt = Za($ ? $.parentElement : null), Fe = le({
    activatorEvent: null,
    active: null,
    activeNode: $,
    collisionRect: null,
    collisions: null,
    droppableRects: w,
    draggableNodes: R,
    draggingNode: null,
    draggingNodeRect: null,
    droppableContainers: S,
    over: null,
    scrollableAncestors: [],
    scrollAdjustedTranslate: null
  }), Mt = S.getNodeFor((n = Fe.current.over) == null ? void 0 : n.id), ut = Wp({
    measure: Q.dragOverlay.measure
  }), Ft = (r = ut.nodeRef.current) != null ? r : $, _t = x ? (i = ut.rect) != null ? i : re : null, rr = !!(ut.nodeRef.current && ut.rect), ir = Bp(rr ? null : re), or = su(Ft ? We(Ft) : null), ct = qp(x ? Mt ?? $ : null), sn = Vp(ct), Dn = nh(p, {
    transform: {
      x: F.x - ir.x,
      y: F.y - ir.y,
      scaleX: 1,
      scaleY: 1
    },
    activatorEvent: te,
    active: B,
    activeNodeRect: re,
    containerNodeRect: nt,
    draggingNodeRect: _t,
    over: Fe.current.over,
    overlayNodeRect: ut.rect,
    scrollableAncestors: ct,
    scrollableAncestorRects: sn,
    windowRect: or
  }), Hr = xe ? Rn(xe, F) : null, Qr = Up(ct), ji = ts(Qr), $i = ts(Qr, [re]), T = Rn(Dn, ji), L = _t ? dp(_t, Dn) : null, Y = B && L ? c({
    active: B,
    collisionRect: L,
    droppableRects: w,
    droppableContainers: K,
    pointerCoordinates: Hr
  }) : null, Z = op(Y, "id"), [we, ce] = U(null), ze = rr ? Dn : Rn(Dn, $i), rt = up(ze, (o = we == null ? void 0 : we.rect) != null ? o : null, re), Et = le(null), jt = Me(
    (fe, Xe) => {
      let {
        sensor: Ge,
        options: Bt
      } = Xe;
      if (q.current == null)
        return;
      const it = R.get(q.current);
      if (!it)
        return;
      const Je = fe.nativeEvent, mt = new Ge({
        active: q.current,
        activeNode: it,
        event: Je,
        options: Bt,
        // Sensors need to be instantiated with refs for arguments that change over time
        // otherwise they are frozen in time with the stale arguments
        context: Fe,
        onAbort(Ae) {
          if (!R.get(Ae))
            return;
          const {
            onDragAbort: bt
          } = me.current, Dt = {
            id: Ae
          };
          bt == null || bt(Dt), _({
            type: "onDragAbort",
            event: Dt
          });
        },
        onPending(Ae, qt, bt, Dt) {
          if (!R.get(Ae))
            return;
          const {
            onDragPending: ur
          } = me.current, Ut = {
            id: Ae,
            constraint: qt,
            initialCoordinates: bt,
            offset: Dt
          };
          ur == null || ur(Ut), _({
            type: "onDragPending",
            event: Ut
          });
        },
        onStart(Ae) {
          const qt = q.current;
          if (qt == null)
            return;
          const bt = R.get(qt);
          if (!bt)
            return;
          const {
            onDragStart: Dt
          } = me.current, lr = {
            activatorEvent: Je,
            active: {
              id: qt,
              data: bt.data,
              rect: M
            }
          };
          Kr(() => {
            Dt == null || Dt(lr), D(Vt.Initializing), v({
              type: _e.DragStart,
              initialCoordinates: Ae,
              active: qt
            }), _({
              type: "onDragStart",
              event: lr
            }), he(Et.current), ye(Je);
          });
        },
        onMove(Ae) {
          v({
            type: _e.DragMove,
            coordinates: Ae
          });
        },
        onEnd: Nn(_e.DragEnd),
        onCancel: Nn(_e.DragCancel)
      });
      Et.current = mt;
      function Nn(Ae) {
        return async function() {
          const {
            active: bt,
            collisions: Dt,
            over: lr,
            scrollAdjustedTranslate: ur
          } = Fe.current;
          let Ut = null;
          if (bt && ur) {
            const {
              cancelDrop: cr
            } = me.current;
            Ut = {
              activatorEvent: Je,
              active: bt,
              collisions: Dt,
              delta: ur,
              over: lr
            }, Ae === _e.DragEnd && typeof cr == "function" && await Promise.resolve(cr(Ut)) && (Ae = _e.DragCancel);
          }
          q.current = null, Kr(() => {
            v({
              type: Ae
            }), D(Vt.Uninitialized), ce(null), he(null), ye(null), Et.current = null;
            const cr = Ae === _e.DragEnd ? "onDragEnd" : "onDragCancel";
            if (Ut) {
              const Bi = me.current[cr];
              Bi == null || Bi(Ut), _({
                type: cr,
                event: Ut
              });
            }
          });
        };
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [R]
  ), ln = Me((fe, Xe) => (Ge, Bt) => {
    const it = Ge.nativeEvent, Je = R.get(Bt);
    if (
      // Another sensor is already instantiating
      q.current !== null || // No active draggable
      !Je || // Event has already been captured
      it.dndKit || it.defaultPrevented
    )
      return;
    const mt = {
      active: Je
    };
    fe(Ge, Xe.options, mt) === !0 && (it.dndKit = {
      capturedBy: Xe.sensor
    }, q.current = Bt, jt(Ge, Xe));
  }, [R, jt]), ar = Lp(d, ln);
  Hp(d), Ct(() => {
    re && E === Vt.Initializing && D(Vt.Initialized);
  }, [re, E]), oe(
    () => {
      const {
        onDragMove: fe
      } = me.current, {
        active: Xe,
        activatorEvent: Ge,
        collisions: Bt,
        over: it
      } = Fe.current;
      if (!Xe || !Ge)
        return;
      const Je = {
        active: Xe,
        activatorEvent: Ge,
        collisions: Bt,
        delta: {
          x: T.x,
          y: T.y
        },
        over: it
      };
      Kr(() => {
        fe == null || fe(Je), _({
          type: "onDragMove",
          event: Je
        });
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [T.x, T.y]
  ), oe(
    () => {
      const {
        active: fe,
        activatorEvent: Xe,
        collisions: Ge,
        droppableContainers: Bt,
        scrollAdjustedTranslate: it
      } = Fe.current;
      if (!fe || q.current == null || !Xe || !it)
        return;
      const {
        onDragOver: Je
      } = me.current, mt = Bt.get(Z), Nn = mt && mt.rect.current ? {
        id: mt.id,
        rect: mt.rect.current,
        data: mt.data,
        disabled: mt.disabled
      } : null, Ae = {
        active: fe,
        activatorEvent: Xe,
        collisions: Ge,
        delta: {
          x: it.x,
          y: it.y
        },
        over: Nn
      };
      Kr(() => {
        ce(Nn), Je == null || Je(Ae), _({
          type: "onDragOver",
          event: Ae
        });
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [Z]
  ), Ct(() => {
    Fe.current = {
      activatorEvent: te,
      active: B,
      activeNode: $,
      collisionRect: L,
      collisions: Y,
      droppableRects: w,
      draggableNodes: R,
      draggingNode: Ft,
      draggingNodeRect: _t,
      droppableContainers: S,
      over: we,
      scrollableAncestors: ct,
      scrollAdjustedTranslate: T
    }, M.current = {
      initial: _t,
      translated: L
    };
  }, [B, $, Y, L, R, Ft, _t, w, S, we, ct, T]), Pp({
    ...ge,
    delta: F,
    draggingRect: L,
    pointerCoordinates: Hr,
    scrollableAncestors: ct,
    scrollableAncestorRects: sn
  });
  const sr = ee(() => ({
    active: B,
    activeNode: $,
    activeNodeRect: re,
    activatorEvent: te,
    collisions: Y,
    containerNodeRect: nt,
    dragOverlay: ut,
    draggableNodes: R,
    droppableContainers: S,
    droppableRects: w,
    over: we,
    measureDroppableContainers: V,
    scrollableAncestors: ct,
    scrollableAncestorRects: sn,
    measuringConfiguration: Q,
    measuringScheduled: z,
    windowRect: or
  }), [B, $, re, te, Y, nt, ut, R, S, w, we, V, ct, sn, Q, z, or]), je = ee(() => ({
    activatorEvent: te,
    activators: ar,
    active: B,
    activeNodeRect: re,
    ariaDescribedById: {
      draggable: m
    },
    dispatch: v,
    draggableNodes: R,
    over: we,
    measureDroppableContainers: V
  }), [te, ar, B, re, v, m, R, we, V]);
  return Ve.createElement(Xl.Provider, {
    value: b
  }, Ve.createElement(Ni.Provider, {
    value: je
  }, Ve.createElement(lu.Provider, {
    value: sr
  }, Ve.createElement(uu.Provider, {
    value: rt
  }, u)), Ve.createElement(th, {
    disabled: (s == null ? void 0 : s.restoreFocus) === !1
  })), Ve.createElement(Zd, {
    ...s,
    hiddenTextDescribedById: m
  }));
  function $t() {
    const fe = (X == null ? void 0 : X.autoScrollEnabled) === !1, Xe = typeof l == "object" ? l.enabled === !1 : l === !1, Ge = x && !fe && !Xe;
    return typeof l == "object" ? {
      ...l,
      enabled: Ge
    } : {
      enabled: Ge
    };
  }
}), ah = /* @__PURE__ */ Lr(null), rs = "button", sh = "Draggable";
function lh(e) {
  let {
    id: t,
    data: n,
    disabled: r = !1,
    attributes: i
  } = e;
  const o = jr(sh), {
    activators: a,
    activatorEvent: s,
    active: l,
    activeNodeRect: u,
    ariaDescribedById: d,
    draggableNodes: c,
    over: h
  } = kn(Ni), {
    role: p = rs,
    roleDescription: g = "draggable",
    tabIndex: y = 0
  } = i ?? {}, C = (l == null ? void 0 : l.id) === t, v = kn(C ? uu : ah), [_, b] = hi(), [E, D] = hi(), x = Qp(a, t), N = Sr(n);
  Ct(
    () => (c.set(t, {
      id: t,
      key: o,
      node: _,
      activatorNode: E,
      data: N
    }), () => {
      const F = c.get(t);
      F && F.key === o && c.delete(t);
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [c, t]
  );
  const R = ee(() => ({
    role: p,
    tabIndex: y,
    "aria-disabled": r,
    "aria-pressed": C && p === rs ? !0 : void 0,
    "aria-roledescription": g,
    "aria-describedby": d.draggable
  }), [r, p, y, C, g, d.draggable]);
  return {
    active: l,
    activatorEvent: s,
    activeNodeRect: u,
    attributes: R,
    isDragging: C,
    listeners: r ? void 0 : x,
    node: _,
    over: h,
    setNodeRef: b,
    setActivatorNodeRef: D,
    transform: v
  };
}
function uh() {
  return kn(lu);
}
const ch = "Droppable", dh = {
  timeout: 25
};
function ph(e) {
  let {
    data: t,
    disabled: n = !1,
    id: r,
    resizeObserverConfig: i
  } = e;
  const o = jr(ch), {
    active: a,
    dispatch: s,
    over: l,
    measureDroppableContainers: u
  } = kn(Ni), d = le({
    disabled: n
  }), c = le(!1), h = le(null), p = le(null), {
    disabled: g,
    updateMeasurementsFor: y,
    timeout: C
  } = {
    ...dh,
    ...i
  }, v = Sr(y ?? r), _ = Me(
    () => {
      if (!c.current) {
        c.current = !0;
        return;
      }
      p.current != null && clearTimeout(p.current), p.current = setTimeout(() => {
        u(Array.isArray(v.current) ? v.current : [v.current]), p.current = null;
      }, C);
    },
    //eslint-disable-next-line react-hooks/exhaustive-deps
    [C]
  ), b = Di({
    callback: _,
    disabled: g || !a
  }), E = Me((R, F) => {
    b && (F && (b.unobserve(F), c.current = !1), R && b.observe(R));
  }, [b]), [D, x] = hi(E), N = Sr(t);
  return oe(() => {
    !b || !D.current || (b.disconnect(), c.current = !1, b.observe(D.current));
  }, [D, b]), oe(
    () => (s({
      type: _e.RegisterDroppable,
      element: {
        id: r,
        key: o,
        disabled: n,
        node: D,
        rect: h,
        data: N
      }
    }), () => s({
      type: _e.UnregisterDroppable,
      key: o,
      id: r
    })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [r]
  ), oe(() => {
    n !== d.current.disabled && (s({
      type: _e.SetDroppableDisabled,
      id: r,
      key: o,
      disabled: n
    }), d.current.disabled = n);
  }, [r, o, n, s]), {
    active: a,
    rect: h,
    isOver: (l == null ? void 0 : l.id) === r,
    node: D,
    over: l,
    setNodeRef: x
  };
}
function ua(e, t, n) {
  const r = e.slice();
  return r.splice(n < 0 ? r.length + n : n, 0, r.splice(t, 1)[0]), r;
}
function hh(e, t) {
  return e.reduce((n, r, i) => {
    const o = t.get(r);
    return o && (n[i] = o), n;
  }, Array(e.length));
}
function Yr(e) {
  return e !== null && e >= 0;
}
function fh(e, t) {
  if (e === t)
    return !0;
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function gh(e) {
  return typeof e == "boolean" ? {
    draggable: e,
    droppable: e
  } : e;
}
const cu = (e) => {
  let {
    rects: t,
    activeIndex: n,
    overIndex: r,
    index: i
  } = e;
  const o = ua(t, r, n), a = t[i], s = o[i];
  return !s || !a ? null : {
    x: s.left - a.left,
    y: s.top - a.top,
    scaleX: s.width / a.width,
    scaleY: s.height / a.height
  };
}, Xr = {
  scaleX: 1,
  scaleY: 1
}, mh = (e) => {
  var t;
  let {
    activeIndex: n,
    activeNodeRect: r,
    index: i,
    rects: o,
    overIndex: a
  } = e;
  const s = (t = o[n]) != null ? t : r;
  if (!s)
    return null;
  if (i === n) {
    const u = o[a];
    return u ? {
      x: 0,
      y: n < a ? u.top + u.height - (s.top + s.height) : u.top - s.top,
      ...Xr
    } : null;
  }
  const l = bh(o, i, n);
  return i > n && i <= a ? {
    x: 0,
    y: -s.height - l,
    ...Xr
  } : i < n && i >= a ? {
    x: 0,
    y: s.height + l,
    ...Xr
  } : {
    x: 0,
    y: 0,
    ...Xr
  };
};
function bh(e, t, n) {
  const r = e[t], i = e[t - 1], o = e[t + 1];
  return r ? n < t ? i ? r.top - (i.top + i.height) : o ? o.top - (r.top + r.height) : 0 : o ? o.top - (r.top + r.height) : i ? r.top - (i.top + i.height) : 0 : 0;
}
const du = "Sortable", pu = /* @__PURE__ */ Ve.createContext({
  activeIndex: -1,
  containerId: du,
  disableTransforms: !1,
  items: [],
  overIndex: -1,
  useDragOverlay: !1,
  sortedRects: [],
  strategy: cu,
  disabled: {
    draggable: !1,
    droppable: !1
  }
});
function yh(e) {
  let {
    children: t,
    id: n,
    items: r,
    strategy: i = cu,
    disabled: o = !1
  } = e;
  const {
    active: a,
    dragOverlay: s,
    droppableRects: l,
    over: u,
    measureDroppableContainers: d
  } = uh(), c = jr(du, n), h = s.rect !== null, p = ee(() => r.map((x) => typeof x == "object" && "id" in x ? x.id : x), [r]), g = a != null, y = a ? p.indexOf(a.id) : -1, C = u ? p.indexOf(u.id) : -1, v = le(p), _ = !fh(p, v.current), b = C !== -1 && y === -1 || _, E = gh(o);
  Ct(() => {
    _ && g && d(p);
  }, [_, p, g, d]), oe(() => {
    v.current = p;
  }, [p]);
  const D = ee(
    () => ({
      activeIndex: y,
      containerId: c,
      disabled: E,
      disableTransforms: b,
      items: p,
      overIndex: C,
      useDragOverlay: h,
      sortedRects: hh(p, l),
      strategy: i
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [y, c, E.draggable, E.droppable, b, p, C, l, h, i]
  );
  return Ve.createElement(pu.Provider, {
    value: D
  }, t);
}
const xh = (e) => {
  let {
    id: t,
    items: n,
    activeIndex: r,
    overIndex: i
  } = e;
  return ua(n, r, i).indexOf(t);
}, wh = (e) => {
  let {
    containerId: t,
    isSorting: n,
    wasDragging: r,
    index: i,
    items: o,
    newIndex: a,
    previousItems: s,
    previousContainerId: l,
    transition: u
  } = e;
  return !u || !r || s !== o && i === a ? !1 : n ? !0 : a !== i && t === l;
}, vh = {
  duration: 200,
  easing: "ease"
}, hu = "transform", kh = /* @__PURE__ */ _r.Transition.toString({
  property: hu,
  duration: 0,
  easing: "linear"
}), Ch = {
  roleDescription: "sortable"
};
function Sh(e) {
  let {
    disabled: t,
    index: n,
    node: r,
    rect: i
  } = e;
  const [o, a] = U(null), s = le(n);
  return Ct(() => {
    if (!t && n !== s.current && r.current) {
      const l = i.current;
      if (l) {
        const u = Zn(r.current, {
          ignoreTransform: !0
        }), d = {
          x: l.left - u.left,
          y: l.top - u.top,
          scaleX: l.width / u.width,
          scaleY: l.height / u.height
        };
        (d.x || d.y) && a(d);
      }
    }
    n !== s.current && (s.current = n);
  }, [t, n, r, i]), oe(() => {
    o && a(null);
  }, [o]), o;
}
function _h(e) {
  let {
    animateLayoutChanges: t = wh,
    attributes: n,
    disabled: r,
    data: i,
    getNewIndex: o = xh,
    id: a,
    strategy: s,
    resizeObserverConfig: l,
    transition: u = vh
  } = e;
  const {
    items: d,
    containerId: c,
    activeIndex: h,
    disabled: p,
    disableTransforms: g,
    sortedRects: y,
    overIndex: C,
    useDragOverlay: v,
    strategy: _
  } = kn(pu), b = Eh(r, p), E = d.indexOf(a), D = ee(() => ({
    sortable: {
      containerId: c,
      index: E,
      items: d
    },
    ...i
  }), [c, i, E, d]), x = ee(() => d.slice(d.indexOf(a)), [d, a]), {
    rect: N,
    node: R,
    isOver: F,
    setNodeRef: S
  } = ph({
    id: a,
    data: D,
    disabled: b.droppable,
    resizeObserverConfig: {
      updateMeasurementsFor: x,
      ...l
    }
  }), {
    active: I,
    activatorEvent: M,
    activeNodeRect: B,
    attributes: q,
    setNodeRef: X,
    listeners: he,
    isDragging: te,
    over: ye,
    setActivatorNodeRef: me,
    transform: m
  } = lh({
    id: a,
    data: D,
    attributes: {
      ...Ch,
      ...n
    },
    disabled: b.draggable
  }), K = $d(S, X), Q = !!I, w = Q && !g && Yr(h) && Yr(C), V = !v && te, z = V && w ? m : null, xe = w ? z ?? (s ?? _)({
    rects: y,
    activeNodeRect: B,
    activeIndex: h,
    overIndex: C,
    index: E
  }) : null, ge = Yr(h) && Yr(C) ? o({
    id: a,
    items: d,
    activeIndex: h,
    overIndex: C
  }) : E, Ce = I == null ? void 0 : I.id, re = le({
    activeId: Ce,
    items: d,
    newIndex: ge,
    containerId: c
  }), nt = d !== re.current.items, Fe = t({
    active: I,
    containerId: c,
    isDragging: te,
    isSorting: Q,
    id: a,
    index: E,
    items: d,
    newIndex: re.current.newIndex,
    previousItems: re.current.items,
    previousContainerId: re.current.containerId,
    transition: u,
    wasDragging: re.current.activeId != null
  }), Mt = Sh({
    disabled: !Fe,
    index: E,
    node: R,
    rect: N
  });
  return oe(() => {
    Q && re.current.newIndex !== ge && (re.current.newIndex = ge), c !== re.current.containerId && (re.current.containerId = c), d !== re.current.items && (re.current.items = d);
  }, [Q, ge, c, d]), oe(() => {
    if (Ce === re.current.activeId)
      return;
    if (Ce && !re.current.activeId) {
      re.current.activeId = Ce;
      return;
    }
    const Ft = setTimeout(() => {
      re.current.activeId = Ce;
    }, 50);
    return () => clearTimeout(Ft);
  }, [Ce]), {
    active: I,
    activeIndex: h,
    attributes: q,
    data: D,
    rect: N,
    index: E,
    newIndex: ge,
    items: d,
    isOver: F,
    isSorting: Q,
    isDragging: te,
    listeners: he,
    node: R,
    overIndex: C,
    over: ye,
    setNodeRef: K,
    setActivatorNodeRef: me,
    setDroppableNodeRef: S,
    setDraggableNodeRef: X,
    transform: Mt ?? xe,
    transition: ut()
  };
  function ut() {
    if (
      // Temporarily disable transitions for a single frame to set up derived transforms
      Mt || // Or to prevent items jumping to back to their "new" position when items change
      nt && re.current.newIndex === E
    )
      return kh;
    if (!(V && !ia(M) || !u) && (Q || Fe))
      return _r.Transition.toString({
        ...u,
        property: hu
      });
  }
}
function Eh(e, t) {
  var n, r;
  return typeof e == "boolean" ? {
    draggable: e,
    // Backwards compatibility
    droppable: !1
  } : {
    draggable: (n = e == null ? void 0 : e.draggable) != null ? n : t.draggable,
    droppable: (r = e == null ? void 0 : e.droppable) != null ? r : t.droppable
  };
}
se.Down, se.Right, se.Up, se.Left;
const ca = (...e) => e.filter(Boolean).join(" "), nn = Il(
  ({ children: e, danger: t, primary: n, busy: r, className: i, onClick: o, ...a }, s) => /* @__PURE__ */ f(
    "button",
    {
      ref: s,
      "aria-busy": r || void 0,
      onClick: (l) => {
        if (r) {
          l.preventDefault();
          return;
        }
        o == null || o(l);
      },
      className: ca(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[13px] cursor-pointer transition-all active:scale-[0.97] disabled:cursor-not-allowed",
        n ? "bg-accent text-accent-fg border-accent hover:bg-accent-hover disabled:bg-bg-hover disabled:text-muted disabled:border-transparent disabled:opacity-60" : t ? "border-border bg-transparent text-danger hover:border-danger hover:bg-danger-subtle disabled:opacity-30" : "border-border bg-transparent text-text hover:border-border-strong hover:bg-bg-hover disabled:opacity-30",
        r && "opacity-60",
        i
      ),
      ...a,
      children: e
    }
  )
), To = Il(({ className: e, ...t }, n) => /* @__PURE__ */ f(
  "input",
  {
    ref: n,
    className: ca("w-full rounded-md border border-border bg-bg px-2.5 py-1.5 text-[13px] text-text outline-none focus:border-accent", e),
    ...t
  }
));
function bi({ variant: e, children: t, className: n, ...r }) {
  return /* @__PURE__ */ f("span", { className: ca("inline-flex items-center gap-1 px-2 py-[2px] rounded-full text-[13px] font-medium font-mono whitespace-nowrap", e === "ok" ? "bg-ok-subtle text-ok-text" : e === "err" ? "bg-danger-subtle text-danger-text" : e === "aim" ? "bg-aim-subtle text-aim" : e === "muted" ? "bg-bg-hover text-muted" : "bg-warn-subtle text-warn-text", n), ...r, children: t });
}
function Ot({ message: e }) {
  return /* @__PURE__ */ f("div", { role: "alert", className: "rounded-md border border-danger bg-danger-subtle px-3 py-2 text-[12px] text-danger-text", children: e });
}
const fu = "/api/apps/team-rocket/board";
async function Nt(e) {
  const t = await fetch(`${fu}${e}`, { credentials: "same-origin" });
  if (!t.ok) throw new Error(`GET ${e} → ${t.status}`);
  return t.json();
}
async function dt(e, t, n = "POST") {
  const r = await fetch(`${fu}${e}`, {
    method: n,
    credentials: "same-origin",
    ...t !== void 0 ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(t) } : {}
  });
  if (!r.ok) {
    const i = await r.json().catch(() => null);
    throw new Error((i == null ? void 0 : i.error) || `${n} ${e} → ${r.status}`);
  }
  return r.json();
}
const ke = {
  phases: () => Nt("/phases"),
  stories: () => Nt("/stories"),
  history: (e) => Nt(`/stories/${encodeURIComponent(e)}/history`),
  log: (e, t) => Nt(`/stories/${encodeURIComponent(e)}/log?task_id=${encodeURIComponent(t)}`),
  logs: (e, t, n) => Nt(
    `/stories/${encodeURIComponent(e)}/logs?step=${encodeURIComponent(t)}${n === null ? "" : `&try=${n}`}`
  ),
  artifacts: (e) => Nt(`/stories/${encodeURIComponent(e)}/artifacts`),
  artifact: (e, t) => Nt(`/stories/${encodeURIComponent(e)}/artifact?path=${encodeURIComponent(t)}`),
  notes: (e) => Nt(`/stories/${encodeURIComponent(e)}/notes`),
  detail: (e) => Nt(`/stories/${encodeURIComponent(e)}/detail`),
  run: (e) => dt(`/stories/${encodeURIComponent(e)}/run`),
  advance: (e, t, n = "approved") => dt(`/stories/${encodeURIComponent(e)}/advance`, {
    mr_url: t,
    outcome: n
  }),
  resumeImplementation: (e) => dt(`/stories/${encodeURIComponent(e)}/resume-implementation`),
  resumePlanning: (e) => dt(`/stories/${encodeURIComponent(e)}/resume-planning`),
  pause: (e) => dt(`/stories/${encodeURIComponent(e)}/pause`),
  recordChat: (e, t) => dt(`/stories/${encodeURIComponent(e)}/chats`, t),
  addComment: (e, t) => dt(`/stories/${encodeURIComponent(e)}/comments`, { text: t }),
  updateStory: (e, t) => dt(`/stories/${encodeURIComponent(e)}/update`, t),
  addDependency: (e, t) => dt(`/stories/${encodeURIComponent(e)}/dependencies`, { depends_on_id: t }),
  removeDependency: (e, t) => dt(
    `/stories/${encodeURIComponent(e)}/dependencies/${encodeURIComponent(t)}`,
    void 0,
    "DELETE"
  ),
  // A story starts from a Jira key or a description, optionally with the repository it works in.
  createStory: (e, t, n) => dt("/stories", { text: e, repo: t || void 0, workspace: n || void 0 })
}, Dh = {
  open_questions: "apps.board.needs_human_open_questions",
  gate_failed: "apps.board.needs_human_gate_failed",
  recommendation_pending: "apps.board.needs_human_recommendation_pending",
  manual_review: "apps.board.needs_human_manual_review"
};
function Ai(e, t, n, r) {
  var i, o;
  return n ? "open_questions" : ((i = e.current_run) == null ? void 0 : i.status) === "gate_failed" || ((o = e.current_run) == null ? void 0 : o.status) === "missing" ? "gate_failed" : r ? "recommendation_pending" : t.manual && t.key !== "done" ? "manual_review" : null;
}
const is = [
  { bar: "bg-accent", text: "text-accent" },
  { bar: "bg-aim", text: "text-aim" },
  { bar: "bg-ok", text: "text-ok" },
  { bar: "bg-warn", text: "text-warn" },
  { bar: "bg-danger", text: "text-danger" }
];
function Nh(e) {
  let t = 0;
  for (let n = 0; n < e.length; n++) t = t * 31 + e.charCodeAt(n) >>> 0;
  return is[t % is.length];
}
function Ah(e, t) {
  const n = {};
  return (e[e.length - 1] === "" ? [...e, ""] : e).join(
    (n.padRight ? " " : "") + "," + (n.padLeft === !1 ? "" : " ")
  ).trim();
}
const Th = /^[$_\p{ID_Start}][$_\u{200C}\u{200D}\p{ID_Continue}]*$/u, Ih = /^[$_\p{ID_Start}][-$_\u{200C}\u{200D}\p{ID_Continue}]*$/u, Ph = {};
function os(e, t) {
  return (Ph.jsx ? Ih : Th).test(e);
}
const Rh = /[ \t\n\f\r]/g;
function zh(e) {
  return typeof e == "object" ? e.type === "text" ? as(e.value) : !1 : as(e);
}
function as(e) {
  return e.replace(Rh, "") === "";
}
class $r {
  /**
   * @param {SchemaType['property']} property
   *   Property.
   * @param {SchemaType['normal']} normal
   *   Normal.
   * @param {Space | undefined} [space]
   *   Space.
   * @returns
   *   Schema.
   */
  constructor(t, n, r) {
    this.normal = n, this.property = t, r && (this.space = r);
  }
}
$r.prototype.normal = {};
$r.prototype.property = {};
$r.prototype.space = void 0;
function gu(e, t) {
  const n = {}, r = {};
  for (const i of e)
    Object.assign(n, i.property), Object.assign(r, i.normal);
  return new $r(n, r, t);
}
function Io(e) {
  return e.toLowerCase();
}
class Ye {
  /**
   * @param {string} property
   *   Property.
   * @param {string} attribute
   *   Attribute.
   * @returns
   *   Info.
   */
  constructor(t, n) {
    this.attribute = n, this.property = t;
  }
}
Ye.prototype.attribute = "";
Ye.prototype.booleanish = !1;
Ye.prototype.boolean = !1;
Ye.prototype.commaOrSpaceSeparated = !1;
Ye.prototype.commaSeparated = !1;
Ye.prototype.defined = !1;
Ye.prototype.mustUseProperty = !1;
Ye.prototype.number = !1;
Ye.prototype.overloadedBoolean = !1;
Ye.prototype.property = "";
Ye.prototype.spaceSeparated = !1;
Ye.prototype.space = void 0;
let Oh = 0;
const G = En(), Se = En(), Po = En(), O = En(), de = En(), vn = En(), Ze = En();
function En() {
  return 2 ** ++Oh;
}
const Ro = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  boolean: G,
  booleanish: Se,
  commaOrSpaceSeparated: Ze,
  commaSeparated: vn,
  number: O,
  overloadedBoolean: Po,
  spaceSeparated: de
}, Symbol.toStringTag, { value: "Module" })), Ki = (
  /** @type {ReadonlyArray<keyof typeof types>} */
  Object.keys(Ro)
);
class da extends Ye {
  /**
   * @constructor
   * @param {string} property
   *   Property.
   * @param {string} attribute
   *   Attribute.
   * @param {number | null | undefined} [mask]
   *   Mask.
   * @param {Space | undefined} [space]
   *   Space.
   * @returns
   *   Info.
   */
  constructor(t, n, r, i) {
    let o = -1;
    if (super(t, n), ss(this, "space", i), typeof r == "number")
      for (; ++o < Ki.length; ) {
        const a = Ki[o];
        ss(this, Ki[o], (r & Ro[a]) === Ro[a]);
      }
  }
}
da.prototype.defined = !0;
function ss(e, t, n) {
  n && (e[t] = n);
}
function er(e) {
  const t = {}, n = {};
  for (const [r, i] of Object.entries(e.properties)) {
    const o = new da(
      r,
      e.transform(e.attributes || {}, r),
      i,
      e.space
    );
    e.mustUseProperty && e.mustUseProperty.includes(r) && (o.mustUseProperty = !0), t[r] = o, n[Io(r)] = r, n[Io(o.attribute)] = r;
  }
  return new $r(t, n, e.space);
}
const mu = er({
  properties: {
    ariaActiveDescendant: null,
    ariaAtomic: Se,
    ariaAutoComplete: null,
    ariaBusy: Se,
    ariaChecked: Se,
    ariaColCount: O,
    ariaColIndex: O,
    ariaColSpan: O,
    ariaControls: de,
    ariaCurrent: null,
    ariaDescribedBy: de,
    ariaDetails: null,
    ariaDisabled: Se,
    ariaDropEffect: de,
    ariaErrorMessage: null,
    ariaExpanded: Se,
    ariaFlowTo: de,
    ariaGrabbed: Se,
    ariaHasPopup: null,
    ariaHidden: Se,
    ariaInvalid: null,
    ariaKeyShortcuts: null,
    ariaLabel: null,
    ariaLabelledBy: de,
    ariaLevel: O,
    ariaLive: null,
    ariaModal: Se,
    ariaMultiLine: Se,
    ariaMultiSelectable: Se,
    ariaOrientation: null,
    ariaOwns: de,
    ariaPlaceholder: null,
    ariaPosInSet: O,
    ariaPressed: Se,
    ariaReadOnly: Se,
    ariaRelevant: null,
    ariaRequired: Se,
    ariaRoleDescription: de,
    ariaRowCount: O,
    ariaRowIndex: O,
    ariaRowSpan: O,
    ariaSelected: Se,
    ariaSetSize: O,
    ariaSort: null,
    ariaValueMax: O,
    ariaValueMin: O,
    ariaValueNow: O,
    ariaValueText: null,
    role: null
  },
  transform(e, t) {
    return t === "role" ? t : "aria-" + t.slice(4).toLowerCase();
  }
});
function bu(e, t) {
  return t in e ? e[t] : t;
}
function yu(e, t) {
  return bu(e, t.toLowerCase());
}
const Lh = er({
  attributes: {
    acceptcharset: "accept-charset",
    classname: "class",
    htmlfor: "for",
    httpequiv: "http-equiv"
  },
  mustUseProperty: ["checked", "multiple", "muted", "selected"],
  properties: {
    // Standard Properties.
    abbr: null,
    accept: vn,
    acceptCharset: de,
    accessKey: de,
    action: null,
    allow: null,
    allowFullScreen: G,
    allowPaymentRequest: G,
    allowUserMedia: G,
    alpha: G,
    alt: null,
    as: null,
    async: G,
    autoCapitalize: null,
    autoComplete: de,
    autoFocus: G,
    autoPlay: G,
    blocking: de,
    capture: null,
    charSet: null,
    checked: G,
    cite: null,
    className: de,
    closedBy: null,
    colorSpace: null,
    cols: O,
    colSpan: O,
    command: null,
    commandFor: null,
    content: null,
    contentEditable: Se,
    controls: G,
    controlsList: de,
    coords: O | vn,
    crossOrigin: null,
    data: null,
    dateTime: null,
    decoding: null,
    default: G,
    defer: G,
    dir: null,
    dirName: null,
    disabled: G,
    download: Po,
    draggable: Se,
    encType: null,
    enterKeyHint: null,
    fetchPriority: null,
    form: null,
    formAction: null,
    formEncType: null,
    formMethod: null,
    formNoValidate: G,
    formTarget: null,
    headers: de,
    height: O,
    hidden: Po,
    high: O,
    href: null,
    hrefLang: null,
    htmlFor: de,
    httpEquiv: de,
    id: null,
    imageSizes: null,
    imageSrcSet: null,
    inert: G,
    inputMode: null,
    integrity: null,
    is: null,
    isMap: G,
    itemId: null,
    itemProp: de,
    itemRef: de,
    itemScope: G,
    itemType: de,
    kind: null,
    label: null,
    lang: null,
    language: null,
    list: null,
    loading: null,
    loop: G,
    low: O,
    manifest: null,
    max: null,
    maxLength: O,
    media: null,
    method: null,
    min: null,
    minLength: O,
    multiple: G,
    muted: G,
    name: null,
    nonce: null,
    noModule: G,
    noValidate: G,
    onAbort: null,
    onAfterPrint: null,
    onAuxClick: null,
    onBeforeMatch: null,
    onBeforePrint: null,
    onBeforeToggle: null,
    onBeforeUnload: null,
    onBlur: null,
    onCancel: null,
    onCanPlay: null,
    onCanPlayThrough: null,
    onChange: null,
    onClick: null,
    onClose: null,
    onContextLost: null,
    onContextMenu: null,
    onContextRestored: null,
    onCopy: null,
    onCueChange: null,
    onCut: null,
    onDblClick: null,
    onDrag: null,
    onDragEnd: null,
    onDragEnter: null,
    onDragExit: null,
    onDragLeave: null,
    onDragOver: null,
    onDragStart: null,
    onDrop: null,
    onDurationChange: null,
    onEmptied: null,
    onEnded: null,
    onError: null,
    onFocus: null,
    onFormData: null,
    onHashChange: null,
    onInput: null,
    onInvalid: null,
    onKeyDown: null,
    onKeyPress: null,
    onKeyUp: null,
    onLanguageChange: null,
    onLoad: null,
    onLoadedData: null,
    onLoadedMetadata: null,
    onLoadEnd: null,
    onLoadStart: null,
    onMessage: null,
    onMessageError: null,
    onMouseDown: null,
    onMouseEnter: null,
    onMouseLeave: null,
    onMouseMove: null,
    onMouseOut: null,
    onMouseOver: null,
    onMouseUp: null,
    onOffline: null,
    onOnline: null,
    onPageHide: null,
    onPageShow: null,
    onPaste: null,
    onPause: null,
    onPlay: null,
    onPlaying: null,
    onPopState: null,
    onProgress: null,
    onRateChange: null,
    onRejectionHandled: null,
    onReset: null,
    onResize: null,
    onScroll: null,
    onScrollEnd: null,
    onSecurityPolicyViolation: null,
    onSeeked: null,
    onSeeking: null,
    onSelect: null,
    onSlotChange: null,
    onStalled: null,
    onStorage: null,
    onSubmit: null,
    onSuspend: null,
    onTimeUpdate: null,
    onToggle: null,
    onUnhandledRejection: null,
    onUnload: null,
    onVolumeChange: null,
    onWaiting: null,
    onWheel: null,
    open: G,
    optimum: O,
    pattern: null,
    ping: de,
    placeholder: null,
    playsInline: G,
    popover: null,
    popoverTarget: null,
    popoverTargetAction: null,
    poster: null,
    preload: null,
    readOnly: G,
    referrerPolicy: null,
    rel: de,
    required: G,
    reversed: G,
    rows: O,
    rowSpan: O,
    sandbox: de,
    scope: null,
    scoped: G,
    seamless: G,
    selected: G,
    shadowRootClonable: G,
    shadowRootCustomElementRegistry: G,
    shadowRootDelegatesFocus: G,
    shadowRootMode: null,
    shadowRootSerializable: G,
    shape: null,
    size: O,
    sizes: null,
    slot: null,
    span: O,
    spellCheck: Se,
    src: null,
    srcDoc: null,
    srcLang: null,
    srcSet: null,
    start: O,
    step: null,
    style: null,
    tabIndex: O,
    target: null,
    title: null,
    translate: null,
    type: null,
    typeMustMatch: G,
    useMap: null,
    value: Se,
    width: O,
    wrap: null,
    writingSuggestions: null,
    // Legacy.
    // See: https://html.spec.whatwg.org/#other-elements,-attributes-and-apis
    align: null,
    // Several. Use CSS `text-align` instead,
    aLink: null,
    // `<body>`. Use CSS `a:active {color}` instead
    archive: de,
    // `<object>`. List of URIs to archives
    axis: null,
    // `<td>` and `<th>`. Use `scope` on `<th>`
    background: null,
    // `<body>`. Use CSS `background-image` instead
    bgColor: null,
    // `<body>` and table elements. Use CSS `background-color` instead
    border: O,
    // `<table>`. Use CSS `border-width` instead,
    borderColor: null,
    // `<table>`. Use CSS `border-color` instead,
    bottomMargin: O,
    // `<body>`
    cellPadding: null,
    // `<table>`
    cellSpacing: null,
    // `<table>`
    char: null,
    // Several table elements. When `align=char`, sets the character to align on
    charOff: null,
    // Several table elements. When `char`, offsets the alignment
    classId: null,
    // `<object>`
    clear: null,
    // `<br>`. Use CSS `clear` instead
    code: null,
    // `<object>`
    codeBase: null,
    // `<object>`
    codeType: null,
    // `<object>`
    color: null,
    // `<font>` and `<hr>`. Use CSS instead
    compact: G,
    // Lists. Use CSS to reduce space between items instead
    declare: G,
    // `<object>`
    event: null,
    // `<script>`
    face: null,
    // `<font>`. Use CSS instead
    frame: null,
    // `<table>`
    frameBorder: null,
    // `<iframe>`. Use CSS `border` instead
    hSpace: O,
    // `<img>` and `<object>`
    leftMargin: O,
    // `<body>`
    link: null,
    // `<body>`. Use CSS `a:link {color: *}` instead
    longDesc: null,
    // `<frame>`, `<iframe>`, and `<img>`. Use an `<a>`
    lowSrc: null,
    // `<img>`. Use a `<picture>`
    marginHeight: O,
    // `<body>`
    marginWidth: O,
    // `<body>`
    noResize: G,
    // `<frame>`
    noHref: G,
    // `<area>`. Use no href instead of an explicit `nohref`
    noShade: G,
    // `<hr>`. Use background-color and height instead of borders
    noWrap: G,
    // `<td>` and `<th>`
    object: null,
    // `<applet>`
    profile: null,
    // `<head>`
    prompt: null,
    // `<isindex>`
    rev: null,
    // `<link>`
    rightMargin: O,
    // `<body>`
    rules: null,
    // `<table>`
    scheme: null,
    // `<meta>`
    scrolling: Se,
    // `<frame>`. Use overflow in the child context
    standby: null,
    // `<object>`
    summary: null,
    // `<table>`
    text: null,
    // `<body>`. Use CSS `color` instead
    topMargin: O,
    // `<body>`
    valueType: null,
    // `<param>`
    version: null,
    // `<html>`. Use a doctype.
    vAlign: null,
    // Several. Use CSS `vertical-align` instead
    vLink: null,
    // `<body>`. Use CSS `a:visited {color}` instead
    vSpace: O,
    // `<img>` and `<object>`
    // Non-standard Properties.
    allowTransparency: null,
    autoCorrect: null,
    autoSave: null,
    credentialless: G,
    disablePictureInPicture: G,
    disableRemotePlayback: G,
    exportParts: vn,
    part: de,
    prefix: null,
    property: null,
    results: O,
    security: null,
    unselectable: null
  },
  space: "html",
  transform: yu
}), Mh = er({
  attributes: {
    accentHeight: "accent-height",
    alignmentBaseline: "alignment-baseline",
    arabicForm: "arabic-form",
    baselineShift: "baseline-shift",
    capHeight: "cap-height",
    className: "class",
    clipPath: "clip-path",
    clipRule: "clip-rule",
    colorInterpolation: "color-interpolation",
    colorInterpolationFilters: "color-interpolation-filters",
    colorProfile: "color-profile",
    colorRendering: "color-rendering",
    crossOrigin: "crossorigin",
    dataType: "datatype",
    dominantBaseline: "dominant-baseline",
    enableBackground: "enable-background",
    fillOpacity: "fill-opacity",
    fillRule: "fill-rule",
    floodColor: "flood-color",
    floodOpacity: "flood-opacity",
    fontFamily: "font-family",
    fontSize: "font-size",
    fontSizeAdjust: "font-size-adjust",
    fontStretch: "font-stretch",
    fontStyle: "font-style",
    fontVariant: "font-variant",
    fontWeight: "font-weight",
    glyphName: "glyph-name",
    glyphOrientationHorizontal: "glyph-orientation-horizontal",
    glyphOrientationVertical: "glyph-orientation-vertical",
    hrefLang: "hreflang",
    horizAdvX: "horiz-adv-x",
    horizOriginX: "horiz-origin-x",
    horizOriginY: "horiz-origin-y",
    imageRendering: "image-rendering",
    letterSpacing: "letter-spacing",
    lightingColor: "lighting-color",
    markerEnd: "marker-end",
    markerMid: "marker-mid",
    markerStart: "marker-start",
    maskType: "mask-type",
    navDown: "nav-down",
    navDownLeft: "nav-down-left",
    navDownRight: "nav-down-right",
    navLeft: "nav-left",
    navNext: "nav-next",
    navPrev: "nav-prev",
    navRight: "nav-right",
    navUp: "nav-up",
    navUpLeft: "nav-up-left",
    navUpRight: "nav-up-right",
    onAbort: "onabort",
    onActivate: "onactivate",
    onAfterPrint: "onafterprint",
    onBeforePrint: "onbeforeprint",
    onBegin: "onbegin",
    onCancel: "oncancel",
    onCanPlay: "oncanplay",
    onCanPlayThrough: "oncanplaythrough",
    onChange: "onchange",
    onClick: "onclick",
    onClose: "onclose",
    onCopy: "oncopy",
    onCueChange: "oncuechange",
    onCut: "oncut",
    onDblClick: "ondblclick",
    onDrag: "ondrag",
    onDragEnd: "ondragend",
    onDragEnter: "ondragenter",
    onDragExit: "ondragexit",
    onDragLeave: "ondragleave",
    onDragOver: "ondragover",
    onDragStart: "ondragstart",
    onDrop: "ondrop",
    onDurationChange: "ondurationchange",
    onEmptied: "onemptied",
    onEnd: "onend",
    onEnded: "onended",
    onError: "onerror",
    onFocus: "onfocus",
    onFocusIn: "onfocusin",
    onFocusOut: "onfocusout",
    onHashChange: "onhashchange",
    onInput: "oninput",
    onInvalid: "oninvalid",
    onKeyDown: "onkeydown",
    onKeyPress: "onkeypress",
    onKeyUp: "onkeyup",
    onLoad: "onload",
    onLoadedData: "onloadeddata",
    onLoadedMetadata: "onloadedmetadata",
    onLoadStart: "onloadstart",
    onMessage: "onmessage",
    onMouseDown: "onmousedown",
    onMouseEnter: "onmouseenter",
    onMouseLeave: "onmouseleave",
    onMouseMove: "onmousemove",
    onMouseOut: "onmouseout",
    onMouseOver: "onmouseover",
    onMouseUp: "onmouseup",
    onMouseWheel: "onmousewheel",
    onOffline: "onoffline",
    onOnline: "ononline",
    onPageHide: "onpagehide",
    onPageShow: "onpageshow",
    onPaste: "onpaste",
    onPause: "onpause",
    onPlay: "onplay",
    onPlaying: "onplaying",
    onPopState: "onpopstate",
    onProgress: "onprogress",
    onRateChange: "onratechange",
    onRepeat: "onrepeat",
    onReset: "onreset",
    onResize: "onresize",
    onScroll: "onscroll",
    onSeeked: "onseeked",
    onSeeking: "onseeking",
    onSelect: "onselect",
    onShow: "onshow",
    onStalled: "onstalled",
    onStorage: "onstorage",
    onSubmit: "onsubmit",
    onSuspend: "onsuspend",
    onTimeUpdate: "ontimeupdate",
    onToggle: "ontoggle",
    onUnload: "onunload",
    onVolumeChange: "onvolumechange",
    onWaiting: "onwaiting",
    onZoom: "onzoom",
    overlinePosition: "overline-position",
    overlineThickness: "overline-thickness",
    paintOrder: "paint-order",
    panose1: "panose-1",
    pointerEvents: "pointer-events",
    referrerPolicy: "referrerpolicy",
    renderingIntent: "rendering-intent",
    shapeRendering: "shape-rendering",
    stopColor: "stop-color",
    stopOpacity: "stop-opacity",
    strikethroughPosition: "strikethrough-position",
    strikethroughThickness: "strikethrough-thickness",
    strokeDashArray: "stroke-dasharray",
    strokeDashOffset: "stroke-dashoffset",
    strokeLineCap: "stroke-linecap",
    strokeLineJoin: "stroke-linejoin",
    strokeMiterLimit: "stroke-miterlimit",
    strokeOpacity: "stroke-opacity",
    strokeWidth: "stroke-width",
    tabIndex: "tabindex",
    textAnchor: "text-anchor",
    textDecoration: "text-decoration",
    textRendering: "text-rendering",
    transformOrigin: "transform-origin",
    typeOf: "typeof",
    underlinePosition: "underline-position",
    underlineThickness: "underline-thickness",
    unicodeBidi: "unicode-bidi",
    unicodeRange: "unicode-range",
    unitsPerEm: "units-per-em",
    vAlphabetic: "v-alphabetic",
    vHanging: "v-hanging",
    vIdeographic: "v-ideographic",
    vMathematical: "v-mathematical",
    vectorEffect: "vector-effect",
    vertAdvY: "vert-adv-y",
    vertOriginX: "vert-origin-x",
    vertOriginY: "vert-origin-y",
    wordSpacing: "word-spacing",
    writingMode: "writing-mode",
    xHeight: "x-height",
    // These were camelcased in Tiny. Now lowercased in SVG 2
    playbackOrder: "playbackorder",
    timelineBegin: "timelinebegin"
  },
  properties: {
    about: Ze,
    accentHeight: O,
    accumulate: null,
    additive: null,
    alignmentBaseline: null,
    alphabetic: O,
    amplitude: O,
    arabicForm: null,
    ascent: O,
    attributeName: null,
    attributeType: null,
    azimuth: O,
    bandwidth: null,
    baselineShift: null,
    baseFrequency: null,
    baseProfile: null,
    bbox: null,
    begin: null,
    bias: O,
    by: null,
    calcMode: null,
    capHeight: O,
    className: de,
    clip: null,
    clipPath: null,
    clipPathUnits: null,
    clipRule: null,
    color: null,
    colorInterpolation: null,
    colorInterpolationFilters: null,
    colorProfile: null,
    colorRendering: null,
    content: null,
    contentScriptType: null,
    contentStyleType: null,
    crossOrigin: null,
    cursor: null,
    cx: null,
    cy: null,
    d: null,
    dataType: null,
    defaultAction: null,
    descent: O,
    diffuseConstant: O,
    direction: null,
    display: null,
    dur: null,
    divisor: O,
    dominantBaseline: null,
    download: G,
    dx: null,
    dy: null,
    edgeMode: null,
    editable: null,
    elevation: O,
    enableBackground: null,
    end: null,
    event: null,
    exponent: O,
    externalResourcesRequired: null,
    fill: null,
    fillOpacity: O,
    fillRule: null,
    filter: null,
    filterRes: null,
    filterUnits: null,
    floodColor: null,
    floodOpacity: null,
    focusable: null,
    focusHighlight: null,
    fontFamily: null,
    fontSize: null,
    fontSizeAdjust: null,
    fontStretch: null,
    fontStyle: null,
    fontVariant: null,
    fontWeight: null,
    format: null,
    fr: null,
    from: null,
    fx: null,
    fy: null,
    g1: vn,
    g2: vn,
    glyphName: vn,
    glyphOrientationHorizontal: null,
    glyphOrientationVertical: null,
    glyphRef: null,
    gradientTransform: null,
    gradientUnits: null,
    handler: null,
    hanging: O,
    hatchContentUnits: null,
    hatchUnits: null,
    height: null,
    href: null,
    hrefLang: null,
    horizAdvX: O,
    horizOriginX: O,
    horizOriginY: O,
    id: null,
    ideographic: O,
    imageRendering: null,
    initialVisibility: null,
    in: null,
    in2: null,
    intercept: O,
    k: O,
    k1: O,
    k2: O,
    k3: O,
    k4: O,
    kernelMatrix: Ze,
    kernelUnitLength: null,
    keyPoints: null,
    // SEMI_COLON_SEPARATED
    keySplines: null,
    // SEMI_COLON_SEPARATED
    keyTimes: null,
    // SEMI_COLON_SEPARATED
    kerning: null,
    lang: null,
    lengthAdjust: null,
    letterSpacing: null,
    lightingColor: null,
    limitingConeAngle: O,
    local: null,
    markerEnd: null,
    markerMid: null,
    markerStart: null,
    markerHeight: null,
    markerUnits: null,
    markerWidth: null,
    mask: null,
    maskContentUnits: null,
    maskType: null,
    maskUnits: null,
    mathematical: null,
    max: null,
    media: null,
    mediaCharacterEncoding: null,
    mediaContentEncodings: null,
    mediaSize: O,
    mediaTime: null,
    method: null,
    min: null,
    mode: null,
    name: null,
    navDown: null,
    navDownLeft: null,
    navDownRight: null,
    navLeft: null,
    navNext: null,
    navPrev: null,
    navRight: null,
    navUp: null,
    navUpLeft: null,
    navUpRight: null,
    numOctaves: null,
    observer: null,
    offset: null,
    onAbort: null,
    onActivate: null,
    onAfterPrint: null,
    onBeforePrint: null,
    onBegin: null,
    onCancel: null,
    onCanPlay: null,
    onCanPlayThrough: null,
    onChange: null,
    onClick: null,
    onClose: null,
    onCopy: null,
    onCueChange: null,
    onCut: null,
    onDblClick: null,
    onDrag: null,
    onDragEnd: null,
    onDragEnter: null,
    onDragExit: null,
    onDragLeave: null,
    onDragOver: null,
    onDragStart: null,
    onDrop: null,
    onDurationChange: null,
    onEmptied: null,
    onEnd: null,
    onEnded: null,
    onError: null,
    onFocus: null,
    onFocusIn: null,
    onFocusOut: null,
    onHashChange: null,
    onInput: null,
    onInvalid: null,
    onKeyDown: null,
    onKeyPress: null,
    onKeyUp: null,
    onLoad: null,
    onLoadedData: null,
    onLoadedMetadata: null,
    onLoadStart: null,
    onMessage: null,
    onMouseDown: null,
    onMouseEnter: null,
    onMouseLeave: null,
    onMouseMove: null,
    onMouseOut: null,
    onMouseOver: null,
    onMouseUp: null,
    onMouseWheel: null,
    onOffline: null,
    onOnline: null,
    onPageHide: null,
    onPageShow: null,
    onPaste: null,
    onPause: null,
    onPlay: null,
    onPlaying: null,
    onPopState: null,
    onProgress: null,
    onRateChange: null,
    onRepeat: null,
    onReset: null,
    onResize: null,
    onScroll: null,
    onSeeked: null,
    onSeeking: null,
    onSelect: null,
    onShow: null,
    onStalled: null,
    onStorage: null,
    onSubmit: null,
    onSuspend: null,
    onTimeUpdate: null,
    onToggle: null,
    onUnload: null,
    onVolumeChange: null,
    onWaiting: null,
    onZoom: null,
    opacity: null,
    operator: null,
    order: null,
    orient: null,
    orientation: null,
    origin: null,
    overflow: null,
    overlay: null,
    overlinePosition: O,
    overlineThickness: O,
    paintOrder: null,
    panose1: null,
    path: null,
    pathLength: O,
    patternContentUnits: null,
    patternTransform: null,
    patternUnits: null,
    phase: null,
    ping: de,
    pitch: null,
    playbackOrder: null,
    pointerEvents: null,
    points: null,
    pointsAtX: O,
    pointsAtY: O,
    pointsAtZ: O,
    preserveAlpha: null,
    preserveAspectRatio: null,
    primitiveUnits: null,
    propagate: null,
    property: Ze,
    r: null,
    radius: null,
    referrerPolicy: null,
    refX: null,
    refY: null,
    rel: Ze,
    rev: Ze,
    renderingIntent: null,
    repeatCount: null,
    repeatDur: null,
    requiredExtensions: Ze,
    requiredFeatures: Ze,
    requiredFonts: Ze,
    requiredFormats: Ze,
    resource: null,
    restart: null,
    result: null,
    rotate: null,
    rx: null,
    ry: null,
    scale: null,
    seed: null,
    shapeRendering: null,
    side: null,
    slope: null,
    snapshotTime: null,
    specularConstant: O,
    specularExponent: O,
    spreadMethod: null,
    spacing: null,
    startOffset: null,
    stdDeviation: null,
    stemh: null,
    stemv: null,
    stitchTiles: null,
    stopColor: null,
    stopOpacity: null,
    strikethroughPosition: O,
    strikethroughThickness: O,
    string: null,
    stroke: null,
    strokeDashArray: Ze,
    strokeDashOffset: null,
    strokeLineCap: null,
    strokeLineJoin: null,
    strokeMiterLimit: O,
    strokeOpacity: O,
    strokeWidth: null,
    style: null,
    surfaceScale: O,
    syncBehavior: null,
    syncBehaviorDefault: null,
    syncMaster: null,
    syncTolerance: null,
    syncToleranceDefault: null,
    systemLanguage: Ze,
    tabIndex: O,
    tableValues: null,
    target: null,
    targetX: O,
    targetY: O,
    textAnchor: null,
    textDecoration: null,
    textRendering: null,
    textLength: null,
    timelineBegin: null,
    title: null,
    transformBehavior: null,
    type: null,
    typeOf: Ze,
    to: null,
    transform: null,
    transformOrigin: null,
    u1: null,
    u2: null,
    underlinePosition: O,
    underlineThickness: O,
    unicode: null,
    unicodeBidi: null,
    unicodeRange: null,
    unitsPerEm: O,
    values: null,
    vAlphabetic: O,
    vMathematical: O,
    vectorEffect: null,
    vHanging: O,
    vIdeographic: O,
    version: null,
    vertAdvY: O,
    vertOriginX: O,
    vertOriginY: O,
    viewBox: null,
    viewTarget: null,
    visibility: null,
    width: null,
    widths: null,
    wordSpacing: null,
    writingMode: null,
    x: null,
    x1: null,
    x2: null,
    xChannelSelector: null,
    xHeight: O,
    y: null,
    y1: null,
    y2: null,
    yChannelSelector: null,
    z: null,
    zoomAndPan: null
  },
  space: "svg",
  transform: bu
}), xu = er({
  properties: {
    xLinkActuate: null,
    xLinkArcRole: null,
    xLinkHref: null,
    xLinkRole: null,
    xLinkShow: null,
    xLinkTitle: null,
    xLinkType: null
  },
  space: "xlink",
  transform(e, t) {
    return "xlink:" + t.slice(5).toLowerCase();
  }
}), wu = er({
  attributes: { xmlnsxlink: "xmlns:xlink" },
  properties: { xmlnsXLink: null, xmlns: null },
  space: "xmlns",
  transform: yu
}), vu = er({
  properties: { xmlBase: null, xmlLang: null, xmlSpace: null },
  space: "xml",
  transform(e, t) {
    return "xml:" + t.slice(3).toLowerCase();
  }
}), Fh = {
  classId: "classID",
  dataType: "datatype",
  itemId: "itemID",
  strokeDashArray: "strokeDasharray",
  strokeDashOffset: "strokeDashoffset",
  strokeLineCap: "strokeLinecap",
  strokeLineJoin: "strokeLinejoin",
  strokeMiterLimit: "strokeMiterlimit",
  typeOf: "typeof",
  xLinkActuate: "xlinkActuate",
  xLinkArcRole: "xlinkArcrole",
  xLinkHref: "xlinkHref",
  xLinkRole: "xlinkRole",
  xLinkShow: "xlinkShow",
  xLinkTitle: "xlinkTitle",
  xLinkType: "xlinkType",
  xmlnsXLink: "xmlnsXlink"
}, jh = /[A-Z]/g, ls = /-[a-z]/g, $h = /^data[-\w.:]+$/i;
function Bh(e, t) {
  const n = Io(t);
  let r = t, i = Ye;
  if (n in e.normal)
    return e.property[e.normal[n]];
  if (n.length > 4 && n.slice(0, 4) === "data" && $h.test(t)) {
    if (t.charAt(4) === "-") {
      const o = t.slice(5).replace(ls, Uh);
      r = "data" + o.charAt(0).toUpperCase() + o.slice(1);
    } else {
      const o = t.slice(4);
      if (!ls.test(o)) {
        let a = o.replace(jh, qh);
        a.charAt(0) !== "-" && (a = "-" + a), t = "data" + a;
      }
    }
    i = da;
  }
  return new i(r, t);
}
function qh(e) {
  return "-" + e.toLowerCase();
}
function Uh(e) {
  return e.charAt(1).toUpperCase();
}
const Hh = gu([mu, Lh, xu, wu, vu], "html"), pa = gu([mu, Mh, xu, wu, vu], "svg");
function Qh(e) {
  return e.join(" ").trim();
}
var us = /\/\*(?:[^*]|\*(?!\/))*\*\//g, Vh = /\n/g, Kh = /^\s*/, Wh = /^(\*?[-#/*\\\w]+(\[[0-9a-z_-]+\])?)\s*/, Yh = /^:\s*/, Xh = /^((?:'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|url\((?:'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|[^)]*)\)|[^};])+)/, Gh = /^[;\s]*/, Jh = `
`, cs = "/", ds = "*", dr = "", Zh = "comment", ef = "declaration";
function tf(e, t) {
  if (typeof e != "string")
    throw new TypeError("First argument must be a string");
  if (!e) return [];
  t = t || {};
  var n = 1, r = 1;
  function i(g) {
    var y = g.match(Vh);
    y && (n += y.length);
    var C = g.lastIndexOf(Jh);
    r = ~C ? g.length - C : r + g.length;
  }
  function o() {
    var g = { line: n, column: r };
    return function(y) {
      return y.position = new a(g), u(), y;
    };
  }
  function a(g) {
    this.start = g, this.end = { line: n, column: r }, this.source = t.source;
  }
  a.prototype.content = e;
  function s(g) {
    var y = new Error(
      t.source + ":" + n + ":" + r + ": " + g
    );
    if (y.reason = g, y.filename = t.source, y.line = n, y.column = r, y.source = e, !t.silent) throw y;
  }
  function l(g) {
    var y = g.exec(e);
    if (y) {
      var C = y[0];
      return i(C), e = e.slice(C.length), y;
    }
  }
  function u() {
    l(Kh);
  }
  function d(g) {
    for (var y; y = c(); )
      g.push(y);
    return g;
  }
  function c() {
    var g = o();
    if (!(cs != e.charAt(0) || ds != e.charAt(1))) {
      for (var y = 2; dr != e.charAt(y) && (ds != e.charAt(y) || cs != e.charAt(y + 1)); )
        ++y;
      if (y += 2, dr === e.charAt(y - 1))
        return s("End of comment missing");
      var C = e.slice(2, y - 2);
      return r += 2, i(C), e = e.slice(y), r += 2, g({
        type: Zh,
        comment: C
      });
    }
  }
  function h() {
    var g = o(), y = l(Wh);
    if (y) {
      if (c(), !l(Yh)) return s("property missing ':'");
      var C = l(Xh), v = g({
        type: ef,
        property: y[0].replace(us, dr).trim(),
        value: C ? C[0].replace(us, dr).trim() : dr
      });
      return l(Gh), v;
    }
  }
  function p() {
    var g = [];
    d(g);
    for (var y; y = h(); )
      g.push(y), d(g);
    return g;
  }
  return u(), p();
}
function nf(e, t) {
  let n = null;
  if (!e || typeof e != "string") return n;
  const r = tf(e), i = typeof t == "function";
  return r.forEach((o) => {
    if (o.type !== "declaration") return;
    const { property: a, value: s } = o;
    i ? t(a, s, o) : s && (n = n ?? {}, n[a] = s);
  }), n;
}
const ku = Cu("end"), ha = Cu("start");
function Cu(e) {
  return t;
  function t(n) {
    const r = n && n.position && n.position[e] || {};
    if (typeof r.line == "number" && r.line > 0 && typeof r.column == "number" && r.column > 0)
      return {
        line: r.line,
        column: r.column,
        offset: typeof r.offset == "number" && r.offset > -1 ? r.offset : void 0
      };
  }
}
function rf(e) {
  const t = ha(e), n = ku(e);
  if (t && n)
    return { start: t, end: n };
}
function xr(e) {
  return !e || typeof e != "object" ? "" : "position" in e || "type" in e ? ps(e.position) : "start" in e || "end" in e ? ps(e) : "line" in e || "column" in e ? zo(e) : "";
}
function zo(e) {
  return hs(e && e.line) + ":" + hs(e && e.column);
}
function ps(e) {
  return zo(e && e.start) + "-" + zo(e && e.end);
}
function hs(e) {
  return e && typeof e == "number" ? e : 1;
}
class Ti extends Error {
  /**
   * Create a message for `reason`.
   *
   * > 🪦 **Note**: also has obsolete signatures.
   *
   * @overload
   * @param {string} reason
   *   Reason for message, should use markdown.
   * @param {Options | null | undefined} [options]
   *   Configuration (optional).
   * @returns
   *   Instance of `VFileMessage`.
   *
   * @overload
   * @param {string} reason
   *   Reason for message, should use markdown.
   * @param {Node | NodeLike | null | undefined} parent
   *   Node or node-like, used for `ancestors` and `place`.
   * @param {string | null | undefined} [origin]
   *   Place in code where the message originates (optional).
   * @returns
   *   Instance of `VFileMessage`.
   *
   * @overload
   * @param {string} reason
   *   Reason for message, should use markdown.
   * @param {Point | Position | null | undefined} place
   *   Place of message.
   * @param {string | null | undefined} [origin]
   *   Place in code where the message originates (optional).
   * @returns
   *   Instance of `VFileMessage`.
   *
   * @overload
   * @param {string} reason
   *   Reason for message, should use markdown.
   * @param {string | null | undefined} [origin]
   *   Place in code where the message originates (optional).
   * @returns
   *   Instance of `VFileMessage`.
   *
   * @overload
   * @param {Error | VFileMessage} cause
   *   Original error cause of the message.
   * @param {Node | NodeLike | null | undefined} parent
   *   Node or node-like, used for `ancestors` and `place`.
   * @param {string | null | undefined} [origin]
   *   Place in code where the message originates (optional).
   * @returns
   *   Instance of `VFileMessage`.
   *
   * @overload
   * @param {Error | VFileMessage} cause
   *   Original error cause of the message.
   * @param {Point | Position | null | undefined} place
   *   Place of message.
   * @param {string | null | undefined} [origin]
   *   Place in code where the message originates (optional).
   * @returns
   *   Instance of `VFileMessage`.
   *
   * @overload
   * @param {Error | VFileMessage} cause
   *   Original error cause of the message.
   * @param {string | null | undefined} [origin]
   *   Place in code where the message originates (optional).
   * @returns
   *   Instance of `VFileMessage`.
   *
   * @param {Error | VFileMessage | string} causeOrReason
   *   Reason for message, should use markdown.
   * @param {Node | NodeLike | Options | Point | Position | string | null | undefined} [optionsOrParentOrPlace]
   *   Configuration (optional).
   * @param {string | null | undefined} [origin]
   *   Place in code where the message originates (example:
   *   `'my-package:my-rule'` or `'my-rule'`).
   * @returns
   *   Instance of `VFileMessage`.
   */
  // eslint-disable-next-line complexity
  constructor(t, n, r) {
    super(), typeof n == "string" && (r = n, n = void 0);
    let i = "", o = {}, a = !1;
    if (n && ("line" in n && "column" in n ? o = { place: n } : "start" in n && "end" in n ? o = { place: n } : "type" in n ? o = {
      ancestors: [n],
      place: n.position
    } : o = { ...n }), typeof t == "string" ? i = t : !o.cause && t && (a = !0, i = t.message, o.cause = t), !o.ruleId && !o.source && typeof r == "string") {
      const l = r.indexOf(":");
      l === -1 ? o.ruleId = r : (o.source = r.slice(0, l), o.ruleId = r.slice(l + 1));
    }
    if (!o.place && o.ancestors) {
      const l = o.ancestors[o.ancestors.length - 1];
      l && (o.place = l.position);
    }
    const s = o.place && "start" in o.place ? o.place.start : o.place;
    this.ancestors = o.ancestors || void 0, this.cause = o.cause || void 0, this.column = s ? s.column : void 0, this.fatal = void 0, this.file = "", this.message = i, this.line = s ? s.line : void 0, this.name = xr(o.place) || "1:1", this.place = o.place || void 0, this.reason = this.message, this.ruleId = o.ruleId || void 0, this.source = o.source || void 0, this.stack = a && o.cause && typeof o.cause.stack == "string" ? o.cause.stack : "", this.actual = void 0, this.expected = void 0, this.note = void 0, this.url = void 0;
  }
}
Object.defineProperties(Ti.prototype, {
  file: { configurable: !0, enumerable: !0, value: "", writable: !0 },
  name: { configurable: !0, enumerable: !0, value: "", writable: !0 },
  reason: { configurable: !0, enumerable: !0, value: "", writable: !0 },
  message: { configurable: !0, enumerable: !0, value: "", writable: !0 },
  stack: { configurable: !0, enumerable: !0, value: "", writable: !0 },
  column: { configurable: !0, enumerable: !0, writable: !0 },
  line: { configurable: !0, enumerable: !0, writable: !0 },
  ancestors: { configurable: !0, enumerable: !0, writable: !0 },
  cause: { configurable: !0, enumerable: !0, writable: !0 },
  fatal: { configurable: !0, enumerable: !0, writable: !0 },
  place: { configurable: !0, enumerable: !0, writable: !0 },
  ruleId: { configurable: !0, enumerable: !0, writable: !0 },
  source: { configurable: !0, enumerable: !0, writable: !0 }
});
const fa = {}.hasOwnProperty, of = /* @__PURE__ */ new Map(), af = /[A-Z]/g, sf = /-([a-z])/g, lf = /* @__PURE__ */ new Set(["table", "tbody", "thead", "tfoot", "tr"]), uf = /* @__PURE__ */ new Set(["td", "th"]), Su = "https://github.com/syntax-tree/hast-util-to-jsx-runtime";
function cf(e, t) {
  if (!t || t.Fragment === void 0)
    throw new TypeError("Expected `Fragment` in options");
  const n = t.filePath || void 0;
  let r;
  if (t.development) {
    if (typeof t.jsxDEV != "function")
      throw new TypeError(
        "Expected `jsxDEV` in options when `development: true`"
      );
    r = yf(n, t.jsxDEV);
  } else {
    if (typeof t.jsx != "function")
      throw new TypeError("Expected `jsx` in production options");
    if (typeof t.jsxs != "function")
      throw new TypeError("Expected `jsxs` in production options");
    r = bf(n, t.jsx, t.jsxs);
  }
  const i = {
    Fragment: t.Fragment,
    ancestors: [],
    components: t.components || {},
    create: r,
    elementAttributeNameCase: t.elementAttributeNameCase || "react",
    evaluater: t.createEvaluater ? t.createEvaluater() : void 0,
    filePath: n,
    ignoreInvalidStyle: t.ignoreInvalidStyle || !1,
    passKeys: t.passKeys !== !1,
    passNode: t.passNode || !1,
    schema: t.space === "svg" ? pa : Hh,
    stylePropertyNameCase: t.stylePropertyNameCase || "dom",
    tableCellAlignToStyle: t.tableCellAlignToStyle !== !1
  }, o = _u(i, e, void 0);
  return o && typeof o != "string" ? o : i.create(
    e,
    i.Fragment,
    { children: o || void 0 },
    void 0
  );
}
function _u(e, t, n) {
  if (t.type === "element")
    return df(e, t, n);
  if (t.type === "mdxFlowExpression" || t.type === "mdxTextExpression")
    return pf(e, t);
  if (t.type === "mdxJsxFlowElement" || t.type === "mdxJsxTextElement")
    return ff(e, t, n);
  if (t.type === "mdxjsEsm")
    return hf(e, t);
  if (t.type === "root")
    return gf(e, t, n);
  if (t.type === "text")
    return mf(e, t);
}
function df(e, t, n) {
  const r = e.schema;
  let i = r;
  t.tagName.toLowerCase() === "svg" && r.space === "html" && (i = pa, e.schema = i), e.ancestors.push(t);
  const o = Du(e, t.tagName, !1), a = xf(e, t);
  let s = ma(e, t);
  return lf.has(t.tagName) && (s = s.filter(function(l) {
    return typeof l == "string" ? !zh(l) : !0;
  })), Eu(e, a, o, t), ga(a, s), e.ancestors.pop(), e.schema = r, e.create(t, o, a, n);
}
function pf(e, t) {
  if (t.data && t.data.estree && e.evaluater) {
    const r = t.data.estree.body[0];
    return r.type, /** @type {Child | undefined} */
    e.evaluater.evaluateExpression(r.expression);
  }
  Dr(e, t.position);
}
function hf(e, t) {
  if (t.data && t.data.estree && e.evaluater)
    return (
      /** @type {Child | undefined} */
      e.evaluater.evaluateProgram(t.data.estree)
    );
  Dr(e, t.position);
}
function ff(e, t, n) {
  const r = e.schema;
  let i = r;
  t.name === "svg" && r.space === "html" && (i = pa, e.schema = i), e.ancestors.push(t);
  const o = t.name === null ? e.Fragment : Du(e, t.name, !0), a = wf(e, t), s = ma(e, t);
  return Eu(e, a, o, t), ga(a, s), e.ancestors.pop(), e.schema = r, e.create(t, o, a, n);
}
function gf(e, t, n) {
  const r = {};
  return ga(r, ma(e, t)), e.create(t, e.Fragment, r, n);
}
function mf(e, t) {
  return t.value;
}
function Eu(e, t, n, r) {
  typeof n != "string" && n !== e.Fragment && e.passNode && (t.node = r);
}
function ga(e, t) {
  if (t.length > 0) {
    const n = t.length > 1 ? t : t[0];
    n && (e.children = n);
  }
}
function bf(e, t, n) {
  return r;
  function r(i, o, a, s) {
    const u = Array.isArray(a.children) ? n : t;
    return s ? u(o, a, s) : u(o, a);
  }
}
function yf(e, t) {
  return n;
  function n(r, i, o, a) {
    const s = Array.isArray(o.children), l = ha(r);
    return t(
      i,
      o,
      a,
      s,
      {
        columnNumber: l ? l.column - 1 : void 0,
        fileName: e,
        lineNumber: l ? l.line : void 0
      },
      void 0
    );
  }
}
function xf(e, t) {
  const n = {};
  let r, i;
  for (i in t.properties)
    if (i !== "children" && fa.call(t.properties, i)) {
      const o = vf(e, i, t.properties[i]);
      if (o) {
        const [a, s] = o;
        e.tableCellAlignToStyle && a === "align" && typeof s == "string" && uf.has(t.tagName) ? r = s : n[a] = s;
      }
    }
  if (r) {
    const o = (
      /** @type {Style} */
      n.style || (n.style = {})
    );
    o[e.stylePropertyNameCase === "css" ? "text-align" : "textAlign"] = r;
  }
  return n;
}
function wf(e, t) {
  const n = {};
  for (const r of t.attributes)
    if (r.type === "mdxJsxExpressionAttribute")
      if (r.data && r.data.estree && e.evaluater) {
        const o = r.data.estree.body[0];
        o.type;
        const a = o.expression;
        a.type;
        const s = a.properties[0];
        s.type, Object.assign(
          n,
          e.evaluater.evaluateExpression(s.argument)
        );
      } else
        Dr(e, t.position);
    else {
      const { name: i } = r;
      let o;
      if (r.value && typeof r.value == "object")
        if (r.value.data && r.value.data.estree && e.evaluater) {
          const s = r.value.data.estree.body[0];
          s.type, o = e.evaluater.evaluateExpression(s.expression);
        } else
          Dr(e, t.position);
      else
        o = r.value === null ? !0 : r.value;
      n[i] = /** @type {Props[keyof Props]} */
      o;
    }
  return n;
}
function ma(e, t) {
  const n = [];
  let r = -1;
  const i = e.passKeys ? /* @__PURE__ */ new Map() : of;
  for (; ++r < t.children.length; ) {
    const o = t.children[r];
    let a;
    if (e.passKeys) {
      const l = o.type === "element" ? o.tagName : o.type === "mdxJsxFlowElement" || o.type === "mdxJsxTextElement" ? o.name : void 0;
      if (l) {
        const u = i.get(l) || 0;
        a = l + "-" + u, i.set(l, u + 1);
      }
    }
    const s = _u(e, o, a);
    s !== void 0 && n.push(s);
  }
  return n;
}
function vf(e, t, n) {
  if (n == null || typeof n == "number" && Number.isNaN(n))
    return;
  const r = Bh(e.schema, t);
  return Array.isArray(n) && (n = r.commaSeparated ? Ah(n) : Qh(n)), r.property === "style" ? ["style", typeof n == "object" ? e.stylePropertyNameCase === "dom" ? n : Cf(n) : kf(e, String(n))] : [
    e.elementAttributeNameCase === "react" && r.space ? Fh[r.property] || r.property : r.attribute,
    n
  ];
}
function kf(e, t) {
  const n = {};
  try {
    nf(t, function(r, i) {
      if (r && i) {
        let o = r;
        o.slice(0, 2) !== "--" && (o = o.toLowerCase(), e.stylePropertyNameCase === "dom" && (o.slice(0, 4) === "-ms-" && (o = o.slice(1)), o = o.replace(sf, Ef))), n[o] = i;
      }
    });
  } catch (r) {
    if (e.ignoreInvalidStyle)
      return {};
    const i = (
      /** @type {Error} */
      r
    ), o = new Ti("Cannot parse `style` attribute", {
      ancestors: e.ancestors,
      cause: i,
      ruleId: "style",
      source: "hast-util-to-jsx-runtime"
    });
    throw o.file = e.filePath || void 0, o.url = Su + "#cannot-parse-style-attribute", o;
  }
  return n;
}
function Du(e, t, n) {
  let r;
  if (!n)
    r = { type: "Literal", value: t };
  else if (t.includes(".")) {
    const i = t.split(".");
    let o = -1, a;
    for (; ++o < i.length; ) {
      const s = os(i[o]) ? { type: "Identifier", name: i[o] } : { type: "Literal", value: i[o] };
      a = a ? {
        type: "MemberExpression",
        object: a,
        property: s,
        computed: !!(o && s.type === "Literal"),
        optional: !1
      } : s;
    }
    r = a;
  } else
    r = os(t) && !/^[a-z]/.test(t) ? { type: "Identifier", name: t } : { type: "Literal", value: t };
  if (r.type === "Literal") {
    const i = (
      /** @type {string | number} */
      r.value
    );
    return fa.call(e.components, i) ? e.components[i] : i;
  }
  if (e.evaluater)
    return e.evaluater.evaluateExpression(r);
  Dr(e);
}
function Dr(e, t) {
  const n = new Ti(
    "Cannot handle MDX estrees without `createEvaluater`",
    {
      ancestors: e.ancestors,
      place: t,
      ruleId: "mdx-estree",
      source: "hast-util-to-jsx-runtime"
    }
  );
  throw n.file = e.filePath || void 0, n.url = Su + "#cannot-handle-mdx-estrees-without-createevaluater", n;
}
function Cf(e) {
  const t = {};
  let n;
  for (n in e)
    fa.call(e, n) && (t[Sf(n)] = e[n]);
  return t;
}
function Sf(e) {
  if (e.slice(0, 2) === "--") return e;
  let t = e.replace(af, _f);
  return t.slice(0, 3) === "ms-" && (t = "-" + t), t;
}
function _f(e) {
  return "-" + e.toLowerCase();
}
function Ef(e, t) {
  return t.toUpperCase();
}
const Wi = {
  action: ["form"],
  cite: ["blockquote", "del", "ins", "q"],
  data: ["object"],
  formAction: ["button", "input"],
  href: ["a", "area", "base", "link"],
  icon: ["menuitem"],
  itemId: null,
  manifest: ["html"],
  ping: ["a", "area"],
  poster: ["video"],
  src: [
    "audio",
    "embed",
    "iframe",
    "img",
    "input",
    "script",
    "source",
    "track",
    "video"
  ]
}, Df = {};
function Ii(e, t) {
  const n = Df, r = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, i = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Nu(e, r, i);
}
function Nu(e, t, n) {
  if (Nf(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return fs(e.children, t, n);
  }
  return Array.isArray(e) ? fs(e, t, n) : "";
}
function fs(e, t, n) {
  const r = [];
  let i = -1;
  for (; ++i < e.length; )
    r[i] = Nu(e[i], t, n);
  return r.join("");
}
function Nf(e) {
  return !!(e && typeof e == "object");
}
const gs = document.createElement("i");
function ba(e) {
  const t = "&" + e + ";";
  gs.innerHTML = t;
  const n = gs.textContent;
  return n.charCodeAt(n.length - 1) === 59 && e !== "semi" || n === t ? !1 : n;
}
function ht(e, t, n, r) {
  const i = e.length;
  let o = 0, a;
  if (t < 0 ? t = -t > i ? 0 : i + t : t = t > i ? i : t, n = n > 0 ? n : 0, r.length < 1e4)
    a = Array.from(r), a.unshift(t, n), e.splice(...a);
  else
    for (n && e.splice(t, n); o < r.length; )
      a = r.slice(o, o + 1e4), a.unshift(t, 0), e.splice(...a), o += 1e4, t += 1e4;
}
function st(e, t) {
  return e.length > 0 ? (ht(e, e.length, 0, t), e) : t;
}
const ms = {}.hasOwnProperty;
function Au(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Af(t, e[n]);
  return t;
}
function Af(e, t) {
  let n;
  for (n in t) {
    const i = (ms.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let a;
    if (o)
      for (a in o) {
        ms.call(i, a) || (i[a] = []);
        const s = o[a];
        Tf(
          // @ts-expect-error Looks like a list.
          i[a],
          Array.isArray(s) ? s : s ? [s] : []
        );
      }
  }
}
function Tf(e, t) {
  let n = -1;
  const r = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : r).push(t[n]);
  ht(e, 0, 0, r);
}
function Tu(e, t) {
  const n = Number.parseInt(e, t);
  return (
    // C0 except for HT, LF, FF, CR, space.
    n < 9 || n === 11 || n > 13 && n < 32 || // Control character (DEL) of C0, and C1 controls.
    n > 126 && n < 160 || // Lone high surrogates and low surrogates.
    n > 55295 && n < 57344 || // Noncharacters.
    n > 64975 && n < 65008 || /* eslint-disable no-bitwise */
    (n & 65535) === 65535 || (n & 65535) === 65534 || /* eslint-enable no-bitwise */
    // Out of range
    n > 1114111 ? "�" : String.fromCodePoint(n)
  );
}
function ft(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
const Pe = an(/[A-Za-z]/), Re = an(/[\dA-Za-z]/), If = an(/[#-'*+\--9=?A-Z^-~]/);
function yi(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
const Oo = an(/\d/), Pf = an(/[\dA-Fa-f]/), Iu = an(/[!-/:-@[-`{-~]/);
function W(e) {
  return e !== null && e < -2;
}
function pe(e) {
  return e !== null && (e < 0 || e === 32);
}
function ne(e) {
  return e === -2 || e === -1 || e === 32;
}
const Br = an(new RegExp("\\p{P}|\\p{S}", "u")), _n = an(/\s/);
function an(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function tr(e) {
  const t = [];
  let n = -1, r = 0, i = 0;
  for (; ++n < e.length; ) {
    const o = e.charCodeAt(n);
    let a = "";
    if (o === 37 && Re(e.charCodeAt(n + 1)) && Re(e.charCodeAt(n + 2)))
      i = 2;
    else if (o < 128)
      /[!#$&-;=?-Z_a-z~]/.test(String.fromCharCode(o)) || (a = String.fromCharCode(o));
    else if (o > 55295 && o < 57344) {
      const s = e.charCodeAt(n + 1);
      o < 56320 && s > 56319 && s < 57344 ? (a = String.fromCharCode(o, s), i = 1) : a = "�";
    } else
      a = String.fromCharCode(o);
    a && (t.push(e.slice(r, n), encodeURIComponent(a)), r = n + i + 1, a = ""), i && (n += i, i = 0);
  }
  return t.join("") + e.slice(r);
}
function ae(e, t, n, r) {
  const i = r ? r - 1 : 1 / 0;
  let o = 0;
  return a;
  function a(l) {
    return ne(l) ? (e.enter(n), s(l)) : t(l);
  }
  function s(l) {
    return ne(l) && o++ < i ? (e.consume(l), s) : (e.exit(n), t(l));
  }
}
function Pu(e, t, n, r, i, o) {
  let a = 0;
  return s;
  function s(d) {
    return ne(d) ? (e.enter(r), l(d)) : u(d);
  }
  function l(d) {
    return ne(d) && a < o ? (e.consume(d), a++, l) : (e.exit(r), u(d));
  }
  function u(d) {
    return a >= i ? t(d) : n(d);
  }
}
const Rf = {
  tokenize: zf
};
function zf(e) {
  const t = e.attempt(this.parser.constructs.contentInitial, r, i);
  let n;
  return t;
  function r(s) {
    if (s === null) {
      e.consume(s);
      return;
    }
    return e.enter("lineEnding"), e.consume(s), e.exit("lineEnding"), ae(e, t, "linePrefix");
  }
  function i(s) {
    return e.enter("paragraph"), o(s);
  }
  function o(s) {
    const l = e.enter("chunkText", {
      contentType: "text",
      previous: n
    });
    return n && (n.next = l), n = l, a(s);
  }
  function a(s) {
    if (s === null) {
      e.exit("chunkText"), e.exit("paragraph"), e.consume(s);
      return;
    }
    return W(s) ? (e.consume(s), e.exit("chunkText"), o) : (e.consume(s), a);
  }
}
let xi = class {
  /**
   * Create a new edit map.
   *
   * @returns
   *   New instance.
   */
  constructor() {
    this.index = /* @__PURE__ */ new Map(), this.map = [];
  }
  /**
   * Create an edit: a remove and/or add at a certain place.
   *
   * @param {number} index
   *   Index at which to apply the edit.
   * @param {number} remove
   *   Count of items to remove at the index.
   * @param {Array<Event>} add
   *   Items to add at the index.
   * @returns {undefined}
   *   Nothing.
   */
  add(t, n, r) {
    bs(this, t, n, r, !1);
  }
  /**
   * Create an edit: but insert `add` before existing additions, instead of
   * after them.
   *
   * @param {number} index
   *   Index at which to apply the edit.
   * @param {number} remove
   *   Count of items to remove at the index.
   * @param {Array<Event>} add
   *   Items to add at the index.
   * @returns {undefined}
   *   Nothing.
   */
  addBefore(t, n, r) {
    bs(this, t, n, r, !0);
  }
  /**
   * Done, change the events.
   *
   * @param {Array<Event>} events
   *   List of events to apply the edits to.
   * @returns {undefined}
   *   Nothing.
   */
  consume(t) {
    if (this.map.sort(function(o, a) {
      return o[0] - a[0];
    }), this.map.length === 0)
      return;
    let n = this.map.length;
    const r = [];
    for (; n > 0; )
      n -= 1, r.push(t.slice(this.map[n][0] + this.map[n][1]), this.map[n][2]), t.length = this.map[n][0];
    r.push(t.slice()), t.length = 0;
    let i = r.pop();
    for (; i; ) {
      for (const o of i)
        t.push(o);
      i = r.pop();
    }
    this.map.length = 0, this.index.clear();
  }
};
function bs(e, t, n, r, i) {
  if (n === 0 && r.length === 0)
    return;
  const o = e.index.get(t);
  if (o) {
    o[1] += n, i ? (r.push(...o[2]), o[2] = r) : o[2].push(...r);
    return;
  }
  const a = [t, n, r];
  e.map.push(a), e.index.set(t, a);
}
const Of = {
  tokenize: Lf
}, ys = {
  tokenize: Mf
};
function Lf(e) {
  const t = this, n = [];
  let r = 0, i, o, a;
  return s;
  function s(b) {
    if (r < n.length) {
      const E = n[r];
      return t.containerState = E[1], e.attempt(E[0].continuation, l, u)(b);
    }
    return u(b);
  }
  function l(b) {
    if (r++, t.containerState._closeFlow) {
      t.containerState._closeFlow = void 0, i && _();
      const E = t.events.length;
      let D = E, x;
      for (; D--; )
        if (t.events[D][0] === "exit" && t.events[D][1].type === "chunkFlow") {
          x = t.events[D][1].end;
          break;
        }
      v(r);
      let N = E;
      for (; N < t.events.length; )
        t.events[N][1].end = {
          ...x
        }, N++;
      const R = new xi();
      return R.add(D + 1, 0, t.events.slice(E)), R.add(E, N - E, []), R.consume(t.events), u(b);
    }
    return s(b);
  }
  function u(b) {
    if (r === n.length) {
      if (!i)
        return h(b);
      if (i.currentConstruct && i.currentConstruct.concrete)
        return g(b);
      t.interrupt = !!(i.currentConstruct && !i._gfmTableDynamicInterruptHack);
    }
    return t.containerState = {}, e.check(ys, d, c)(b);
  }
  function d(b) {
    return i && _(), v(r), h(b);
  }
  function c(b) {
    return t.parser.lazy[t.now().line] = r !== n.length, a = t.now().offset, g(b);
  }
  function h(b) {
    return t.containerState = {}, e.attempt(ys, p, g)(b);
  }
  function p(b) {
    return r++, n.push([t.currentConstruct, t.containerState]), h(b);
  }
  function g(b) {
    if (b === null) {
      i && _(), v(0), e.consume(b);
      return;
    }
    return i = i || t.parser.flow(t.now()), e.enter("chunkFlow", {
      _tokenizer: i,
      contentType: "flow",
      previous: o
    }), y(b);
  }
  function y(b) {
    if (b === null) {
      C(e.exit("chunkFlow"), !0), v(0), e.consume(b);
      return;
    }
    return W(b) ? (e.consume(b), C(e.exit("chunkFlow")), r = 0, t.interrupt = void 0, s) : (e.consume(b), y);
  }
  function C(b, E) {
    const D = t.sliceStream(b);
    if (E && D.push(null), b.previous = o, o && (o.next = b), o = b, i.defineSkip(b.start), i.write(D), t.parser.lazy[b.start.line]) {
      let x = i.events.length;
      for (; x--; )
        if (
          // The token starts before the line ending…
          i.events[x][1].start.offset < a && // …and either is not ended yet…
          (!i.events[x][1].end || // …or ends after it.
          i.events[x][1].end.offset > a)
        )
          return;
      const N = t.events.length;
      let R = N, F, S;
      for (; R--; )
        if (t.events[R][0] === "exit" && t.events[R][1].type === "chunkFlow") {
          if (F) {
            S = t.events[R][1].end;
            break;
          }
          F = !0;
        }
      for (v(r), x = N; x < t.events.length; )
        t.events[x][1].end = {
          ...S
        }, x++;
      const I = new xi();
      I.add(R + 1, 0, t.events.slice(N)), I.add(N, x - N, []), I.consume(t.events);
    }
  }
  function v(b) {
    let E = n.length;
    for (; E-- > b; ) {
      const D = n[E];
      t.containerState = D[1], D[0].exit.call(t, e);
    }
    n.length = b;
  }
  function _() {
    i.write([null]), o = void 0, i = void 0, t.containerState._closeFlow = void 0;
  }
}
function Mf(e, t, n) {
  return ae(e, e.attempt(this.parser.constructs.document, t, n), "linePrefix", this.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4);
}
function rn(e) {
  if (e === null || pe(e) || _n(e))
    return 1;
  if (Br(e))
    return 2;
}
function Pi(e, t, n) {
  const r = [];
  let i = -1;
  for (; ++i < e.length; ) {
    const o = e[i].resolveAll;
    o && !r.includes(o) && (t = o(t, n), r.push(o));
  }
  return t;
}
const Lo = {
  name: "attention",
  resolveAll: Ff,
  tokenize: jf
};
function Ff(e, t) {
  let n = -1, r;
  for (; ++n < e.length; )
    if (e[n][0] === "enter" && e[n][1].type === "attentionSequence" && e[n][1]._close) {
      let i = n;
      for (; i--; )
        if (e[i][0] === "exit" && e[i][1].type === "attentionSequence" && e[i][1]._open && // If the markers are the same:
        t.sliceSerialize(e[i][1]).charCodeAt(0) === t.sliceSerialize(e[n][1]).charCodeAt(0)) {
          if ((e[i][1]._close || e[n][1]._open) && (e[n][1].end.offset - e[n][1].start.offset) % 3 && !((e[i][1].end.offset - e[i][1].start.offset + e[n][1].end.offset - e[n][1].start.offset) % 3))
            continue;
          const o = e[i][1].end.offset - e[i][1].start.offset > 1 && e[n][1].end.offset - e[n][1].start.offset > 1 ? 2 : 1, a = {
            ...e[i][1].end
          }, s = {
            ...e[n][1].start
          };
          xs(a, -o), xs(s, o);
          const l = {
            type: o > 1 ? "strongSequence" : "emphasisSequence",
            start: a,
            end: {
              ...e[i][1].end
            }
          }, u = {
            type: o > 1 ? "strongSequence" : "emphasisSequence",
            start: {
              ...e[n][1].start
            },
            end: s
          }, d = {
            type: o > 1 ? "strongText" : "emphasisText",
            start: {
              ...e[i][1].end
            },
            end: {
              ...e[n][1].start
            }
          }, c = {
            type: o > 1 ? "strong" : "emphasis",
            start: {
              ...l.start
            },
            end: {
              ...u.end
            }
          };
          e[i][1].end = {
            ...l.start
          }, e[n][1].start = {
            ...u.end
          }, r = [], e[i][1].end.offset - e[i][1].start.offset && (r = st(r, [["enter", e[i][1], t], ["exit", e[i][1], t]])), r = st(r, [["enter", c, t], ["enter", l, t], ["exit", l, t], ["enter", d, t]]), r = st(r, Pi(t.parser.constructs.insideSpan.null, e.slice(i + 1, n), t)), r = st(r, [["exit", d, t], ["enter", u, t], ["exit", u, t], ["exit", c, t]]);
          let h = 0;
          e[n][1].end.offset - e[n][1].start.offset && (h = 2, r = st(r, [["enter", e[n][1], t], ["exit", e[n][1], t]])), ht(e, i - 1, n - i + 3, r), n = i + r.length - h - 2;
          break;
        }
    }
  for (n = -1; ++n < e.length; )
    e[n][1].type === "attentionSequence" && (e[n][1].type = "data");
  return e;
}
function jf(e, t) {
  const n = this.parser.constructs.attentionMarkers.null, r = this.previous, i = rn(r);
  let o;
  return a;
  function a(l) {
    return o = l, e.enter("attentionSequence"), s(l);
  }
  function s(l) {
    if (l === o)
      return e.consume(l), s;
    const u = e.exit("attentionSequence"), d = rn(l), c = !d || d === 2 && i || n.includes(l) && l !== 42 && l !== 95, h = !i || i === 2 && d || n.includes(r) && r !== 42 && r !== 95;
    return u._open = !!(o === 42 ? c : c && (i || !h)), u._close = !!(o === 42 ? h : h && (d || !c)), t(l);
  }
}
function xs(e, t) {
  e.column += t, e.offset += t, e._bufferIndex += t;
}
const $f = {
  name: "autolink",
  tokenize: Bf
};
function Bf(e, t, n) {
  let r = 0;
  return i;
  function i(p) {
    return e.enter("autolink"), e.enter("autolinkMarker"), e.consume(p), e.exit("autolinkMarker"), e.enter("autolinkProtocol"), o;
  }
  function o(p) {
    return Pe(p) ? (e.consume(p), a) : p === 64 ? n(p) : u(p);
  }
  function a(p) {
    return p === 43 || p === 45 || p === 46 || Re(p) ? (r = 1, s(p)) : u(p);
  }
  function s(p) {
    return p === 58 ? (e.consume(p), r = 0, l) : (p === 43 || p === 45 || p === 46 || Re(p)) && r++ < 32 ? (e.consume(p), s) : (r = 0, u(p));
  }
  function l(p) {
    return p === 62 ? (e.exit("autolinkProtocol"), e.enter("autolinkMarker"), e.consume(p), e.exit("autolinkMarker"), e.exit("autolink"), t) : p === null || p === 32 || p === 60 || yi(p) ? n(p) : (e.consume(p), l);
  }
  function u(p) {
    return p === 64 ? (e.consume(p), d) : If(p) ? (e.consume(p), u) : n(p);
  }
  function d(p) {
    return Re(p) ? c(p) : n(p);
  }
  function c(p) {
    return p === 46 ? (e.consume(p), r = 0, d) : p === 62 ? (e.exit("autolinkProtocol").type = "autolinkEmail", e.enter("autolinkMarker"), e.consume(p), e.exit("autolinkMarker"), e.exit("autolink"), t) : h(p);
  }
  function h(p) {
    if ((p === 45 || Re(p)) && r++ < 63) {
      const g = p === 45 ? h : c;
      return e.consume(p), g;
    }
    return n(p);
  }
}
const qr = {
  partial: !0,
  tokenize: qf
};
function qf(e, t, n) {
  return r;
  function r(o) {
    return ne(o) ? ae(e, i, "linePrefix")(o) : i(o);
  }
  function i(o) {
    return o === null || W(o) ? t(o) : n(o);
  }
}
const Ru = {
  continuation: {
    tokenize: Hf
  },
  exit: Qf,
  name: "blockQuote",
  tokenize: Uf
};
function Uf(e, t, n) {
  const r = this;
  return i;
  function i(a) {
    if (a === 62) {
      const s = r.containerState;
      return s.open || (e.enter("blockQuote", {
        _container: !0
      }), s.open = !0), e.enter("blockQuotePrefix"), e.enter("blockQuoteMarker"), e.consume(a), e.exit("blockQuoteMarker"), o;
    }
    return n(a);
  }
  function o(a) {
    return ne(a) ? (e.enter("blockQuotePrefixWhitespace"), e.consume(a), e.exit("blockQuotePrefixWhitespace"), e.exit("blockQuotePrefix"), t) : (e.exit("blockQuotePrefix"), t(a));
  }
}
function Hf(e, t, n) {
  const r = this;
  return i;
  function i(a) {
    return ne(a) ? ae(e, o, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(a) : o(a);
  }
  function o(a) {
    return e.attempt(Ru, t, n)(a);
  }
}
function Qf(e) {
  e.exit("blockQuote");
}
const zu = {
  name: "characterEscape",
  tokenize: Vf
};
function Vf(e, t, n) {
  return r;
  function r(o) {
    return e.enter("characterEscape"), e.enter("escapeMarker"), e.consume(o), e.exit("escapeMarker"), i;
  }
  function i(o) {
    return Iu(o) ? (e.enter("characterEscapeValue"), e.consume(o), e.exit("characterEscapeValue"), e.exit("characterEscape"), t) : n(o);
  }
}
const Ou = {
  name: "characterReference",
  tokenize: Kf
};
function Kf(e, t, n) {
  const r = this;
  let i = 0, o, a;
  return s;
  function s(c) {
    return e.enter("characterReference"), e.enter("characterReferenceMarker"), e.consume(c), e.exit("characterReferenceMarker"), l;
  }
  function l(c) {
    return c === 35 ? (e.enter("characterReferenceMarkerNumeric"), e.consume(c), e.exit("characterReferenceMarkerNumeric"), u) : (e.enter("characterReferenceValue"), o = 31, a = Re, d(c));
  }
  function u(c) {
    return c === 88 || c === 120 ? (e.enter("characterReferenceMarkerHexadecimal"), e.consume(c), e.exit("characterReferenceMarkerHexadecimal"), e.enter("characterReferenceValue"), o = 6, a = Pf, d) : (e.enter("characterReferenceValue"), o = 7, a = Oo, d(c));
  }
  function d(c) {
    if (c === 59 && i) {
      const h = e.exit("characterReferenceValue");
      return a === Re && !ba(r.sliceSerialize(h)) ? n(c) : (e.enter("characterReferenceMarker"), e.consume(c), e.exit("characterReferenceMarker"), e.exit("characterReference"), t);
    }
    return a(c) && i++ < o ? (e.consume(c), d) : n(c);
  }
}
const Mo = {
  partial: !0,
  tokenize: Wf
};
function Wf(e, t, n) {
  const r = this;
  return i;
  function i(a) {
    return a === null ? n(a) : (e.enter("lineEnding"), e.consume(a), e.exit("lineEnding"), o);
  }
  function o(a) {
    return r.parser.lazy[r.now().line] ? n(a) : t(a);
  }
}
const ws = {
  concrete: !0,
  name: "codeFenced",
  tokenize: Yf
};
function Yf(e, t, n) {
  const r = this, i = {
    partial: !0,
    tokenize: D
  };
  let o = 0, a = 0, s;
  return l;
  function l(x) {
    return u(x);
  }
  function u(x) {
    const N = r.events[r.events.length - 1];
    return o = N && N[1].type === "linePrefix" ? N[2].sliceSerialize(N[1], !0).length : 0, s = x, e.enter("codeFenced"), e.enter("codeFencedFence"), e.enter("codeFencedFenceSequence"), d(x);
  }
  function d(x) {
    return x === s ? (a++, e.consume(x), d) : a < 3 ? n(x) : (e.exit("codeFencedFenceSequence"), ne(x) ? ae(e, c, "whitespace")(x) : c(x));
  }
  function c(x) {
    return x === null || W(x) ? (e.exit("codeFencedFence"), r.interrupt ? t(x) : e.check(Mo, y, E)(x)) : (e.enter("codeFencedFenceInfo"), e.enter("chunkString", {
      contentType: "string"
    }), h(x));
  }
  function h(x) {
    return x === null || W(x) ? (e.exit("chunkString"), e.exit("codeFencedFenceInfo"), c(x)) : ne(x) ? (e.exit("chunkString"), e.exit("codeFencedFenceInfo"), ae(e, p, "whitespace")(x)) : x === 96 && x === s ? n(x) : (e.consume(x), h);
  }
  function p(x) {
    return x === null || W(x) ? c(x) : (e.enter("codeFencedFenceMeta"), e.enter("chunkString", {
      contentType: "string"
    }), g(x));
  }
  function g(x) {
    return x === null || W(x) ? (e.exit("chunkString"), e.exit("codeFencedFenceMeta"), c(x)) : x === 96 && x === s ? n(x) : (e.consume(x), g);
  }
  function y(x) {
    return e.attempt(i, E, C)(x);
  }
  function C(x) {
    return e.enter("lineEnding"), e.consume(x), e.exit("lineEnding"), v;
  }
  function v(x) {
    return o > 0 && ne(x) ? ae(e, _, "linePrefix", o + 1)(x) : _(x);
  }
  function _(x) {
    return x === null || W(x) ? e.check(Mo, y, E)(x) : (e.enter("codeFlowValue"), b(x));
  }
  function b(x) {
    return x === null || W(x) ? (e.exit("codeFlowValue"), _(x)) : (e.consume(x), b);
  }
  function E(x) {
    return e.exit("codeFenced"), t(x);
  }
  function D(x, N, R) {
    let F = 0;
    return S;
    function S(X) {
      return x.enter("lineEnding"), x.consume(X), x.exit("lineEnding"), I;
    }
    function I(X) {
      return x.enter("codeFencedFence"), ne(X) ? ae(x, M, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(X) : M(X);
    }
    function M(X) {
      return X === s ? (x.enter("codeFencedFenceSequence"), B(X)) : R(X);
    }
    function B(X) {
      return X === s ? (F++, x.consume(X), B) : F >= a ? (x.exit("codeFencedFenceSequence"), ne(X) ? ae(x, q, "whitespace")(X) : q(X)) : R(X);
    }
    function q(X) {
      return X === null || W(X) ? (x.exit("codeFencedFence"), N(X)) : R(X);
    }
  }
}
const Yi = {
  name: "codeIndented",
  tokenize: Gf
}, Xf = {
  partial: !0,
  tokenize: Jf
};
function Gf(e, t, n) {
  return r;
  function r(s) {
    return e.enter("codeIndented"), Pu(e, i, n, "linePrefix", 4, 4)(s);
  }
  function i(s) {
    return s === null ? a(s) : W(s) ? e.attempt(Xf, i, a)(s) : (e.enter("codeFlowValue"), o(s));
  }
  function o(s) {
    return s === null || W(s) ? (e.exit("codeFlowValue"), i(s)) : (e.consume(s), o);
  }
  function a(s) {
    return e.exit("codeIndented"), t(s);
  }
}
function Jf(e, t, n) {
  const r = this;
  return i;
  function i(a) {
    return r.parser.lazy[r.now().line] ? n(a) : W(a) ? (e.enter("lineEnding"), e.consume(a), e.exit("lineEnding"), i) : Pu(e, t, o, "linePrefix", 4, 4)(a);
  }
  function o(a) {
    return W(a) ? i(a) : n(a);
  }
}
const Zf = {
  name: "codeText",
  previous: tg,
  resolve: eg,
  tokenize: ng
};
function eg(e) {
  let t = e.length - 4, n = 3, r, i;
  if ((e[n][1].type === "lineEnding" || e[n][1].type === "space") && (e[t][1].type === "lineEnding" || e[t][1].type === "space")) {
    for (r = n; ++r < t; )
      if (e[r][1].type === "codeTextData") {
        e[n][1].type = "codeTextPadding", e[t][1].type = "codeTextPadding", n += 2, t -= 2;
        break;
      }
  }
  for (r = n - 1, t++; ++r <= t; )
    i === void 0 ? r !== t && e[r][1].type !== "lineEnding" && (i = r) : (r === t || e[r][1].type === "lineEnding") && (e[i][1].type = "codeTextData", r !== i + 2 && (e[i][1].end = e[r - 1][1].end, e.splice(i + 2, r - i - 2), t -= r - i - 2, r = i + 2), i = void 0);
  return e;
}
function tg(e) {
  return e !== 96 || this.events[this.events.length - 1][1].type === "characterEscape";
}
function ng(e, t, n) {
  let r = 0, i, o;
  return a;
  function a(c) {
    return e.enter("codeText"), e.enter("codeTextSequence"), s(c);
  }
  function s(c) {
    return c === 96 ? (e.consume(c), r++, s) : (e.exit("codeTextSequence"), l(c));
  }
  function l(c) {
    return c === null ? n(c) : c === 32 ? (e.enter("space"), e.consume(c), e.exit("space"), l) : c === 96 ? (o = e.enter("codeTextSequence"), i = 0, d(c)) : W(c) ? (e.enter("lineEnding"), e.consume(c), e.exit("lineEnding"), l) : (e.enter("codeTextData"), u(c));
  }
  function u(c) {
    return c === null || c === 32 || c === 96 || W(c) ? (e.exit("codeTextData"), l(c)) : (e.consume(c), u);
  }
  function d(c) {
    return c === 96 ? (e.consume(c), i++, d) : i === r ? (e.exit("codeTextSequence"), e.exit("codeText"), t(c)) : (o.type = "codeTextData", u(c));
  }
}
class rg {
  /**
   * @param {ReadonlyArray<T> | null | undefined} [initial]
   *   Initial items (optional).
   * @returns
   *   Splice buffer.
   */
  constructor(t) {
    this.left = t ? [...t] : [], this.right = [];
  }
  /**
   * Array access;
   * does not move the cursor.
   *
   * @param {number} index
   *   Index.
   * @return {T}
   *   Item.
   */
  get(t) {
    if (t < 0 || t >= this.left.length + this.right.length)
      throw new RangeError("Cannot access index `" + t + "` in a splice buffer of size `" + (this.left.length + this.right.length) + "`");
    return t < this.left.length ? this.left[t] : this.right[this.right.length - t + this.left.length - 1];
  }
  /**
   * The length of the splice buffer, one greater than the largest index in the
   * array.
   */
  get length() {
    return this.left.length + this.right.length;
  }
  /**
   * Remove and return `list[0]`;
   * moves the cursor to `0`.
   *
   * @returns {T | undefined}
   *   Item, optional.
   */
  shift() {
    return this.setCursor(0), this.right.pop();
  }
  /**
   * Slice the buffer to get an array;
   * does not move the cursor.
   *
   * @param {number} start
   *   Start.
   * @param {number | null | undefined} [end]
   *   End (optional).
   * @returns {Array<T>}
   *   Array of items.
   */
  slice(t, n) {
    const r = n ?? Number.POSITIVE_INFINITY;
    return r < this.left.length ? this.left.slice(t, r) : t > this.left.length ? this.right.slice(this.right.length - r + this.left.length, this.right.length - t + this.left.length).reverse() : this.left.slice(t).concat(this.right.slice(this.right.length - r + this.left.length).reverse());
  }
  /**
   * Mimics the behavior of Array.prototype.splice() except for the change of
   * interface necessary to avoid segfaults when patching in very large arrays.
   *
   * This operation moves cursor is moved to `start` and results in the cursor
   * placed after any inserted items.
   *
   * @param {number} start
   *   Start;
   *   zero-based index at which to start changing the array;
   *   negative numbers count backwards from the end of the array and values
   *   that are out-of bounds are clamped to the appropriate end of the array.
   * @param {number | null | undefined} [deleteCount=0]
   *   Delete count (default: `0`);
   *   maximum number of elements to delete, starting from start.
   * @param {Array<T> | null | undefined} [items=[]]
   *   Items to include in place of the deleted items (default: `[]`).
   * @return {Array<T>}
   *   Any removed items.
   */
  splice(t, n, r) {
    const i = n || 0;
    this.setCursor(Math.trunc(t));
    const o = this.right.splice(this.right.length - i, Number.POSITIVE_INFINITY);
    return r && pr(this.left, r), o.reverse();
  }
  /**
   * Remove and return the highest-numbered item in the array, so
   * `list[list.length - 1]`;
   * Moves the cursor to `length`.
   *
   * @returns {T | undefined}
   *   Item, optional.
   */
  pop() {
    return this.setCursor(Number.POSITIVE_INFINITY), this.left.pop();
  }
  /**
   * Inserts a single item to the high-numbered side of the array;
   * moves the cursor to `length`.
   *
   * @param {T} item
   *   Item.
   * @returns {undefined}
   *   Nothing.
   */
  push(t) {
    this.setCursor(Number.POSITIVE_INFINITY), this.left.push(t);
  }
  /**
   * Inserts many items to the high-numbered side of the array.
   * Moves the cursor to `length`.
   *
   * @param {Array<T>} items
   *   Items.
   * @returns {undefined}
   *   Nothing.
   */
  pushMany(t) {
    this.setCursor(Number.POSITIVE_INFINITY), pr(this.left, t);
  }
  /**
   * Inserts a single item to the low-numbered side of the array;
   * Moves the cursor to `0`.
   *
   * @param {T} item
   *   Item.
   * @returns {undefined}
   *   Nothing.
   */
  unshift(t) {
    this.setCursor(0), this.right.push(t);
  }
  /**
   * Inserts many items to the low-numbered side of the array;
   * moves the cursor to `0`.
   *
   * @param {Array<T>} items
   *   Items.
   * @returns {undefined}
   *   Nothing.
   */
  unshiftMany(t) {
    this.setCursor(0), pr(this.right, t.reverse());
  }
  /**
   * Move the cursor to a specific position in the array. Requires
   * time proportional to the distance moved.
   *
   * If `n < 0`, the cursor will end up at the beginning.
   * If `n > length`, the cursor will end up at the end.
   *
   * @param {number} n
   *   Position.
   * @return {undefined}
   *   Nothing.
   */
  setCursor(t) {
    if (!(t === this.left.length || t > this.left.length && this.right.length === 0 || t < 0 && this.left.length === 0))
      if (t < this.left.length) {
        const n = this.left.splice(t, Number.POSITIVE_INFINITY);
        pr(this.right, n.reverse());
      } else {
        const n = this.right.splice(this.left.length + this.right.length - t, Number.POSITIVE_INFINITY);
        pr(this.left, n.reverse());
      }
  }
}
function pr(e, t) {
  let n = 0;
  if (t.length < 1e4)
    e.push(...t);
  else
    for (; n < t.length; )
      e.push(...t.slice(n, n + 1e4)), n += 1e4;
}
function Lu(e) {
  const t = {};
  let n = -1, r, i, o, a, s, l, u;
  const d = new rg(e);
  for (; ++n < d.length; ) {
    for (; n in t; )
      n = t[n];
    if (r = d.get(n), n && r[1].type === "chunkFlow" && d.get(n - 1)[1].type === "listItemPrefix" && (l = r[1]._tokenizer.events, o = 0, o < l.length && l[o][1].type === "lineEndingBlank" && (o += 2), o < l.length && l[o][1].type === "content"))
      for (; ++o < l.length && l[o][1].type !== "content"; )
        l[o][1].type === "chunkText" && (l[o][1]._isInFirstContentOfListItem = !0, o++);
    if (r[0] === "enter")
      r[1].contentType && (Object.assign(t, ig(d, n)), n = t[n], u = !0);
    else if (r[1]._container) {
      for (o = n, i = void 0; o--; )
        if (a = d.get(o), a[1].type === "lineEnding" || a[1].type === "lineEndingBlank")
          a[0] === "enter" && (i && (d.get(i)[1].type = "lineEndingBlank"), a[1].type = "lineEnding", i = o);
        else if (!(a[1].type === "linePrefix" || a[1].type === "listItemIndent")) break;
      i && (r[1].end = {
        ...d.get(i)[1].start
      }, s = d.slice(i, n), s.unshift(r), d.splice(i, n - i + 1, s));
    }
  }
  return ht(e, 0, Number.POSITIVE_INFINITY, d.slice(0)), !u;
}
function ig(e, t) {
  const n = e.get(t)[1], r = e.get(t)[2];
  let i = t - 1;
  const o = [];
  let a = n._tokenizer;
  a || (a = r.parser[n.contentType](n.start), n._contentTypeTextTrailing && (a._contentTypeTextTrailing = !0));
  const s = a.events, l = [], u = {};
  let d, c, h = -1, p = n, g = 0, y = 0;
  const C = [y];
  for (; p; ) {
    for (; e.get(++i)[1] !== p; )
      ;
    o.push(i), p._tokenizer || (d = r.sliceStream(p), p.next || d.push(null), c && a.defineSkip(p.start), p._isInFirstContentOfListItem && (a._gfmTasklistFirstContentOfListItem = !0), a.write(d), p._isInFirstContentOfListItem && (a._gfmTasklistFirstContentOfListItem = void 0)), c = p, p = p.next;
  }
  for (p = n; ++h < s.length; )
    // Find a void token that includes a break.
    s[h][0] === "exit" && s[h - 1][0] === "enter" && s[h][1].type === s[h - 1][1].type && s[h][1].start.line !== s[h][1].end.line && (y = h + 1, C.push(y), p._tokenizer = void 0, p.previous = void 0, p = p.next);
  for (a.events = [], p ? (p._tokenizer = void 0, p.previous = void 0) : C.pop(), h = C.length; h--; ) {
    const v = s.slice(C[h], C[h + 1]), _ = o.pop();
    l.push([_, _ + v.length - 1]), e.splice(_, 2, v);
  }
  for (l.reverse(), h = -1; ++h < l.length; )
    u[g + l[h][0]] = g + l[h][1], g += l[h][1] - l[h][0] - 1;
  return u;
}
const og = {
  resolve: sg,
  tokenize: lg
}, ag = {
  partial: !0,
  tokenize: ug
};
function sg(e) {
  return Lu(e), e;
}
function lg(e, t) {
  let n;
  return r;
  function r(s) {
    return e.enter("content"), n = e.enter("chunkContent", {
      contentType: "content"
    }), i(s);
  }
  function i(s) {
    return s === null ? o(s) : W(s) ? e.check(ag, a, o)(s) : (e.consume(s), i);
  }
  function o(s) {
    return e.exit("chunkContent"), e.exit("content"), t(s);
  }
  function a(s) {
    return e.consume(s), e.exit("chunkContent"), n.next = e.enter("chunkContent", {
      contentType: "content",
      previous: n
    }), n = n.next, i;
  }
}
function ug(e, t, n) {
  const r = this;
  return i;
  function i(a) {
    return e.exit("chunkContent"), e.enter("lineEnding"), e.consume(a), e.exit("lineEnding"), ae(e, o, "linePrefix");
  }
  function o(a) {
    if (a === null || W(a))
      return n(a);
    const s = r.events[r.events.length - 1];
    return !r.parser.constructs.disable.null.includes("codeIndented") && s && s[1].type === "linePrefix" && s[2].sliceSerialize(s[1], !0).length >= 4 ? t(a) : e.interrupt(r.parser.constructs.flow, n, t)(a);
  }
}
function Mu(e, t, n, r, i, o, a, s, l) {
  const u = l || Number.POSITIVE_INFINITY;
  let d = 0;
  return c;
  function c(v) {
    return v === 60 ? (e.enter(r), e.enter(i), e.enter(o), e.consume(v), e.exit(o), h) : v === null || v === 32 || v === 41 || yi(v) ? n(v) : (e.enter(r), e.enter(a), e.enter(s), e.enter("chunkString", {
      contentType: "string"
    }), y(v));
  }
  function h(v) {
    return v === 62 ? (e.enter(o), e.consume(v), e.exit(o), e.exit(i), e.exit(r), t) : (e.enter(s), e.enter("chunkString", {
      contentType: "string"
    }), p(v));
  }
  function p(v) {
    return v === 62 ? (e.exit("chunkString"), e.exit(s), h(v)) : v === null || v === 60 || W(v) ? n(v) : (e.consume(v), v === 92 ? g : p);
  }
  function g(v) {
    return v === 60 || v === 62 || v === 92 ? (e.consume(v), p) : p(v);
  }
  function y(v) {
    return !d && (v === null || v === 41 || pe(v)) ? (e.exit("chunkString"), e.exit(s), e.exit(a), e.exit(r), t(v)) : d < u && v === 40 ? (e.consume(v), d++, y) : v === 41 ? (e.consume(v), d--, y) : v === null || v === 32 || v === 40 || yi(v) ? n(v) : (e.consume(v), v === 92 ? C : y);
  }
  function C(v) {
    return v === 40 || v === 41 || v === 92 ? (e.consume(v), y) : y(v);
  }
}
function Fu(e, t, n, r, i, o) {
  const a = this;
  let s = 0, l;
  return u;
  function u(p) {
    return e.enter(r), e.enter(i), e.consume(p), e.exit(i), e.enter(o), d;
  }
  function d(p) {
    return s > 999 || p === null || p === 91 || p === 93 && !l || // To do: remove in the future once we’ve switched from
    // `micromark-extension-footnote` to `micromark-extension-gfm-footnote`,
    // which doesn’t need this.
    // Hidden footnotes hook.
    /* c8 ignore next 3 */
    p === 94 && !s && "_hiddenFootnoteSupport" in a.parser.constructs ? n(p) : p === 93 ? (e.exit(o), e.enter(i), e.consume(p), e.exit(i), e.exit(r), t) : W(p) ? (e.enter("lineEnding"), e.consume(p), e.exit("lineEnding"), d) : (e.enter("chunkString", {
      contentType: "string"
    }), c(p));
  }
  function c(p) {
    return p === null || p === 91 || p === 93 || W(p) || s++ > 999 ? (e.exit("chunkString"), d(p)) : (e.consume(p), l || (l = !ne(p)), p === 92 ? h : c);
  }
  function h(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), s++, c) : c(p);
  }
}
function ju(e, t, n, r, i, o) {
  let a;
  return s;
  function s(h) {
    return h === 34 || h === 39 || h === 40 ? (e.enter(r), e.enter(i), e.consume(h), e.exit(i), a = h === 40 ? 41 : h, l) : n(h);
  }
  function l(h) {
    return h === a ? (e.enter(i), e.consume(h), e.exit(i), e.exit(r), t) : (e.enter(o), u(h));
  }
  function u(h) {
    return h === a ? (e.exit(o), l(a)) : h === null ? n(h) : W(h) ? (e.enter("lineEnding"), e.consume(h), e.exit("lineEnding"), ae(e, u, "linePrefix")) : (e.enter("chunkString", {
      contentType: "string"
    }), d(h));
  }
  function d(h) {
    return h === a || h === null || W(h) ? (e.exit("chunkString"), u(h)) : (e.consume(h), h === 92 ? c : d);
  }
  function c(h) {
    return h === a || h === 92 ? (e.consume(h), d) : d(h);
  }
}
function wr(e, t) {
  let n;
  return r;
  function r(i) {
    return W(i) ? (e.enter("lineEnding"), e.consume(i), e.exit("lineEnding"), n = !0, r) : ne(i) ? ae(e, r, n ? "linePrefix" : "lineSuffix")(i) : t(i);
  }
}
const cg = {
  name: "definition",
  tokenize: pg
}, dg = {
  partial: !0,
  tokenize: hg
};
function pg(e, t, n) {
  const r = this;
  let i;
  return o;
  function o(p) {
    return e.enter("definition"), a(p);
  }
  function a(p) {
    return Fu.call(
      r,
      e,
      s,
      // Note: we don’t need to reset the way `markdown-rs` does.
      n,
      "definitionLabel",
      "definitionLabelMarker",
      "definitionLabelString"
    )(p);
  }
  function s(p) {
    return i = ft(r.sliceSerialize(r.events[r.events.length - 1][1]).slice(1, -1)), p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), l) : n(p);
  }
  function l(p) {
    return pe(p) ? wr(e, u)(p) : u(p);
  }
  function u(p) {
    return Mu(
      e,
      d,
      // Note: we don’t need to reset the way `markdown-rs` does.
      n,
      "definitionDestination",
      "definitionDestinationLiteral",
      "definitionDestinationLiteralMarker",
      "definitionDestinationRaw",
      "definitionDestinationString"
    )(p);
  }
  function d(p) {
    return e.attempt(dg, c, c)(p);
  }
  function c(p) {
    return ne(p) ? ae(e, h, "whitespace")(p) : h(p);
  }
  function h(p) {
    return p === null || W(p) ? (e.exit("definition"), r.parser.defined.push(i), t(p)) : n(p);
  }
}
function hg(e, t, n) {
  return r;
  function r(s) {
    return pe(s) ? wr(e, i)(s) : n(s);
  }
  function i(s) {
    return ju(e, o, n, "definitionTitle", "definitionTitleMarker", "definitionTitleString")(s);
  }
  function o(s) {
    return ne(s) ? ae(e, a, "whitespace")(s) : a(s);
  }
  function a(s) {
    return s === null || W(s) ? t(s) : n(s);
  }
}
const fg = {
  name: "hardBreakEscape",
  tokenize: gg
};
function gg(e, t, n) {
  return r;
  function r(o) {
    return e.enter("hardBreakEscape"), e.consume(o), i;
  }
  function i(o) {
    return W(o) ? (e.exit("hardBreakEscape"), t(o)) : n(o);
  }
}
const mg = {
  name: "headingAtx",
  resolve: bg,
  tokenize: yg
};
function bg(e, t) {
  let n = e.length - 2, r = 3;
  if (e[r][1].type === "whitespace" && (r += 2), n - 2 > r && e[n][1].type === "whitespace" && (n -= 2), e[n][1].type === "atxHeadingSequence" && (r === n - 1 || n - 4 > r && e[n - 2][1].type === "whitespace") && (n -= r + 1 === n ? 2 : 4), n > r) {
    const i = {
      type: "atxHeadingText",
      start: e[r][1].start,
      end: e[n][1].end
    }, o = {
      type: "chunkText",
      start: e[r][1].start,
      end: e[n][1].end,
      contentType: "text"
    };
    ht(e, r, n - r + 1, [["enter", i, t], ["enter", o, t], ["exit", o, t], ["exit", i, t]]);
  }
  return e;
}
function yg(e, t, n) {
  let r = 0;
  return i;
  function i(d) {
    return e.enter("atxHeading"), o(d);
  }
  function o(d) {
    return e.enter("atxHeadingSequence"), a(d);
  }
  function a(d) {
    return d === 35 && r++ < 6 ? (e.consume(d), a) : d === null || pe(d) ? (e.exit("atxHeadingSequence"), s(d)) : n(d);
  }
  function s(d) {
    return d === 35 ? (e.enter("atxHeadingSequence"), l(d)) : d === null || W(d) ? (e.exit("atxHeading"), t(d)) : ne(d) ? ae(e, s, "whitespace")(d) : (e.enter("atxHeadingText"), u(d));
  }
  function l(d) {
    return d === 35 ? (e.consume(d), l) : (e.exit("atxHeadingSequence"), s(d));
  }
  function u(d) {
    return d === null || d === 35 || pe(d) ? (e.exit("atxHeadingText"), s(d)) : (e.consume(d), u);
  }
}
const $u = [
  "address",
  "article",
  "aside",
  "base",
  "basefont",
  "blockquote",
  "body",
  "caption",
  "center",
  "col",
  "colgroup",
  "dd",
  "details",
  "dialog",
  "dir",
  "div",
  "dl",
  "dt",
  "fieldset",
  "figcaption",
  "figure",
  "footer",
  "form",
  "frame",
  "frameset",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "head",
  "header",
  "hr",
  "html",
  "iframe",
  "legend",
  "li",
  "link",
  "main",
  "menu",
  "menuitem",
  "nav",
  "noframes",
  "ol",
  "optgroup",
  "option",
  "p",
  "param",
  "search",
  "section",
  "summary",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "title",
  "tr",
  "track",
  "ul"
], Fo = ["pre", "script", "style", "textarea"], xg = {
  concrete: !0,
  name: "htmlFlow",
  resolveTo: vg,
  tokenize: kg
}, wg = {
  partial: !0,
  tokenize: Cg
};
function vg(e) {
  let t = e.length;
  for (; t-- && !(e[t][0] === "enter" && e[t][1].type === "htmlFlow"); )
    ;
  return t > 1 && e[t - 2][1].type === "linePrefix" && (e[t][1].start = e[t - 2][1].start, e[t + 1][1].start = e[t - 2][1].start, e.splice(t - 2, 2)), e;
}
function kg(e, t, n) {
  const r = this;
  let i, o, a, s, l;
  return u;
  function u(w) {
    return d(w);
  }
  function d(w) {
    return e.enter("htmlFlow"), e.enter("htmlFlowData"), e.consume(w), c;
  }
  function c(w) {
    return w === 33 ? (e.consume(w), h) : w === 47 ? (e.consume(w), o = !0, y) : w === 63 ? (e.consume(w), i = 3, r.interrupt ? t : m) : Pe(w) ? (e.consume(w), a = String.fromCharCode(w), C) : n(w);
  }
  function h(w) {
    return w === 45 ? (e.consume(w), i = 2, p) : w === 91 ? (e.consume(w), i = 5, s = 0, g) : Pe(w) ? (e.consume(w), i = 4, r.interrupt ? t : m) : n(w);
  }
  function p(w) {
    return w === 45 ? (e.consume(w), r.interrupt ? t : m) : n(w);
  }
  function g(w) {
    const V = "CDATA[";
    return w === V.charCodeAt(s++) ? (e.consume(w), s === V.length ? r.interrupt ? t : M : g) : n(w);
  }
  function y(w) {
    return Pe(w) ? (e.consume(w), a = String.fromCharCode(w), C) : n(w);
  }
  function C(w) {
    if (w === null || w === 47 || w === 62 || pe(w)) {
      const V = w === 47, z = a.toLowerCase();
      return !V && !o && Fo.includes(z) ? (i = 1, r.interrupt ? t(w) : M(w)) : $u.includes(a.toLowerCase()) ? (i = 6, V ? (e.consume(w), v) : r.interrupt ? t(w) : M(w)) : (i = 7, r.interrupt && !r.parser.lazy[r.now().line] ? n(w) : o ? _(w) : b(w));
    }
    return w === 45 || Re(w) ? (e.consume(w), a += String.fromCharCode(w), C) : n(w);
  }
  function v(w) {
    return w === 62 ? (e.consume(w), r.interrupt ? t : M) : n(w);
  }
  function _(w) {
    return ne(w) ? (e.consume(w), _) : S(w);
  }
  function b(w) {
    return w === 47 ? (e.consume(w), S) : w === 58 || w === 95 || Pe(w) ? (e.consume(w), E) : ne(w) ? (e.consume(w), b) : S(w);
  }
  function E(w) {
    return w === 45 || w === 46 || w === 58 || w === 95 || Re(w) ? (e.consume(w), E) : D(w);
  }
  function D(w) {
    return w === 61 ? (e.consume(w), x) : ne(w) ? (e.consume(w), D) : b(w);
  }
  function x(w) {
    return w === null || w === 60 || w === 61 || w === 62 || w === 96 ? n(w) : w === 34 || w === 39 ? (e.consume(w), l = w, N) : ne(w) ? (e.consume(w), x) : R(w);
  }
  function N(w) {
    return w === l ? (e.consume(w), l = null, F) : w === null || W(w) ? n(w) : (e.consume(w), N);
  }
  function R(w) {
    return w === null || w === 34 || w === 39 || w === 47 || w === 60 || w === 61 || w === 62 || w === 96 || pe(w) ? D(w) : (e.consume(w), R);
  }
  function F(w) {
    return w === 47 || w === 62 || ne(w) ? b(w) : n(w);
  }
  function S(w) {
    return w === 62 ? (e.consume(w), I) : n(w);
  }
  function I(w) {
    return w === null || W(w) ? M(w) : ne(w) ? (e.consume(w), I) : n(w);
  }
  function M(w) {
    return w === 45 && i === 2 ? (e.consume(w), he) : w === 60 && i === 1 ? (e.consume(w), te) : w === 62 && i === 4 ? (e.consume(w), K) : w === 63 && i === 3 ? (e.consume(w), m) : w === 93 && i === 5 ? (e.consume(w), me) : W(w) && (i === 6 || i === 7) ? (e.exit("htmlFlowData"), e.check(wg, Q, B)(w)) : w === null || W(w) ? (e.exit("htmlFlowData"), B(w)) : (e.consume(w), M);
  }
  function B(w) {
    return e.check(Mo, q, Q)(w);
  }
  function q(w) {
    return e.enter("lineEnding"), e.consume(w), e.exit("lineEnding"), X;
  }
  function X(w) {
    return w === null || W(w) ? B(w) : (e.enter("htmlFlowData"), M(w));
  }
  function he(w) {
    return w === 45 ? (e.consume(w), m) : M(w);
  }
  function te(w) {
    return w === 47 ? (e.consume(w), a = "", ye) : M(w);
  }
  function ye(w) {
    if (w === 62) {
      const V = a.toLowerCase();
      return Fo.includes(V) ? (e.consume(w), K) : M(w);
    }
    return Pe(w) && a.length < 8 ? (e.consume(w), a += String.fromCharCode(w), ye) : M(w);
  }
  function me(w) {
    return w === 93 ? (e.consume(w), m) : M(w);
  }
  function m(w) {
    return w === 62 ? (e.consume(w), K) : w === 45 && i === 2 ? (e.consume(w), m) : M(w);
  }
  function K(w) {
    return w === null || W(w) ? (e.exit("htmlFlowData"), Q(w)) : (e.consume(w), K);
  }
  function Q(w) {
    return e.exit("htmlFlow"), t(w);
  }
}
function Cg(e, t, n) {
  return r;
  function r(i) {
    return e.enter("lineEnding"), e.consume(i), e.exit("lineEnding"), e.attempt(qr, t, n);
  }
}
const Sg = {
  name: "htmlText",
  tokenize: _g
};
function _g(e, t, n) {
  const r = this;
  let i, o, a;
  return s;
  function s(m) {
    return e.enter("htmlText"), e.enter("htmlTextData"), e.consume(m), l;
  }
  function l(m) {
    return m === 33 ? (e.consume(m), u) : m === 47 ? (e.consume(m), D) : m === 63 ? (e.consume(m), b) : Pe(m) ? (e.consume(m), R) : n(m);
  }
  function u(m) {
    return m === 45 ? (e.consume(m), d) : m === 91 ? (e.consume(m), o = 0, g) : Pe(m) ? (e.consume(m), _) : n(m);
  }
  function d(m) {
    return m === 45 ? (e.consume(m), p) : n(m);
  }
  function c(m) {
    return m === null ? n(m) : m === 45 ? (e.consume(m), h) : W(m) ? (a = c, te(m)) : (e.consume(m), c);
  }
  function h(m) {
    return m === 45 ? (e.consume(m), p) : c(m);
  }
  function p(m) {
    return m === 62 ? he(m) : m === 45 ? h(m) : c(m);
  }
  function g(m) {
    const K = "CDATA[";
    return m === K.charCodeAt(o++) ? (e.consume(m), o === K.length ? y : g) : n(m);
  }
  function y(m) {
    return m === null ? n(m) : m === 93 ? (e.consume(m), C) : W(m) ? (a = y, te(m)) : (e.consume(m), y);
  }
  function C(m) {
    return m === 93 ? (e.consume(m), v) : y(m);
  }
  function v(m) {
    return m === 62 ? he(m) : m === 93 ? (e.consume(m), v) : y(m);
  }
  function _(m) {
    return m === null || m === 62 ? he(m) : W(m) ? (a = _, te(m)) : (e.consume(m), _);
  }
  function b(m) {
    return m === null ? n(m) : m === 63 ? (e.consume(m), E) : W(m) ? (a = b, te(m)) : (e.consume(m), b);
  }
  function E(m) {
    return m === 62 ? he(m) : b(m);
  }
  function D(m) {
    return Pe(m) ? (e.consume(m), x) : n(m);
  }
  function x(m) {
    return m === 45 || Re(m) ? (e.consume(m), x) : N(m);
  }
  function N(m) {
    return W(m) ? (a = N, te(m)) : ne(m) ? (e.consume(m), N) : he(m);
  }
  function R(m) {
    return m === 45 || Re(m) ? (e.consume(m), R) : m === 47 || m === 62 || pe(m) ? F(m) : n(m);
  }
  function F(m) {
    return m === 47 ? (e.consume(m), he) : m === 58 || m === 95 || Pe(m) ? (e.consume(m), S) : W(m) ? (a = F, te(m)) : ne(m) ? (e.consume(m), F) : he(m);
  }
  function S(m) {
    return m === 45 || m === 46 || m === 58 || m === 95 || Re(m) ? (e.consume(m), S) : I(m);
  }
  function I(m) {
    return m === 61 ? (e.consume(m), M) : W(m) ? (a = I, te(m)) : ne(m) ? (e.consume(m), I) : F(m);
  }
  function M(m) {
    return m === null || m === 60 || m === 61 || m === 62 || m === 96 ? n(m) : m === 34 || m === 39 ? (e.consume(m), i = m, B) : W(m) ? (a = M, te(m)) : ne(m) ? (e.consume(m), M) : (e.consume(m), q);
  }
  function B(m) {
    return m === i ? (e.consume(m), i = void 0, X) : m === null ? n(m) : W(m) ? (a = B, te(m)) : (e.consume(m), B);
  }
  function q(m) {
    return m === null || m === 34 || m === 39 || m === 60 || m === 61 || m === 96 ? n(m) : m === 47 || m === 62 || pe(m) ? F(m) : (e.consume(m), q);
  }
  function X(m) {
    return m === 47 || m === 62 || pe(m) ? F(m) : n(m);
  }
  function he(m) {
    return m === 62 ? (e.consume(m), e.exit("htmlTextData"), e.exit("htmlText"), t) : n(m);
  }
  function te(m) {
    return e.exit("htmlTextData"), e.enter("lineEnding"), e.consume(m), e.exit("lineEnding"), ye;
  }
  function ye(m) {
    return ne(m) ? ae(e, me, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(m) : me(m);
  }
  function me(m) {
    return e.enter("htmlTextData"), a(m);
  }
}
const ya = {
  name: "labelEnd",
  resolveAll: Ag,
  resolveTo: Tg,
  tokenize: Ig
}, Eg = {
  tokenize: Pg
}, Dg = {
  tokenize: Rg
}, Ng = {
  tokenize: zg
};
function Ag(e) {
  let t = -1;
  const n = [];
  for (; ++t < e.length; ) {
    const r = e[t][1];
    if (n.push(e[t]), r.type === "labelImage" || r.type === "labelLink" || r.type === "labelEnd") {
      const i = r.type === "labelImage" ? 4 : 2;
      r.type = "data", t += i;
    }
  }
  return e.length !== n.length && ht(e, 0, e.length, n), e;
}
function Tg(e, t) {
  let n = e.length, r = 0, i, o, a;
  for (; n--; ) {
    const d = e[n][1];
    if (i) {
      if (d.type === "link" || d.type === "labelLink" && d._inactive)
        break;
      e[n][0] === "enter" && d.type === "labelLink" && (d._inactive = !0);
    } else if (o) {
      if (e[n][0] === "enter" && (d.type === "labelImage" || d.type === "labelLink") && !d._balanced && (i = n, d.type !== "labelLink")) {
        r = 2;
        break;
      }
    } else d.type === "labelEnd" && (o = n);
  }
  const s = {
    type: e[i][1].type === "labelLink" ? "link" : "image",
    start: {
      ...e[i][1].start
    },
    end: {
      ...e[e.length - 1][1].end
    }
  }, l = {
    type: "label",
    start: {
      ...e[i][1].start
    },
    end: {
      ...e[o][1].end
    }
  }, u = {
    type: "labelText",
    start: {
      ...e[i + r + 2][1].end
    },
    end: {
      ...e[o - 2][1].start
    }
  };
  return a = [["enter", s, t], ["enter", l, t]], a = st(a, e.slice(i + 1, i + r + 3)), a = st(a, [["enter", u, t]]), a = st(a, Pi(t.parser.constructs.insideSpan.null, e.slice(i + r + 4, o - 3), t)), a = st(a, [["exit", u, t], e[o - 2], e[o - 1], ["exit", l, t]]), a = st(a, e.slice(o + 1)), a = st(a, [["exit", s, t]]), ht(e, i, e.length, a), e;
}
function Ig(e, t, n) {
  const r = this, i = r._labelStarts;
  let o, a;
  if (i) {
    for (; i.length > 0 && i[i.length - 1]._balanced; )
      i.pop();
    o = i[i.length - 1];
  }
  return s;
  function s(h) {
    return o ? o._inactive ? c(h) : (a = r.parser.defined.includes(ft(r.sliceSerialize({
      start: o.end,
      end: r.now()
    }))), e.enter("labelEnd"), e.enter("labelMarker"), e.consume(h), e.exit("labelMarker"), e.exit("labelEnd"), l) : n(h);
  }
  function l(h) {
    return h === 40 ? e.attempt(Eg, d, a ? d : c)(h) : h === 91 ? e.attempt(Dg, d, a ? u : c)(h) : a ? d(h) : c(h);
  }
  function u(h) {
    return e.attempt(Ng, d, c)(h);
  }
  function d(h) {
    return i.pop(), t(h);
  }
  function c(h) {
    return o._balanced = !0, n(h);
  }
}
function Pg(e, t, n) {
  return r;
  function r(c) {
    return e.enter("resource"), e.enter("resourceMarker"), e.consume(c), e.exit("resourceMarker"), i;
  }
  function i(c) {
    return pe(c) ? wr(e, o)(c) : o(c);
  }
  function o(c) {
    return c === 41 ? d(c) : Mu(e, a, s, "resourceDestination", "resourceDestinationLiteral", "resourceDestinationLiteralMarker", "resourceDestinationRaw", "resourceDestinationString", 32)(c);
  }
  function a(c) {
    return pe(c) ? wr(e, l)(c) : d(c);
  }
  function s(c) {
    return n(c);
  }
  function l(c) {
    return c === 34 || c === 39 || c === 40 ? ju(e, u, n, "resourceTitle", "resourceTitleMarker", "resourceTitleString")(c) : d(c);
  }
  function u(c) {
    return pe(c) ? wr(e, d)(c) : d(c);
  }
  function d(c) {
    return c === 41 ? (e.enter("resourceMarker"), e.consume(c), e.exit("resourceMarker"), e.exit("resource"), t) : n(c);
  }
}
function Rg(e, t, n) {
  const r = this;
  return i;
  function i(s) {
    return Fu.call(r, e, o, a, "reference", "referenceMarker", "referenceString")(s);
  }
  function o(s) {
    return r.parser.defined.includes(ft(r.sliceSerialize(r.events[r.events.length - 1][1]).slice(1, -1))) ? t(s) : n(s);
  }
  function a(s) {
    return n(s);
  }
}
function zg(e, t, n) {
  return r;
  function r(o) {
    return e.enter("reference"), e.enter("referenceMarker"), e.consume(o), e.exit("referenceMarker"), i;
  }
  function i(o) {
    return o === 93 ? (e.enter("referenceMarker"), e.consume(o), e.exit("referenceMarker"), e.exit("reference"), t) : n(o);
  }
}
const Og = {
  name: "labelStartImage",
  resolveAll: ya.resolveAll,
  tokenize: Lg
};
function Lg(e, t, n) {
  const r = this;
  let i;
  return o;
  function o(l) {
    return e.enter("labelImage"), e.enter("labelImageMarker"), e.consume(l), e.exit("labelImageMarker"), a;
  }
  function a(l) {
    return l === 91 ? (e.enter("labelMarker"), e.consume(l), e.exit("labelMarker"), i = e.exit("labelImage"), s) : n(l);
  }
  function s(l) {
    return l === 94 && "_hiddenFootnoteSupport" in r.parser.constructs ? n(l) : (r._labelStarts = r._labelStarts || [], r._labelStarts.push(i), t(l));
  }
}
const Mg = {
  name: "labelStartLink",
  resolveAll: ya.resolveAll,
  tokenize: Fg
};
function Fg(e, t, n) {
  const r = this;
  let i;
  return o;
  function o(s) {
    return e.enter("labelLink"), e.enter("labelMarker"), e.consume(s), e.exit("labelMarker"), i = e.exit("labelLink"), a;
  }
  function a(s) {
    return s === 94 && "_hiddenFootnoteSupport" in r.parser.constructs ? n(s) : (r._labelStarts = r._labelStarts || [], r._labelStarts.push(i), t(s));
  }
}
const Xi = {
  name: "lineEnding",
  tokenize: jg
};
function jg(e, t) {
  return n;
  function n(r) {
    return e.enter("lineEnding"), e.consume(r), e.exit("lineEnding"), ae(e, t, "linePrefix");
  }
}
const ui = {
  name: "thematicBreak",
  tokenize: $g
};
function $g(e, t, n) {
  let r = 0, i;
  return o;
  function o(u) {
    return e.enter("thematicBreak"), a(u);
  }
  function a(u) {
    return i = u, s(u);
  }
  function s(u) {
    return u === i ? (e.enter("thematicBreakSequence"), l(u)) : r >= 3 && (u === null || W(u)) ? (e.exit("thematicBreak"), t(u)) : n(u);
  }
  function l(u) {
    return u === i ? (e.consume(u), r++, l) : (e.exit("thematicBreakSequence"), ne(u) ? ae(e, s, "whitespace")(u) : s(u));
  }
}
const He = {
  continuation: {
    tokenize: Hg
  },
  exit: Vg,
  name: "list",
  tokenize: Ug
}, Bg = {
  partial: !0,
  tokenize: Kg
}, qg = {
  partial: !0,
  tokenize: Qg
};
function Ug(e, t, n) {
  const r = this, i = r.events[r.events.length - 1];
  let o = i && i[1].type === "linePrefix" ? i[2].sliceSerialize(i[1], !0).length : 0, a = 0;
  return s;
  function s(p) {
    const g = r.containerState.type || (p === 42 || p === 43 || p === 45 ? "listUnordered" : "listOrdered");
    if (g === "listUnordered" ? !r.containerState.marker || p === r.containerState.marker : Oo(p)) {
      if (r.containerState.type || (r.containerState.type = g, e.enter(g, {
        _container: !0
      })), g === "listUnordered")
        return e.enter("listItemPrefix"), p === 42 || p === 45 ? e.check(ui, n, u)(p) : u(p);
      if (!r.interrupt || p === 49)
        return e.enter("listItemPrefix"), e.enter("listItemValue"), l(p);
    }
    return n(p);
  }
  function l(p) {
    return Oo(p) && ++a < 10 ? (e.consume(p), l) : (!r.interrupt || a < 2) && (r.containerState.marker ? p === r.containerState.marker : p === 41 || p === 46) ? (e.exit("listItemValue"), u(p)) : n(p);
  }
  function u(p) {
    return e.enter("listItemMarker"), e.consume(p), e.exit("listItemMarker"), r.containerState.marker = r.containerState.marker || p, e.check(
      qr,
      // Can’t be empty when interrupting.
      r.interrupt ? n : d,
      e.attempt(Bg, h, c)
    );
  }
  function d(p) {
    return r.containerState.initialBlankLine = !0, o++, h(p);
  }
  function c(p) {
    return ne(p) ? (e.enter("listItemPrefixWhitespace"), e.consume(p), e.exit("listItemPrefixWhitespace"), h) : n(p);
  }
  function h(p) {
    return r.containerState.size = o + r.sliceSerialize(e.exit("listItemPrefix"), !0).length, t(p);
  }
}
function Hg(e, t, n) {
  const r = this;
  return r.containerState._closeFlow = void 0, e.check(qr, i, o);
  function i(s) {
    return r.containerState.furtherBlankLines = r.containerState.furtherBlankLines || r.containerState.initialBlankLine, ae(e, t, "listItemIndent", r.containerState.size + 1)(s);
  }
  function o(s) {
    return r.containerState.furtherBlankLines || !ne(s) ? (r.containerState.furtherBlankLines = void 0, r.containerState.initialBlankLine = void 0, a(s)) : (r.containerState.furtherBlankLines = void 0, r.containerState.initialBlankLine = void 0, e.attempt(qg, t, a)(s));
  }
  function a(s) {
    return r.containerState._closeFlow = !0, r.interrupt = void 0, ae(e, e.attempt(He, t, n), "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(s);
  }
}
function Qg(e, t, n) {
  const r = this;
  return ae(e, i, "listItemIndent", r.containerState.size + 1);
  function i(o) {
    const a = r.events[r.events.length - 1];
    return a && a[1].type === "listItemIndent" && a[2].sliceSerialize(a[1], !0).length === r.containerState.size ? t(o) : n(o);
  }
}
function Vg(e) {
  e.exit(this.containerState.type);
}
function Kg(e, t, n) {
  const r = this;
  return ae(e, i, "listItemPrefixWhitespace", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 5);
  function i(o) {
    const a = r.events[r.events.length - 1];
    return !ne(o) && a && a[1].type === "listItemPrefixWhitespace" ? t(o) : n(o);
  }
}
const vs = {
  name: "setextUnderline",
  resolveTo: Wg,
  tokenize: Yg
};
function Wg(e, t) {
  const n = new xi();
  let r = e.length, i, o, a;
  for (; r--; )
    if (e[r][0] === "enter") {
      if (e[r][1].type === "content") {
        i = r;
        break;
      }
      e[r][1].type === "paragraph" && (o = r);
    } else
      e[r][1].type === "content" && n.add(r, 1, []), !a && e[r][1].type === "definition" && (a = r);
  const s = {
    type: "setextHeading",
    start: {
      ...e[i][1].start
    },
    end: {
      ...e[e.length - 1][1].end
    }
  };
  return e[o][1].type = "setextHeadingText", a ? (n.add(o, 0, [["enter", s, t]]), n.add(a + 1, 0, [["exit", e[i][1], t]]), e[i][1].end = {
    ...e[a][1].end
  }) : e[i][1] = s, n.add(e.length, 0, [["exit", s, t]]), n.consume(e), e;
}
function Yg(e, t, n) {
  const r = this;
  let i;
  return o;
  function o(u) {
    let d = r.events.length, c;
    for (; d--; )
      if (r.events[d][1].type !== "lineEnding" && r.events[d][1].type !== "linePrefix" && r.events[d][1].type !== "content") {
        c = r.events[d][1].type === "paragraph";
        break;
      }
    return !r.parser.lazy[r.now().line] && (r.interrupt || c) ? (e.enter("setextHeadingLine"), i = u, a(u)) : n(u);
  }
  function a(u) {
    return e.enter("setextHeadingLineSequence"), s(u);
  }
  function s(u) {
    return u === i ? (e.consume(u), s) : (e.exit("setextHeadingLineSequence"), ne(u) ? ae(e, l, "lineSuffix")(u) : l(u));
  }
  function l(u) {
    return u === null || W(u) ? (e.exit("setextHeadingLine"), t(u)) : n(u);
  }
}
const Xg = {
  tokenize: Gg
};
function Gg(e) {
  const t = this, n = e.attempt(
    // Try to parse a blank line.
    qr,
    r,
    // Try to parse initial flow (essentially, only code).
    e.attempt(this.parser.constructs.flowInitial, i, ae(e, e.attempt(this.parser.constructs.flow, i, e.attempt(og, i)), "linePrefix"))
  );
  return n;
  function r(o) {
    if (o === null) {
      e.consume(o);
      return;
    }
    return e.enter("lineEndingBlank"), e.consume(o), e.exit("lineEndingBlank"), t.currentConstruct = void 0, n;
  }
  function i(o) {
    if (o === null) {
      e.consume(o);
      return;
    }
    return e.enter("lineEnding"), e.consume(o), e.exit("lineEnding"), t.currentConstruct = void 0, n;
  }
}
const Jg = {
  resolveAll: qu()
}, Zg = Bu("string"), em = Bu("text");
function Bu(e) {
  return {
    resolveAll: qu(e === "text" ? tm : void 0),
    tokenize: t
  };
  function t(n) {
    const r = this, i = this.parser.constructs[e], o = n.attempt(i, a, s);
    return a;
    function a(d) {
      return u(d) ? o(d) : s(d);
    }
    function s(d) {
      if (d === null) {
        n.consume(d);
        return;
      }
      return n.enter("data"), n.consume(d), l;
    }
    function l(d) {
      return u(d) ? (n.exit("data"), o(d)) : (n.consume(d), l);
    }
    function u(d) {
      if (d === null)
        return !0;
      const c = i[d];
      let h = -1;
      if (c)
        for (; ++h < c.length; ) {
          const p = c[h];
          if (!p.previous || p.previous.call(r, r.previous))
            return !0;
        }
      return !1;
    }
  }
}
function qu(e) {
  return t;
  function t(n, r) {
    let i = -1, o;
    for (; ++i <= n.length; )
      o === void 0 ? n[i] && n[i][1].type === "data" && (o = i, i++) : (!n[i] || n[i][1].type !== "data") && (i !== o + 2 && (n[o][1].end = n[i - 1][1].end, n.splice(o + 2, i - o - 2), i = o + 2), o = void 0);
    return e ? e(n, r) : n;
  }
}
function tm(e, t) {
  const n = new xi();
  let r = 0;
  for (; ++r <= e.length; )
    if ((r === e.length || e[r][1].type === "lineEnding") && e[r - 1][1].type === "data") {
      const i = e[r - 1][1], o = t.sliceStream(i);
      let a = o.length, s = -1, l = 0, u;
      for (; a--; ) {
        const d = o[a];
        if (typeof d == "string") {
          for (s = d.length; d.charCodeAt(s - 1) === 32; )
            l++, s--;
          if (s)
            break;
          s = -1;
        } else if (d === -2)
          u = !0, l++;
        else if (d !== -1) {
          a++;
          break;
        }
      }
      if (t._contentTypeTextTrailing && r === e.length && (l = 0), l) {
        const d = {
          type: r === e.length || u || l < 2 ? "lineSuffix" : "hardBreakTrailing",
          start: {
            _bufferIndex: a ? s : i.start._bufferIndex + s,
            _index: i.start._index + a,
            line: i.end.line,
            column: i.end.column - l,
            offset: i.end.offset - l
          },
          end: {
            ...i.end
          }
        };
        i.end = {
          ...d.start
        }, i.start.offset === i.end.offset ? Object.assign(i, d) : n.add(r, 0, [["enter", d, t], ["exit", d, t]]);
      }
      r++;
    }
  return n.consume(e), e;
}
const nm = {
  42: He,
  43: He,
  45: He,
  48: He,
  49: He,
  50: He,
  51: He,
  52: He,
  53: He,
  54: He,
  55: He,
  56: He,
  57: He,
  62: Ru
}, rm = {
  91: cg
}, im = {
  [-2]: Yi,
  [-1]: Yi,
  32: Yi
}, om = {
  35: mg,
  42: ui,
  45: [vs, ui],
  60: xg,
  61: vs,
  95: ui,
  96: ws,
  126: ws
}, am = {
  38: Ou,
  92: zu
}, sm = {
  [-5]: Xi,
  [-4]: Xi,
  [-3]: Xi,
  33: Og,
  38: Ou,
  42: Lo,
  60: [$f, Sg],
  91: Mg,
  92: [fg, zu],
  93: ya,
  95: Lo,
  96: Zf
}, lm = {
  null: [Lo, Jg]
}, um = {
  null: [42, 95]
}, cm = {
  null: []
}, dm = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  attentionMarkers: um,
  contentInitial: rm,
  disable: cm,
  document: nm,
  flow: om,
  flowInitial: im,
  insideSpan: lm,
  string: am,
  text: sm
}, Symbol.toStringTag, { value: "Module" }));
function pm(e, t, n) {
  let r = {
    _bufferIndex: -1,
    _index: 0,
    line: n && n.line || 1,
    column: n && n.column || 1,
    offset: n && n.offset || 0
  };
  const i = {}, o = [];
  let a = [], s = [];
  const l = {
    attempt: N(D),
    check: N(x),
    consume: _,
    enter: b,
    exit: E,
    interrupt: N(x, {
      interrupt: !0
    })
  }, u = {
    code: null,
    containerState: {},
    defineSkip: y,
    events: [],
    now: g,
    parser: e,
    previous: null,
    sliceSerialize: h,
    sliceStream: p,
    write: c
  };
  let d = t.tokenize.call(u, l);
  return t.resolveAll && o.push(t), u;
  function c(I) {
    return a = st(a, I), C(), a[a.length - 1] !== null ? [] : (R(t, 0), u.events = Pi(o, u.events, u), u.events);
  }
  function h(I, M) {
    return fm(p(I), M);
  }
  function p(I) {
    return hm(a, I);
  }
  function g() {
    const {
      _bufferIndex: I,
      _index: M,
      line: B,
      column: q,
      offset: X
    } = r;
    return {
      _bufferIndex: I,
      _index: M,
      line: B,
      column: q,
      offset: X
    };
  }
  function y(I) {
    i[I.line] = I.column, S();
  }
  function C() {
    for (; r._index < a.length; ) {
      const I = a[r._index];
      if (typeof I == "string") {
        const M = r._index;
        for (r._bufferIndex < 0 && (r._bufferIndex = 0); r._index === M && r._bufferIndex < I.length; )
          v(I.charCodeAt(r._bufferIndex));
      } else
        v(I);
    }
  }
  function v(I) {
    d = d(I);
  }
  function _(I) {
    W(I) ? (r.line++, r.column = 1, r.offset += I === -3 ? 2 : 1, S()) : I !== -1 && (r.column++, r.offset++), r._bufferIndex < 0 ? r._index++ : (r._bufferIndex++, r._bufferIndex === // Points w/ non-negative `_bufferIndex` reference
    // strings.
    /** @type {string} */
    a[r._index].length && (r._bufferIndex = -1, r._index++)), u.previous = I;
  }
  function b(I, M) {
    const B = M || {};
    return B.type = I, B.start = g(), u.events.push(["enter", B, u]), s.push(B), B;
  }
  function E(I) {
    const M = s.pop();
    return M.end = g(), u.events.push(["exit", M, u]), M;
  }
  function D(I, M) {
    R(I, M.from);
  }
  function x(I, M) {
    M.restore();
  }
  function N(I, M) {
    return B;
    function B(q, X, he) {
      let te, ye, me, m;
      return Array.isArray(q) ? (
        /* c8 ignore next 1 */
        Q(q)
      ) : "tokenize" in q ? (
        // Looks like a construct.
        Q([
          /** @type {Construct} */
          q
        ])
      ) : K(q);
      function K($) {
        return xe;
        function xe(ge) {
          const Ce = ge !== null && $[ge], re = ge !== null && $.null, nt = [
            // To do: add more extension tests.
            /* c8 ignore next 2 */
            ...Array.isArray(Ce) ? Ce : Ce ? [Ce] : [],
            ...Array.isArray(re) ? re : re ? [re] : []
          ];
          return Q(nt)(ge);
        }
      }
      function Q($) {
        return te = $, ye = 0, $.length === 0 ? he : w($[ye]);
      }
      function w($) {
        return xe;
        function xe(ge) {
          return m = F(), me = $, $.partial || (u.currentConstruct = $), $.name && u.parser.constructs.disable.null.includes($.name) ? z() : $.tokenize.call(
            // If we do have fields, create an object w/ `context` as its
            // prototype.
            // This allows a “live binding”, which is needed for `interrupt`.
            M ? Object.assign(Object.create(u), M) : u,
            l,
            V,
            z
          )(ge);
        }
      }
      function V($) {
        return I(me, m), X;
      }
      function z($) {
        return m.restore(), ++ye < te.length ? w(te[ye]) : he;
      }
    }
  }
  function R(I, M) {
    I.resolveAll && !o.includes(I) && o.push(I), I.resolve && ht(u.events, M, u.events.length - M, I.resolve(u.events.slice(M), u)), I.resolveTo && (u.events = I.resolveTo(u.events, u));
  }
  function F() {
    const I = g(), M = u.previous, B = u.currentConstruct, q = u.events.length, X = Array.from(s);
    return {
      from: q,
      restore: he
    };
    function he() {
      r = I, u.previous = M, u.currentConstruct = B, u.events.length = q, s = X, S();
    }
  }
  function S() {
    r.line in i && r.column < 2 && (r.column = i[r.line], r.offset += i[r.line] - 1);
  }
}
function hm(e, t) {
  const n = t.start._index, r = t.start._bufferIndex, i = t.end._index, o = t.end._bufferIndex;
  let a;
  if (n === i)
    a = [e[n].slice(r, o)];
  else {
    if (a = e.slice(n, i), r > -1) {
      const s = a[0];
      typeof s == "string" ? a[0] = s.slice(r) : a.shift();
    }
    o > 0 && a.push(e[i].slice(0, o));
  }
  return a;
}
function fm(e, t) {
  let n = -1;
  const r = [];
  let i;
  for (; ++n < e.length; ) {
    const o = e[n];
    let a;
    if (typeof o == "string")
      a = o;
    else
      switch (o) {
        case -5: {
          a = "\r";
          break;
        }
        case -4: {
          a = `
`;
          break;
        }
        case -3: {
          a = `\r
`;
          break;
        }
        case -2: {
          a = t ? " " : "	";
          break;
        }
        case -1: {
          if (!t && i)
            continue;
          a = " ";
          break;
        }
        default:
          a = String.fromCharCode(o);
      }
    i = o === -2, r.push(a);
  }
  return r.join("");
}
function gm(e) {
  const r = {
    constructs: (
      /** @type {FullNormalizedExtension} */
      Au([dm, ...(e || {}).extensions || []])
    ),
    content: i(Rf),
    defined: [],
    document: i(Of),
    flow: i(Xg),
    lazy: {},
    string: i(Zg),
    text: i(em)
  };
  return r;
  function i(o) {
    return a;
    function a(s) {
      return pm(r, o, s);
    }
  }
}
function mm(e) {
  for (; !Lu(e); )
    ;
  return e;
}
const ks = /[\0\t\n\r]/g;
function bm() {
  let e = 1, t = "", n = !0, r;
  return i;
  function i(o, a, s) {
    o = t + (typeof o == "string" ? o.toString() : new TextDecoder(a || void 0).decode(o));
    const l = [];
    let u = 0;
    for (t = "", n && (o.charCodeAt(0) === 65279 && u++, n = void 0); u < o.length; ) {
      ks.lastIndex = u;
      const d = ks.exec(o), c = d && d.index !== void 0 ? d.index : o.length, h = o.charCodeAt(c);
      if (!d) {
        t = o.slice(u);
        break;
      }
      if (h === 10 && u === c && r)
        l.push(-3), r = void 0;
      else
        switch (r && (l.push(-5), r = void 0), u < c && (l.push(o.slice(u, c)), e += c - u), h) {
          case 0: {
            l.push(65533), e++;
            break;
          }
          case 9: {
            const p = Math.ceil(e / 4) * 4;
            for (l.push(-2); e++ < p; )
              l.push(-1);
            break;
          }
          case 10: {
            l.push(-4), e = 1;
            break;
          }
          default:
            r = !0, e = 1;
        }
      u = c + 1;
    }
    return s && (r && l.push(-5), t && l.push(t), l.push(null)), l;
  }
}
const ym = /\\([!-/:-@[-`{-~])|&(#(?:\d{1,7}|x[\da-f]{1,6})|[\da-z]{1,31});/gi;
function xm(e) {
  return e.replace(ym, wm);
}
function wm(e, t, n) {
  if (t)
    return t;
  if (n.charCodeAt(0) === 35) {
    const i = n.charCodeAt(1), o = i === 120 || i === 88;
    return Tu(n.slice(o ? 2 : 1), o ? 16 : 10);
  }
  return ba(n) || e;
}
const Uu = {}.hasOwnProperty;
function vm(e, t, n) {
  return t && typeof t == "object" && (n = t, t = void 0), km(n)(mm(gm(n).document().write(bm()(e, t, !0))));
}
function km(e) {
  const t = {
    afterExit: [],
    beforeEnter: [],
    transforms: [],
    canContainEols: ["emphasis", "fragment", "heading", "paragraph", "strong"],
    enter: {
      autolink: a(ct),
      autolinkProtocol: S,
      autolinkEmail: S,
      atxHeading: a(_t),
      blockQuote: a(nt),
      characterEscape: S,
      characterReference: S,
      codeFenced: a(Fe),
      codeFencedFenceInfo: s,
      codeFencedFenceMeta: s,
      codeIndented: a(Fe, s),
      codeText: a(Mt, s),
      codeTextData: S,
      data: S,
      codeFlowValue: S,
      definition: a(ut),
      definitionDestinationString: s,
      definitionLabelString: s,
      definitionTitleString: s,
      emphasis: a(Ft),
      hardBreakEscape: a(rr),
      hardBreakTrailing: a(rr),
      htmlFlow: a(ir, s),
      htmlFlowData: S,
      htmlText: a(ir, s),
      htmlTextData: S,
      image: a(or),
      label: s,
      link: a(ct),
      listItem: a(Dn),
      listItemValue: p,
      listOrdered: a(sn, h),
      listUnordered: a(sn),
      paragraph: a(Hr),
      reference: V,
      referenceString: s,
      resourceDestinationString: s,
      resourceTitleString: s,
      setextHeading: a(_t),
      strong: a(Qr),
      thematicBreak: a($i)
    },
    exit: {
      atxHeading: u(),
      atxHeadingSequence: x,
      autolink: u(),
      autolinkEmail: re,
      autolinkProtocol: Ce,
      blockQuote: u(),
      characterEscapeValue: I,
      characterReferenceMarkerHexadecimal: $,
      characterReferenceMarkerNumeric: $,
      characterReferenceValue: xe,
      characterReference: ge,
      codeFenced: u(v),
      codeFencedFence: C,
      codeFencedFenceInfo: g,
      codeFencedFenceMeta: y,
      codeFlowValue: I,
      codeIndented: u(_),
      codeText: u(he),
      codeTextData: I,
      data: I,
      definition: u(),
      definitionDestinationString: D,
      definitionLabelString: b,
      definitionTitleString: E,
      emphasis: u(),
      hardBreakEscape: u(B),
      hardBreakTrailing: u(B),
      htmlFlow: u(q),
      htmlFlowData: I,
      htmlText: u(X),
      htmlTextData: I,
      image: u(ye),
      label: m,
      labelText: me,
      lineEnding: M,
      link: u(te),
      listItem: u(),
      listOrdered: u(),
      listUnordered: u(),
      paragraph: u(),
      referenceString: z,
      resourceDestinationString: K,
      resourceTitleString: Q,
      resource: w,
      setextHeading: u(F),
      setextHeadingLineSequence: R,
      setextHeadingText: N,
      strong: u(),
      thematicBreak: u()
    }
  };
  Hu(t, (e || {}).mdastExtensions || []);
  const n = {};
  return r;
  function r(T) {
    let L = {
      type: "root",
      children: [],
      position: void 0
    };
    const Y = {
      stack: [L],
      tokenStack: [],
      config: t,
      enter: l,
      exit: d,
      buffer: s,
      resume: c,
      data: n
    }, Z = [], we = [];
    let ce = -1;
    for (; ++ce < T.length; )
      if (we.push(T[ce]), T[ce][1].type === "listOrdered" || T[ce][1].type === "listUnordered")
        if (T[ce][0] === "enter")
          Z.push(we.length - 1);
        else {
          const ze = Z.pop();
          o(we, ze);
        }
    for (T = we, ce = -1; ++ce < T.length; ) {
      const ze = t[T[ce][0]];
      T[ce][0] === "enter" && t.beforeEnter.length > 0 && i(t.beforeEnter, {
        ...Y,
        sliceSerialize: T[ce][2].sliceSerialize
      }, T[ce][1]), Uu.call(ze, T[ce][1].type) && ze[T[ce][1].type].call({
        ...Y,
        sliceSerialize: T[ce][2].sliceSerialize
      }, T[ce][1]), T[ce][0] === "exit" && t.afterExit.length > 0 && i(t.afterExit, {
        ...Y,
        sliceSerialize: T[ce][2].sliceSerialize
      }, T[ce][1]);
    }
    if (Y.tokenStack.length > 0) {
      const ze = Y.tokenStack[Y.tokenStack.length - 1];
      (ze[1] || Cs).call(Y, void 0, ze[0]);
    }
    for (L.position = {
      start: Ht(T.length > 0 ? T[0][1].start : {
        line: 1,
        column: 1,
        offset: 0
      }),
      end: Ht(T.length > 0 ? T[T.length - 2][1].end : {
        line: 1,
        column: 1,
        offset: 0
      })
    }, ce = -1; ++ce < t.transforms.length; )
      L = t.transforms[ce](L) || L;
    return L;
  }
  function i(T, L, Y) {
    let Z = -1;
    for (; ++Z < T.length; )
      T[Z].call(L, Y);
  }
  function o(T, L) {
    const Y = T.length - 1;
    let Z = L - 1, we = -1, ce = !1, ze, rt, Et, jt;
    const ln = [];
    for (; ++Z <= Y; ) {
      const je = T[Z];
      switch (je[1].type) {
        case "listUnordered":
        case "listOrdered":
        case "blockQuote": {
          je[0] === "enter" ? we++ : we--, jt = void 0;
          break;
        }
        case "lineEndingBlank": {
          je[0] === "enter" && (ze && !jt && !we && !Et && (Et = Z), jt = void 0);
          break;
        }
        case "linePrefix":
        case "listItemValue":
        case "listItemMarker":
        case "listItemPrefix":
        case "listItemPrefixWhitespace":
          break;
        default:
          jt = void 0;
      }
      if (!we && je[0] === "enter" && je[1].type === "listItemPrefix" || we === -1 && je[0] === "exit" && (je[1].type === "listUnordered" || je[1].type === "listOrdered")) {
        if (ze) {
          let $t = Z;
          for (rt = void 0; $t--; ) {
            const fe = T[$t];
            if (fe[1].type === "lineEnding" || fe[1].type === "lineEndingBlank") {
              if (fe[0] === "exit") continue;
              rt && (T[rt][1].type = "lineEndingBlank", ce = !0), fe[1].type = "lineEnding", rt = $t;
            } else if (!(fe[1].type === "linePrefix" || fe[1].type === "blockQuotePrefix" || fe[1].type === "blockQuotePrefixWhitespace" || fe[1].type === "blockQuoteMarker" || fe[1].type === "listItemIndent")) break;
          }
          Et && (!rt || Et < rt) && (ze._spread = !0), ze.end = Object.assign({}, rt ? T[rt][1].start : je[1].end), ln.push({
            at: rt || Z,
            event: ["exit", ze, je[2]]
          });
        }
        if (je[1].type === "listItemPrefix") {
          const $t = {
            type: "listItem",
            _spread: !1,
            start: Object.assign({}, je[1].start),
            // @ts-expect-error: we’ll add `end` in a second.
            end: void 0
          };
          ze = $t, ln.push({
            at: Z,
            event: ["enter", $t, je[2]]
          }), Et = void 0, jt = !0;
        }
      }
    }
    const ar = T.splice(L);
    let sr = 0;
    for (Z = -1; ++Z < ar.length; ) {
      for (; sr < ln.length && ln[sr].at === L + Z; )
        T.push(ln[sr++].event);
      T.push(ar[Z]);
    }
    T[L][1]._spread = ce;
  }
  function a(T, L) {
    return Y;
    function Y(Z) {
      l.call(this, T(Z), Z), L && L.call(this, Z);
    }
  }
  function s() {
    this.stack.push({
      type: "fragment",
      children: []
    });
  }
  function l(T, L, Y) {
    this.stack[this.stack.length - 1].children.push(T), this.stack.push(T), this.tokenStack.push([L, Y || void 0]), T.position = {
      start: Ht(L.start),
      // @ts-expect-error: `end` will be patched later.
      end: void 0
    };
  }
  function u(T) {
    return L;
    function L(Y) {
      T && T.call(this, Y), d.call(this, Y);
    }
  }
  function d(T, L) {
    const Y = this.stack.pop(), Z = this.tokenStack.pop();
    if (!Z)
      throw new Error("Cannot close `" + T.type + "` (" + xr({
        start: T.start,
        end: T.end
      }) + "): it’s not open");
    Z[0].type !== T.type && (L ? L.call(this, T, Z[0]) : (Z[1] || Cs).call(this, T, Z[0])), Y.position.end = Ht(T.end);
  }
  function c() {
    return Ii(this.stack.pop());
  }
  function h() {
    this.data.expectingFirstListItemValue = !0;
  }
  function p(T) {
    if (this.data.expectingFirstListItemValue) {
      const L = this.stack[this.stack.length - 2];
      L.start = Number.parseInt(this.sliceSerialize(T), 10), this.data.expectingFirstListItemValue = void 0;
    }
  }
  function g() {
    const T = this.resume(), L = this.stack[this.stack.length - 1];
    L.lang = T;
  }
  function y() {
    const T = this.resume(), L = this.stack[this.stack.length - 1];
    L.meta = T;
  }
  function C() {
    this.data.flowCodeInside || (this.buffer(), this.data.flowCodeInside = !0);
  }
  function v() {
    const T = this.resume(), L = this.stack[this.stack.length - 1];
    L.value = T.replace(/^(\r?\n|\r)|(\r?\n|\r)$/g, ""), this.data.flowCodeInside = void 0;
  }
  function _() {
    const T = this.resume(), L = this.stack[this.stack.length - 1];
    L.value = T.replace(/(\r?\n|\r)$/g, "");
  }
  function b(T) {
    const L = this.resume(), Y = this.stack[this.stack.length - 1];
    Y.label = L, Y.identifier = ft(this.sliceSerialize(T)).toLowerCase();
  }
  function E() {
    const T = this.resume(), L = this.stack[this.stack.length - 1];
    L.title = T;
  }
  function D() {
    const T = this.resume(), L = this.stack[this.stack.length - 1];
    L.url = T;
  }
  function x(T) {
    const L = this.stack[this.stack.length - 1];
    if (!L.depth) {
      const Y = this.sliceSerialize(T).length;
      L.depth = Y;
    }
  }
  function N() {
    this.data.setextHeadingSlurpLineEnding = !0;
  }
  function R(T) {
    const L = this.stack[this.stack.length - 1];
    L.depth = this.sliceSerialize(T).codePointAt(0) === 61 ? 1 : 2;
  }
  function F() {
    this.data.setextHeadingSlurpLineEnding = void 0;
  }
  function S(T) {
    const Y = this.stack[this.stack.length - 1].children;
    let Z = Y[Y.length - 1];
    (!Z || Z.type !== "text") && (Z = ji(), Z.position = {
      start: Ht(T.start),
      // @ts-expect-error: we’ll add `end` later.
      end: void 0
    }, Y.push(Z)), this.stack.push(Z);
  }
  function I(T) {
    const L = this.stack.pop();
    L.value += this.sliceSerialize(T), L.position.end = Ht(T.end);
  }
  function M(T) {
    const L = this.stack[this.stack.length - 1];
    if (this.data.atHardBreak) {
      const Y = L.children[L.children.length - 1];
      Y.position.end = Ht(T.end), this.data.atHardBreak = void 0;
      return;
    }
    !this.data.setextHeadingSlurpLineEnding && t.canContainEols.includes(L.type) && (S.call(this, T), I.call(this, T));
  }
  function B() {
    this.data.atHardBreak = !0;
  }
  function q() {
    const T = this.resume(), L = this.stack[this.stack.length - 1];
    L.value = T;
  }
  function X() {
    const T = this.resume(), L = this.stack[this.stack.length - 1];
    L.value = T;
  }
  function he() {
    const T = this.resume(), L = this.stack[this.stack.length - 1];
    L.value = T;
  }
  function te() {
    const T = this.stack[this.stack.length - 1];
    if (this.data.inReference) {
      const L = this.data.referenceType || "shortcut";
      T.type += "Reference", T.referenceType = L, delete T.url, delete T.title;
    } else
      delete T.identifier, delete T.label;
    this.data.referenceType = void 0;
  }
  function ye() {
    const T = this.stack[this.stack.length - 1];
    if (this.data.inReference) {
      const L = this.data.referenceType || "shortcut";
      T.type += "Reference", T.referenceType = L, delete T.url, delete T.title;
    } else
      delete T.identifier, delete T.label;
    this.data.referenceType = void 0;
  }
  function me(T) {
    const L = this.sliceSerialize(T), Y = this.stack[this.stack.length - 2];
    Y.label = xm(L), Y.identifier = ft(L).toLowerCase();
  }
  function m() {
    const T = this.stack[this.stack.length - 1], L = this.resume(), Y = this.stack[this.stack.length - 1];
    if (this.data.inReference = !0, Y.type === "link") {
      const Z = T.children;
      Y.children = Z;
    } else
      Y.alt = L;
  }
  function K() {
    const T = this.resume(), L = this.stack[this.stack.length - 1];
    L.url = T;
  }
  function Q() {
    const T = this.resume(), L = this.stack[this.stack.length - 1];
    L.title = T;
  }
  function w() {
    this.data.inReference = void 0;
  }
  function V() {
    this.data.referenceType = "collapsed";
  }
  function z(T) {
    const L = this.resume(), Y = this.stack[this.stack.length - 1];
    Y.label = L, Y.identifier = ft(this.sliceSerialize(T)).toLowerCase(), this.data.referenceType = "full";
  }
  function $(T) {
    this.data.characterReferenceType = T.type;
  }
  function xe(T) {
    const L = this.sliceSerialize(T), Y = this.data.characterReferenceType;
    let Z;
    Y ? (Z = Tu(L, Y === "characterReferenceMarkerNumeric" ? 10 : 16), this.data.characterReferenceType = void 0) : Z = ba(L);
    const we = this.stack[this.stack.length - 1];
    we.value += Z;
  }
  function ge(T) {
    const L = this.stack.pop();
    L.position.end = Ht(T.end);
  }
  function Ce(T) {
    I.call(this, T);
    const L = this.stack[this.stack.length - 1];
    L.url = this.sliceSerialize(T);
  }
  function re(T) {
    I.call(this, T);
    const L = this.stack[this.stack.length - 1];
    L.url = "mailto:" + this.sliceSerialize(T);
  }
  function nt() {
    return {
      type: "blockquote",
      children: [],
      position: void 0
    };
  }
  function Fe() {
    return {
      type: "code",
      lang: null,
      meta: null,
      value: "",
      position: void 0
    };
  }
  function Mt() {
    return {
      type: "inlineCode",
      value: "",
      position: void 0
    };
  }
  function ut() {
    return {
      type: "definition",
      identifier: "",
      label: null,
      title: null,
      url: "",
      position: void 0
    };
  }
  function Ft() {
    return {
      type: "emphasis",
      children: [],
      position: void 0
    };
  }
  function _t() {
    return {
      type: "heading",
      // @ts-expect-error `depth` will be set later.
      depth: 0,
      children: [],
      position: void 0
    };
  }
  function rr() {
    return {
      type: "break",
      position: void 0
    };
  }
  function ir() {
    return {
      type: "html",
      value: "",
      position: void 0
    };
  }
  function or() {
    return {
      type: "image",
      title: null,
      url: "",
      alt: null,
      position: void 0
    };
  }
  function ct() {
    return {
      type: "link",
      title: null,
      url: "",
      children: [],
      position: void 0
    };
  }
  function sn(T) {
    return {
      type: "list",
      ordered: T.type === "listOrdered",
      start: null,
      spread: T._spread,
      children: [],
      position: void 0
    };
  }
  function Dn(T) {
    return {
      type: "listItem",
      spread: T._spread,
      checked: null,
      children: [],
      position: void 0
    };
  }
  function Hr() {
    return {
      type: "paragraph",
      children: [],
      position: void 0
    };
  }
  function Qr() {
    return {
      type: "strong",
      children: [],
      position: void 0
    };
  }
  function ji() {
    return {
      type: "text",
      value: "",
      position: void 0
    };
  }
  function $i() {
    return {
      type: "thematicBreak",
      position: void 0
    };
  }
}
function Ht(e) {
  return {
    line: e.line,
    column: e.column,
    offset: e.offset
  };
}
function Hu(e, t) {
  let n = -1;
  for (; ++n < t.length; ) {
    const r = t[n];
    Array.isArray(r) ? Hu(e, r) : Cm(e, r);
  }
}
function Cm(e, t) {
  let n;
  for (n in t)
    if (Uu.call(t, n))
      switch (n) {
        case "canContainEols": {
          const r = t[n];
          r && e[n].push(...r);
          break;
        }
        case "transforms": {
          const r = t[n];
          r && e[n].push(...r);
          break;
        }
        case "afterExit":
        case "beforeEnter": {
          const r = t[n];
          r && e[n].push(r);
          break;
        }
        case "enter":
        case "exit": {
          const r = t[n];
          r && Object.assign(e[n], r);
          break;
        }
      }
}
function Cs(e, t) {
  throw e ? new Error("Cannot close `" + e.type + "` (" + xr({
    start: e.start,
    end: e.end
  }) + "): a different token (`" + t.type + "`, " + xr({
    start: t.start,
    end: t.end
  }) + ") is open") : new Error("Cannot close document, a token (`" + t.type + "`, " + xr({
    start: t.start,
    end: t.end
  }) + ") is still open");
}
function Sm(e) {
  const t = this;
  t.parser = n;
  function n(r) {
    return vm(r, {
      ...t.data("settings"),
      ...e,
      // Note: these options are not in the readme.
      // The goal is for them to be set by plugins on `data` instead of being
      // passed by users.
      extensions: t.data("micromarkExtensions") || [],
      mdastExtensions: t.data("fromMarkdownExtensions") || []
    });
  }
}
function _m(e, t) {
  const n = {
    type: "element",
    tagName: "blockquote",
    properties: {},
    children: e.wrap(e.all(t), !0)
  };
  return e.patch(t, n), e.applyData(t, n);
}
function Em(e, t) {
  const n = { type: "element", tagName: "br", properties: {}, children: [] };
  return e.patch(t, n), [e.applyData(t, n), { type: "text", value: `
` }];
}
function Dm(e, t) {
  const n = t.value ? t.value + `
` : "", r = {}, i = t.lang ? t.lang.split(/\s+/) : [];
  i.length > 0 && (r.className = ["language-" + i[0]]);
  let o = {
    type: "element",
    tagName: "code",
    properties: r,
    children: [{ type: "text", value: n }]
  };
  return t.meta && (o.data = { meta: t.meta }), e.patch(t, o), o = e.applyData(t, o), o = { type: "element", tagName: "pre", properties: {}, children: [o] }, e.patch(t, o), o;
}
function Nm(e, t) {
  const n = {
    type: "element",
    tagName: "del",
    properties: {},
    children: e.all(t)
  };
  return e.patch(t, n), e.applyData(t, n);
}
function Am(e, t) {
  const n = {
    type: "element",
    tagName: "em",
    properties: {},
    children: e.all(t)
  };
  return e.patch(t, n), e.applyData(t, n);
}
function Tm(e, t) {
  const n = typeof e.options.clobberPrefix == "string" ? e.options.clobberPrefix : "user-content-", r = String(t.identifier).toUpperCase(), i = tr(r.toLowerCase()), o = e.footnoteOrder.indexOf(r);
  let a, s = e.footnoteCounts.get(r);
  s === void 0 ? (s = 0, e.footnoteOrder.push(r), a = e.footnoteOrder.length) : a = o + 1, s += 1, e.footnoteCounts.set(r, s);
  const l = {
    type: "element",
    tagName: "a",
    properties: {
      href: "#" + n + "fn-" + i,
      id: n + "fnref-" + i + (s > 1 ? "-" + s : ""),
      dataFootnoteRef: !0,
      ariaDescribedBy: ["footnote-label"]
    },
    children: [{ type: "text", value: String(a) }]
  };
  e.patch(t, l);
  const u = {
    type: "element",
    tagName: "sup",
    properties: {},
    children: [l]
  };
  return e.patch(t, u), e.applyData(t, u);
}
function Im(e, t) {
  const n = {
    type: "element",
    tagName: "h" + t.depth,
    properties: {},
    children: e.all(t)
  };
  return e.patch(t, n), e.applyData(t, n);
}
function Pm(e, t) {
  if (e.options.allowDangerousHtml) {
    const n = { type: "raw", value: t.value };
    return e.patch(t, n), e.applyData(t, n);
  }
}
function Qu(e, t) {
  const n = t.referenceType;
  let r = "]";
  if (n === "collapsed" ? r += "[]" : n === "full" && (r += "[" + (t.label || t.identifier) + "]"), t.type === "imageReference")
    return [{ type: "text", value: "![" + t.alt + r }];
  const i = e.all(t), o = i[0];
  o && o.type === "text" ? o.value = "[" + o.value : i.unshift({ type: "text", value: "[" });
  const a = i[i.length - 1];
  return a && a.type === "text" ? a.value += r : i.push({ type: "text", value: r }), i;
}
function Rm(e, t) {
  const n = String(t.identifier).toUpperCase(), r = e.definitionById.get(n);
  if (!r)
    return Qu(e, t);
  const i = { src: tr(r.url || "") };
  t.alt !== null && t.alt !== void 0 && (i.alt = t.alt), r.title !== null && r.title !== void 0 && (i.title = r.title);
  const o = { type: "element", tagName: "img", properties: i, children: [] };
  return e.patch(t, o), e.applyData(t, o);
}
function zm(e, t) {
  const n = { src: tr(t.url) };
  t.alt !== null && t.alt !== void 0 && (n.alt = t.alt), t.title !== null && t.title !== void 0 && (n.title = t.title);
  const r = { type: "element", tagName: "img", properties: n, children: [] };
  return e.patch(t, r), e.applyData(t, r);
}
function Om(e, t) {
  const n = { type: "text", value: t.value.replace(/\r?\n|\r/g, " ") };
  e.patch(t, n);
  const r = {
    type: "element",
    tagName: "code",
    properties: {},
    children: [n]
  };
  return e.patch(t, r), e.applyData(t, r);
}
function Lm(e, t) {
  const n = String(t.identifier).toUpperCase(), r = e.definitionById.get(n);
  if (!r)
    return Qu(e, t);
  const i = { href: tr(r.url || "") };
  r.title !== null && r.title !== void 0 && (i.title = r.title);
  const o = {
    type: "element",
    tagName: "a",
    properties: i,
    children: e.all(t)
  };
  return e.patch(t, o), e.applyData(t, o);
}
function Mm(e, t) {
  const n = { href: tr(t.url) };
  t.title !== null && t.title !== void 0 && (n.title = t.title);
  const r = {
    type: "element",
    tagName: "a",
    properties: n,
    children: e.all(t)
  };
  return e.patch(t, r), e.applyData(t, r);
}
function Fm(e, t, n) {
  const r = e.all(t), i = n ? jm(n) : Vu(t), o = {}, a = [];
  if (typeof t.checked == "boolean") {
    const d = r[0];
    let c;
    d && d.type === "element" && d.tagName === "p" ? c = d : (c = { type: "element", tagName: "p", properties: {}, children: [] }, r.unshift(c)), c.children.length > 0 && c.children.unshift({ type: "text", value: " " }), c.children.unshift({
      type: "element",
      tagName: "input",
      properties: { type: "checkbox", checked: t.checked, disabled: !0 },
      children: []
    }), o.className = ["task-list-item"];
  }
  let s = -1;
  for (; ++s < r.length; ) {
    const d = r[s];
    (i || s !== 0 || d.type !== "element" || d.tagName !== "p") && a.push({ type: "text", value: `
` }), d.type === "element" && d.tagName === "p" && !i ? a.push(...d.children) : a.push(d);
  }
  const l = r[r.length - 1];
  l && (i || l.type !== "element" || l.tagName !== "p") && a.push({ type: "text", value: `
` });
  const u = { type: "element", tagName: "li", properties: o, children: a };
  return e.patch(t, u), e.applyData(t, u);
}
function jm(e) {
  let t = !1;
  if (e.type === "list") {
    t = e.spread || !1;
    const { children: n } = e;
    let r = -1;
    for (; !t && ++r < n.length; )
      t = Vu(n[r]);
  }
  return t;
}
function Vu(e) {
  const { spread: t } = e;
  return t ?? e.children.length > 1;
}
function $m(e, t) {
  const n = {}, r = e.all(t);
  let i = -1;
  for (typeof t.start == "number" && t.start !== 1 && (n.start = t.start); ++i < r.length; ) {
    const a = r[i];
    if (a.type === "element" && a.tagName === "li" && a.properties && Array.isArray(a.properties.className) && a.properties.className.includes("task-list-item")) {
      n.className = ["contains-task-list"];
      break;
    }
  }
  const o = {
    type: "element",
    tagName: t.ordered ? "ol" : "ul",
    properties: n,
    children: e.wrap(r, !0)
  };
  return e.patch(t, o), e.applyData(t, o);
}
function Bm(e, t) {
  const n = {
    type: "element",
    tagName: "p",
    properties: {},
    children: e.all(t)
  };
  return e.patch(t, n), e.applyData(t, n);
}
function qm(e, t) {
  const n = { type: "root", children: e.wrap(e.all(t)) };
  return e.patch(t, n), e.applyData(t, n);
}
function Um(e, t) {
  const n = {
    type: "element",
    tagName: "strong",
    properties: {},
    children: e.all(t)
  };
  return e.patch(t, n), e.applyData(t, n);
}
function Hm(e, t) {
  const n = e.all(t), r = n.shift(), i = [];
  if (r) {
    const a = {
      type: "element",
      tagName: "thead",
      properties: {},
      children: e.wrap([r], !0)
    };
    e.patch(t.children[0], a), i.push(a);
  }
  if (n.length > 0) {
    const a = {
      type: "element",
      tagName: "tbody",
      properties: {},
      children: e.wrap(n, !0)
    }, s = ha(t.children[1]), l = ku(t.children[t.children.length - 1]);
    s && l && (a.position = { start: s, end: l }), i.push(a);
  }
  const o = {
    type: "element",
    tagName: "table",
    properties: {},
    children: e.wrap(i, !0)
  };
  return e.patch(t, o), e.applyData(t, o);
}
function Qm(e, t, n) {
  const r = n ? n.children : void 0, o = (r ? r.indexOf(t) : 1) === 0 ? "th" : "td", a = n && n.type === "table" ? n.align : void 0, s = a ? a.length : t.children.length;
  let l = -1;
  const u = [];
  for (; ++l < s; ) {
    const c = t.children[l], h = {}, p = a ? a[l] : void 0;
    p && (h.align = p);
    let g = { type: "element", tagName: o, properties: h, children: [] };
    c && (g.children = e.all(c), e.patch(c, g), g = e.applyData(c, g)), u.push(g);
  }
  const d = {
    type: "element",
    tagName: "tr",
    properties: {},
    children: e.wrap(u, !0)
  };
  return e.patch(t, d), e.applyData(t, d);
}
function Vm(e, t) {
  const n = {
    type: "element",
    tagName: "td",
    // Assume body cell.
    properties: {},
    children: e.all(t)
  };
  return e.patch(t, n), e.applyData(t, n);
}
const Ss = 9, _s = 32;
function Km(e) {
  const t = String(e), n = /\r?\n|\r/g;
  let r = n.exec(t), i = 0;
  const o = [];
  for (; r; )
    o.push(
      Es(t.slice(i, r.index), i > 0, !0),
      r[0]
    ), i = r.index + r[0].length, r = n.exec(t);
  return o.push(Es(t.slice(i), i > 0, !1)), o.join("");
}
function Es(e, t, n) {
  let r = 0, i = e.length;
  if (t) {
    let o = e.codePointAt(r);
    for (; o === Ss || o === _s; )
      r++, o = e.codePointAt(r);
  }
  if (n) {
    let o = e.codePointAt(i - 1);
    for (; o === Ss || o === _s; )
      i--, o = e.codePointAt(i - 1);
  }
  return i > r ? e.slice(r, i) : "";
}
function Wm(e, t) {
  const n = { type: "text", value: Km(String(t.value)) };
  return e.patch(t, n), e.applyData(t, n);
}
function Ym(e, t) {
  const n = {
    type: "element",
    tagName: "hr",
    properties: {},
    children: []
  };
  return e.patch(t, n), e.applyData(t, n);
}
const Xm = {
  blockquote: _m,
  break: Em,
  code: Dm,
  delete: Nm,
  emphasis: Am,
  footnoteReference: Tm,
  heading: Im,
  html: Pm,
  imageReference: Rm,
  image: zm,
  inlineCode: Om,
  linkReference: Lm,
  link: Mm,
  listItem: Fm,
  list: $m,
  paragraph: Bm,
  // @ts-expect-error: root is different, but hard to type.
  root: qm,
  strong: Um,
  table: Hm,
  tableCell: Vm,
  tableRow: Qm,
  text: Wm,
  thematicBreak: Ym,
  toml: Gr,
  yaml: Gr,
  definition: Gr,
  footnoteDefinition: Gr
};
function Gr() {
}
const Ku = -1, Ri = 0, vr = 1, wi = 2, xa = 3, wa = 4, va = 5, ka = 6, Wu = 7, Yu = 8, { defineProperty: Gm } = Object, Xu = typeof self == "object" ? self : globalThis, Ds = (e, t) => {
  switch (e) {
    case "Function":
    case "SharedWorker":
    case "Worker":
    case "eval":
    case "setInterval":
    case "setTimeout":
      throw new TypeError("unable to deserialize " + e);
  }
  return new Xu[e](t);
}, Jm = (e, t) => {
  const n = (i, o) => (e.set(o, i), i), r = (i) => {
    if (e.has(i))
      return e.get(i);
    const [o, a] = t[i];
    switch (o) {
      case Ri:
      case Ku:
        return n(a, i);
      case vr: {
        const s = n([], i);
        for (const l of a)
          s.push(r(l));
        return s;
      }
      case wi: {
        const s = n({}, i);
        for (const [l, u] of a) {
          const d = r(l), c = r(u);
          d === "__proto__" ? Gm(s, d, {
            value: c,
            configurable: !0,
            enumerable: !0,
            writable: !0
          }) : s[d] = c;
        }
        return s;
      }
      case xa:
        return n(new Date(a), i);
      case wa: {
        const { source: s, flags: l } = a;
        return n(new RegExp(s, l), i);
      }
      case va: {
        const s = n(/* @__PURE__ */ new Map(), i);
        for (const [l, u] of a)
          s.set(r(l), r(u));
        return s;
      }
      case ka: {
        const s = n(/* @__PURE__ */ new Set(), i);
        for (const l of a)
          s.add(r(l));
        return s;
      }
      case Wu: {
        const { name: s, message: l } = a;
        return n(
          typeof Xu[s] == "function" ? Ds(s, l) : new Error(l),
          i
        );
      }
      case Yu:
        return n(BigInt(a), i);
      case "BigInt":
        return n(Object(BigInt(a)), i);
      case "ArrayBuffer":
        return n(new Uint8Array(a).buffer, a);
      case "DataView": {
        const { buffer: s } = new Uint8Array(a);
        return n(new DataView(s), a);
      }
      case "-0":
        return -0;
    }
    return n(Ds(o, a), i);
  };
  return r;
}, Ns = (e) => Jm(/* @__PURE__ */ new Map(), e)(0), cn = "", { toString: Zm } = {}, { keys: eb, is: tb } = Object, hr = (e) => {
  const t = typeof e;
  if (t !== "object" || !e)
    return [Ri, t];
  const n = Zm.call(e).slice(8, -1);
  switch (n) {
    case "Array":
      return [vr, cn];
    case "Object":
      return [wi, cn];
    case "Date":
      return [xa, cn];
    case "RegExp":
      return [wa, cn];
    case "Map":
      return [va, cn];
    case "Set":
      return [ka, cn];
    case "DataView":
      return [vr, n];
  }
  return n.includes("Array") ? [vr, n] : e instanceof Error ? [Wu, e.name || "Error"] : [wi, n];
}, Jr = ([e, t]) => e === Ri && (t === "function" || t === "symbol"), nb = (e, t, n, r) => {
  const i = (a, s) => {
    const l = r.push(a) - 1;
    return n.set(s, l), l;
  }, o = (a) => {
    if (n.has(a))
      return n.get(a);
    let [s, l] = hr(a);
    switch (s) {
      case Ri: {
        let d = a;
        switch (l) {
          case "bigint":
            s = Yu, d = a.toString();
            break;
          case "number":
            if (!a && tb(a, -0))
              return r.push(["-0"]) - 1;
            break;
          case "function":
          case "symbol":
            if (e)
              throw new TypeError("unable to serialize " + l);
            d = null;
            break;
          case "undefined":
            return i([Ku], a);
        }
        return i([s, d], a);
      }
      case vr: {
        if (l) {
          let h = a;
          return l === "DataView" ? h = new Uint8Array(a.buffer) : l === "ArrayBuffer" && (h = new Uint8Array(a)), i([l, [...h]], a);
        }
        const d = [], c = i([s, d], a);
        for (const h of a)
          d.push(o(h));
        return c;
      }
      case wi: {
        if (l)
          switch (l) {
            case "BigInt":
              return i([l, a.toString()], a);
            case "Boolean":
            case "Number":
            case "String":
              return i([l, a.valueOf()], a);
          }
        if (t && "toJSON" in a)
          return o(a.toJSON());
        const d = [], c = i([s, d], a);
        for (const h of eb(a))
          (e || !Jr(hr(a[h]))) && d.push([o(h), o(a[h])]);
        return c;
      }
      case xa:
        return i([s, isNaN(a.getTime()) ? cn : a.toISOString()], a);
      case wa: {
        const { source: d, flags: c } = a;
        return i([s, { source: d, flags: c }], a);
      }
      case va: {
        const d = [], c = i([s, d], a);
        for (const [h, p] of a)
          (e || !(Jr(hr(h)) || Jr(hr(p)))) && d.push([o(h), o(p)]);
        return c;
      }
      case ka: {
        const d = [], c = i([s, d], a);
        for (const h of a)
          (e || !Jr(hr(h))) && d.push(o(h));
        return c;
      }
    }
    const { message: u } = a;
    return i([s, { name: l, message: u }], a);
  };
  return o;
}, As = (e, { json: t, lossy: n } = {}) => {
  const r = [];
  return nb(!(t || n), !!t, /* @__PURE__ */ new Map(), r)(e), r;
}, vi = typeof structuredClone == "function" ? (
  /* c8 ignore start */
  (e, t) => t && ("json" in t || "lossy" in t) ? Ns(As(e, t)) : structuredClone(e)
) : (e, t) => Ns(As(e, t));
function rb(e, t) {
  const n = [{ type: "text", value: "↩" }];
  return t > 1 && n.push({
    type: "element",
    tagName: "sup",
    properties: {},
    children: [{ type: "text", value: String(t) }]
  }), n;
}
function ib(e, t) {
  return "Back to reference " + (e + 1) + (t > 1 ? "-" + t : "");
}
function ob(e) {
  const t = typeof e.options.clobberPrefix == "string" ? e.options.clobberPrefix : "user-content-", n = e.options.footnoteBackContent || rb, r = e.options.footnoteBackLabel || ib, i = e.options.footnoteLabel || "Footnotes", o = e.options.footnoteLabelTagName || "h2", a = e.options.footnoteLabelProperties || {
    className: ["sr-only"]
  }, s = [], l = [];
  let u = -1;
  for (; ++u < e.footnoteOrder.length; ) {
    const d = e.footnoteById.get(
      e.footnoteOrder[u]
    );
    d && (s[u] = e.all(d));
  }
  for (u = -1; ++u < e.footnoteOrder.length; ) {
    const d = e.footnoteById.get(
      e.footnoteOrder[u]
    );
    if (!d)
      continue;
    const c = s[u], h = String(d.identifier).toUpperCase(), p = tr(h.toLowerCase());
    let g = 0;
    const y = [], C = e.footnoteCounts.get(h);
    for (; C !== void 0 && ++g <= C; ) {
      y.length > 0 && y.push({ type: "text", value: " " });
      let b = typeof n == "string" ? n : n(u, g);
      typeof b == "string" && (b = { type: "text", value: b }), y.push({
        type: "element",
        tagName: "a",
        properties: {
          href: "#" + t + "fnref-" + p + (g > 1 ? "-" + g : ""),
          dataFootnoteBackref: "",
          ariaLabel: typeof r == "string" ? r : r(u, g),
          className: ["data-footnote-backref"]
        },
        children: Array.isArray(b) ? b : [b]
      });
    }
    const v = c[c.length - 1];
    if (v && v.type === "element" && v.tagName === "p") {
      const b = v.children[v.children.length - 1];
      b && b.type === "text" ? b.value += " " : v.children.push({ type: "text", value: " " }), v.children.push(...y);
    } else
      c.push(...y);
    const _ = {
      type: "element",
      tagName: "li",
      properties: { id: t + "fn-" + p },
      children: e.wrap(c, !0)
    };
    e.patch(d, _), l.push(_);
  }
  if (l.length !== 0)
    return {
      type: "element",
      tagName: "section",
      properties: { dataFootnotes: !0, className: ["footnotes"] },
      children: [
        {
          type: "element",
          tagName: o,
          properties: {
            ...vi(a),
            id: "footnote-label"
          },
          children: [{ type: "text", value: i }]
        },
        { type: "text", value: `
` },
        {
          type: "element",
          tagName: "ol",
          properties: {},
          children: e.wrap(l, !0)
        },
        { type: "text", value: `
` }
      ]
    };
}
const zi = (
  // Note: overloads in JSDoc can’t yet use different `@template`s.
  /**
   * @type {(
   *   (<Condition extends string>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & {type: Condition}) &
   *   (<Condition extends Props>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & Condition) &
   *   (<Condition extends TestFunction>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & Predicate<Condition, Node>) &
   *   ((test?: null | undefined) => (node?: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node) &
   *   ((test?: Test) => Check)
   * )}
   */
  /**
   * @param {Test} [test]
   * @returns {Check}
   */
  function(e) {
    if (e == null)
      return ub;
    if (typeof e == "function")
      return Oi(e);
    if (typeof e == "object")
      return Array.isArray(e) ? ab(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        sb(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return lb(e);
    throw new Error("Expected function, string, or object as test");
  }
);
function ab(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = zi(e[n]);
  return Oi(r);
  function r(...i) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, i)) return !0;
    return !1;
  }
}
function sb(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Oi(n);
  function n(r) {
    const i = (
      /** @type {Record<string, unknown>} */
      /** @type {unknown} */
      r
    );
    let o;
    for (o in e)
      if (i[o] !== t[o]) return !1;
    return !0;
  }
}
function lb(e) {
  return Oi(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Oi(e) {
  return t;
  function t(n, r, i) {
    return !!(cb(n) && e.call(
      this,
      n,
      typeof r == "number" ? r : void 0,
      i || void 0
    ));
  }
}
function ub() {
  return !0;
}
function cb(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Gu = [], db = !0, kr = !1, jo = "skip";
function $o(e, t, n, r) {
  if (!e || typeof e != "object")
    throw new Error("Unexpected value `" + e + "` for `tree`, expected node");
  let i = !0, o, a, s, l;
  if (typeof n == "function" || n && typeof n == "object" ? (o = /** @type {Test} */
  t, a = n, r && (i = !1)) : (a = /** @type {Visitors | Visitor} */
  t, n && (i = !1)), typeof a == "function")
    s = a;
  else if (a && typeof a == "object") {
    if (!(a.enter === null || a.enter === void 0)) if (typeof a.enter == "function")
      s = a.enter;
    else
      throw new Error(
        "Unexpected value `" + a.enter + "` for `visitors.enter`, expected optional visitor"
      );
    if (typeof a.exit == "function")
      l = a.exit;
    else
      throw new Error(
        "Unexpected value `" + a.exit + "` for `visitors.exit`, expected visitor (pass a visitor directly if you only want an enter visitor)"
      );
  } else
    throw new Error(
      "Unexpected value `" + a + "` for `enter` or `visitors`, expected visitor or object with visitors"
    );
  const u = zi(o), d = i ? 1 : -1;
  c(e, void 0, [])();
  function c(h, p, g) {
    const y = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
    );
    if (typeof y.type == "string") {
      const v = (
        // `hast`
        typeof y.tagName == "string" ? y.tagName : (
          // `xast`
          typeof y.name == "string" ? y.name : void 0
        )
      );
      Object.defineProperty(C, "name", {
        value: "node (" + (h.type + (v ? "<" + v + ">" : "")) + ")"
      });
    }
    return C;
    function C() {
      const v = !o || u(h, p, g[g.length - 1] || void 0);
      let _ = Gu;
      if (s && v && (_ = Ts(s(h, g, p)), _[0] === kr))
        return _;
      if ("children" in h && h.children) {
        const b = (
          /** @type {UnistParent} */
          h
        );
        if (b.children && _[0] !== jo) {
          let E = (i ? -1 : b.children.length) + d;
          const D = [...g, b];
          for (; E > -1 && E < b.children.length; ) {
            const x = b.children[E], N = c(x, E, D)();
            if (N[0] === kr)
              return N;
            E = typeof N[1] == "number" ? N[1] : E + d;
          }
        }
      }
      if (l && v) {
        const b = Ts(l(h, g, p));
        if (b[0] === jo)
          throw new Error(
            "Unexpected value `" + b[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (b[0] === kr || typeof b[1] == "number")
          return b;
      }
      return _;
    }
  }
}
function Ts(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [db, e] : e == null ? Gu : [e];
}
function Li(e, t, n, r) {
  let i, o, a;
  o = /** @type {Visitor | Visitors} */
  t, a = n, typeof o == "function" ? $o(e, i, Bo(o), a) : $o(e, i, pb(o), a);
}
function pb(e) {
  return !e || typeof e != "object" ? e : {
    enter: typeof e.enter == "function" ? Bo(e.enter) : e.enter,
    exit: typeof e.exit == "function" ? Bo(e.exit) : e.exit
  };
}
function Bo(e) {
  return t;
  function t(n, r, i) {
    return e(n, i, r[r.length - 1]);
  }
}
const qo = {}.hasOwnProperty, hb = {};
function fb(e, t) {
  const n = t || hb, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), a = { ...Xm, ...n.handlers }, s = {
    all: u,
    applyData: mb,
    definitionById: r,
    footnoteById: i,
    footnoteCounts: o,
    footnoteOrder: [],
    handlers: a,
    one: l,
    options: n,
    patch: gb,
    wrap: yb
  };
  return Li(e, function(d) {
    if (d.type === "definition" || d.type === "footnoteDefinition") {
      const c = String(d.identifier).toUpperCase();
      d.type === "definition" ? r.has(c) || r.set(c, d) : i.has(c) || i.set(c, d);
    }
  }), s;
  function l(d, c) {
    const { type: h } = d, p = s.handlers[h];
    if (qo.call(s.handlers, h) && p)
      return p(s, d, c);
    if (s.options.passThrough && s.options.passThrough.includes(h)) {
      if ("children" in d) {
        const { children: y, ...C } = d;
        return { ...vi(C), children: s.all(d) };
      }
      return vi(d);
    }
    return (s.options.unknownHandler || bb)(s, d, c);
  }
  function u(d) {
    const c = [];
    if ("children" in d) {
      const h = d.children;
      let p = -1;
      for (; ++p < h.length; ) {
        const g = s.one(h[p], d);
        if (g) {
          if (p && h[p - 1].type === "break" && (!Array.isArray(g) && g.type === "text" && (g.value = Is(g.value)), !Array.isArray(g) && g.type === "element")) {
            const y = g.children[0];
            y && y.type === "text" && (y.value = Is(y.value));
          }
          Array.isArray(g) ? c.push(...g) : c.push(g);
        }
      }
    }
    return c;
  }
}
function gb(e, t) {
  e.position && (t.position = rf(e));
}
function mb(e, t) {
  let n = t;
  if (e && e.data) {
    const { hChildren: r, hName: i, hProperties: o } = e.data;
    if (typeof i == "string")
      if (n.type === "element")
        n.tagName = i;
      else {
        const a = "children" in n ? n.children : [n];
        n = { type: "element", tagName: i, properties: {}, children: a };
      }
    n.type === "element" && o && Object.assign(n.properties, vi(o)), "children" in n && n.children && r !== null && r !== void 0 && (n.children = r);
  }
  return n;
}
function bb(e, t) {
  const n = t.data || {}, r = "value" in t && !(qo.call(n, "hProperties") || qo.call(n, "hChildren")) ? { type: "text", value: t.value } : {
    type: "element",
    tagName: "div",
    properties: {},
    children: e.all(t)
  };
  return e.patch(t, r), e.applyData(t, r);
}
function yb(e, t) {
  const n = [];
  let r = -1;
  for (t && n.push({ type: "text", value: `
` }); ++r < e.length; )
    r && n.push({ type: "text", value: `
` }), n.push(e[r]);
  return t && e.length > 0 && n.push({ type: "text", value: `
` }), n;
}
function Is(e) {
  let t = 0, n = e.charCodeAt(t);
  for (; n === 9 || n === 32; )
    t++, n = e.charCodeAt(t);
  return e.slice(t);
}
function Ps(e, t) {
  const n = fb(e, t), r = n.one(e, void 0), i = ob(n), o = Array.isArray(r) ? { type: "root", children: r } : r || { type: "root", children: [] };
  return i && o.children.push({ type: "text", value: `
` }, i), o;
}
function xb(e, t) {
  return e && "run" in e ? async function(n, r) {
    const i = (
      /** @type {HastRoot} */
      Ps(n, { file: r, ...t })
    );
    await e.run(i, r);
  } : function(n, r) {
    return (
      /** @type {HastRoot} */
      Ps(n, { file: r, ...e || t })
    );
  };
}
function Rs(e) {
  if (e)
    throw e;
}
function wb(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
var ci = Object.prototype.hasOwnProperty, Ju = Object.prototype.toString, zs = Object.defineProperty, Os = Object.getOwnPropertyDescriptor, Ls = function(t) {
  return typeof Array.isArray == "function" ? Array.isArray(t) : Ju.call(t) === "[object Array]";
}, Ms = function(t) {
  if (!t || Ju.call(t) !== "[object Object]")
    return !1;
  var n = ci.call(t, "constructor"), r = t.constructor && t.constructor.prototype && ci.call(t.constructor.prototype, "isPrototypeOf");
  if (t.constructor && !n && !r)
    return !1;
  var i;
  for (i in t)
    ;
  return typeof i > "u" || ci.call(t, i);
}, Fs = function(t, n) {
  zs && n.name === "__proto__" ? zs(t, n.name, {
    enumerable: !0,
    configurable: !0,
    value: n.newValue,
    writable: !0
  }) : t[n.name] = n.newValue;
}, js = function(t, n) {
  if (n === "__proto__")
    if (ci.call(t, n)) {
      if (Os)
        return Os(t, n).value;
    } else return;
  return t[n];
}, vb = function e() {
  var t, n, r, i, o, a, s = arguments[0], l = 1, u = arguments.length, d = !1;
  for (typeof s == "boolean" && (d = s, s = arguments[1] || {}, l = 2), (s == null || typeof s != "object" && typeof s != "function") && (s = {}); l < u; ++l)
    if (t = arguments[l], t != null)
      for (n in t)
        r = js(s, n), i = js(t, n), s !== i && (d && i && (Ms(i) || (o = Ls(i))) ? (o ? (o = !1, a = r && Ls(r) ? r : []) : a = r && Ms(r) ? r : {}, Fs(s, { name: n, newValue: e(d, a, i) })) : typeof i < "u" && Fs(s, { name: n, newValue: i }));
  return s;
};
const Gi = /* @__PURE__ */ wb(vb);
function Uo(e) {
  if (typeof e != "object" || e === null)
    return !1;
  const t = Object.getPrototypeOf(e);
  return (t === null || t === Object.prototype || Object.getPrototypeOf(t) === null) && !(Symbol.toStringTag in e) && !(Symbol.iterator in e);
}
function kb() {
  const e = [], t = { run: n, use: r };
  return t;
  function n(...i) {
    let o = -1;
    const a = i.pop();
    if (typeof a != "function")
      throw new TypeError("Expected function as last argument, not " + a);
    s(null, ...i);
    function s(l, ...u) {
      const d = e[++o];
      let c = -1;
      if (l) {
        a(l);
        return;
      }
      for (; ++c < i.length; )
        (u[c] === null || u[c] === void 0) && (u[c] = i[c]);
      i = u, d ? Cb(d, s)(...u) : a(null, ...u);
    }
  }
  function r(i) {
    if (typeof i != "function")
      throw new TypeError(
        "Expected `middelware` to be a function, not " + i
      );
    return e.push(i), t;
  }
}
function Cb(e, t) {
  let n;
  return r;
  function r(...a) {
    const s = e.length > a.length;
    let l;
    s && a.push(i);
    try {
      l = e.apply(this, a);
    } catch (u) {
      const d = (
        /** @type {Error} */
        u
      );
      if (s && n)
        throw d;
      return i(d);
    }
    s || (l && l.then && typeof l.then == "function" ? l.then(o, i) : l instanceof Error ? i(l) : o(l));
  }
  function i(a, ...s) {
    n || (n = !0, t(a, ...s));
  }
  function o(a) {
    i(null, a);
  }
}
const yt = { basename: Sb, dirname: _b, extname: Eb, join: Db, sep: "/" };
function Sb(e, t) {
  if (t !== void 0 && typeof t != "string")
    throw new TypeError('"ext" argument must be a string');
  Ur(e);
  let n = 0, r = -1, i = e.length, o;
  if (t === void 0 || t.length === 0 || t.length > e.length) {
    for (; i--; )
      if (e.codePointAt(i) === 47) {
        if (o) {
          n = i + 1;
          break;
        }
      } else r < 0 && (o = !0, r = i + 1);
    return r < 0 ? "" : e.slice(n, r);
  }
  if (t === e)
    return "";
  let a = -1, s = t.length - 1;
  for (; i--; )
    if (e.codePointAt(i) === 47) {
      if (o) {
        n = i + 1;
        break;
      }
    } else
      a < 0 && (o = !0, a = i + 1), s > -1 && (e.codePointAt(i) === t.codePointAt(s--) ? s < 0 && (r = i) : (s = -1, r = a));
  return n === r ? r = a : r < 0 && (r = e.length), e.slice(n, r);
}
function _b(e) {
  if (Ur(e), e.length === 0)
    return ".";
  let t = -1, n = e.length, r;
  for (; --n; )
    if (e.codePointAt(n) === 47) {
      if (r) {
        t = n;
        break;
      }
    } else r || (r = !0);
  return t < 0 ? e.codePointAt(0) === 47 ? "/" : "." : t === 1 && e.codePointAt(0) === 47 ? "//" : e.slice(0, t);
}
function Eb(e) {
  Ur(e);
  let t = e.length, n = -1, r = 0, i = -1, o = 0, a;
  for (; t--; ) {
    const s = e.codePointAt(t);
    if (s === 47) {
      if (a) {
        r = t + 1;
        break;
      }
      continue;
    }
    n < 0 && (a = !0, n = t + 1), s === 46 ? i < 0 ? i = t : o !== 1 && (o = 1) : i > -1 && (o = -1);
  }
  return i < 0 || n < 0 || // We saw a non-dot character immediately before the dot.
  o === 0 || // The (right-most) trimmed path component is exactly `..`.
  o === 1 && i === n - 1 && i === r + 1 ? "" : e.slice(i, n);
}
function Db(...e) {
  let t = -1, n;
  for (; ++t < e.length; )
    Ur(e[t]), e[t] && (n = n === void 0 ? e[t] : n + "/" + e[t]);
  return n === void 0 ? "." : Nb(n);
}
function Nb(e) {
  Ur(e);
  const t = e.codePointAt(0) === 47;
  let n = Ab(e, !t);
  return n.length === 0 && !t && (n = "."), n.length > 0 && e.codePointAt(e.length - 1) === 47 && (n += "/"), t ? "/" + n : n;
}
function Ab(e, t) {
  let n = "", r = 0, i = -1, o = 0, a = -1, s, l;
  for (; ++a <= e.length; ) {
    if (a < e.length)
      s = e.codePointAt(a);
    else {
      if (s === 47)
        break;
      s = 47;
    }
    if (s === 47) {
      if (!(i === a - 1 || o === 1)) if (i !== a - 1 && o === 2) {
        if (n.length < 2 || r !== 2 || n.codePointAt(n.length - 1) !== 46 || n.codePointAt(n.length - 2) !== 46) {
          if (n.length > 2) {
            if (l = n.lastIndexOf("/"), l !== n.length - 1) {
              l < 0 ? (n = "", r = 0) : (n = n.slice(0, l), r = n.length - 1 - n.lastIndexOf("/")), i = a, o = 0;
              continue;
            }
          } else if (n.length > 0) {
            n = "", r = 0, i = a, o = 0;
            continue;
          }
        }
        t && (n = n.length > 0 ? n + "/.." : "..", r = 2);
      } else
        n.length > 0 ? n += "/" + e.slice(i + 1, a) : n = e.slice(i + 1, a), r = a - i - 1;
      i = a, o = 0;
    } else s === 46 && o > -1 ? o++ : o = -1;
  }
  return n;
}
function Ur(e) {
  if (typeof e != "string")
    throw new TypeError(
      "Path must be a string. Received " + JSON.stringify(e)
    );
}
const Tb = { cwd: Ib };
function Ib() {
  return "/";
}
function Ho(e) {
  return !!(e !== null && typeof e == "object" && "href" in e && e.href && "protocol" in e && e.protocol && // @ts-expect-error: indexing is fine.
  e.auth === void 0);
}
function Pb(e) {
  if (typeof e == "string")
    e = new URL(e);
  else if (!Ho(e)) {
    const t = new TypeError(
      'The "path" argument must be of type string or an instance of URL. Received `' + e + "`"
    );
    throw t.code = "ERR_INVALID_ARG_TYPE", t;
  }
  if (e.protocol !== "file:") {
    const t = new TypeError("The URL must be of scheme file");
    throw t.code = "ERR_INVALID_URL_SCHEME", t;
  }
  return Rb(e);
}
function Rb(e) {
  if (e.hostname !== "") {
    const r = new TypeError(
      'File URL host must be "localhost" or empty on darwin'
    );
    throw r.code = "ERR_INVALID_FILE_URL_HOST", r;
  }
  const t = e.pathname;
  let n = -1;
  for (; ++n < t.length; )
    if (t.codePointAt(n) === 37 && t.codePointAt(n + 1) === 50) {
      const r = t.codePointAt(n + 2);
      if (r === 70 || r === 102) {
        const i = new TypeError(
          "File URL path must not include encoded / characters"
        );
        throw i.code = "ERR_INVALID_FILE_URL_PATH", i;
      }
    }
  return decodeURIComponent(t);
}
const Ji = (
  /** @type {const} */
  [
    "history",
    "path",
    "basename",
    "stem",
    "extname",
    "dirname"
  ]
);
class Zu {
  /**
   * Create a new virtual file.
   *
   * `options` is treated as:
   *
   * *   `string` or `Uint8Array` — `{value: options}`
   * *   `URL` — `{path: options}`
   * *   `VFile` — shallow copies its data over to the new file
   * *   `object` — all fields are shallow copied over to the new file
   *
   * Path related fields are set in the following order (least specific to
   * most specific): `history`, `path`, `basename`, `stem`, `extname`,
   * `dirname`.
   *
   * You cannot set `dirname` or `extname` without setting either `history`,
   * `path`, `basename`, or `stem` too.
   *
   * @param {Compatible | null | undefined} [value]
   *   File value.
   * @returns
   *   New instance.
   */
  constructor(t) {
    let n;
    t ? Ho(t) ? n = { path: t } : typeof t == "string" || zb(t) ? n = { value: t } : n = t : n = {}, this.cwd = "cwd" in n ? "" : Tb.cwd(), this.data = {}, this.history = [], this.messages = [], this.value, this.map, this.result, this.stored;
    let r = -1;
    for (; ++r < Ji.length; ) {
      const o = Ji[r];
      o in n && n[o] !== void 0 && n[o] !== null && (this[o] = o === "history" ? [...n[o]] : n[o]);
    }
    let i;
    for (i in n)
      Ji.includes(i) || (this[i] = n[i]);
  }
  /**
   * Get the basename (including extname) (example: `'index.min.js'`).
   *
   * @returns {string | undefined}
   *   Basename.
   */
  get basename() {
    return typeof this.path == "string" ? yt.basename(this.path) : void 0;
  }
  /**
   * Set basename (including extname) (`'index.min.js'`).
   *
   * Cannot contain path separators (`'/'` on unix, macOS, and browsers, `'\'`
   * on windows).
   * Cannot be nullified (use `file.path = file.dirname` instead).
   *
   * @param {string} basename
   *   Basename.
   * @returns {undefined}
   *   Nothing.
   */
  set basename(t) {
    eo(t, "basename"), Zi(t, "basename"), this.path = yt.join(this.dirname || "", t);
  }
  /**
   * Get the parent path (example: `'~'`).
   *
   * @returns {string | undefined}
   *   Dirname.
   */
  get dirname() {
    return typeof this.path == "string" ? yt.dirname(this.path) : void 0;
  }
  /**
   * Set the parent path (example: `'~'`).
   *
   * Cannot be set if there’s no `path` yet.
   *
   * @param {string | undefined} dirname
   *   Dirname.
   * @returns {undefined}
   *   Nothing.
   */
  set dirname(t) {
    $s(this.basename, "dirname"), this.path = yt.join(t || "", this.basename);
  }
  /**
   * Get the extname (including dot) (example: `'.js'`).
   *
   * @returns {string | undefined}
   *   Extname.
   */
  get extname() {
    return typeof this.path == "string" ? yt.extname(this.path) : void 0;
  }
  /**
   * Set the extname (including dot) (example: `'.js'`).
   *
   * Cannot contain path separators (`'/'` on unix, macOS, and browsers, `'\'`
   * on windows).
   * Cannot be set if there’s no `path` yet.
   *
   * @param {string | undefined} extname
   *   Extname.
   * @returns {undefined}
   *   Nothing.
   */
  set extname(t) {
    if (Zi(t, "extname"), $s(this.dirname, "extname"), t) {
      if (t.codePointAt(0) !== 46)
        throw new Error("`extname` must start with `.`");
      if (t.includes(".", 1))
        throw new Error("`extname` cannot contain multiple dots");
    }
    this.path = yt.join(this.dirname, this.stem + (t || ""));
  }
  /**
   * Get the full path (example: `'~/index.min.js'`).
   *
   * @returns {string}
   *   Path.
   */
  get path() {
    return this.history[this.history.length - 1];
  }
  /**
   * Set the full path (example: `'~/index.min.js'`).
   *
   * Cannot be nullified.
   * You can set a file URL (a `URL` object with a `file:` protocol) which will
   * be turned into a path with `url.fileURLToPath`.
   *
   * @param {URL | string} path
   *   Path.
   * @returns {undefined}
   *   Nothing.
   */
  set path(t) {
    Ho(t) && (t = Pb(t)), eo(t, "path"), this.path !== t && this.history.push(t);
  }
  /**
   * Get the stem (basename w/o extname) (example: `'index.min'`).
   *
   * @returns {string | undefined}
   *   Stem.
   */
  get stem() {
    return typeof this.path == "string" ? yt.basename(this.path, this.extname) : void 0;
  }
  /**
   * Set the stem (basename w/o extname) (example: `'index.min'`).
   *
   * Cannot contain path separators (`'/'` on unix, macOS, and browsers, `'\'`
   * on windows).
   * Cannot be nullified (use `file.path = file.dirname` instead).
   *
   * @param {string} stem
   *   Stem.
   * @returns {undefined}
   *   Nothing.
   */
  set stem(t) {
    eo(t, "stem"), Zi(t, "stem"), this.path = yt.join(this.dirname || "", t + (this.extname || ""));
  }
  // Normal prototypal methods.
  /**
   * Create a fatal message for `reason` associated with the file.
   *
   * The `fatal` field of the message is set to `true` (error; file not usable)
   * and the `file` field is set to the current file path.
   * The message is added to the `messages` field on `file`.
   *
   * > 🪦 **Note**: also has obsolete signatures.
   *
   * @overload
   * @param {string} reason
   * @param {MessageOptions | null | undefined} [options]
   * @returns {never}
   *
   * @overload
   * @param {string} reason
   * @param {Node | NodeLike | null | undefined} parent
   * @param {string | null | undefined} [origin]
   * @returns {never}
   *
   * @overload
   * @param {string} reason
   * @param {Point | Position | null | undefined} place
   * @param {string | null | undefined} [origin]
   * @returns {never}
   *
   * @overload
   * @param {string} reason
   * @param {string | null | undefined} [origin]
   * @returns {never}
   *
   * @overload
   * @param {Error | VFileMessage} cause
   * @param {Node | NodeLike | null | undefined} parent
   * @param {string | null | undefined} [origin]
   * @returns {never}
   *
   * @overload
   * @param {Error | VFileMessage} cause
   * @param {Point | Position | null | undefined} place
   * @param {string | null | undefined} [origin]
   * @returns {never}
   *
   * @overload
   * @param {Error | VFileMessage} cause
   * @param {string | null | undefined} [origin]
   * @returns {never}
   *
   * @param {Error | VFileMessage | string} causeOrReason
   *   Reason for message, should use markdown.
   * @param {Node | NodeLike | MessageOptions | Point | Position | string | null | undefined} [optionsOrParentOrPlace]
   *   Configuration (optional).
   * @param {string | null | undefined} [origin]
   *   Place in code where the message originates (example:
   *   `'my-package:my-rule'` or `'my-rule'`).
   * @returns {never}
   *   Never.
   * @throws {VFileMessage}
   *   Message.
   */
  fail(t, n, r) {
    const i = this.message(t, n, r);
    throw i.fatal = !0, i;
  }
  /**
   * Create an info message for `reason` associated with the file.
   *
   * The `fatal` field of the message is set to `undefined` (info; change
   * likely not needed) and the `file` field is set to the current file path.
   * The message is added to the `messages` field on `file`.
   *
   * > 🪦 **Note**: also has obsolete signatures.
   *
   * @overload
   * @param {string} reason
   * @param {MessageOptions | null | undefined} [options]
   * @returns {VFileMessage}
   *
   * @overload
   * @param {string} reason
   * @param {Node | NodeLike | null | undefined} parent
   * @param {string | null | undefined} [origin]
   * @returns {VFileMessage}
   *
   * @overload
   * @param {string} reason
   * @param {Point | Position | null | undefined} place
   * @param {string | null | undefined} [origin]
   * @returns {VFileMessage}
   *
   * @overload
   * @param {string} reason
   * @param {string | null | undefined} [origin]
   * @returns {VFileMessage}
   *
   * @overload
   * @param {Error | VFileMessage} cause
   * @param {Node | NodeLike | null | undefined} parent
   * @param {string | null | undefined} [origin]
   * @returns {VFileMessage}
   *
   * @overload
   * @param {Error | VFileMessage} cause
   * @param {Point | Position | null | undefined} place
   * @param {string | null | undefined} [origin]
   * @returns {VFileMessage}
   *
   * @overload
   * @param {Error | VFileMessage} cause
   * @param {string | null | undefined} [origin]
   * @returns {VFileMessage}
   *
   * @param {Error | VFileMessage | string} causeOrReason
   *   Reason for message, should use markdown.
   * @param {Node | NodeLike | MessageOptions | Point | Position | string | null | undefined} [optionsOrParentOrPlace]
   *   Configuration (optional).
   * @param {string | null | undefined} [origin]
   *   Place in code where the message originates (example:
   *   `'my-package:my-rule'` or `'my-rule'`).
   * @returns {VFileMessage}
   *   Message.
   */
  info(t, n, r) {
    const i = this.message(t, n, r);
    return i.fatal = void 0, i;
  }
  /**
   * Create a message for `reason` associated with the file.
   *
   * The `fatal` field of the message is set to `false` (warning; change may be
   * needed) and the `file` field is set to the current file path.
   * The message is added to the `messages` field on `file`.
   *
   * > 🪦 **Note**: also has obsolete signatures.
   *
   * @overload
   * @param {string} reason
   * @param {MessageOptions | null | undefined} [options]
   * @returns {VFileMessage}
   *
   * @overload
   * @param {string} reason
   * @param {Node | NodeLike | null | undefined} parent
   * @param {string | null | undefined} [origin]
   * @returns {VFileMessage}
   *
   * @overload
   * @param {string} reason
   * @param {Point | Position | null | undefined} place
   * @param {string | null | undefined} [origin]
   * @returns {VFileMessage}
   *
   * @overload
   * @param {string} reason
   * @param {string | null | undefined} [origin]
   * @returns {VFileMessage}
   *
   * @overload
   * @param {Error | VFileMessage} cause
   * @param {Node | NodeLike | null | undefined} parent
   * @param {string | null | undefined} [origin]
   * @returns {VFileMessage}
   *
   * @overload
   * @param {Error | VFileMessage} cause
   * @param {Point | Position | null | undefined} place
   * @param {string | null | undefined} [origin]
   * @returns {VFileMessage}
   *
   * @overload
   * @param {Error | VFileMessage} cause
   * @param {string | null | undefined} [origin]
   * @returns {VFileMessage}
   *
   * @param {Error | VFileMessage | string} causeOrReason
   *   Reason for message, should use markdown.
   * @param {Node | NodeLike | MessageOptions | Point | Position | string | null | undefined} [optionsOrParentOrPlace]
   *   Configuration (optional).
   * @param {string | null | undefined} [origin]
   *   Place in code where the message originates (example:
   *   `'my-package:my-rule'` or `'my-rule'`).
   * @returns {VFileMessage}
   *   Message.
   */
  message(t, n, r) {
    const i = new Ti(
      // @ts-expect-error: the overloads are fine.
      t,
      n,
      r
    );
    return this.path && (i.name = this.path + ":" + i.name, i.file = this.path), i.fatal = !1, this.messages.push(i), i;
  }
  /**
   * Serialize the file.
   *
   * > **Note**: which encodings are supported depends on the engine.
   * > For info on Node.js, see:
   * > <https://nodejs.org/api/util.html#whatwg-supported-encodings>.
   *
   * @param {string | null | undefined} [encoding='utf8']
   *   Character encoding to understand `value` as when it’s a `Uint8Array`
   *   (default: `'utf-8'`).
   * @returns {string}
   *   Serialized file.
   */
  toString(t) {
    return this.value === void 0 ? "" : typeof this.value == "string" ? this.value : new TextDecoder(t || void 0).decode(this.value);
  }
}
function Zi(e, t) {
  if (e && e.includes(yt.sep))
    throw new Error(
      "`" + t + "` cannot be a path: did not expect `" + yt.sep + "`"
    );
}
function eo(e, t) {
  if (!e)
    throw new Error("`" + t + "` cannot be empty");
}
function $s(e, t) {
  if (!e)
    throw new Error("Setting `" + t + "` requires `path` to be set too");
}
function zb(e) {
  return !!(e && typeof e == "object" && "byteLength" in e && "byteOffset" in e);
}
const Ob = (
  /**
   * @type {new <Parameters extends Array<unknown>, Result>(property: string | symbol) => (...parameters: Parameters) => Result}
   */
  /** @type {unknown} */
  /**
   * @this {Function}
   * @param {string | symbol} property
   * @returns {(...parameters: Array<unknown>) => unknown}
   */
  function(e) {
    const r = (
      /** @type {Record<string | symbol, Function>} */
      // Prototypes do exist.
      // type-coverage:ignore-next-line
      this.constructor.prototype
    ), i = r[e], o = function() {
      return i.apply(o, arguments);
    };
    return Object.setPrototypeOf(o, r), o;
  }
), Lb = {}.hasOwnProperty;
class Ca extends Ob {
  /**
   * Create a processor.
   */
  constructor() {
    super("copy"), this.Compiler = void 0, this.Parser = void 0, this.attachers = [], this.compiler = void 0, this.freezeIndex = -1, this.frozen = void 0, this.namespace = {}, this.parser = void 0, this.transformers = kb();
  }
  /**
   * Copy a processor.
   *
   * @deprecated
   *   This is a private internal method and should not be used.
   * @returns {Processor<ParseTree, HeadTree, TailTree, CompileTree, CompileResult>}
   *   New *unfrozen* processor ({@linkcode Processor}) that is
   *   configured to work the same as its ancestor.
   *   When the descendant processor is configured in the future it does not
   *   affect the ancestral processor.
   */
  copy() {
    const t = (
      /** @type {Processor<ParseTree, HeadTree, TailTree, CompileTree, CompileResult>} */
      new Ca()
    );
    let n = -1;
    for (; ++n < this.attachers.length; ) {
      const r = this.attachers[n];
      t.use(...r);
    }
    return t.data(Gi(!0, {}, this.namespace)), t;
  }
  /**
   * Configure the processor with info available to all plugins.
   * Information is stored in an object.
   *
   * Typically, options can be given to a specific plugin, but sometimes it
   * makes sense to have information shared with several plugins.
   * For example, a list of HTML elements that are self-closing, which is
   * needed during all phases.
   *
   * > **Note**: setting information cannot occur on *frozen* processors.
   * > Call the processor first to create a new unfrozen processor.
   *
   * > **Note**: to register custom data in TypeScript, augment the
   * > {@linkcode Data} interface.
   *
   * @example
   *   This example show how to get and set info:
   *
   *   ```js
   *   import {unified} from 'unified'
   *
   *   const processor = unified().data('alpha', 'bravo')
   *
   *   processor.data('alpha') // => 'bravo'
   *
   *   processor.data() // => {alpha: 'bravo'}
   *
   *   processor.data({charlie: 'delta'})
   *
   *   processor.data() // => {charlie: 'delta'}
   *   ```
   *
   * @template {keyof Data} Key
   *
   * @overload
   * @returns {Data}
   *
   * @overload
   * @param {Data} dataset
   * @returns {Processor<ParseTree, HeadTree, TailTree, CompileTree, CompileResult>}
   *
   * @overload
   * @param {Key} key
   * @returns {Data[Key]}
   *
   * @overload
   * @param {Key} key
   * @param {Data[Key]} value
   * @returns {Processor<ParseTree, HeadTree, TailTree, CompileTree, CompileResult>}
   *
   * @param {Data | Key} [key]
   *   Key to get or set, or entire dataset to set, or nothing to get the
   *   entire dataset (optional).
   * @param {Data[Key]} [value]
   *   Value to set (optional).
   * @returns {unknown}
   *   The current processor when setting, the value at `key` when getting, or
   *   the entire dataset when getting without key.
   */
  data(t, n) {
    return typeof t == "string" ? arguments.length === 2 ? (ro("data", this.frozen), this.namespace[t] = n, this) : Lb.call(this.namespace, t) && this.namespace[t] || void 0 : t ? (ro("data", this.frozen), this.namespace = t, this) : this.namespace;
  }
  /**
   * Freeze a processor.
   *
   * Frozen processors are meant to be extended and not to be configured
   * directly.
   *
   * When a processor is frozen it cannot be unfrozen.
   * New processors working the same way can be created by calling the
   * processor.
   *
   * It’s possible to freeze processors explicitly by calling `.freeze()`.
   * Processors freeze automatically when `.parse()`, `.run()`, `.runSync()`,
   * `.stringify()`, `.process()`, or `.processSync()` are called.
   *
   * @returns {Processor<ParseTree, HeadTree, TailTree, CompileTree, CompileResult>}
   *   The current processor.
   */
  freeze() {
    if (this.frozen)
      return this;
    const t = (
      /** @type {Processor} */
      /** @type {unknown} */
      this
    );
    for (; ++this.freezeIndex < this.attachers.length; ) {
      const [n, ...r] = this.attachers[this.freezeIndex];
      if (r[0] === !1)
        continue;
      r[0] === !0 && (r[0] = void 0);
      const i = n.call(t, ...r);
      typeof i == "function" && this.transformers.use(i);
    }
    return this.frozen = !0, this.freezeIndex = Number.POSITIVE_INFINITY, this;
  }
  /**
   * Parse text to a syntax tree.
   *
   * > **Note**: `parse` freezes the processor if not already *frozen*.
   *
   * > **Note**: `parse` performs the parse phase, not the run phase or other
   * > phases.
   *
   * @param {Compatible | undefined} [file]
   *   file to parse (optional); typically `string` or `VFile`; any value
   *   accepted as `x` in `new VFile(x)`.
   * @returns {ParseTree extends undefined ? Node : ParseTree}
   *   Syntax tree representing `file`.
   */
  parse(t) {
    this.freeze();
    const n = Zr(t), r = this.parser || this.Parser;
    return to("parse", r), r(String(n), n);
  }
  /**
   * Process the given file as configured on the processor.
   *
   * > **Note**: `process` freezes the processor if not already *frozen*.
   *
   * > **Note**: `process` performs the parse, run, and stringify phases.
   *
   * @overload
   * @param {Compatible | undefined} file
   * @param {ProcessCallback<VFileWithOutput<CompileResult>>} done
   * @returns {undefined}
   *
   * @overload
   * @param {Compatible | undefined} [file]
   * @returns {Promise<VFileWithOutput<CompileResult>>}
   *
   * @param {Compatible | undefined} [file]
   *   File (optional); typically `string` or `VFile`]; any value accepted as
   *   `x` in `new VFile(x)`.
   * @param {ProcessCallback<VFileWithOutput<CompileResult>> | undefined} [done]
   *   Callback (optional).
   * @returns {Promise<VFile> | undefined}
   *   Nothing if `done` is given.
   *   Otherwise a promise, rejected with a fatal error or resolved with the
   *   processed file.
   *
   *   The parsed, transformed, and compiled value is available at
   *   `file.value` (see note).
   *
   *   > **Note**: unified typically compiles by serializing: most
   *   > compilers return `string` (or `Uint8Array`).
   *   > Some compilers, such as the one configured with
   *   > [`rehype-react`][rehype-react], return other values (in this case, a
   *   > React tree).
   *   > If you’re using a compiler that doesn’t serialize, expect different
   *   > result values.
   *   >
   *   > To register custom results in TypeScript, add them to
   *   > {@linkcode CompileResultMap}.
   *
   *   [rehype-react]: https://github.com/rehypejs/rehype-react
   */
  process(t, n) {
    const r = this;
    return this.freeze(), to("process", this.parser || this.Parser), no("process", this.compiler || this.Compiler), n ? i(void 0, n) : new Promise(i);
    function i(o, a) {
      const s = Zr(t), l = (
        /** @type {HeadTree extends undefined ? Node : HeadTree} */
        /** @type {unknown} */
        r.parse(s)
      );
      r.run(l, s, function(d, c, h) {
        if (d || !c || !h)
          return u(d);
        const p = (
          /** @type {CompileTree extends undefined ? Node : CompileTree} */
          /** @type {unknown} */
          c
        ), g = r.stringify(p, h);
        jb(g) ? h.value = g : h.result = g, u(
          d,
          /** @type {VFileWithOutput<CompileResult>} */
          h
        );
      });
      function u(d, c) {
        d || !c ? a(d) : o ? o(c) : n(void 0, c);
      }
    }
  }
  /**
   * Process the given file as configured on the processor.
   *
   * An error is thrown if asynchronous transforms are configured.
   *
   * > **Note**: `processSync` freezes the processor if not already *frozen*.
   *
   * > **Note**: `processSync` performs the parse, run, and stringify phases.
   *
   * @param {Compatible | undefined} [file]
   *   File (optional); typically `string` or `VFile`; any value accepted as
   *   `x` in `new VFile(x)`.
   * @returns {VFileWithOutput<CompileResult>}
   *   The processed file.
   *
   *   The parsed, transformed, and compiled value is available at
   *   `file.value` (see note).
   *
   *   > **Note**: unified typically compiles by serializing: most
   *   > compilers return `string` (or `Uint8Array`).
   *   > Some compilers, such as the one configured with
   *   > [`rehype-react`][rehype-react], return other values (in this case, a
   *   > React tree).
   *   > If you’re using a compiler that doesn’t serialize, expect different
   *   > result values.
   *   >
   *   > To register custom results in TypeScript, add them to
   *   > {@linkcode CompileResultMap}.
   *
   *   [rehype-react]: https://github.com/rehypejs/rehype-react
   */
  processSync(t) {
    let n = !1, r;
    return this.freeze(), to("processSync", this.parser || this.Parser), no("processSync", this.compiler || this.Compiler), this.process(t, i), qs("processSync", "process", n), r;
    function i(o, a) {
      n = !0, Rs(o), r = a;
    }
  }
  /**
   * Run *transformers* on a syntax tree.
   *
   * > **Note**: `run` freezes the processor if not already *frozen*.
   *
   * > **Note**: `run` performs the run phase, not other phases.
   *
   * @overload
   * @param {HeadTree extends undefined ? Node : HeadTree} tree
   * @param {RunCallback<TailTree extends undefined ? Node : TailTree>} done
   * @returns {undefined}
   *
   * @overload
   * @param {HeadTree extends undefined ? Node : HeadTree} tree
   * @param {Compatible | undefined} file
   * @param {RunCallback<TailTree extends undefined ? Node : TailTree>} done
   * @returns {undefined}
   *
   * @overload
   * @param {HeadTree extends undefined ? Node : HeadTree} tree
   * @param {Compatible | undefined} [file]
   * @returns {Promise<TailTree extends undefined ? Node : TailTree>}
   *
   * @param {HeadTree extends undefined ? Node : HeadTree} tree
   *   Tree to transform and inspect.
   * @param {(
   *   RunCallback<TailTree extends undefined ? Node : TailTree> |
   *   Compatible
   * )} [file]
   *   File associated with `node` (optional); any value accepted as `x` in
   *   `new VFile(x)`.
   * @param {RunCallback<TailTree extends undefined ? Node : TailTree>} [done]
   *   Callback (optional).
   * @returns {Promise<TailTree extends undefined ? Node : TailTree> | undefined}
   *   Nothing if `done` is given.
   *   Otherwise, a promise rejected with a fatal error or resolved with the
   *   transformed tree.
   */
  run(t, n, r) {
    Bs(t), this.freeze();
    const i = this.transformers;
    return !r && typeof n == "function" && (r = n, n = void 0), r ? o(void 0, r) : new Promise(o);
    function o(a, s) {
      const l = Zr(n);
      i.run(t, l, u);
      function u(d, c, h) {
        const p = (
          /** @type {TailTree extends undefined ? Node : TailTree} */
          c || t
        );
        d ? s(d) : a ? a(p) : r(void 0, p, h);
      }
    }
  }
  /**
   * Run *transformers* on a syntax tree.
   *
   * An error is thrown if asynchronous transforms are configured.
   *
   * > **Note**: `runSync` freezes the processor if not already *frozen*.
   *
   * > **Note**: `runSync` performs the run phase, not other phases.
   *
   * @param {HeadTree extends undefined ? Node : HeadTree} tree
   *   Tree to transform and inspect.
   * @param {Compatible | undefined} [file]
   *   File associated with `node` (optional); any value accepted as `x` in
   *   `new VFile(x)`.
   * @returns {TailTree extends undefined ? Node : TailTree}
   *   Transformed tree.
   */
  runSync(t, n) {
    let r = !1, i;
    return this.run(t, n, o), qs("runSync", "run", r), i;
    function o(a, s) {
      Rs(a), i = s, r = !0;
    }
  }
  /**
   * Compile a syntax tree.
   *
   * > **Note**: `stringify` freezes the processor if not already *frozen*.
   *
   * > **Note**: `stringify` performs the stringify phase, not the run phase
   * > or other phases.
   *
   * @param {CompileTree extends undefined ? Node : CompileTree} tree
   *   Tree to compile.
   * @param {Compatible | undefined} [file]
   *   File associated with `node` (optional); any value accepted as `x` in
   *   `new VFile(x)`.
   * @returns {CompileResult extends undefined ? Value : CompileResult}
   *   Textual representation of the tree (see note).
   *
   *   > **Note**: unified typically compiles by serializing: most compilers
   *   > return `string` (or `Uint8Array`).
   *   > Some compilers, such as the one configured with
   *   > [`rehype-react`][rehype-react], return other values (in this case, a
   *   > React tree).
   *   > If you’re using a compiler that doesn’t serialize, expect different
   *   > result values.
   *   >
   *   > To register custom results in TypeScript, add them to
   *   > {@linkcode CompileResultMap}.
   *
   *   [rehype-react]: https://github.com/rehypejs/rehype-react
   */
  stringify(t, n) {
    this.freeze();
    const r = Zr(n), i = this.compiler || this.Compiler;
    return no("stringify", i), Bs(t), i(t, r);
  }
  /**
   * Configure the processor to use a plugin, a list of usable values, or a
   * preset.
   *
   * If the processor is already using a plugin, the previous plugin
   * configuration is changed based on the options that are passed in.
   * In other words, the plugin is not added a second time.
   *
   * > **Note**: `use` cannot be called on *frozen* processors.
   * > Call the processor first to create a new unfrozen processor.
   *
   * @example
   *   There are many ways to pass plugins to `.use()`.
   *   This example gives an overview:
   *
   *   ```js
   *   import {unified} from 'unified'
   *
   *   unified()
   *     // Plugin with options:
   *     .use(pluginA, {x: true, y: true})
   *     // Passing the same plugin again merges configuration (to `{x: true, y: false, z: true}`):
   *     .use(pluginA, {y: false, z: true})
   *     // Plugins:
   *     .use([pluginB, pluginC])
   *     // Two plugins, the second with options:
   *     .use([pluginD, [pluginE, {}]])
   *     // Preset with plugins and settings:
   *     .use({plugins: [pluginF, [pluginG, {}]], settings: {position: false}})
   *     // Settings only:
   *     .use({settings: {position: false}})
   *   ```
   *
   * @template {Array<unknown>} [Parameters=[]]
   * @template {Node | string | undefined} [Input=undefined]
   * @template [Output=Input]
   *
   * @overload
   * @param {Preset | null | undefined} [preset]
   * @returns {Processor<ParseTree, HeadTree, TailTree, CompileTree, CompileResult>}
   *
   * @overload
   * @param {PluggableList} list
   * @returns {Processor<ParseTree, HeadTree, TailTree, CompileTree, CompileResult>}
   *
   * @overload
   * @param {Plugin<Parameters, Input, Output>} plugin
   * @param {...(Parameters | [boolean])} parameters
   * @returns {UsePlugin<ParseTree, HeadTree, TailTree, CompileTree, CompileResult, Input, Output>}
   *
   * @param {PluggableList | Plugin | Preset | null | undefined} value
   *   Usable value.
   * @param {...unknown} parameters
   *   Parameters, when a plugin is given as a usable value.
   * @returns {Processor<ParseTree, HeadTree, TailTree, CompileTree, CompileResult>}
   *   Current processor.
   */
  use(t, ...n) {
    const r = this.attachers, i = this.namespace;
    if (ro("use", this.frozen), t != null) if (typeof t == "function")
      l(t, n);
    else if (typeof t == "object")
      Array.isArray(t) ? s(t) : a(t);
    else
      throw new TypeError("Expected usable value, not `" + t + "`");
    return this;
    function o(u) {
      if (typeof u == "function")
        l(u, []);
      else if (typeof u == "object")
        if (Array.isArray(u)) {
          const [d, ...c] = (
            /** @type {PluginTuple<Array<unknown>>} */
            u
          );
          l(d, c);
        } else
          a(u);
      else
        throw new TypeError("Expected usable value, not `" + u + "`");
    }
    function a(u) {
      if (!("plugins" in u) && !("settings" in u))
        throw new Error(
          "Expected usable value but received an empty preset, which is probably a mistake: presets typically come with `plugins` and sometimes with `settings`, but this has neither"
        );
      s(u.plugins), u.settings && (i.settings = Gi(!0, i.settings, u.settings));
    }
    function s(u) {
      let d = -1;
      if (u != null) if (Array.isArray(u))
        for (; ++d < u.length; ) {
          const c = u[d];
          o(c);
        }
      else
        throw new TypeError("Expected a list of plugins, not `" + u + "`");
    }
    function l(u, d) {
      let c = -1, h = -1;
      for (; ++c < r.length; )
        if (r[c][0] === u) {
          h = c;
          break;
        }
      if (h === -1)
        r.push([u, ...d]);
      else if (d.length > 0) {
        let [p, ...g] = d;
        const y = r[h][1];
        Uo(y) && Uo(p) && (p = Gi(!0, y, p)), r[h] = [u, p, ...g];
      }
    }
  }
}
const Mb = new Ca().freeze();
function to(e, t) {
  if (typeof t != "function")
    throw new TypeError("Cannot `" + e + "` without `parser`");
}
function no(e, t) {
  if (typeof t != "function")
    throw new TypeError("Cannot `" + e + "` without `compiler`");
}
function ro(e, t) {
  if (t)
    throw new Error(
      "Cannot call `" + e + "` on a frozen processor.\nCreate a new processor first, by calling it: use `processor()` instead of `processor`."
    );
}
function Bs(e) {
  if (!Uo(e) || typeof e.type != "string")
    throw new TypeError("Expected node, got `" + e + "`");
}
function qs(e, t, n) {
  if (!n)
    throw new Error(
      "`" + e + "` finished async. Use `" + t + "` instead"
    );
}
function Zr(e) {
  return Fb(e) ? e : new Zu(e);
}
function Fb(e) {
  return !!(e && typeof e == "object" && "message" in e && "messages" in e);
}
function jb(e) {
  return typeof e == "string" || $b(e);
}
function $b(e) {
  return !!(e && typeof e == "object" && "byteLength" in e && "byteOffset" in e);
}
const Bb = "https://github.com/remarkjs/react-markdown/blob/main/changelog.md", Us = [], Hs = { allowDangerousHtml: !0 }, qb = /^(https?|ircs?|mailto|xmpp)$/i, Ub = [
  { from: "astPlugins", id: "remove-buggy-html-in-markdown-parser" },
  { from: "allowDangerousHtml", id: "remove-buggy-html-in-markdown-parser" },
  {
    from: "allowNode",
    id: "replace-allownode-allowedtypes-and-disallowedtypes",
    to: "allowElement"
  },
  {
    from: "allowedTypes",
    id: "replace-allownode-allowedtypes-and-disallowedtypes",
    to: "allowedElements"
  },
  { from: "className", id: "remove-classname" },
  {
    from: "disallowedTypes",
    id: "replace-allownode-allowedtypes-and-disallowedtypes",
    to: "disallowedElements"
  },
  { from: "escapeHtml", id: "remove-buggy-html-in-markdown-parser" },
  { from: "includeElementIndex", id: "#remove-includeelementindex" },
  {
    from: "includeNodeIndex",
    id: "change-includenodeindex-to-includeelementindex"
  },
  { from: "linkTarget", id: "remove-linktarget" },
  { from: "plugins", id: "change-plugins-to-remarkplugins", to: "remarkPlugins" },
  { from: "rawSourcePos", id: "#remove-rawsourcepos" },
  { from: "renderers", id: "change-renderers-to-components", to: "components" },
  { from: "source", id: "change-source-to-children", to: "children" },
  { from: "sourcePos", id: "#remove-sourcepos" },
  { from: "transformImageUri", id: "#add-urltransform", to: "urlTransform" },
  { from: "transformLinkUri", id: "#add-urltransform", to: "urlTransform" }
];
function Hb(e) {
  const t = Qb(e), n = Vb(e);
  return Kb(t.runSync(t.parse(n), n), e);
}
function Qb(e) {
  const t = e.rehypePlugins || Us, n = e.remarkPlugins || Us, r = e.remarkRehypeOptions ? { ...e.remarkRehypeOptions, ...Hs } : Hs;
  return Mb().use(Sm).use(n).use(xb, r).use(t);
}
function Vb(e) {
  const t = e.children || "", n = new Zu();
  return typeof t == "string" && (n.value = t), n;
}
function Kb(e, t) {
  const n = t.allowedElements, r = t.allowElement, i = t.components, o = t.disallowedElements, a = t.skipHtml, s = t.unwrapDisallowed, l = t.urlTransform || Wb;
  for (const d of Ub)
    Object.hasOwn(t, d.from) && ("" + d.from + (d.to ? "use `" + d.to + "` instead" : "remove it") + Bb + d.id, void 0);
  return Li(e, u), cf(e, {
    Fragment: Le,
    components: i,
    ignoreInvalidStyle: !0,
    jsx: f,
    jsxs: A,
    passKeys: !0,
    passNode: !0
  });
  function u(d, c, h) {
    if (d.type === "raw" && h && typeof c == "number")
      return a ? h.children.splice(c, 1) : h.children[c] = { type: "text", value: d.value }, c;
    if (d.type === "element") {
      let p;
      for (p in Wi)
        if (Object.hasOwn(Wi, p) && Object.hasOwn(d.properties, p)) {
          const g = d.properties[p], y = Wi[p];
          (y === null || y.includes(d.tagName)) && (d.properties[p] = l(String(g || ""), p, d));
        }
    }
    if (d.type === "element") {
      let p = n ? !n.includes(d.tagName) : o ? o.includes(d.tagName) : !1;
      if (!p && r && typeof c == "number" && (p = !r(d, c, h)), p && h && typeof c == "number")
        return s && d.children ? h.children.splice(c, 1, ...d.children) : h.children.splice(c, 1), c;
    }
  }
}
function Wb(e) {
  const t = e.indexOf(":"), n = e.indexOf("?"), r = e.indexOf("#"), i = e.indexOf("/");
  return (
    // If there is no protocol, it’s relative.
    t === -1 || // If the first colon is after a `?`, `#`, or `/`, it’s not a protocol.
    i !== -1 && t > i || n !== -1 && t > n || r !== -1 && t > r || // It is a protocol, it should be allowed.
    qb.test(e.slice(0, t)) ? e : ""
  );
}
function Qs(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let r = 0, i = n.indexOf(t);
  for (; i !== -1; )
    r++, i = n.indexOf(t, i + t.length);
  return r;
}
function Yb(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
function Xb(e, t, n) {
  const i = zi((n || {}).ignore || []), o = Gb(t);
  let a = -1;
  for (; ++a < o.length; )
    $o(e, s);
  function s(u, d, c) {
    if (u.type === "text" && typeof c == "number")
      return l(u, d, c);
    if (i(u, c, d[d.length - 1])) return jo;
  }
  function l(u, d, c) {
    const h = d[d.length - 1], p = o[a][0], g = o[a][1];
    let y = 0, C = !1, v = [];
    p.lastIndex = 0;
    let _ = p.exec(u.value);
    for (; _; ) {
      const E = _.index, D = {
        index: _.index,
        input: _.input,
        stack: [...d, u]
      };
      let x = g(..._, D);
      if (typeof x == "string" && (x = x.length > 0 ? { type: "text", value: x } : void 0), x !== !1) {
        if (y !== E && b({ type: "text", value: u.value.slice(y, E) }), Array.isArray(x))
          for (const N of x) b(N);
        else x && b(x);
        y = E + _[0].length, C = !0;
      }
      if (x === !1 || _[0].length === 0) {
        const N = u.value.codePointAt(E) || 0;
        p.lastIndex = E + (/[uv]/.test(p.flags) && N > 65535 ? 2 : 1);
      }
      if (!p.global)
        break;
      _ = p.exec(u.value);
    }
    return C ? (y < u.value.length && b({ type: "text", value: u.value.slice(y) }), h.children.splice(c, 1, ...v)) : v = [u], c + v.length;
    function b(E) {
      const D = v[v.length - 1];
      D && D.type === "text" && E.type === "text" ? D.value += E.value : v.push(E);
    }
  }
}
function Gb(e) {
  if (!Array.isArray(e))
    throw new TypeError("Expected find and replace tuple or list of tuples");
  const t = [], n = !e[0] || Array.isArray(e[0]) ? (
    /** @type {FindAndReplaceList} */
    e
  ) : [
    /** @type {FindAndReplaceTuple} */
    e
  ];
  let r = -1;
  for (; ++r < n.length; ) {
    const i = n[r];
    t.push([Jb(i[0]), Zb(i[1])]);
  }
  return t;
}
function Jb(e) {
  return typeof e == "string" ? new RegExp(Yb(e), "g") : e;
}
function Zb(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const io = "phrasing", oo = ["autolink", "link", "image", "label"];
function ey() {
  return {
    transforms: [sy],
    enter: {
      literalAutolink: ny,
      literalAutolinkEmail: ao,
      literalAutolinkHttp: ao,
      literalAutolinkWww: ao
    },
    exit: {
      literalAutolink: ay,
      literalAutolinkEmail: oy,
      literalAutolinkHttp: ry,
      literalAutolinkWww: iy
    }
  };
}
function ty() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: io,
        notInConstruct: oo
      },
      {
        character: ".",
        before: "[Ww]{3}",
        inConstruct: io,
        notInConstruct: oo
      },
      {
        character: ":",
        before: "[PSps]",
        after: "\\/",
        inConstruct: io,
        notInConstruct: oo
      }
    ]
  };
}
function ny(e) {
  this.enter(
    { type: "link", title: null, url: "", children: [], position: void 0 },
    e
  );
}
function ao(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function ry(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function iy(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function oy(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function ay(e) {
  this.exit(e);
}
function sy(e) {
  Xb(
    e,
    [
      [
        new RegExp("(?<![\\da-z])(https?:\\/\\/|www(?=\\.))([\\w-]*\\.[\\w\\-.]*)([^\\t\\n\\r ]*)", "gi"),
        ly
      ],
      [
        new RegExp("(?<![\\w+\\-.@])xmpp:([\\w+\\-.]+)@([\\w-]+(?:\\.[\\w-]+)+)(\\/(?:[\\w\\-/]|\\.(?=[\\dA-Za-z]))*)?", "g"),
        dy
      ],
      [new RegExp("(?<![\\w+\\-.@])mailto:([\\w+\\-.]+)@([\\w-]+(?:\\.[\\w-]+)+)", "g"), cy],
      [
        new RegExp("(?<![\\w+\\-.]|(?:^|[^\\d@A-Za-z])(?:mailto|xmpp):)([\\w+\\-.]+)@([\\w-]+(?:\\.[\\w-]+)+)", "g"),
        uy
      ]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function ly(e, t, n, r, i) {
  if (!fy(i))
    return !1;
  let o = "";
  if (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), Br(n.charCodeAt(0)) || !py(n))
    return !1;
  const a = hy(n + r), s = {
    type: "link",
    title: null,
    url: o + t + a[0],
    children: [{ type: "text", value: t + a[0], position: void 0 }],
    position: void 0
  };
  return a[1] ? [s, { type: "text", value: a[1], position: void 0 }] : s;
}
function uy(e, t, n) {
  return /[\d\-_]$/.test(n) ? !1 : {
    type: "link",
    title: null,
    url: "mailto:" + t + "@" + n,
    children: [{ type: "text", value: t + "@" + n, position: void 0 }],
    position: void 0
  };
}
function cy(e, t, n) {
  if (/[\d\-_]$/.test(n))
    return !1;
  const r = "mailto:" + t + "@" + n;
  return {
    type: "link",
    title: null,
    url: r,
    children: [{ type: "text", value: r, position: void 0 }],
    position: void 0
  };
}
function dy(e, t, n, r, i) {
  if (/[\d\-_]$/.test(n) || r && (!/[A-Za-z]$/.test(r) || i.input.charAt(i.index + e.length) === "@"))
    return !1;
  const o = "xmpp:" + t + "@" + n + (r || "");
  return {
    type: "link",
    title: null,
    url: o,
    children: [{ type: "text", value: o, position: void 0 }],
    position: void 0
  };
}
function py(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[\dA-Za-z]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[\dA-Za-z]/.test(t[t.length - 2])));
}
function hy(e) {
  let t = e.length;
  for (; t > 0; ) {
    const a = e.charCodeAt(t - 1);
    if (a === 33 || a === 34 || a === 38 || a === 39 || a === 41 || a === 44 || a === 46 || a === 58 || a === 59 || a === 60 || a === 62 || a === 63 || a === 93 || a === 125)
      t--;
    else
      break;
  }
  if (t === e.length)
    return [e, void 0];
  let n = e.slice(t);
  e = e.slice(0, t);
  let r = n.indexOf(")");
  const i = Qs(e, "(");
  let o = Qs(e, ")");
  for (; r !== -1 && i > o; )
    e += n.slice(0, r + 1), n = n.slice(r + 1), r = n.indexOf(")"), o++;
  return [e, n];
}
function fy(e) {
  const t = e.input.charCodeAt(e.index - 1);
  return e.index === 0 || _n(t) || Br(t);
}
ec.peek = Cy;
function gy() {
  this.buffer();
}
function my(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function by() {
  this.buffer();
}
function yy(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function xy(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = ft(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function wy(e) {
  this.exit(e);
}
function vy(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = ft(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function ky(e) {
  this.exit(e);
}
function Cy() {
  return "[";
}
function ec(e, t, n, r) {
  const i = n.createTracker(r);
  let o = i.move("[^");
  const a = n.enter("footnoteReference"), s = n.enter("reference");
  return o += i.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), s(), a(), o += i.move("]"), o;
}
function Sy() {
  return {
    enter: {
      gfmFootnoteCallString: gy,
      gfmFootnoteCall: my,
      gfmFootnoteDefinitionLabelString: by,
      gfmFootnoteDefinition: yy
    },
    exit: {
      gfmFootnoteCallString: xy,
      gfmFootnoteCall: wy,
      gfmFootnoteDefinitionLabelString: vy,
      gfmFootnoteDefinition: ky
    }
  };
}
function _y(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: ec },
    // This is on by default already.
    unsafe: [{ character: "[", inConstruct: ["label", "phrasing", "reference"] }]
  };
  function n(r, i, o, a) {
    const s = o.createTracker(a);
    let l = s.move("[^");
    const u = o.enter("footnoteDefinition"), d = o.enter("label");
    return l += s.move(
      o.safe(o.associationId(r), { before: l, after: "]" })
    ), d(), l += s.move("]:"), r.children && r.children.length > 0 && (s.shift(4), l += s.move(
      (t ? `
` : " ") + o.indentLines(
        o.containerFlow(r, s.current()),
        t ? tc : Ey
      )
    )), u(), l;
  }
}
function Ey(e, t, n) {
  return t === 0 ? e : tc(e, t, n);
}
function tc(e, t, n) {
  return (n ? "" : "    ") + e;
}
const Dy = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Sa.attention = Py;
Sa.peek = Ry;
function Ny() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: Ty },
    exit: { strikethrough: Iy }
  };
}
function Ay() {
  return {
    handlers: { delete: Sa },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: Dy
      }
    ]
  };
}
function Ty(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function Iy(e) {
  this.exit(e);
}
function Sa(e, t, n, r) {
  const i = n.createTracker(r), o = n.stack.includes("strikethrough") ? "~" : "~~", a = n.enter("strikethrough");
  let s = i.move(o);
  return s += n.containerPhrasing(e, {
    ...i.current(),
    before: s,
    after: "~"
  }), s += i.move(o), a(), s;
}
function Py() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function Ry() {
  return "~";
}
function zy(e) {
  return e.length;
}
function Oy(e, t) {
  const n = t || {}, r = (n.align || []).concat(), i = n.stringLength || zy, o = [], a = [], s = [], l = [];
  let u = 0, d = -1;
  for (; ++d < e.length; ) {
    const y = [], C = [];
    let v = -1;
    for (e[d].length > u && (u = e[d].length); ++v < e[d].length; ) {
      const _ = Ly(e[d][v]);
      if (n.alignDelimiters !== !1) {
        const b = i(_);
        C[v] = b, (l[v] === void 0 || b > l[v]) && (l[v] = b);
      }
      y.push(_);
    }
    a[d] = y, s[d] = C;
  }
  let c = -1;
  if (typeof r == "object" && "length" in r)
    for (; ++c < u; )
      o[c] = Vs(r[c]);
  else {
    const y = Vs(r);
    for (; ++c < u; )
      o[c] = y;
  }
  c = -1;
  const h = [], p = [];
  for (; ++c < u; ) {
    const y = o[c];
    let C = "", v = "";
    y === 99 ? (C = ":", v = ":") : y === 108 ? C = ":" : y === 114 && (v = ":");
    let _ = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[c] - C.length - v.length
    );
    const b = C + "-".repeat(_) + v;
    n.alignDelimiters !== !1 && (_ = C.length + _ + v.length, _ > l[c] && (l[c] = _), p[c] = _), h[c] = b;
  }
  a.splice(1, 0, h), s.splice(1, 0, p), d = -1;
  const g = [];
  for (; ++d < a.length; ) {
    const y = a[d], C = s[d], v = n.fillRows === !1 ? Math.max(1, a[d === 1 ? 0 : d].length) : u;
    c = -1;
    const _ = [];
    for (; ++c < v; ) {
      const b = y[c] || "";
      let E = "", D = "";
      if (n.alignDelimiters !== !1) {
        const x = l[c] - (C[c] || 0), N = o[c];
        if (N === 114)
          E = " ".repeat(x);
        else if (N === 99) {
          const R = x / 2;
          x % 2 ? (E = " ".repeat(R + 0.5), D = " ".repeat(R - 0.5)) : (E = " ".repeat(R), D = E);
        } else
          D = " ".repeat(x);
      }
      n.delimiterStart !== !1 && !c && _.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && b === "") && (n.delimiterStart !== !1 || c) && _.push(" "), n.alignDelimiters !== !1 && _.push(E), _.push(b), n.alignDelimiters !== !1 && _.push(D), n.padding !== !1 && _.push(" "), (n.delimiterEnd !== !1 || c !== v - 1) && _.push("|");
    }
    g.push(
      n.delimiterEnd === !1 ? _.join("").replace(/ +$/, "") : _.join("")
    );
  }
  return g.join(`
`);
}
function Ly(e) {
  return e == null ? "" : String(e);
}
function Vs(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
const My = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  zi([
    "break",
    "delete",
    "emphasis",
    // To do: next major: removed since footnotes were added to GFM.
    "footnote",
    "footnoteReference",
    "image",
    "imageReference",
    "inlineCode",
    // Enabled by `mdast-util-math`:
    "inlineMath",
    "link",
    "linkReference",
    // Enabled by `mdast-util-mdx`:
    "mdxJsxTextElement",
    // Enabled by `mdast-util-mdx`:
    "mdxTextExpression",
    "strong",
    "text",
    // Enabled by `mdast-util-directive`:
    "textDirective"
  ])
);
function Fy(e, t, n, r) {
  const i = n.enter("blockquote"), o = n.createTracker(r);
  o.move("> "), o.shift(2);
  const a = n.indentLines(
    n.containerFlow(e, o.current()),
    jy
  );
  return i(), a;
}
function jy(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function $y(e, t) {
  return Ks(e, t.inConstruct, !0) && !Ks(e, t.notInConstruct, !1);
}
function Ks(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let r = -1;
  for (; ++r < t.length; )
    if (e.includes(t[r]))
      return !0;
  return !1;
}
function Ws(e, t, n, r) {
  let i = -1;
  for (; ++i < n.unsafe.length; ) {
    const o = n.unsafe[i];
    if (o.character === `
` && !o.before && !o.after && $y(n.stack, o))
      return /[\t ]/.test(r.before) ? "" : " ";
  }
  return `\\
`;
}
function By(e, t) {
  const n = String(e);
  let r = n.indexOf(t), i = r, o = 0, a = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; r !== -1; )
    r === i ? ++o > a && (a = o) : o = 1, i = r + t.length, r = n.indexOf(t, i);
  return a;
}
function qy(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^\n\r ]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\n\r]|$)|(?:^|[\n\r])[\t ]*$/.test(e.value));
}
function Uy(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function Hy(e, t, n, r) {
  const i = Uy(n), o = e.value || "";
  if (qy(e, n)) {
    const c = n.enter("codeIndented"), h = n.indentLines(o, Qy);
    return c(), h;
  }
  const a = n.createTracker(r), s = i.repeat(Math.max(By(o, i) + 1, 3)), l = n.enter("codeFenced"), u = i === "`" ? "GraveAccent" : "Tilde";
  let d = a.move(s);
  if (e.lang) {
    const c = n.enter(`codeFencedLang${u}`);
    d += a.move(
      n.safe(e.lang, {
        before: d,
        after: " ",
        encode: ["`"],
        ...a.current()
      })
    ), c();
  }
  if (e.lang && e.meta) {
    const c = n.enter(`codeFencedMeta${u}`);
    d += a.move(" "), d += a.move(
      n.safe(e.meta, {
        before: d,
        after: `
`,
        encode: ["`"],
        ...a.current()
      })
    ), c();
  }
  return d += a.move(`
`), o && (d += a.move(o + `
`)), d += a.move(s), l(), d;
}
function Qy(e, t, n) {
  return (n ? "" : "    ") + e;
}
function _a(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function Vy(e, t, n, r) {
  const i = _a(n), o = i === '"' ? "Quote" : "Apostrophe", a = n.enter("definition");
  let s = n.enter("label");
  const l = n.createTracker(r);
  let u = l.move("[");
  return u += l.move(
    n.safe(n.associationId(e), {
      before: u,
      after: "]",
      ...l.current()
    })
  ), u += l.move("]: "), s(), // If there’s no url, or…
  !e.url || // If there are control characters, whitespace, or a leading `<`.
  /^<|[\0- \u007F]/.test(e.url) ? (s = n.enter("destinationLiteral"), u += l.move("<"), u += l.move(
    n.safe(e.url, { before: u, after: ">", ...l.current() })
  ), u += l.move(">")) : (s = n.enter("destinationRaw"), u += l.move(
    n.safe(e.url, {
      before: u,
      after: e.title ? " " : `
`,
      ...l.current()
    })
  )), s(), e.title && (s = n.enter(`title${o}`), u += l.move(" " + i), u += l.move(
    n.safe(e.title, {
      before: u,
      after: i,
      ...l.current()
    })
  ), u += l.move(i), s()), a(), u;
}
function Ky(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function ki(e) {
  const t = e.codePointAt(0);
  return t === void 0 ? "" : String.fromCodePoint(t);
}
function zn(e) {
  const t = e.codePointAt(e.length - 2);
  return t !== void 0 && t > 65535 ? e.slice(-2) : e.slice(-1);
}
function nc(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Ys(e, t, n) {
  const r = rn(e), i = rn(t);
  return r === void 0 ? i === void 0 ? (
    // Letter inside:
    // we have to encode *both* letters for `_` as it is looser.
    // it already forms for `*` (and GFMs `~`).
    n === "_" ? { inside: !0, outside: !0 } : { inside: !1, outside: !1 }
  ) : i === 1 ? (
    // Whitespace inside: encode both (letter, whitespace).
    { inside: !0, outside: !0 }
  ) : (
    // Punctuation inside: encode outer (letter)
    { inside: !1, outside: !0 }
  ) : r === 1 ? i === void 0 ? (
    // Letter inside: already forms.
    { inside: !1, outside: !1 }
  ) : i === 1 ? (
    // Whitespace inside: encode both (whitespace).
    { inside: !0, outside: !0 }
  ) : (
    // Punctuation inside: already forms.
    { inside: !1, outside: !1 }
  ) : i === void 0 ? (
    // Letter inside: already forms.
    { inside: !1, outside: !1 }
  ) : i === 1 ? (
    // Whitespace inside: encode inner (whitespace).
    { inside: !0, outside: !1 }
  ) : (
    // Punctuation inside: already forms.
    { inside: !1, outside: !1 }
  );
}
function Wy(e) {
  let t = 0, n = e.charCodeAt(t);
  for (; n === 9 || n === 32; )
    n = e.charCodeAt(++t);
  if (n !== 60) return;
  if (n = e.charCodeAt(++t), n === 33)
    return n = e.charCodeAt(++t), n === 45 ? 2 : n === 91 ? 5 : Pe(n) ? 4 : void 0;
  if (n === 63) return 3;
  const r = n === 47;
  if (r && (n = e.charCodeAt(++t)), !Pe(n)) return;
  const i = t;
  for (; n === 45 || Re(n); )
    n = e.charCodeAt(++t);
  const o = e.slice(i, t).toLowerCase();
  return !r && n !== 47 && Fo.includes(o) ? 1 : $u.includes(o) ? 6 : 7;
}
const rc = /* @__PURE__ */ new Map([
  ["*", !1],
  ["_", !0]
]);
function Yy(e, t, n) {
  const r = /* @__PURE__ */ new Set();
  for (const o of e) {
    const a = n.get(o);
    if (a && o.attention && t.some((s) => s.attention === o.attention))
      for (const s of a.tokens)
        r.add(s.attention);
  }
  const i = [];
  for (const o of e)
    o.attention && r.delete(o.attention) && i.push(o.attention);
  return i.reverse(), i;
}
function ic(e, t, n) {
  const r = [], i = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  let a = 0;
  for (; a < e.length; ) {
    if (!e[a].attention) {
      a++;
      continue;
    }
    const s = e[a].value.charAt(0), l = rc.get(s);
    let u = a + 1;
    for (; u < e.length && e[u].attention && e[u].value.charAt(0) === s; )
      u++;
    const d = a ? e[a - 1].value : t, c = rn(d.charCodeAt(d.length - 1)), h = rn(
      (u < e.length ? e[u].value : n).charCodeAt(0)
    ), p = !h || h === 2 && !!c, g = !c || c === 2 && !!h, y = {
      tokens: e.slice(a, u),
      markers: [],
      start: 0,
      end: 0,
      // Underscores are strict, they cannot open or close inside words.
      open: l ? p && (!!c || !g) : p,
      close: l ? g && (!!h || !p) : g,
      // All builtins can split runs.
      split: l !== void 0
    };
    for (const C of y.tokens) {
      i.set(C, [...y.tokens]), o.set(C, y);
      let v = C.value.length;
      for (; v--; ) y.markers.push(C);
    }
    y.end = y.markers.length, r.push(y), a = u;
  }
  for (Gy(r, i), a = -1; ++a < e.length; ) {
    const s = i.get(e[a]);
    if (s) return { attention: Yy(e, s, o), index: a };
  }
}
function ei(e, t) {
  const n = e[t ? 0 : e.length - 1];
  if (!n || n.attention) return;
  const r = t ? ki(n.value) : zn(n.value), i = nc(
    /** @type {number} */
    r.codePointAt(0)
  );
  if (t)
    n.value = i + n.value.slice(r.length);
  else {
    let o = n.value.slice(0, n.value.length - r.length), a = 0;
    for (; o.charCodeAt(o.length - 1 - a) === 92; )
      a++;
    a % 2 && (o += "\\"), n.value = o + i;
  }
}
function Xy(e, t, n, r, i) {
  for (const o of n.attention) {
    const a = t.get(o) || o.sequences[0];
    for (const s of o.sequences) {
      if (s === a) continue;
      const l = new Map(t);
      l.set(o, s);
      const u = Mi(e, l, r, i), d = ic(u, r, i);
      if (!d || d.index > n.index)
        return { chosen: l, mistake: d, tokens: u };
    }
  }
}
function Gy(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = r.tokens[0].value.charAt(0);
    let o = n.get(i);
    o || (o = [], n.set(i, o));
    let a = r.close ? o.length : 0;
    for (; a-- && r.start < r.end; ) {
      const s = o[a], l = s.end - s.start, u = r.end - r.start;
      if (r.split ? (
        // The rule of 3, on the sizes that are left.
        (s.close || r.open) && u % 3 && !((l + u) % 3)
      ) : (
        // Others pair whole runs of the same size.
        l !== s.markers.length || l !== u
      ))
        continue;
      const d = r.split ? l > 1 && u > 1 ? 2 : 1 : u, c = s.markers.slice(s.end - d, s.end), h = r.markers.slice(r.start, r.start + d), p = c[0], g = h[0];
      if (
        // Whole sequences:
        // the markers of a sequence are next to each other,
        // so if the first and last marker are of one sequence of that size,
        // all markers are exactly that sequence.
        p === c[d - 1] && p.value.length === d && g === h[d - 1] && g.value.length === d && // Of the same attention, so its opening and closing sequence.
        p.attention === g.attention
      )
        t.delete(p), t.delete(g);
      else {
        const y = [.../* @__PURE__ */ new Set([...c, ...h])];
        for (const C of y) {
          const v = t.get(C);
          v && v.push(...y);
        }
      }
      s.end -= d, r.start += d, s.start === s.end && o.splice(a, 1), a = o.length;
    }
    r.open && r.start < r.end && o.push(r);
  }
}
function Jy(e, t, n) {
  if (t.length === 0)
    throw new Error(
      "Cannot serialize `" + e + "` as attention without markers, expected one or more markers"
    );
  if (n.length === 0)
    throw new Error(
      "Cannot serialize `" + e + "` as attention without sizes, expected one or more sizes"
    );
  for (const i of n)
    if (!Number.isSafeInteger(i) || i < 1)
      throw new Error(
        "Cannot serialize `" + e + "` as attention with `" + i + "` as size, expected positive integer"
      );
  const r = [];
  for (const i of t) {
    if (i.length !== 1)
      throw new Error(
        "Cannot serialize `" + e + "` as attention with `" + i + "` as marker, expected a single ascii character"
      );
    if (!Iu(i.charCodeAt(0)))
      throw new Error(
        "Cannot serialize `" + e + "` as attention with `" + i + "` as marker, expected ascii punctuation"
      );
    for (const o of n)
      r.push(i.repeat(o));
  }
  return r;
}
function Zy(e, t, n) {
  const r = t.indexStack, i = e.children || [], o = [];
  let a = -1, s = n.before;
  r.push(-1);
  let l = t.createTracker(n);
  for (; ++a < i.length; ) {
    const u = i[a];
    let d;
    if (r[r.length - 1] = a, a + 1 < i.length) {
      let p = t.handle.handlers[i[a + 1].type];
      p && p.peek && (p = p.peek), d = p ? ki(
        p(i[a + 1], e, t, {
          before: "",
          after: "",
          ...l.current()
        })
      ) : "";
    } else
      d = n.after;
    const c = o[o.length - 1];
    typeof c == "string" && (s === "\r" || s === `
`) && u.type === "html" && Wy(u.value) !== 7 && (o[o.length - 1] = c.replace(/(\r?\n|\r)$/, " "), s = " ", l = t.createTracker(n), l.move(Fi(o, n.before, n.after)));
    const h = t.handle.handlers[u.type];
    if (h && h.attention) {
      const p = Ea(
        /** @type {PhrasingParents} */
        u,
        h.attention,
        t,
        l
      );
      if (!p) continue;
      o.push(p), s = zn(p.sequences[0]);
    } else {
      const p = t.handle(u, e, t, {
        ...l.current(),
        after: d,
        before: s
      });
      if (!p) continue;
      l.move(p), o.push(p), s = zn(p);
    }
  }
  return r.pop(), o;
}
function Ea(e, t, n, r) {
  const { construct: i, markers: o, sizes: a } = t(e, n), s = Jy(e.type, o, a), l = s[0], u = n.enter(i), d = n.createTracker(r.current());
  d.move(l);
  const c = Zy(e, n, {
    ...d.current(),
    before: l,
    after: l
  });
  if (u(), c.length !== 0)
    return r.move(l), r.move(Fi(c, l, l)), r.move(l), { children: c, sequences: s };
}
function Xs(e, t, n, r) {
  let i = Mi(e, t, n, r), o = ic(i, n, r);
  for (; o; ) {
    const a = Xy(e, t, o, n, r);
    if (!a) return;
    t = a.chosen, i = a.tokens, o = a.mistake;
  }
  return i;
}
function oc(e, t, n, r) {
  let i = n, o = -1;
  for (; ++o < e.length; ) {
    const a = e[o];
    if (typeof a == "string") {
      i = "";
      continue;
    }
    const s = o === e.length - 1 ? r : "", l = a.sequences.find(function(u) {
      const d = u.charAt(0);
      return d !== i.charAt(0) && d !== s.charAt(0) || e.length === 1 && rc.has(d) && u.length > n.length;
    }) || a.sequences[0];
    l !== a.sequences[0] && t.set(a, l), oc(a.children, t, l, l), i = l;
  }
}
function Mi(e, t, n, r) {
  const i = [];
  let o, a = zn(n), s = -1;
  for (; ++s < e.length; ) {
    const l = e[s];
    if (typeof l == "string") {
      const D = { value: l, attention: void 0 };
      o && o === ki(l) && ei([D], !0), o = void 0, i.push(D), D.value && (a = zn(D.value));
      continue;
    }
    const u = t.get(l) || l.sequences[0], d = u.charAt(0), c = e[s + 1], h = a;
    let p = ki(
      c === void 0 ? r : typeof c == "string" ? c : t.get(c) || c.sequences[0]
    );
    const g = Mi(l.children, t, u, u);
    let y = g.length;
    for (; y && g[y - 1].value === `\\
`; ) y--;
    const C = g.splice(y);
    if (C.length > 0 && (p = "\\"), g.length === 0) {
      i.push(...C), a = `
`;
      continue;
    }
    const v = g[0].value, _ = Ys(
      h.charCodeAt(h.length - 1),
      v.charCodeAt(0),
      d
    );
    _.inside && ei(g, !0);
    const b = zn(g[g.length - 1].value), E = Ys(
      p.charCodeAt(0),
      b.charCodeAt(b.length - 1),
      d
    );
    E.inside && ei(g, !1), _.outside && h !== `
` && h !== "\r" && ei(i, !1), E.outside && (o = p), i.push(
      { value: u, attention: l },
      ...g,
      { value: u, attention: l },
      ...C
    ), a = C.length > 0 ? `
` : u.charAt(u.length - 1);
  }
  return i;
}
function Fi(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  oc(e, r, t, n);
  const i = (
    // Start from guesses (based on the preferred sequences).
    (r.size > 0 ? Xs(e, r, t, n) : void 0) || // If stuck, start from the preferred sequences instead.
    Xs(e, /* @__PURE__ */ new Map(), t, n) || // If stuck again, use the preferred sequences as they are.
    Mi(e, /* @__PURE__ */ new Map(), t, n)
  );
  let o = "";
  for (const a of i) o += a.value;
  return o;
}
Da.attention = ac;
Da.peek = ex;
function Da(e, t, n, r) {
  const i = n.enter("phrasing"), o = Ea(e, ac, n, n.createTracker(r)), a = o ? Fi([o], r.before, r.after) : "";
  return i(), a;
}
function ac(e, t) {
  return {
    construct: "emphasis",
    markers: Ky(t) === "*" ? ["*", "_"] : ["_", "*"],
    sizes: [1]
  };
}
function ex(e, t, n) {
  return n.options.emphasis || "*";
}
function tx(e, t) {
  let n = !1;
  return Li(e, function(r) {
    if ("value" in r && /\r?\n|\r/.test(r.value) || r.type === "break")
      return n = !0, kr;
  }), !!((!e.depth || e.depth < 3) && Ii(e) && (t.options.setext || n));
}
function nx(e, t, n, r) {
  const i = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(r);
  if (tx(e, n)) {
    const c = n.enter("headingSetext"), h = n.enter("phrasing"), p = n.containerPhrasing(e, {
      ...o.current(),
      before: `
`,
      after: `
`
    });
    return h(), c(), p + `
` + (i === 1 ? "=" : "-").repeat(
      // The whole size…
      p.length - // Minus the position of the character after the last EOL (or
      // 0 if there is none)…
      (Math.max(p.lastIndexOf("\r"), p.lastIndexOf(`
`)) + 1)
    );
  }
  const a = "#".repeat(i), s = n.enter("headingAtx"), l = n.enter("phrasing");
  o.move(a + " ");
  let u = n.containerPhrasing(e, {
    before: "# ",
    after: `
`,
    ...o.current()
  });
  const d = u.charCodeAt(0);
  return (d === 9 || d === 32) && (u = nc(d) + u.slice(1)), u = u ? a + " " + u : a, n.options.closeAtx && (u += " " + a), l(), s(), u;
}
sc.peek = rx;
function sc(e) {
  return e.value || "";
}
function rx() {
  return "<";
}
lc.peek = ix;
function lc(e, t, n, r) {
  const i = _a(n), o = i === '"' ? "Quote" : "Apostrophe", a = n.enter("image");
  let s = n.enter("label");
  const l = n.createTracker(r);
  let u = l.move("![");
  return u += l.move(
    n.safe(e.alt, { before: u, after: "]", ...l.current() })
  ), u += l.move("]("), s(), // If there’s no url but there is a title…
  !e.url && e.title || // If there are control characters, whitespace, or a leading `<`.
  /^<|[\0- \u007F]/.test(e.url) ? (s = n.enter("destinationLiteral"), u += l.move("<"), u += l.move(
    n.safe(e.url, { before: u, after: ">", ...l.current() })
  ), u += l.move(">")) : (s = n.enter("destinationRaw"), u += l.move(
    n.safe(e.url, {
      before: u,
      after: e.title ? " " : ")",
      ...l.current()
    })
  )), s(), e.title && (s = n.enter(`title${o}`), u += l.move(" " + i), u += l.move(
    n.safe(e.title, {
      before: u,
      after: i,
      ...l.current()
    })
  ), u += l.move(i), s()), u += l.move(")"), a(), u;
}
function ix() {
  return "!";
}
uc.peek = ox;
function uc(e, t, n, r) {
  const i = e.referenceType, o = n.enter("imageReference");
  let a = n.enter("label");
  const s = n.createTracker(r);
  let l = s.move("![");
  const u = n.safe(e.alt, {
    before: l,
    after: "]",
    ...s.current()
  });
  l += s.move(u + "]["), a();
  const d = n.stack;
  n.stack = d.filter(function(h) {
    return h !== "phrasing";
  }), a = n.enter("reference");
  const c = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...s.current()
  });
  return a(), n.stack = d, o(), i === "full" || !u || u !== c ? l += s.move(c + "]") : i === "shortcut" ? l = l.slice(0, -1) : l += s.move("]"), l;
}
function ox() {
  return "!";
}
cc.peek = ax;
function cc(e, t, n) {
  let r = e.value || "", i = "`", o = -1;
  for (; new RegExp("(^|[^`])" + i + "([^`]|$)").test(r); )
    i += "`";
  for (/[^\n\r ]/.test(r) && (/^[\n\r ]/.test(r) && /[\n\r ]$/.test(r) || /^`|`$/.test(r)) && (r = " " + r + " "); ++o < n.unsafe.length; ) {
    const a = n.unsafe[o], s = n.compilePattern(a);
    if (!a.atBreak) continue;
    let l;
    for (; l = s.exec(r); ) {
      let u = l.index;
      r.charCodeAt(u) === 10 && r.charCodeAt(u - 1) === 13 && u--, r = r.slice(0, u) + " " + r.slice(l.index + 1);
    }
  }
  return i + r + i;
}
function ax() {
  return "`";
}
function dc(e, t) {
  const n = Ii(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][+\-.a-z]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
pc.peek = sx;
function pc(e, t, n, r) {
  const i = _a(n), o = i === '"' ? "Quote" : "Apostrophe", a = n.createTracker(r);
  if (dc(e, n)) {
    const g = n.stack;
    n.stack = g.filter(function(v) {
      return v !== "phrasing";
    });
    const y = n.enter("autolink");
    let C = a.move("<");
    return C += a.move(
      n.containerPhrasing(e, {
        before: C,
        after: ">",
        ...a.current()
      })
    ), C += a.move(">"), y(), n.stack = g, C;
  }
  const s = n.enter("link");
  let l = n.enter("label"), u = a.move("[");
  const d = n.containerPhrasing(e, {
    before: u,
    after: "](",
    ...a.current()
  });
  u += a.move(d), l(), u += a.move("](");
  const c = /^<|[\0- \u007F]/.test(e.url), h = r.before.charAt(r.before.length - 1);
  let p = e.title || void 0;
  if (!p && !c && (h === `
` || h === "\r")) {
    let g = 0;
    for (; g < d.length && d.charCodeAt(g) !== 93; )
      g += d.charCodeAt(g) === 92 ? 2 : 1;
    d.charCodeAt(g + 1) === 58 && (p = "");
  }
  return /* If there’s no url but there is a title… */ !e.url && typeof p == "string" || // If there are control characters or whitespace.
  c ? (l = n.enter("destinationLiteral"), u += a.move("<"), u += a.move(
    n.safe(e.url, { before: u, after: ">", ...a.current() })
  ), u += a.move(">")) : (l = n.enter("destinationRaw"), u += a.move(
    n.safe(e.url, {
      before: u,
      after: typeof p == "string" ? " " : ")",
      ...a.current()
    })
  )), l(), typeof p == "string" && (l = n.enter(`title${o}`), u += a.move(" " + i), u += a.move(
    n.safe(p, {
      before: u,
      after: i,
      ...a.current()
    })
  ), u += a.move(i), l()), u += a.move(")"), s(), u;
}
function sx(e, t, n) {
  return dc(e, n) ? "<" : "[";
}
hc.peek = lx;
function hc(e, t, n, r) {
  const i = e.referenceType, o = n.enter("linkReference");
  let a = n.enter("label");
  const s = n.createTracker(r);
  let l = s.move("[");
  const u = n.containerPhrasing(e, {
    before: l,
    after: "]",
    ...s.current()
  });
  l += s.move(u + "]["), a();
  const d = n.stack;
  n.stack = d.filter(function(h) {
    return h !== "phrasing";
  }), a = n.enter("reference");
  const c = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...s.current()
  });
  return a(), n.stack = d, o(), i === "full" || !u || u !== c ? l += s.move(c + "]") : i === "shortcut" ? l = l.slice(0, -1) : l += s.move("]"), l;
}
function lx() {
  return "[";
}
function Na(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function ux(e) {
  const t = Na(e), n = e.options.bulletOther;
  if (!n)
    return t === "*" ? "-" : "*";
  if (n !== "*" && n !== "+" && n !== "-")
    throw new Error(
      "Cannot serialize items with `" + n + "` for `options.bulletOther`, expected `*`, `+`, or `-`"
    );
  if (n === t)
    throw new Error(
      "Expected `bullet` (`" + t + "`) and `bulletOther` (`" + n + "`) to be different"
    );
  return n;
}
function cx(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function fc(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function dx(e, t, n, r) {
  const i = n.enter("list"), o = n.bulletCurrent;
  let a = e.ordered ? cx(n) : Na(n);
  const s = e.ordered ? a === "." ? ")" : "." : ux(n);
  let l = t && n.bulletLastUsed ? a === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (a === "*" || a === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), fc(n) === a && d
    ) {
      let c = -1;
      for (; ++c < e.children.length; ) {
        const h = e.children[c];
        if (h && h.type === "listItem" && h.children && h.children[0] && h.children[0].type === "thematicBreak") {
          l = !0;
          break;
        }
      }
    }
  }
  l && (a = s), n.bulletCurrent = a;
  const u = n.containerFlow(e, r);
  return n.bulletLastUsed = a, n.bulletCurrent = o, i(), u;
}
function px(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function hx(e, t, n, r) {
  const i = px(n);
  let o = n.bulletCurrent || Na(n);
  t && t.type === "list" && t.ordered && (o = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + o);
  let a = o.length + 1;
  (i === "tab" || i === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (a = Math.ceil(a / 4) * 4);
  const s = n.createTracker(r);
  s.move(o + " ".repeat(a - o.length)), s.shift(a);
  const l = n.enter("listItem"), u = n.indentLines(
    n.containerFlow(e, s.current()),
    d
  );
  return l(), u;
  function d(c, h, p) {
    return h ? (p ? "" : " ".repeat(a)) + c : (p ? o : o + " ".repeat(a - o.length)) + c;
  }
}
function fx(e, t, n, r) {
  const i = n.enter("paragraph"), o = n.enter("phrasing"), a = n.containerPhrasing(e, r);
  return o(), i(), a;
}
function gx(e, t, n, r) {
  if (!e.children.some(function(s) {
    return My(s);
  })) return n.containerFlow(e, r);
  const o = n.enter("phrasing"), a = n.containerPhrasing(e, r);
  return o(), a;
}
function mx(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Aa.attention = gc;
Aa.peek = bx;
function Aa(e, t, n, r) {
  const i = n.enter("phrasing"), o = Ea(e, gc, n, n.createTracker(r)), a = o ? Fi([o], r.before, r.after) : "";
  return i(), a;
}
function gc(e, t) {
  return {
    construct: "strong",
    markers: mx(t) === "*" ? ["*", "_"] : ["_", "*"],
    sizes: [2]
  };
}
function bx(e, t, n) {
  return n.options.strong || "*";
}
function yx(e, t, n, r) {
  const i = t ? t.children : [], o = n.indexStack[n.indexStack.length - 1];
  return n.safe(e.value, {
    ...r,
    afterNode: i[o + 1],
    beforeNode: i[o - 1]
  });
}
function xx(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function wx(e, t, n) {
  const r = (fc(n) + (n.options.ruleSpaces ? " " : "")).repeat(xx(n));
  return n.options.ruleSpaces ? r.slice(0, -1) : r;
}
const Qo = {
  blockquote: Fy,
  break: Ws,
  code: Hy,
  definition: Vy,
  emphasis: Da,
  hardBreak: Ws,
  heading: nx,
  html: sc,
  image: lc,
  imageReference: uc,
  inlineCode: cc,
  link: pc,
  linkReference: hc,
  list: dx,
  listItem: hx,
  paragraph: fx,
  root: gx,
  strong: Aa,
  text: yx,
  thematicBreak: wx
};
function vx() {
  return {
    enter: {
      table: kx,
      tableData: Gs,
      tableHeader: Gs,
      tableRow: Sx
    },
    exit: {
      codeText: _x,
      table: Cx,
      tableData: so,
      tableHeader: so,
      tableRow: so
    }
  };
}
function kx(e) {
  const t = e._align;
  this.enter(
    {
      type: "table",
      align: t.map(function(n) {
        return n === "none" ? null : n;
      }),
      children: [],
      position: void 0
    },
    e
  ), this.data.inTable = !0;
}
function Cx(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Sx(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function so(e) {
  this.exit(e);
}
function Gs(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function _x(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Ex));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Ex(e, t) {
  return t === "|" ? t : e;
}
function Dx(e) {
  const t = e || {}, {
    tableCellPadding: n,
    tablePipeAlign: r,
    stringLength: i
  } = t, o = n ? " " : "|";
  return {
    handlers: {
      inlineCode: h,
      table: a,
      tableCell: l,
      tableRow: s
    },
    join: [Nx],
    unsafe: [
      { character: "\r", inConstruct: "tableCell" },
      { character: `
`, inConstruct: "tableCell" },
      // A pipe, when followed by a tab or space (padding), or a dash or colon
      // (unpadded delimiter row), could result in a table.
      { atBreak: !0, character: "|", after: "[	 :-]" },
      // A pipe in a cell must be encoded.
      { character: "|", inConstruct: "tableCell" },
      // A colon must be followed by a dash, in which case it could start a
      // delimiter row.
      { atBreak: !0, character: ":", after: "-" },
      // A delimiter row can also start with a dash, when followed by more
      // dashes, a colon, or a pipe.
      // This is a stricter version than the built in check for lists, thematic
      // breaks, and setex heading underlines though:
      // <https://github.com/syntax-tree/mdast-util-to-markdown/blob/51a2038/lib/unsafe.js#L57>
      { atBreak: !0, character: "-", after: "[:|-]" }
    ]
  };
  function a(p, g, y, C) {
    const v = d(p, y, C), _ = v[0];
    if (_) {
      let b = p.align ? p.align.length : 0, E = -1;
      if (!b)
        for (; ++E < v.length; )
          v[E].length > b && (b = v[E].length);
      for (; _.length < b; ) _.push("");
    }
    return u(v, p.align);
  }
  function s(p, g, y, C) {
    const v = c(p, y, C), _ = u([v]);
    return _.slice(0, _.indexOf(`
`));
  }
  function l(p, g, y, C) {
    const v = y.enter("tableCell"), _ = y.enter("phrasing"), b = y.containerPhrasing(p, {
      ...C,
      before: o,
      after: o
    });
    return _(), v(), b;
  }
  function u(p, g) {
    return Oy(p, {
      align: g,
      alignDelimiters: r,
      fillRows: !1,
      padding: n,
      stringLength: i
    });
  }
  function d(p, g, y) {
    const { children: C } = p;
    let v = -1;
    const _ = [], b = g.enter("table");
    for (; ++v < C.length; )
      _[v] = c(C[v], g, y);
    return b(), _;
  }
  function c(p, g, y) {
    const { children: C } = p;
    let v = -1;
    const _ = [], b = g.enter("tableRow");
    for (; ++v < C.length; )
      _[v] = l(C[v], p, g, y);
    return b(), _;
  }
  function h(p, g, y) {
    const C = Qo.inlineCode(p, g, y);
    if (!y.stack.includes("tableCell")) return C;
    const v = [];
    let _ = 0, b = C.indexOf("|");
    for (; b !== -1; ) {
      let E = b;
      for (; E > _ && C.charCodeAt(E - 1) === 92; )
        E--;
      v.push(C.slice(_, b)), (b - E) % 2 === 0 && v.push("\\"), _ = b, b = C.indexOf("|", b + 1);
    }
    return v.push(C.slice(_)), v.join("");
  }
}
function Nx(e, t, n, r) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Ax(t, r) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Ax(e, t) {
  let n = !1;
  return Li(e, function(r) {
    if (r.type === "break" || "value" in r && /\r?\n|\r/.test(r.value))
      return n = !0, kr;
  }), !!((!e.depth || e.depth < 3) && Ii(e) && (t.options.setext || n));
}
function Tx() {
  return {
    exit: {
      taskListCheckValueChecked: Js,
      taskListCheckValueUnchecked: Js,
      paragraph: Px
    }
  };
}
function Ix() {
  return {
    handlers: { paragraph: Rx },
    join: [zx]
  };
}
function Js(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Px(e) {
  const t = this.stack[this.stack.length - 2];
  if (t && t.type === "listItem" && typeof t.checked == "boolean") {
    const n = this.stack[this.stack.length - 1];
    n.type;
    const r = n.children[0];
    if (r && r.type === "text") {
      const i = t.children;
      let o = -1, a;
      for (; ++o < i.length; ) {
        const s = i[o];
        if (s.type === "paragraph") {
          a = s;
          break;
        }
      }
      a === n && (r.value = r.value.slice(1), r.value.length === 0 ? n.children.shift() : n.position && r.position && typeof r.position.start.offset == "number" && (r.position.start.column++, r.position.start.offset++, n.position.start = { ...r.position.start }));
    }
  }
  this.exit(e);
}
function Rx(e, t, n, r) {
  if (!t || t.type !== "listItem" || mc(t) !== e)
    return Qo.paragraph(e, t, n, r);
  const i = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(r);
  o.move(i);
  const a = Qo.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...r, ...o.current() }
  );
  return i + a;
}
function zx(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const r = mc(n);
  if (r && n.children.indexOf(e) < n.children.indexOf(r))
    return 0;
}
function mc(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Ox() {
  return [
    ey(),
    Sy(),
    Ny(),
    vx(),
    Tx()
  ];
}
function Lx(e) {
  return {
    extensions: [
      ty(),
      _y(e),
      Ay(),
      Dx(e),
      Ix()
    ]
  };
}
const Mx = {
  tokenize: Ux,
  partial: !0
}, bc = {
  tokenize: Hx,
  partial: !0
}, yc = {
  tokenize: Qx,
  partial: !0
}, xc = {
  tokenize: Vx,
  partial: !0
}, Fx = {
  tokenize: Kx,
  partial: !0
}, wc = {
  name: "wwwAutolink",
  tokenize: Bx,
  previous: kc
}, vc = {
  name: "protocolAutolink",
  tokenize: qx,
  previous: Cc
}, Lt = {
  name: "emailAutolink",
  tokenize: $x,
  previous: Sc
}, St = {};
function jx() {
  return {
    text: St
  };
}
let un = 48;
for (; un < 123; )
  St[un] = Lt, un++, un === 58 ? un = 65 : un === 91 && (un = 97);
St[43] = Lt;
St[45] = Lt;
St[46] = Lt;
St[95] = Lt;
St[72] = [Lt, vc];
St[104] = [Lt, vc];
St[87] = [Lt, wc];
St[119] = [Lt, wc];
function $x(e, t, n) {
  const r = this;
  let i, o;
  return a;
  function a(c) {
    return !Vo(c) || !Sc.call(r, r.previous) || Ta(r.events) ? n(c) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), s(c));
  }
  function s(c) {
    return Vo(c) ? (e.consume(c), s) : c === 64 ? (e.consume(c), l) : n(c);
  }
  function l(c) {
    return c === 46 ? e.check(Fx, d, u)(c) : c === 45 || c === 95 || Re(c) ? (o = !0, e.consume(c), l) : d(c);
  }
  function u(c) {
    return e.consume(c), i = !0, l;
  }
  function d(c) {
    return o && i && Pe(r.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(c)) : n(c);
  }
}
function Bx(e, t, n) {
  const r = this;
  return i;
  function i(a) {
    return a !== 87 && a !== 119 || !kc.call(r, r.previous) || Ta(r.events) ? n(a) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Mx, e.attempt(bc, e.attempt(yc, o), n), n)(a));
  }
  function o(a) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(a);
  }
}
function qx(e, t, n) {
  const r = this;
  let i = "", o = !1;
  return a;
  function a(c) {
    return (c === 72 || c === 104) && Cc.call(r, r.previous) && !Ta(r.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), i += String.fromCodePoint(c), e.consume(c), s) : n(c);
  }
  function s(c) {
    if (Pe(c) && i.length < 5)
      return i += String.fromCodePoint(c), e.consume(c), s;
    if (c === 58) {
      const h = i.toLowerCase();
      if (h === "http" || h === "https")
        return e.consume(c), l;
    }
    return n(c);
  }
  function l(c) {
    return c === 47 ? (e.consume(c), o ? u : (o = !0, l)) : n(c);
  }
  function u(c) {
    return c === null || yi(c) || pe(c) || _n(c) || Br(c) ? n(c) : e.attempt(bc, e.attempt(yc, d), n)(c);
  }
  function d(c) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(c);
  }
}
function Ux(e, t, n) {
  let r = 0;
  return i;
  function i(a) {
    return (a === 87 || a === 119) && r < 3 ? (r++, e.consume(a), i) : a === 46 && r === 3 ? (e.consume(a), o) : n(a);
  }
  function o(a) {
    return a === null ? n(a) : t(a);
  }
}
function Hx(e, t, n) {
  let r, i, o;
  return a;
  function a(u) {
    return u === 46 || u === 95 ? e.check(xc, l, s)(u) : u === null || pe(u) || _n(u) || u !== 45 && Br(u) ? l(u) : (o = !0, e.consume(u), a);
  }
  function s(u) {
    return u === 95 ? r = !0 : (i = r, r = void 0), e.consume(u), a;
  }
  function l(u) {
    return i || r || !o ? n(u) : t(u);
  }
}
function Qx(e, t) {
  let n = 0, r = 0;
  return i;
  function i(a) {
    return a === 40 ? (n++, e.consume(a), i) : a === 41 && r < n ? o(a) : a === 33 || a === 34 || a === 38 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 60 || a === 63 || a === 93 || a === 95 || a === 126 ? e.check(xc, t, o)(a) : a === null || pe(a) || _n(a) ? t(a) : (e.consume(a), i);
  }
  function o(a) {
    return a === 41 && r++, e.consume(a), i;
  }
}
function Vx(e, t, n) {
  return r;
  function r(s) {
    return s === 33 || s === 34 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 63 || s === 95 || s === 126 ? (e.consume(s), r) : s === 38 ? (e.consume(s), o) : s === 93 ? (e.consume(s), i) : (
      // `<` is an end.
      s === 60 || // So is whitespace.
      s === null || pe(s) || _n(s) ? t(s) : n(s)
    );
  }
  function i(s) {
    return s === null || s === 40 || s === 91 || pe(s) || _n(s) ? t(s) : r(s);
  }
  function o(s) {
    return Pe(s) ? a(s) : n(s);
  }
  function a(s) {
    return s === 59 ? (e.consume(s), r) : Pe(s) ? (e.consume(s), a) : n(s);
  }
}
function Kx(e, t, n) {
  return r;
  function r(o) {
    return e.consume(o), i;
  }
  function i(o) {
    return Re(o) ? n(o) : t(o);
  }
}
function kc(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || pe(e);
}
function Cc(e) {
  return !Pe(e);
}
function Sc(e) {
  return !(e === 47 || Vo(e));
}
function Vo(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Re(e);
}
function Ta(e) {
  let t = e.length, n = !1;
  for (; t--; ) {
    const r = e[t][1];
    if ((r.type === "labelLink" || r.type === "labelImage") && !r._balanced) {
      n = !0;
      break;
    }
    if (r._gfmAutolinkLiteralWalkedInto) {
      n = !1;
      break;
    }
  }
  return e.length > 0 && !n && (e[e.length - 1][1]._gfmAutolinkLiteralWalkedInto = !0), n;
}
const Wx = {
  tokenize: nw,
  partial: !0
};
function Yx() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Zx,
        continuation: {
          tokenize: ew
        },
        exit: tw
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Jx
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Xx,
        resolveTo: Gx
      }
    }
  };
}
function Xx(e, t, n) {
  const r = this;
  let i = r.events.length;
  const o = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []);
  let a;
  for (; i--; ) {
    const l = r.events[i][1];
    if (l.type === "labelImage") {
      a = l;
      break;
    }
    if (l.type === "gfmFootnoteCall" || l.type === "labelLink" || l.type === "label" || l.type === "image" || l.type === "link")
      break;
  }
  return s;
  function s(l) {
    if (!a || !a._balanced)
      return n(l);
    const u = ft(r.sliceSerialize({
      start: a.end,
      end: r.now()
    }));
    return u.codePointAt(0) !== 94 || !o.includes(u.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Gx(e, t) {
  let n = e.length;
  for (; n--; )
    if (e[n][1].type === "labelImage" && e[n][0] === "enter") {
      e[n][1];
      break;
    }
  e[n + 1][1].type = "data", e[n + 3][1].type = "gfmFootnoteCallLabelMarker";
  const r = {
    type: "gfmFootnoteCall",
    start: Object.assign({}, e[n + 3][1].start),
    end: Object.assign({}, e[e.length - 1][1].end)
  }, i = {
    type: "gfmFootnoteCallMarker",
    start: Object.assign({}, e[n + 3][1].end),
    end: Object.assign({}, e[n + 3][1].end)
  };
  i.end.column++, i.end.offset++, i.end._bufferIndex++;
  const o = {
    type: "gfmFootnoteCallString",
    start: Object.assign({}, i.end),
    end: Object.assign({}, e[e.length - 1][1].start)
  }, a = {
    type: "chunkString",
    contentType: "string",
    start: Object.assign({}, o.start),
    end: Object.assign({}, o.end)
  }, s = [
    // Take the `labelImageMarker` (now `data`, the `!`)
    e[n + 1],
    e[n + 2],
    ["enter", r, t],
    // The `[`
    e[n + 3],
    e[n + 4],
    // The `^`.
    ["enter", i, t],
    ["exit", i, t],
    // Everything in between.
    ["enter", o, t],
    ["enter", a, t],
    ["exit", a, t],
    ["exit", o, t],
    // The ending (`]`, properly parsed and labelled).
    e[e.length - 2],
    e[e.length - 1],
    ["exit", r, t]
  ];
  return e.splice(n, e.length - n + 1, ...s), e;
}
function Jx(e, t, n) {
  const r = this, i = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []);
  let o = 0, a;
  return s;
  function s(c) {
    return e.enter("gfmFootnoteCall"), e.enter("gfmFootnoteCallLabelMarker"), e.consume(c), e.exit("gfmFootnoteCallLabelMarker"), l;
  }
  function l(c) {
    return c !== 94 ? n(c) : (e.enter("gfmFootnoteCallMarker"), e.consume(c), e.exit("gfmFootnoteCallMarker"), e.enter("gfmFootnoteCallString"), e.enter("chunkString").contentType = "string", u);
  }
  function u(c) {
    if (
      // Too long.
      o > 999 || // Closing brace with nothing.
      c === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      c === null || c === 91 || pe(c)
    )
      return n(c);
    if (c === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return i.includes(ft(r.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(c), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(c);
    }
    return pe(c) || (a = !0), o++, e.consume(c), c === 92 ? d : u;
  }
  function d(c) {
    return c === 91 || c === 92 || c === 93 ? (e.consume(c), o++, u) : u(c);
  }
}
function Zx(e, t, n) {
  const r = this, i = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []);
  let o, a = 0, s;
  return l;
  function l(g) {
    return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(g), e.exit("gfmFootnoteDefinitionLabelMarker"), u;
  }
  function u(g) {
    return g === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(g), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", d) : n(g);
  }
  function d(g) {
    if (
      // Too long.
      a > 999 || // Closing brace with nothing.
      g === 93 && !s || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      g === null || g === 91 || pe(g)
    )
      return n(g);
    if (g === 93) {
      e.exit("chunkString");
      const y = e.exit("gfmFootnoteDefinitionLabelString");
      return o = ft(r.sliceSerialize(y)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(g), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return pe(g) || (s = !0), a++, e.consume(g), g === 92 ? c : d;
  }
  function c(g) {
    return g === 91 || g === 92 || g === 93 ? (e.consume(g), a++, d) : d(g);
  }
  function h(g) {
    return g === 58 ? (e.enter("definitionMarker"), e.consume(g), e.exit("definitionMarker"), i.includes(o) || i.push(o), ae(e, p, "gfmFootnoteDefinitionWhitespace")) : n(g);
  }
  function p(g) {
    return t(g);
  }
}
function ew(e, t, n) {
  return e.check(qr, t, e.attempt(Wx, t, n));
}
function tw(e) {
  e.exit("gfmFootnoteDefinition");
}
function nw(e, t, n) {
  const r = this;
  return ae(e, i, "gfmFootnoteDefinitionIndent", 5);
  function i(o) {
    const a = r.events[r.events.length - 1];
    return a && a[1].type === "gfmFootnoteDefinitionIndent" && a[2].sliceSerialize(a[1], !0).length === 4 ? t(o) : n(o);
  }
}
function rw(e) {
  let n = (e || {}).singleTilde;
  const r = {
    name: "strikethrough",
    tokenize: o,
    resolveAll: i
  };
  return n == null && (n = !0), {
    text: {
      126: r
    },
    insideSpan: {
      null: [r]
    },
    attentionMarkers: {
      null: [126]
    }
  };
  function i(a, s) {
    let l = -1;
    for (; ++l < a.length; )
      if (a[l][0] === "enter" && a[l][1].type === "strikethroughSequenceTemporary" && a[l][1]._close) {
        let u = l;
        for (; u--; )
          if (a[u][0] === "exit" && a[u][1].type === "strikethroughSequenceTemporary" && a[u][1]._open && // If the sizes are the same:
          a[l][1].end.offset - a[l][1].start.offset === a[u][1].end.offset - a[u][1].start.offset) {
            a[l][1].type = "strikethroughSequence", a[u][1].type = "strikethroughSequence";
            const d = {
              type: "strikethrough",
              start: Object.assign({}, a[u][1].start),
              end: Object.assign({}, a[l][1].end)
            }, c = {
              type: "strikethroughText",
              start: Object.assign({}, a[u][1].end),
              end: Object.assign({}, a[l][1].start)
            }, h = [["enter", d, s], ["enter", a[u][1], s], ["exit", a[u][1], s], ["enter", c, s]], p = s.parser.constructs.insideSpan.null;
            p && ht(h, h.length, 0, Pi(p, a.slice(u + 1, l), s)), ht(h, h.length, 0, [["exit", c, s], ["enter", a[l][1], s], ["exit", a[l][1], s], ["exit", d, s]]), ht(a, u - 1, l - u + 3, h), l = u + h.length - 2;
            break;
          }
      }
    for (l = -1; ++l < a.length; )
      a[l][1].type === "strikethroughSequenceTemporary" && (a[l][1].type = "data");
    return a;
  }
  function o(a, s, l) {
    const u = this.previous, d = this.events;
    let c = 0;
    return h;
    function h(g) {
      return u === 126 && d[d.length - 1][1].type !== "characterEscape" ? l(g) : (a.enter("strikethroughSequenceTemporary"), p(g));
    }
    function p(g) {
      const y = rn(u);
      if (g === 126)
        return c > 1 ? l(g) : (a.consume(g), c++, p);
      if (c < 2 && !n) return l(g);
      const C = a.exit("strikethroughSequenceTemporary"), v = rn(g);
      return C._open = !v || v === 2 && !!y, C._close = !y || y === 2 && !!v, s(g);
    }
  }
}
class iw {
  /**
   * Create a new edit map.
   */
  constructor() {
    this.map = [], this.index = /* @__PURE__ */ new Map();
  }
  /**
   * Create an edit: a remove and/or add at a certain place.
   *
   * @param {number} index
   *   Index at which to apply the edit.
   * @param {number} remove
   *   Count of items to remove at the index.
   * @param {Array<Event>} add
   *   Items to add at the index.
   * @returns {undefined}
   *   Nothing.
   */
  add(t, n, r) {
    ow(this, t, n, r);
  }
  // To do: add this when moving to `micromark`.
  // /**
  //  * Create an edit: but insert `add` before existing additions.
  //  *
  //  * @param {number} index
  //  * @param {number} remove
  //  * @param {Array<Event>} add
  //  * @returns {undefined}
  //  */
  // addBefore(index, remove, add) {
  //   addImplementation(this, index, remove, add, true)
  // }
  /**
   * Done, change the events.
   *
   * @param {Array<Event>} events
   *   List of events to apply the edits to.
   * @returns {undefined}
   *   Nothing.
   */
  consume(t) {
    if (this.map.sort(function(o, a) {
      return o[0] - a[0];
    }), this.map.length === 0)
      return;
    let n = this.map.length;
    const r = [];
    for (; n > 0; )
      n -= 1, r.push(t.slice(this.map[n][0] + this.map[n][1]), this.map[n][2]), t.length = this.map[n][0];
    r.push(t.slice()), t.length = 0;
    let i = r.pop();
    for (; i; ) {
      for (const o of i)
        t.push(o);
      i = r.pop();
    }
    this.map.length = 0, this.index.clear();
  }
}
function ow(e, t, n, r) {
  if (n === 0 && r.length === 0)
    return;
  const i = e.index.get(t);
  if (i) {
    i[1] += n, i[2].push(...r);
    return;
  }
  const o = [t, n, r];
  e.map.push(o), e.index.set(t, o);
}
function aw(e, t) {
  let n = !1;
  const r = [];
  for (; t < e.length; ) {
    const i = e[t];
    if (n) {
      if (i[0] === "enter")
        i[1].type === "tableContent" && r.push(e[t + 1][1].type === "tableDelimiterMarker" ? "left" : "none");
      else if (i[1].type === "tableContent") {
        if (e[t - 1][1].type === "tableDelimiterMarker") {
          const o = r.length - 1;
          r[o] = r[o] === "left" ? "center" : "right";
        }
      } else if (i[1].type === "tableDelimiterRow")
        break;
    } else i[0] === "enter" && i[1].type === "tableDelimiterRow" && (n = !0);
    t += 1;
  }
  return r;
}
function sw() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: lw,
        resolveAll: uw
      }
    }
  };
}
function lw(e, t, n) {
  const r = this;
  let i = 0, o = 0, a;
  return s;
  function s(S) {
    let I = r.events.length - 1;
    for (; I > -1; ) {
      const {
        type: q
      } = r.events[I][1];
      if (q === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      q === "linePrefix")
        I--;
      else
        break;
    }
    const M = I > -1 ? r.events[I][1].type : null, B = M === "tableHead" || M === "tableRow" ? x : l;
    return B === x && r.parser.lazy[r.now().line] ? n(S) : B(S);
  }
  function l(S) {
    return e.enter("tableHead"), e.enter("tableRow"), u(S);
  }
  function u(S) {
    return S === 124 || (a = !0, o += 1), d(S);
  }
  function d(S) {
    return S === null ? n(S) : W(S) ? o > 1 ? (o = 0, r.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(S), e.exit("lineEnding"), p) : n(S) : ne(S) ? ae(e, d, "whitespace")(S) : (o += 1, a && (a = !1, i += 1), S === 124 ? (e.enter("tableCellDivider"), e.consume(S), e.exit("tableCellDivider"), a = !0, d) : (e.enter("data"), c(S)));
  }
  function c(S) {
    return S === null || S === 124 || pe(S) ? (e.exit("data"), d(S)) : (e.consume(S), S === 92 ? h : c);
  }
  function h(S) {
    return S === 92 || S === 124 ? (e.consume(S), c) : c(S);
  }
  function p(S) {
    return r.interrupt = !1, r.parser.lazy[r.now().line] ? n(S) : (e.enter("tableDelimiterRow"), a = !1, ne(S) ? ae(e, g, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(S) : g(S));
  }
  function g(S) {
    return S === 45 || S === 58 ? C(S) : S === 124 ? (a = !0, e.enter("tableCellDivider"), e.consume(S), e.exit("tableCellDivider"), y) : D(S);
  }
  function y(S) {
    return ne(S) ? ae(e, C, "whitespace")(S) : C(S);
  }
  function C(S) {
    return S === 58 ? (o += 1, a = !0, e.enter("tableDelimiterMarker"), e.consume(S), e.exit("tableDelimiterMarker"), v) : S === 45 ? (o += 1, v(S)) : S === null || W(S) ? E(S) : D(S);
  }
  function v(S) {
    return S === 45 ? (e.enter("tableDelimiterFiller"), _(S)) : D(S);
  }
  function _(S) {
    return S === 45 ? (e.consume(S), _) : S === 58 ? (a = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(S), e.exit("tableDelimiterMarker"), b) : (e.exit("tableDelimiterFiller"), b(S));
  }
  function b(S) {
    return ne(S) ? ae(e, E, "whitespace")(S) : E(S);
  }
  function E(S) {
    return S === 124 ? g(S) : S === null || W(S) ? !a || i !== o ? D(S) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(S)) : D(S);
  }
  function D(S) {
    return n(S);
  }
  function x(S) {
    return e.enter("tableRow"), N(S);
  }
  function N(S) {
    return S === 124 ? (e.enter("tableCellDivider"), e.consume(S), e.exit("tableCellDivider"), N) : S === null || W(S) ? (e.exit("tableRow"), t(S)) : ne(S) ? ae(e, N, "whitespace")(S) : (e.enter("data"), R(S));
  }
  function R(S) {
    return S === null || S === 124 || pe(S) ? (e.exit("data"), N(S)) : (e.consume(S), S === 92 ? F : R);
  }
  function F(S) {
    return S === 92 || S === 124 ? (e.consume(S), R) : R(S);
  }
}
function uw(e, t) {
  let n = -1, r = !0, i = 0, o = [0, 0, 0, 0], a = [0, 0, 0, 0], s = !1, l = 0, u, d, c;
  const h = new iw();
  for (; ++n < e.length; ) {
    const p = e[n], g = p[1];
    p[0] === "enter" ? g.type === "tableHead" ? (s = !1, l !== 0 && (Zs(h, t, l, u, d), d = void 0, l = 0), u = {
      type: "table",
      start: Object.assign({}, g.start),
      // Note: correct end is set later.
      end: Object.assign({}, g.end)
    }, h.add(n, 0, [["enter", u, t]])) : g.type === "tableRow" || g.type === "tableDelimiterRow" ? (r = !0, c = void 0, o = [0, 0, 0, 0], a = [0, n + 1, 0, 0], s && (s = !1, d = {
      type: "tableBody",
      start: Object.assign({}, g.start),
      // Note: correct end is set later.
      end: Object.assign({}, g.end)
    }, h.add(n, 0, [["enter", d, t]])), i = g.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : i && (g.type === "data" || g.type === "tableDelimiterMarker" || g.type === "tableDelimiterFiller") ? (r = !1, a[2] === 0 && (o[1] !== 0 && (a[0] = a[1], c = ti(h, t, o, i, void 0, c), o = [0, 0, 0, 0]), a[2] = n)) : g.type === "tableCellDivider" && (r ? r = !1 : (o[1] !== 0 && (a[0] = a[1], c = ti(h, t, o, i, void 0, c)), o = a, a = [o[1], n, 0, 0])) : g.type === "tableHead" ? (s = !0, l = n) : g.type === "tableRow" || g.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (a[0] = a[1], c = ti(h, t, o, i, n, c)) : a[1] !== 0 && (c = ti(h, t, a, i, n, c)), i = 0) : i && (g.type === "data" || g.type === "tableDelimiterMarker" || g.type === "tableDelimiterFiller") && (a[3] = n);
  }
  for (l !== 0 && Zs(h, t, l, u, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = aw(t.events, n));
  }
  return e;
}
function ti(e, t, n, r, i, o) {
  const a = r === 1 ? "tableHeader" : r === 2 ? "tableDelimiter" : "tableData", s = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, Pn(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = Pn(t.events, n[1]);
  if (o = {
    type: a,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const u = Pn(t.events, n[2]), d = Pn(t.events, n[3]), c = {
      type: s,
      start: Object.assign({}, u),
      end: Object.assign({}, d)
    };
    if (e.add(n[2], 0, [["enter", c, t]]), r !== 2) {
      const h = t.events[n[2]], p = t.events[n[3]];
      if (h[1].end = Object.assign({}, p[1].end), h[1].type = "chunkText", h[1].contentType = "text", n[3] > n[2] + 1) {
        const g = n[2] + 1, y = n[3] - n[2] - 1;
        e.add(g, y, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", c, t]]);
  }
  return i !== void 0 && (o.end = Object.assign({}, Pn(t.events, i)), e.add(i, 0, [["exit", o, t]]), o = void 0), o;
}
function Zs(e, t, n, r, i) {
  const o = [], a = Pn(t.events, n);
  i && (i.end = Object.assign({}, a), o.push(["exit", i, t])), r.end = Object.assign({}, a), o.push(["exit", r, t]), e.add(n + 1, 0, o);
}
function Pn(e, t) {
  const n = e[t], r = n[0] === "enter" ? "start" : "end";
  return n[1][r];
}
const cw = {
  name: "tasklistCheck",
  tokenize: pw
};
function dw() {
  return {
    text: {
      91: cw
    }
  };
}
function pw(e, t, n) {
  const r = this;
  return i;
  function i(l) {
    return (
      // Exit if there’s stuff before.
      r.previous !== null || // Exit if not in the first content that is the first child of a list
      // item.
      !r._gfmTasklistFirstContentOfListItem ? n(l) : (e.enter("taskListCheck"), e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), o)
    );
  }
  function o(l) {
    return pe(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), a) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), a) : n(l);
  }
  function a(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), s) : n(l);
  }
  function s(l) {
    return W(l) ? t(l) : ne(l) ? e.check({
      tokenize: hw
    }, t, n)(l) : n(l);
  }
}
function hw(e, t, n) {
  return ae(e, r, "whitespace");
  function r(i) {
    return i === null ? n(i) : t(i);
  }
}
function fw(e) {
  return Au([
    jx(),
    Yx(),
    rw(e),
    sw(),
    dw()
  ]);
}
const gw = {};
function mw(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || gw, r = t.data(), i = r.micromarkExtensions || (r.micromarkExtensions = []), o = r.fromMarkdownExtensions || (r.fromMarkdownExtensions = []), a = r.toMarkdownExtensions || (r.toMarkdownExtensions = []);
  i.push(fw(n)), o.push(Ox()), a.push(Lx(n));
}
const bw = {
  h1: (e) => /* @__PURE__ */ f("h1", { className: "mb-2 mt-4 text-[18px] font-semibold text-text first:mt-0", ...e }),
  h2: (e) => /* @__PURE__ */ f("h2", { className: "mb-2 mt-4 border-b border-border pb-1 text-[15px] font-semibold text-text first:mt-0", ...e }),
  h3: (e) => /* @__PURE__ */ f("h3", { className: "mb-1 mt-3 text-[13px] font-semibold text-text first:mt-0", ...e }),
  h4: (e) => /* @__PURE__ */ f("h4", { className: "mb-1 mt-3 text-[13px] font-medium text-text first:mt-0", ...e }),
  p: (e) => /* @__PURE__ */ f("p", { className: "my-2 leading-relaxed first:mt-0 last:mb-0", ...e }),
  ul: (e) => /* @__PURE__ */ f("ul", { className: "my-2 list-disc space-y-0.5 pl-5", ...e }),
  ol: (e) => /* @__PURE__ */ f("ol", { className: "my-2 list-decimal space-y-0.5 pl-5", ...e }),
  blockquote: (e) => /* @__PURE__ */ f("blockquote", { className: "my-2 border-l-2 border-border-strong pl-3 text-muted", ...e }),
  a: (e) => /* @__PURE__ */ f("a", { className: "text-accent underline hover:opacity-80", target: "_blank", rel: "noreferrer noopener", ...e }),
  hr: () => /* @__PURE__ */ f("hr", { className: "my-3 border-border" }),
  pre: (e) => /* @__PURE__ */ f("pre", { className: "my-2 overflow-x-auto rounded-md border border-border bg-bg p-3 font-mono text-[12px] leading-relaxed", ...e }),
  code: ({ className: e, children: t, ...n }) => /* @__PURE__ */ f("code", { className: e ? `font-mono ${e}` : "rounded bg-bg-hover px-1 py-0.5 font-mono text-[12px]", ...n, children: t }),
  table: (e) => /* @__PURE__ */ f("div", { className: "my-2 overflow-x-auto", children: /* @__PURE__ */ f("table", { className: "w-full border-collapse text-[12px]", ...e }) }),
  th: (e) => /* @__PURE__ */ f("th", { className: "border border-border bg-bg-hover px-2 py-1 text-left font-medium", ...e }),
  td: (e) => /* @__PURE__ */ f("td", { className: "border border-border px-2 py-1 align-top", ...e })
};
function yw(e) {
  const t = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(e);
  return t ? { meta: t[1].split(/\r?\n/).filter((r) => r.trim()).map((r) => {
    const i = r.indexOf(":");
    return i < 0 ? ["", r.trim()] : [r.slice(0, i).trim(), r.slice(i + 1).trim()];
  }), body: e.slice(t[0].length) } : { meta: [], body: e };
}
function nr({ content: e }) {
  const { meta: t, body: n } = yw(e);
  return /* @__PURE__ */ A("div", { className: "break-words", "data-testid": "markdown", children: [
    t.length > 0 && /* @__PURE__ */ f("dl", { className: "mb-3 grid grid-cols-[max-content_1fr] gap-x-3 gap-y-0.5 rounded-md border border-border bg-bg px-3 py-2 text-[11px]", "data-testid": "markdown-frontmatter", children: t.map(([r, i], o) => /* @__PURE__ */ A("div", { className: "contents", children: [
      /* @__PURE__ */ f("dt", { className: "text-muted", children: r }),
      /* @__PURE__ */ f("dd", { className: "text-text", children: i || "-" })
    ] }, o)) }),
    /* @__PURE__ */ f(Hb, { remarkPlugins: [mw], components: bw, children: n })
  ] });
}
const xw = {
  "pages.aidlc.dagView.approve": "Approve",
  "pages.aidlc.dagView.deny": "Deny",
  "pages.aidlc.dagView.no_tasks_to_visualize": "No tasks to visualize",
  "pages.aidlc.phasedView.cancelled": "Cancelled",
  "pages.aidlc.phasedView.done": "Done",
  "pages.aidlc.phasedView.failed": "Failed",
  "pages.aidlc.phasedView.in_progress": "In progress",
  "pages.aidlc.phasedView.none": "None",
  "pages.aidlc.phasedView.skipped": "Skipped",
  "pages.aidlc.phasedView.task": "Task",
  "pages.aidlc.phasedView.to_do": "To do",
  "apps.board.title": "Timeline",
  "apps.board.no_stories": "No stories yet. Click New story to start one.",
  "apps.board.no_projects_configured": 'No project added yet. Click "Open settings", then add the folder of a project that has a beads database (a .beads folder).',
  "apps.board.mark_reviewed_done": "Approve → Done",
  "apps.board.request_changes": "Request changes",
  "apps.board.loop_to_implementation": "Loop to Implementation (quick fix)",
  "apps.board.loop_to_planning": "Loop to Planning (re-scope)",
  "apps.board.needs_human_recommendation_pending": "Pick a path: quick fix or re-plan",
  "apps.board.dag_review_node": "Review (human)",
  "apps.board.dag_loop_edge_label": "if changes requested",
  "apps.board.status_running": "Running",
  "apps.board.timeline_title": "Timeline",
  "apps.board.no_history_yet": "No history yet",
  "apps.board.description_title": "Spec",
  "apps.board.no_description": "No spec written yet",
  "apps.board.spec_why_label": "WHY",
  "apps.board.spec_what_label": "WHAT (Acceptance Criteria)",
  "apps.board.comments_title": "Comments ({{count}})",
  "apps.board.comment_write": "Write",
  "apps.board.comment_preview": "Preview",
  "apps.board.comment_placeholder": "Write a comment… Markdown supported.",
  "apps.board.comment_nothing_to_preview": "Nothing to preview yet",
  "apps.board.comment_submit": "Comment",
  "apps.board.task_count_one": "{{count}} task",
  "apps.board.task_count_other": "{{count}} tasks",
  "apps.board.view_dag": "DAG",
  "apps.board.no_log_yet": "No log yet",
  "apps.board.open_questions_title": "Open Questions",
  "apps.board.open_questions_hint": "Answer below, then submit - no need to write a full comment.",
  "apps.board.open_questions_answer_placeholder": "Your answer…",
  "apps.board.open_questions_submit": "Submit Answers",
  "apps.board.open_questions_skip_note": "Leave blank to skip a question.",
  "apps.board.edit_cancel": "Cancel",
  "apps.board.edit_save": "Save",
  "apps.board.comment_edit_hint": "Saved as a new comment — beads comments can't be changed in place, so the original stays below for history.",
  "apps.board.comment_edit_marker": `_(edited)_

{{text}}`,
  "apps.board.priority_short": "P{{priority}}",
  "apps.board.needs_human_open_questions": "Answer needed",
  "apps.board.needs_human_gate_failed": "Needs attention",
  "apps.board.needs_human_manual_review": "Ready for your review",
  "apps.board.mr_url_placeholder": "MR/PR URL…",
  "apps.board.zoom_week": "Week",
  "apps.board.zoom_quarter": "Quarter",
  "apps.board.schedule_story": "Schedule",
  "apps.board.attempt_try": "Try {{n}}",
  "apps.board.settings": "Workspaces",
  "apps.board.open_settings": "Open settings",
  "apps.board.project_settings_title": "Workspaces",
  "apps.board.project_settings_intro": "Projects configured for this timeline. A beads project reads specs from a local directory; a Jira project syncs from a Jira project using credentials configured elsewhere in Settings.",
  "apps.board.no_projects_in_settings": "No workspaces yet. Add one below.",
  "apps.board.add_project": "Add a project",
  "apps.board.project_path_label": "Path",
  "apps.board.project_path_placeholder": "/path/to/project",
  "apps.board.project_type_label": "Type",
  "apps.board.project_type_beads": "Beads",
  "apps.board.project_type_jira": "Jira",
  "apps.board.jira_host_label": "Jira host",
  "apps.board.jira_host_placeholder": "yourteam.atlassian.net",
  "apps.board.jira_project_key_label": "Jira project key",
  "apps.board.jira_project_key_placeholder": "ABC",
  "apps.board.advanced_settings": "Advanced",
  "apps.board.story_points_field_label": "Story points field",
  "apps.board.story_points_field_placeholder": "customfield_10016",
  "apps.board.dependency_link_type_label": "Dependency link type",
  "apps.board.dependency_link_type_placeholder": "Blocks",
  "apps.board.add_project_submit": "Add project",
  "apps.board.edit_project": "Edit project",
  "apps.board.remove_project": "Remove project",
  "apps.board.settings_save_failed": "Could not save project settings.",
  "apps.board.settings_close": "Close",
  "apps.board.sync": "Sync",
  "apps.board.sync_tooltip": "Refresh from the server — useful for a Jira-backed project someone edited directly in Jira.",
  "apps.board.sync_failed": "Could not refresh",
  "pages.aidlc.dagView.approval_gate": "Approval gate ahead",
  "pages.aidlc.dagView.cancelling": "Cancelling",
  "pages.aidlc.dagView.done": "Done",
  "pages.aidlc.dagView.needs_approval": "Needs Approval",
  "pages.aidlc.dagView.paused": "Paused",
  "pages.aidlc.dagView.pausing": "Pausing",
  "pages.aidlc.dagView.pending": "Pending",
  "pages.aidlc.dagView.reviewing": "Reviewing",
  "pages.aidlc.dagView.running": "Running",
  "apps.board.close": "Close",
  "apps.board.new_story": "New story",
  "apps.board.new_story_text_placeholder": "A Jira key (PROJ-123), or describe the story: what you want and why.",
  "apps.board.new_story_repo_placeholder": "A local path or a clone URL, e.g. ~/work/xplore/crew-rocket",
  "apps.board.new_story_start": "Start planning",
  "apps.board.play": "Play",
  "apps.board.pause": "Pause",
  "apps.board.chats": "Chats",
  "apps.board.chat_new": "Start a chat about this story",
  "apps.board.chat_with": "Chat with {{agent}}",
  "apps.board.chat_previous": "Chats for this story",
  "apps.board.chat_none": "No chats yet.",
  "apps.board.chat_unsupported": "This KiroCrew cannot start a chat from an app yet.",
  "apps.board.learning_title": "Learning",
  "apps.board.learning_intro": "Lessons the crew proposes after a retro or a review. Approve one to save it as a lesson; reject it to close it.",
  "apps.board.learning_none": "No proposals waiting.",
  "apps.board.learning_approve": "Approve",
  "apps.board.learning_reject": "Reject",
  "apps.board.new_story_what": "What should the crew build?",
  "apps.board.new_story_project": "Workspace",
  "apps.board.new_story_other_repo": "Another repository...",
  "apps.board.projects_intro": "A workspace is the repository the crew works in. A story can only read and change its own workspace. Add the ones you use here, then switch between them at the top.",
  "apps.board.project_name_placeholder": "Name, e.g. crew-rocket",
  "apps.board.project_repo_placeholder": "Repository: a local path or a clone URL",
  "apps.board.workspace": "Workspace",
  "apps.board.all_workspaces": "All workspaces",
  "apps.board.today": "Today",
  "apps.board.resize_stories": "Drag to resize the story column",
  "apps.board.log_search": "Filter log…",
  "apps.board.log_whole_story": "Whole story",
  "apps.board.log_follow": "Follow",
  "apps.board.log_copy": "Copy shown lines",
  "apps.board.log_filtered_out": "Nothing at the selected levels",
  "apps.board.view_logs": "Logs",
  "apps.board.log_for_step": "Log: {{step}}",
  "apps.board.log_pick_a_node": "Click a step in the graph to see its log",
  "apps.board.status_paused": "Paused",
  "apps.board.status_not_started": "Not started",
  "apps.board.status_done": "Done",
  "apps.board.legend_title": "Status",
  "apps.board.drag_dates": "{{start}} → {{end}} ({{days}} days)",
  "apps.board.resize_panes": "Drag to resize the graph and the log",
  "apps.board.chat_normal": "Chat normally (your usual assistant)",
  "apps.board.chat_crew": "Or with one of the crew",
  "apps.board.plan_docs_title": "Plan documents ({{docs}}) and agent notes ({{notes}})",
  "apps.board.agent_notes_title": "Decisions the agents logged on {{epic}}",
  "apps.board.restart": "Restart from…",
  "apps.board.restart_pause_first": "Pause the pipeline first.",
  "apps.board.restart_planning_hint": "Plan again from discover, using your answers and notes",
  "apps.board.restart_implementation_hint": "Skip planning: redo the approval check and build",
  "apps.board.try_all": "All tries",
  "apps.board.stage_all": "All stages"
}, el = xw;
function P(e, t) {
  let n = el[e];
  return n === void 0 && typeof (t == null ? void 0 : t.count) == "number" && (n = el[`${e}_${t.count === 1 ? "one" : "other"}`]), n = n ?? e, t ? n.replace(/\{\{\s*(\w+)\s*\}\}/g, (r, i) => i in t ? String(t[i]) : "") : n;
}
const tl = {
  pending: "var(--muted)",
  in_progress: "var(--accent)",
  reviewing: "var(--accent)",
  passed: "var(--ok)",
  failed: "var(--danger)",
  skipped: "var(--muted)",
  cancelled: "var(--muted)",
  cancelling: "var(--accent)",
  paused: "var(--info)",
  pausing: "var(--accent)",
  blocked: "var(--warn)",
  gated: "var(--muted)"
}, An = ({ color: e }) => /* @__PURE__ */ f("span", { className: "inline-block w-2 h-2 rounded-full", style: { backgroundColor: e } }), lo = {
  pending: { color: "var(--muted)", get label() {
    return /* @__PURE__ */ A(Le, { children: [
      /* @__PURE__ */ f(An, { color: "var(--muted)" }),
      " ",
      this.text
    ] });
  }, get text() {
    return P("pages.aidlc.dagView.pending");
  }, key: "pending" },
  in_progress: { color: "var(--accent)", get label() {
    return /* @__PURE__ */ A(Le, { children: [
      /* @__PURE__ */ f(An, { color: "var(--accent)" }),
      " ",
      this.text
    ] });
  }, get text() {
    return P("pages.aidlc.dagView.running");
  }, key: "in_progress" },
  reviewing: { color: "var(--accent)", get label() {
    return /* @__PURE__ */ A(Le, { children: [
      /* @__PURE__ */ f(An, { color: "var(--accent)" }),
      " ",
      this.text
    ] });
  }, get text() {
    return P("pages.aidlc.dagView.reviewing");
  }, key: "reviewing" },
  passed: { color: "var(--ok)", get label() {
    return /* @__PURE__ */ A(Le, { children: [
      /* @__PURE__ */ f(An, { color: "var(--ok)" }),
      " ",
      this.text
    ] });
  }, get text() {
    return P("pages.aidlc.dagView.done");
  }, key: "passed" },
  failed: { color: "var(--danger)", get label() {
    return /* @__PURE__ */ A(Le, { children: [
      /* @__PURE__ */ f(An, { color: "var(--danger)" }),
      " ",
      this.text
    ] });
  }, get text() {
    return P("pages.aidlc.phasedView.failed");
  }, key: "failed" },
  skipped: { color: "var(--muted)", get label() {
    return /* @__PURE__ */ A(Le, { children: [
      /* @__PURE__ */ f($c, { className: "lucide-inline" }),
      " ",
      this.text
    ] });
  }, get text() {
    return P("pages.aidlc.phasedView.skipped");
  }, key: "skipped" },
  cancelled: { color: "var(--muted)", get label() {
    return /* @__PURE__ */ A(Le, { children: [
      /* @__PURE__ */ f(jc, { className: "lucide-inline" }),
      " ",
      this.text
    ] });
  }, get text() {
    return P("pages.aidlc.phasedView.cancelled");
  }, key: "cancelled" },
  cancelling: { color: "var(--accent)", get label() {
    return /* @__PURE__ */ A(Le, { children: [
      /* @__PURE__ */ f(Oa, { className: "lucide-inline" }),
      " ",
      this.text
    ] });
  }, get text() {
    return P("pages.aidlc.dagView.cancelling");
  }, key: "cancelling" },
  paused: { color: "var(--info)", get label() {
    return /* @__PURE__ */ A(Le, { children: [
      /* @__PURE__ */ f(Rl, { className: "lucide-inline" }),
      " ",
      this.text
    ] });
  }, get text() {
    return P("pages.aidlc.dagView.paused");
  }, key: "paused" },
  pausing: { color: "var(--accent)", get label() {
    return /* @__PURE__ */ A(Le, { children: [
      /* @__PURE__ */ f(Oa, { className: "lucide-inline" }),
      " ",
      this.text
    ] });
  }, get text() {
    return P("pages.aidlc.dagView.pausing");
  }, key: "pausing" },
  blocked: { color: "var(--warn)", get label() {
    return /* @__PURE__ */ A(Le, { children: [
      /* @__PURE__ */ f(An, { color: "var(--warn)" }),
      " ",
      this.text
    ] });
  }, get text() {
    return P("pages.aidlc.dagView.needs_approval");
  }, key: "blocked" },
  gated: { color: "var(--muted)", get label() {
    return /* @__PURE__ */ A(Le, { children: [
      /* @__PURE__ */ f(Fc, { className: "lucide-inline" }),
      " ",
      this.text
    ] });
  }, get text() {
    return P("pages.aidlc.dagView.approval_gate");
  }, key: "gated" }
}, ww = {
  fix: { fill: "var(--muted)", stroke: "var(--muted)", icon: /* @__PURE__ */ f(Pl, { size: 16 }) },
  checkpoint: { fill: "var(--muted)", stroke: "var(--muted)", icon: /* @__PURE__ */ f(Mc, { size: 16 }) }
}, vw = 0.08, Ue = 180, Tt = 56, Tn = 60, nl = 40, ni = 40, rl = Tt + 4, il = 24;
function kw(e, t) {
  return t != null && t[Number(e.id)] && e.status === "in_progress" ? "blocked" : e.requires_approval && e.status === "pending" ? "gated" : e.status;
}
function Cw({ nodes: e, edges: t, onNodeClick: n, selectedId: r, pendingEditIds: i, approvalMap: o, onApprove: a, loopAnnotations: s }) {
  const l = ee(() => {
    if (!e.length) return { positioned: [], width: 0, height: 0 };
    const c = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
    e.forEach((b) => {
      c.set(b.id, []), h.set(b.id, 0);
    }), t.forEach((b) => {
      var E;
      (E = c.get(b.from)) == null || E.push(b.to), h.set(b.to, (h.get(b.to) || 0) + 1);
    });
    const p = [];
    let g = e.filter((b) => (h.get(b.id) || 0) === 0).map((b) => b.id);
    for (; g.length; ) {
      p.push(g);
      const b = [];
      for (const E of g)
        for (const D of c.get(E) || [])
          h.set(D, (h.get(D) || 0) - 1), h.get(D) === 0 && b.push(D);
      g = b;
    }
    const y = /* @__PURE__ */ new Map(), C = p.reduce((b, E) => Math.max(b, E.length), 0);
    p.forEach((b, E) => {
      const D = b.length * Ue + (b.length - 1) * Tn, x = ni + (C * (Ue + Tn) - Tn - D) / 2;
      b.forEach((N, R) => y.set(N, { x: x + R * (Ue + Tn), y: ni + E * (Tt + nl) }));
    });
    const v = e.map((b) => ({ ...b, ...y.get(b.id) })), _ = C * (Ue + Tn) - Tn + ni * 2;
    return { positioned: v, width: _, height: p.length * (Tt + nl) + ni };
  }, [e, t]);
  if (!e.length) return /* @__PURE__ */ f("div", { className: "text-[13px] text-center py-8", style: { color: "var(--muted)" }, children: P("pages.aidlc.dagView.no_tasks_to_visualize") });
  const u = 56, d = l.width + (s != null && s.length ? u + 70 : 0);
  return /* @__PURE__ */ A("div", { className: "min-w-0", children: [
    /* @__PURE__ */ f("div", { className: "overflow-auto rounded-lg", style: { maxHeight: "max(480px, calc(100vh - 320px))", border: "1px solid var(--border)", background: "var(--bg-elevated)" }, children: /* @__PURE__ */ A("svg", { width: d, height: l.height, children: [
      /* @__PURE__ */ A("defs", { children: [
        /* @__PURE__ */ f("marker", { id: "arrow", viewBox: "0 0 10 7", refX: "10", refY: "3.5", markerWidth: "8", markerHeight: "6", orient: "auto-start-reverse", children: /* @__PURE__ */ f("polygon", { points: "0 0, 10 3.5, 0 7", fill: "var(--muted)" }) }),
        /* @__PURE__ */ A("linearGradient", { id: "arcGrad", x1: "0%", y1: "0%", x2: "100%", y2: "0%", children: [
          /* @__PURE__ */ f("stop", { offset: "0%", stopColor: "var(--accent)", stopOpacity: 0.2 }),
          /* @__PURE__ */ f("stop", { offset: "0%", stopColor: "var(--accent)", stopOpacity: 1, children: /* @__PURE__ */ f("animate", { attributeName: "offset", values: "0;0.6;1;0", dur: "2s", repeatCount: "indefinite" }) }),
          /* @__PURE__ */ f("stop", { offset: "0.2%", stopColor: "var(--accent)", stopOpacity: 1, children: /* @__PURE__ */ f("animate", { attributeName: "offset", values: "0.2;0.8;1;0.2", dur: "2s", repeatCount: "indefinite" }) }),
          /* @__PURE__ */ f("stop", { offset: "100%", stopColor: "var(--accent)", stopOpacity: 0.2 })
        ] })
      ] }),
      t.map((c, h) => {
        const p = l.positioned.find((R) => R.id === c.from), g = l.positioned.find((R) => R.id === c.to);
        if (!p || !g) return null;
        const y = p.x + Ue / 2, C = p.y + Tt, v = g.x + Ue / 2, _ = g.y, b = C + (_ - C) * 0.4, E = C + (_ - C) * 0.6, D = `M${y},${C} C${y},${b} ${v},${E} ${v},${_}`, x = g.status === "in_progress" || g.status === "reviewing", N = c.style === "loop";
        return /* @__PURE__ */ A("g", { children: [
          /* @__PURE__ */ f(
            "path",
            {
              d: D,
              fill: "none",
              stroke: N ? "var(--warn)" : tl[p.status] || "var(--muted)",
              strokeWidth: 1.5,
              strokeDasharray: N ? "2 3" : "4 3",
              markerEnd: "url(#arrow)",
              opacity: N ? 0.65 : 0.5
            }
          ),
          N && c.label && /* @__PURE__ */ f("text", { x: (y + v) / 2 + 6, y: (C + _) / 2, fontSize: 9, fill: "var(--warn)", fontWeight: 600, children: c.label }),
          x && /* @__PURE__ */ A(Le, { children: [
            /* @__PURE__ */ f("circle", { r: 3, fill: "var(--accent)", children: /* @__PURE__ */ f("animateMotion", { dur: "1.5s", repeatCount: "indefinite", path: D }) }),
            /* @__PURE__ */ f("circle", { r: 3, fill: "var(--accent)", opacity: 0.4, children: /* @__PURE__ */ f("animateMotion", { dur: "1.5s", begin: "0.5s", repeatCount: "indefinite", path: D }) })
          ] })
        ] }, h);
      }),
      s == null ? void 0 : s.map((c, h) => {
        const p = l.positioned.find((D) => D.id === c.from), g = l.positioned.find((D) => D.id === c.to);
        if (!p || !g) return null;
        const y = p.x + Ue, C = p.y + Tt / 2, v = g.x + Ue, _ = g.y + Tt / 2, b = Math.max(y, v) + u, E = `M${y},${C} C${b},${C} ${b},${_} ${v},${_}`;
        return /* @__PURE__ */ A("g", { children: [
          /* @__PURE__ */ f("path", { d: E, fill: "none", stroke: "var(--warn)", strokeWidth: 1.5, strokeDasharray: "2 3", markerEnd: "url(#arrow)", opacity: 0.75 }),
          c.label && /* @__PURE__ */ f("text", { x: b + 6, y: (C + _) / 2, fontSize: 9, fill: "var(--warn)", fontWeight: 600, children: c.label })
        ] }, `loop-${h}`);
      }),
      l.positioned.map((c) => {
        var x, N;
        const h = ww[c.task_type || ""], p = kw(c, o), g = p === "blocked", y = (h == null ? void 0 : h.stroke) || tl[p] || "var(--muted)", C = (h == null ? void 0 : h.fill) || "var(--card)", v = h ? vw : 1, _ = h == null ? void 0 : h.icon, b = ((x = lo[p]) == null ? void 0 : x.color) || "var(--muted)", E = c.id === r, D = i == null ? void 0 : i.has(c.id);
        return /* @__PURE__ */ A("g", { className: "cursor-pointer", onClick: () => n(c.id), children: [
          E && /* @__PURE__ */ f(
            "rect",
            {
              x: c.x - 3,
              y: c.y - 3,
              width: Ue + 6,
              height: Tt + 6,
              rx: 10,
              fill: "none",
              stroke: "var(--accent)",
              strokeWidth: 2,
              strokeDasharray: "6 3",
              opacity: 0.7
            }
          ),
          g && /* @__PURE__ */ f(
            "rect",
            {
              x: c.x - 4,
              y: c.y - 4,
              width: Ue + 8,
              height: (a ? rl + il : Tt) + 8,
              rx: 12,
              fill: "none",
              stroke: "var(--warn)",
              strokeWidth: 3,
              children: /* @__PURE__ */ f("animate", { attributeName: "opacity", values: "0.8;0.3;0.8", dur: "1.5s", repeatCount: "indefinite" })
            }
          ),
          /* @__PURE__ */ f(
            "rect",
            {
              x: c.x,
              y: c.y,
              width: Ue,
              height: Tt,
              rx: 8,
              fill: C,
              fillOpacity: v,
              stroke: p === "in_progress" ? "url(#arcGrad)" : y,
              strokeWidth: p === "in_progress" ? 2.5 : 2
            }
          ),
          _ ? /* @__PURE__ */ f("foreignObject", { x: c.x + 6, y: c.y + 6, width: 20, height: 20, children: /* @__PURE__ */ f("div", { children: _ }) }) : /* @__PURE__ */ f("circle", { cx: c.x + 14, cy: c.y + 16, r: 4, fill: b }),
          /* @__PURE__ */ f("text", { x: c.x + (_ ? 30 : 24), y: c.y + 19, fontSize: 10, fill: y, fontWeight: "600", children: ((N = lo[p]) == null ? void 0 : N.text) ?? c.status.replace("_", " ") }),
          /* @__PURE__ */ f("foreignObject", { x: c.x + 8, y: c.y + 28, width: Ue - 16, height: 24, children: /* @__PURE__ */ f("div", { style: { fontSize: 12, fontWeight: 500, color: "var(--text-strong)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: c.title }) }),
          D && /* @__PURE__ */ f("circle", { cx: c.x + Ue - 8, cy: c.y + 8, r: 5, fill: "var(--warn)", stroke: "var(--card)", strokeWidth: 1.5 }),
          g && a && /* @__PURE__ */ f("foreignObject", { x: c.x, y: c.y + rl, width: Ue, height: il, children: /* @__PURE__ */ A("div", { style: { display: "flex", gap: 4, justifyContent: "center" }, children: [
            /* @__PURE__ */ A("button", { onClick: (R) => {
              R.stopPropagation(), a(Number(c.id), "approve");
            }, style: { padding: "2px 10px", fontSize: 10, fontWeight: 600, background: "var(--ok)", color: "var(--ok-fg)", border: "none", borderRadius: 4, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 2 }, children: [
              /* @__PURE__ */ f(Cn, { size: 10 }),
              " ",
              P("pages.aidlc.dagView.approve")
            ] }),
            /* @__PURE__ */ A("button", { onClick: (R) => {
              R.stopPropagation(), a(Number(c.id), "reject");
            }, style: { padding: "2px 10px", fontSize: 10, fontWeight: 600, background: "var(--danger)", color: "var(--danger-fg)", border: "none", borderRadius: 4, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 2 }, children: [
              /* @__PURE__ */ f(Wn, { size: 10 }),
              " ",
              P("pages.aidlc.dagView.deny")
            ] })
          ] }) })
        ] }, c.id);
      })
    ] }) }),
    /* @__PURE__ */ f("div", { className: "flex gap-4 mt-2 px-2 flex-wrap", style: { fontSize: 11, color: "var(--muted)" }, children: Object.values(lo).map((c) => /* @__PURE__ */ f("span", { children: c.label }, c.key)) })
  ] });
}
function _c({ story: e, size: t = 14 }) {
  var s;
  const n = tt(), r = ((s = e.current_run) == null ? void 0 : s.status) === "running", i = e.phase === "done", o = Ke({
    mutationFn: () => r ? ke.pause(e.id) : ke.run(e.id),
    onSettled: () => {
      n.invalidateQueries({ queryKey: ["board", "stories"] }), n.invalidateQueries({ queryKey: ["board", "history", e.id] }), n.invalidateQueries({ queryKey: ["board", "detail", e.id] });
    }
  });
  if (i) return null;
  const a = P(r ? "apps.board.pause" : "apps.board.play");
  return /* @__PURE__ */ f(
    "button",
    {
      type: "button",
      onClick: (l) => {
        l.stopPropagation(), o.mutate();
      },
      disabled: o.isPending,
      title: o.error ? String(o.error) : a,
      "aria-label": a,
      className: `shrink-0 cursor-pointer rounded-md p-1 hover:bg-bg-hover disabled:opacity-50 ${o.error ? "text-danger" : r ? "text-accent" : "text-muted hover:text-text"}`,
      "data-testid": `board-play-pause-${e.id}`,
      children: o.isPending ? /* @__PURE__ */ f(Si, { size: t, className: "animate-spin" }) : r ? /* @__PURE__ */ f(Rl, { size: t }) : /* @__PURE__ */ f(Bc, { size: t })
    }
  );
}
const ol = "default", Sw = ["meowth", "jessie", "james"];
function _w({ storyId: e, title: t, chats: n }) {
  var d;
  const r = (d = ai.useChatLauncher) == null ? void 0 : d.call(ai), i = tt(), [o, a] = U(!1), [s, l] = U(""), u = Ke({
    mutationFn: async (c) => {
      if (!(r != null && r.createChat)) throw new Error(P("apps.board.chat_unsupported"));
      const h = `team-rocket-${e.toLowerCase().replace(/[^a-z0-9._-]/g, "-")}-${Date.now().toString(36)}`, p = `${e}: ${t}`.slice(0, 100), g = await r.createChat({ slotKey: h, agent: c, title: p });
      await ke.recordChat(e, { slot_key: g, agent: c, title: `${c === ol ? "chat" : c} - ${p}` }), r.openChat({ slotKey: g });
    },
    onError: (c) => l(String(c instanceof Error ? c.message : c)),
    onSuccess: () => {
      l(""), a(!1), i.invalidateQueries({ queryKey: ["board", "detail", e] });
    }
  });
  return /* @__PURE__ */ A("div", { className: "relative", children: [
    /* @__PURE__ */ A(
      "button",
      {
        type: "button",
        onClick: () => a((c) => !c),
        className: "flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-[12px] text-text hover:bg-bg-hover",
        "data-testid": "board-story-chats",
        children: [
          /* @__PURE__ */ f(qc, { size: 13 }),
          " ",
          P("apps.board.chats"),
          " ",
          n.length > 0 && /* @__PURE__ */ A("span", { className: "text-muted", children: [
            "(",
            n.length,
            ")"
          ] }),
          " ",
          /* @__PURE__ */ f(on, { size: 12 })
        ]
      }
    ),
    o && /* @__PURE__ */ A("div", { className: "absolute right-0 top-full z-40 mt-1 flex w-[280px] flex-col gap-1 rounded-lg border border-border bg-bg-elevated p-2 shadow-lg", children: [
      /* @__PURE__ */ f("div", { className: "px-1 text-[11px] font-medium text-muted", children: P("apps.board.chat_new") }),
      /* @__PURE__ */ f(
        "button",
        {
          type: "button",
          disabled: u.isPending,
          onClick: () => u.mutate(ol),
          className: "cursor-pointer rounded-md px-2 py-1 text-left text-[12px] text-text hover:bg-bg-hover disabled:opacity-50",
          "data-testid": "board-chat-new-normal",
          children: P("apps.board.chat_normal")
        }
      ),
      /* @__PURE__ */ f("div", { className: "px-1 pt-1 text-[11px] font-medium text-muted", children: P("apps.board.chat_crew") }),
      Sw.map((c) => /* @__PURE__ */ f(
        "button",
        {
          type: "button",
          disabled: u.isPending,
          onClick: () => u.mutate(c),
          className: "cursor-pointer rounded-md px-2 py-1 text-left text-[12px] text-text hover:bg-bg-hover disabled:opacity-50",
          "data-testid": `board-chat-new-${c}`,
          children: P("apps.board.chat_with", { agent: c })
        },
        c
      )),
      /* @__PURE__ */ f("div", { className: "mt-1 border-t border-border px-1 pt-1 text-[11px] font-medium text-muted", children: P("apps.board.chat_previous") }),
      n.length === 0 && /* @__PURE__ */ f("div", { className: "px-2 py-1 text-[12px] text-muted", children: P("apps.board.chat_none") }),
      [...n].reverse().map((c) => /* @__PURE__ */ f(
        "button",
        {
          type: "button",
          onClick: () => {
            r == null || r.openChat({ slotKey: c.slot_key }), a(!1);
          },
          className: "cursor-pointer truncate rounded-md px-2 py-1 text-left text-[12px] text-text hover:bg-bg-hover",
          title: c.title,
          children: c.title
        },
        c.slot_key
      )),
      s && /* @__PURE__ */ f(Ot, { message: s })
    ] })
  ] });
}
const Ew = /^#{0,3}\s*OPEN QUESTIONS\b[^\n]*$/im;
function Dw(e) {
  const t = e.match(Ew);
  if (!t || t.index === void 0) return [];
  let n = e.slice(t.index + t[0].length);
  const r = n.match(/\n\s*-{3,}\s*\n/);
  return r && r.index !== void 0 && (n = n.slice(0, r.index)), n.split(/\n(?=\d+\.\s)/).map((i) => i.trim()).filter((i) => /^\d+\.\s/.test(i)).map((i) => {
    const o = i.match(/^(\d+)\.\s*([\s\S]*)$/);
    return { number: o ? parseInt(o[1], 10) : 0, text: o ? o[2].trim() : i };
  });
}
function Nw(e) {
  if (!e.length) return null;
  const t = e[e.length - 1], n = Dw(t.text);
  return n.length ? n : null;
}
function Aw(e, t) {
  const n = ["Answers to the open questions:", ""];
  for (const r of e) {
    const i = (t[r.number] ?? "").trim();
    i && n.push(`${r.number}. ${i}`);
  }
  return n.join(`
`);
}
const Tw = /^#{0,3}\s*WHY\b\s*:?\s*/im, Iw = /^#{0,3}\s*WHAT\b[^\n]*/im;
function Pw(e) {
  const t = e ?? "", n = Tw.exec(t);
  if (!n) return { why: t.trim(), what: "" };
  const r = t.slice(n.index + n[0].length), i = Iw.exec(r);
  if (!i) return { why: r.trim(), what: "" };
  const o = r.slice(0, i.index).trim(), a = r.slice(i.index + i[0].length).trim();
  return { why: o, what: a };
}
function Rw({ why: e, what: t }) {
  const n = e.trim(), r = t.trim();
  return r ? n ? `WHY: ${n}

WHAT (acceptance criteria):
${r}` : `WHAT (acceptance criteria):
${r}` : n;
}
const Ec = ["debug", "info", "warn", "error"], ri = {
  debug: { text: "text-muted", edge: "border-l-border", row: "", chipOn: "border-border-strong text-text bg-bg-hover" },
  info: { text: "text-accent", edge: "border-l-accent", row: "", chipOn: "border-accent text-accent bg-accent/10" },
  warn: { text: "text-warn", edge: "border-l-warn", row: "bg-warn/5", chipOn: "border-warn text-warn bg-warn/10" },
  error: { text: "text-danger", edge: "border-l-danger", row: "bg-danger/10", chipOn: "border-danger text-danger bg-danger/10" }
}, ii = (e) => Ec.includes(e) ? e : "info";
function zw(e) {
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "" : t.toLocaleTimeString([], { hour12: !1 });
}
function Ow({ story: e, step: t, iteration: n, running: r, showTry: i = !1 }) {
  var D;
  const [o, a] = U({ debug: !1, info: !0, warn: !0, error: !0 }), [s, l] = U(""), [u, d] = U(!1), [c, h] = U(!0), p = le(null), g = u ? "" : t, y = lt({
    queryKey: ["board", "logs", e, g, u ? null : n],
    queryFn: () => ke.logs(e, g, u ? null : n),
    refetchInterval: r ? 2e3 : !1
  }), C = ((D = y.data) == null ? void 0 : D.entries) ?? [], v = ee(() => {
    const x = { debug: 0, info: 0, warn: 0, error: 0 };
    for (const N of C) x[ii(N.level)]++;
    return x;
  }, [C]), _ = s.trim().toLowerCase(), b = ee(
    () => C.filter((x) => o[ii(x.level)] && (!_ || x.msg.toLowerCase().includes(_) || x.step.toLowerCase().includes(_))),
    [C, o, _]
  );
  oe(() => {
    const x = p.current;
    c && x && (x.scrollTop = x.scrollHeight);
  }, [b.length, c]);
  const E = () => {
    var N;
    const x = b.map((R) => `${R.at} ${ii(R.level).toUpperCase().padEnd(5)} ${R.step ? `[${R.step}] ` : ""}${R.msg}`).join(`
`);
    (N = navigator.clipboard) == null || N.writeText(x);
  };
  return /* @__PURE__ */ A("div", { className: "flex flex-col gap-2", "data-testid": "board-log-viewer", children: [
    /* @__PURE__ */ A("div", { className: "flex flex-wrap items-center gap-1.5", children: [
      Ec.map((x) => /* @__PURE__ */ A(
        "button",
        {
          type: "button",
          onClick: () => a((N) => ({ ...N, [x]: !N[x] })),
          "aria-pressed": o[x],
          className: `cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase transition-colors ${o[x] ? ri[x].chipOn : "border-border text-muted opacity-60 hover:opacity-100"}`,
          "data-testid": `board-log-level-${x}`,
          children: [
            x,
            " ",
            /* @__PURE__ */ f("span", { className: "opacity-70", children: v[x] })
          ]
        },
        x
      )),
      /* @__PURE__ */ f(
        "input",
        {
          value: s,
          onChange: (x) => l(x.target.value),
          placeholder: P("apps.board.log_search"),
          className: "min-w-[120px] flex-1 rounded-md border border-border bg-bg px-2 py-1 text-[11px] text-text outline-none focus:border-accent",
          "data-testid": "board-log-search"
        }
      ),
      /* @__PURE__ */ A("label", { className: "flex cursor-pointer items-center gap-1 text-[11px] text-muted", children: [
        /* @__PURE__ */ f("input", { type: "checkbox", checked: u, onChange: (x) => d(x.target.checked) }),
        P("apps.board.log_whole_story")
      ] }),
      /* @__PURE__ */ A("label", { className: "flex cursor-pointer items-center gap-1 text-[11px] text-muted", children: [
        /* @__PURE__ */ f("input", { type: "checkbox", checked: c, onChange: (x) => h(x.target.checked) }),
        P("apps.board.log_follow")
      ] }),
      /* @__PURE__ */ f(
        "button",
        {
          type: "button",
          onClick: E,
          title: P("apps.board.log_copy"),
          "aria-label": P("apps.board.log_copy"),
          className: "cursor-pointer rounded-md p-1 text-muted hover:bg-bg-hover hover:text-text",
          children: /* @__PURE__ */ f(Uc, { size: 13 })
        }
      ),
      r && /* @__PURE__ */ f(Si, { size: 12, className: "animate-spin text-accent" })
    ] }),
    y.error && /* @__PURE__ */ f(Ot, { message: String(y.error) }),
    /* @__PURE__ */ f("div", { ref: p, className: "max-h-96 min-h-[96px] resize-y overflow-auto rounded-md border border-border bg-bg font-mono text-[11px] leading-relaxed", "data-testid": "board-log-lines", children: b.length === 0 ? /* @__PURE__ */ f("div", { className: "px-3 py-2 text-muted", children: C.length === 0 ? P("apps.board.no_log_yet") : P("apps.board.log_filtered_out") }) : b.map((x, N) => {
      const R = ii(x.level);
      return /* @__PURE__ */ A("div", { className: `flex gap-2 border-l-2 px-2 py-0.5 ${ri[R].edge} ${ri[R].row}`, children: [
        /* @__PURE__ */ f("span", { className: "shrink-0 text-muted", children: zw(x.at) }),
        /* @__PURE__ */ f("span", { className: `w-10 shrink-0 font-semibold uppercase ${ri[R].text}`, children: R }),
        i && !u && x.try !== null && /* @__PURE__ */ A("span", { className: "shrink-0 text-muted", children: [
          "#",
          x.try + 1
        ] }),
        u && x.step && /* @__PURE__ */ A("span", { className: "shrink-0 text-muted", children: [
          "[",
          x.step,
          "]"
        ] }),
        /* @__PURE__ */ f("span", { className: "min-w-0 flex-1 whitespace-pre-wrap break-words text-text", children: x.msg })
      ] }, N);
    }) })
  ] });
}
function Lw({ storyId: e, artifact: t }) {
  const [n, r] = U(!1), i = lt({
    queryKey: ["board", "artifact", e, t.path, t.updated_at],
    queryFn: () => ke.artifact(e, t.path),
    enabled: n
  });
  return /* @__PURE__ */ A("div", { className: "rounded-md border border-border", "data-testid": `board-doc-${t.name}`, children: [
    /* @__PURE__ */ A(
      "button",
      {
        type: "button",
        onClick: () => r((o) => !o),
        className: "flex w-full cursor-pointer items-center gap-1.5 px-2.5 py-1.5 text-left text-[12px] text-text hover:bg-bg-hover",
        children: [
          n ? /* @__PURE__ */ f(on, { size: 13 }) : /* @__PURE__ */ f(_i, { size: 13 }),
          /* @__PURE__ */ f(Qc, { size: 12, className: "text-muted" }),
          /* @__PURE__ */ f("span", { className: "font-medium", children: t.path.split("/").pop() }),
          t.path.includes("/") && /* @__PURE__ */ f("span", { className: "text-muted", children: t.path.slice(0, t.path.lastIndexOf("/") + 1) }),
          /* @__PURE__ */ A("span", { className: "ml-auto text-muted", children: [
            Math.max(1, Math.round(t.size / 1024)),
            " KB"
          ] })
        ]
      }
    ),
    n && /* @__PURE__ */ f("div", { className: "border-t border-border px-3 py-2 text-[13px]", children: i.error ? /* @__PURE__ */ f(Ot, { message: String(i.error) }) : i.data ? /* @__PURE__ */ f(nr, { content: i.data.text }) : /* @__PURE__ */ f("span", { className: "text-muted", children: "…" }) })
  ] });
}
function Mw({ storyId: e, running: t }) {
  var u, d, c;
  const [n, r] = U(!1), i = t ? 4e3 : !1, o = lt({ queryKey: ["board", "artifacts", e], queryFn: () => ke.artifacts(e), refetchInterval: i }), a = lt({ queryKey: ["board", "notes", e], queryFn: () => ke.notes(e), refetchInterval: i }), s = ((u = o.data) == null ? void 0 : u.artifacts) ?? [], l = ((d = a.data) == null ? void 0 : d.notes) ?? [];
  return s.length === 0 && l.length === 0 ? null : /* @__PURE__ */ A("section", { "data-testid": "board-plan-docs", children: [
    /* @__PURE__ */ A("button", { type: "button", onClick: () => r((h) => !h), className: "mb-2 flex cursor-pointer items-center gap-1 text-[12px] font-medium text-muted hover:text-text", children: [
      n ? /* @__PURE__ */ f(on, { size: 13 }) : /* @__PURE__ */ f(_i, { size: 13 }),
      P("apps.board.plan_docs_title", { docs: s.length, notes: l.length })
    ] }),
    n && /* @__PURE__ */ A("div", { className: "flex flex-col gap-1.5", children: [
      s.map((h) => /* @__PURE__ */ f(Lw, { storyId: e, artifact: h }, h.path)),
      l.length > 0 && /* @__PURE__ */ A("div", { className: "mt-2 flex flex-col gap-1.5", "data-testid": "board-agent-notes", children: [
        /* @__PURE__ */ A("div", { className: "flex items-center gap-1.5 text-[12px] font-medium text-muted", children: [
          /* @__PURE__ */ f(Hc, { size: 12 }),
          P("apps.board.agent_notes_title", { epic: ((c = a.data) == null ? void 0 : c.epic) ?? "" })
        ] }),
        l.map((h) => /* @__PURE__ */ A("div", { className: "rounded-md border border-border px-3 py-2 text-[13px]", children: [
          /* @__PURE__ */ A("div", { className: "mb-1 text-[11px] text-muted", children: [
            h.author,
            " · ",
            h.created_at
          ] }),
          /* @__PURE__ */ f(nr, { content: h.text })
        ] }, h.id))
      ] })
    ] })
  ] });
}
function Fw({ story: e }) {
  var s;
  const t = tt(), [n, r] = U(!1), i = ((s = e.current_run) == null ? void 0 : s.status) === "running", o = Ke({
    mutationFn: (l) => l === "planning" ? ke.resumePlanning(e.id) : ke.resumeImplementation(e.id),
    onSettled: () => {
      r(!1);
      for (const l of ["stories", "history", "detail", "artifacts", "notes"]) t.invalidateQueries({ queryKey: ["board", l] });
    }
  }), a = "cursor-pointer rounded-md px-2 py-1.5 text-left text-[12px] text-text hover:bg-bg-hover disabled:opacity-50";
  return /* @__PURE__ */ A("div", { className: "relative", children: [
    /* @__PURE__ */ A(
      "button",
      {
        type: "button",
        onClick: () => r((l) => !l),
        "data-testid": "board-restart",
        className: "flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-[12px] text-text hover:bg-bg-hover",
        children: [
          /* @__PURE__ */ f(Vc, { size: 13 }),
          " ",
          P("apps.board.restart"),
          " ",
          /* @__PURE__ */ f(on, { size: 12 })
        ]
      }
    ),
    n && /* @__PURE__ */ A("div", { className: "absolute right-0 top-full z-40 mt-1 flex w-[300px] flex-col gap-0.5 rounded-lg border border-border bg-bg-elevated p-1.5 shadow-lg", children: [
      i && /* @__PURE__ */ f("div", { className: "px-2 py-1 text-[11px] text-muted", children: P("apps.board.restart_pause_first") }),
      /* @__PURE__ */ A("button", { type: "button", disabled: i || o.isPending, onClick: () => o.mutate("planning"), className: a, "data-testid": "board-restart-planning", children: [
        P("apps.board.loop_to_planning"),
        /* @__PURE__ */ f("div", { className: "text-[11px] text-muted", children: P("apps.board.restart_planning_hint") })
      ] }),
      /* @__PURE__ */ A("button", { type: "button", disabled: i || o.isPending, onClick: () => o.mutate("implementation"), className: a, "data-testid": "board-restart-implementation", children: [
        P("apps.board.loop_to_implementation"),
        /* @__PURE__ */ f("div", { className: "text-[11px] text-muted", children: P("apps.board.restart_implementation_hint") })
      ] }),
      o.error && /* @__PURE__ */ f(Ot, { message: String(o.error) })
    ] })
  ] });
}
const al = 3e3, jw = /* @__PURE__ */ new Set([
  "grooming",
  "planning",
  "plan_review",
  "approval",
  "implementation",
  "verification",
  "pr"
]);
function $w(e) {
  return jw.has(e) ? "pipeline" : e;
}
function Bw(e) {
  return e === "passed" || e === "completed" ? "ok" : e === "failed" ? "err" : e === "gate_failed" ? "warn" : e === "running" ? "aim" : "muted";
}
function qw({ stages: e, statusOf: t, selected: n, onSelect: r }) {
  const i = (a) => {
    const s = a.map(t);
    return s.some((l) => l === "failed") ? "bg-danger" : s.some((l) => l === "gate_failed" || l === "needs_human") ? "bg-warn" : s.some((l) => l === "in_progress" || l === "running") ? "bg-accent animate-pulse" : s.every((l) => l === "passed") ? "bg-ok" : "bg-muted/50";
  }, o = (a) => `flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-colors ${a ? "border-accent bg-accent/10 text-accent" : "border-border text-muted hover:text-text"}`;
  return /* @__PURE__ */ A("div", { className: "mb-2 flex flex-wrap items-center gap-1.5", "data-testid": "board-stage-bar", children: [
    /* @__PURE__ */ f("button", { type: "button", onClick: () => r("all"), className: o(n === "all"), "data-testid": "board-stage-all", children: P("apps.board.stage_all") }),
    e.map((a) => {
      const s = a.steps.filter((l) => t(l) === "passed").length;
      return /* @__PURE__ */ A("button", { type: "button", onClick: () => r(a.key), className: o(n === a.key), "data-testid": `board-stage-${a.key}`, children: [
        /* @__PURE__ */ f("span", { className: `h-1.5 w-1.5 rounded-full ${i(a.steps)}` }),
        a.label,
        " ",
        /* @__PURE__ */ A("span", { className: "opacity-70", children: [
          s,
          "/",
          a.steps.length
        ] })
      ] }, a.key);
    })
  ] });
}
function Uw({ entries: e, all: t, selectedIteration: n, onSelect: r, onAll: i }) {
  if (e.length === 0) return null;
  const o = (a) => `flex cursor-pointer items-center gap-1.5 border-b-2 px-3 py-1.5 text-[12px] transition-colors ${a ? "border-accent text-text" : "border-transparent text-muted hover:text-text"}`;
  return /* @__PURE__ */ A("div", { className: "flex items-end gap-0.5 overflow-x-auto border-b border-border", role: "tablist", "data-testid": "board-try-tabs", children: [
    e.length > 1 && /* @__PURE__ */ f("button", { type: "button", role: "tab", "aria-selected": t, onClick: i, className: o(t), "data-testid": "board-try-all", children: P("apps.board.try_all") }),
    e.map((a) => /* @__PURE__ */ A(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": !t && a.iteration === n,
        onClick: () => r(a.iteration),
        className: o(!t && a.iteration === n),
        "data-testid": `board-try-${a.iteration}`,
        children: [
          P("apps.board.attempt_try", { n: a.iteration + 1 }),
          /* @__PURE__ */ f(bi, { variant: Bw(a.status), className: "text-[9px]", children: a.status })
        ]
      },
      a.iteration
    ))
  ] });
}
function Hw(e) {
  return e ? e === "running" ? "in_progress" : e === "gate_failed" ? "failed" : e === "completed" ? "passed" : e : "pending";
}
const sl = "team-rocket.graph-split", ll = 20, ul = 80, Qw = {
  dag: "apps.board.view_dag",
  logs: "apps.board.view_logs"
};
function Vw({ storyId: e, phase: t, phaseLabel: n, taskKeys: r, graph: i, entries: o, storyPhase: a }) {
  const [s, l] = U(!1), [u, d] = U("dag"), [c, h] = U(null), p = le(null), [g, y] = U(() => {
    const z = Number(localStorage.getItem(sl));
    return z >= ll && z <= ul ? z : 50;
  }), C = (z) => {
    z.preventDefault();
    const $ = p.current;
    if (!$) return;
    const { left: xe, width: ge } = $.getBoundingClientRect();
    let Ce = g;
    const re = (Fe) => {
      Ce = Math.min(ul, Math.max(ll, (Fe.clientX - xe) / ge * 100)), y(Ce);
    }, nt = () => {
      window.removeEventListener("pointermove", re), window.removeEventListener("pointerup", nt), localStorage.setItem(sl, String(Math.round(Ce)));
    };
    window.addEventListener("pointermove", re), window.addEventListener("pointerup", nt);
  }, [v, _] = U(null), b = r.length ? r : [...new Set(o.map((z) => z.task_key))], E = ee(() => {
    const z = /* @__PURE__ */ new Map();
    for (const $ of o) z.set($.task_key, $);
    return z;
  }, [o]);
  ee(() => {
    const z = /* @__PURE__ */ new Map();
    for (const $ of o) z.set($.task_key, (z.get($.task_key) ?? 0) + 1);
    return z;
  }, [o]);
  const D = c ?? b.find((z) => {
    var $;
    return (($ = E.get(z)) == null ? void 0 : $.status) === "running";
  }) ?? [...b].reverse().find((z) => E.has(z)) ?? b[0], x = (z) => {
    h(z), _(null), F(!1);
  }, N = ee(
    () => o.filter((z) => z.task_key === D).sort((z, $) => z.iteration - $.iteration),
    [o, D]
  ), [R, F] = U(!1), S = v !== null ? N.find((z) => z.iteration === v) ?? N[N.length - 1] : N[N.length - 1], I = t === "pipeline" ? i : null, M = (I == null ? void 0 : I.extra) ?? [], B = [...b, ...M], q = (z) => b.includes(z) ? String(b.indexOf(z) + 1) : `x:${z}`, X = (z) => z.startsWith("x:") ? z.slice(2) : b[Number(z) - 1] ?? null, he = (z) => {
    var $;
    return (($ = I == null ? void 0 : I.labels) == null ? void 0 : $[z]) ?? z;
  }, te = (I == null ? void 0 : I.stages) ?? [], [ye, me] = U("all"), m = (z) => {
    var $;
    return ye === "all" || ((($ = te.find((xe) => xe.key === ye)) == null ? void 0 : $.steps.includes(z)) ?? !0);
  }, K = (z) => {
    var $;
    return M.includes(z) ? "pending" : Hw(($ = E.get(z)) == null ? void 0 : $.status);
  }, Q = B.filter(m).map((z) => ({ id: q(z), title: he(z), status: K(z) })), w = [];
  B.forEach((z, $) => {
    if (!m(z)) return;
    const xe = (I == null ? void 0 : I.depends_on[z]) ?? ($ > 0 && $ < b.length ? [b[$ - 1]] : []);
    for (const ge of xe) m(ge) && w.push({ from: q(ge), to: q(z) });
  });
  const V = I != null && I.loops.length ? I.loops.filter((z) => m(z.from) && m(z.to)).map((z) => ({ from: q(z.from), to: q(z.to), label: z.label })) : void 0;
  if (t === "pipeline" && b.length > 0 && ye === "all") {
    const z = a === "done" ? "passed" : a === "review" ? "in_progress" : "pending";
    Q.push(
      { id: "review", title: P("apps.board.dag_review_node"), status: z },
      { id: "loop-implement", title: P("apps.board.loop_to_implementation"), status: "pending" },
      { id: "loop-plan", title: P("apps.board.loop_to_planning"), status: "pending" }
    ), w.push(
      { from: q(b[b.length - 1]), to: "review" },
      { from: "review", to: "loop-implement", style: "loop", label: P("apps.board.dag_loop_edge_label") },
      { from: "review", to: "loop-plan", style: "loop", label: P("apps.board.dag_loop_edge_label") }
    );
  }
  return /* @__PURE__ */ A("div", { className: "border border-border-strong rounded-lg overflow-hidden", "data-testid": `board-job-${t}`, children: [
    /* @__PURE__ */ A(
      "button",
      {
        type: "button",
        onClick: () => l((z) => !z),
        className: "w-full flex items-center justify-between gap-2 px-3 py-2 bg-bg-elevated text-left cursor-pointer",
        children: [
          /* @__PURE__ */ A("span", { className: "flex items-center gap-2 text-[13px] font-semibold text-text", children: [
            s ? /* @__PURE__ */ f(on, { size: 14 }) : /* @__PURE__ */ f(_i, { size: 14 }),
            n
          ] }),
          /* @__PURE__ */ f("span", { className: "text-[11px] text-muted", children: P("apps.board.task_count", { count: b.length }) })
        ]
      }
    ),
    s && /* @__PURE__ */ f("div", { className: "p-2 flex flex-col gap-3 bg-bg", children: /* @__PURE__ */ A("div", { children: [
      /* @__PURE__ */ f("div", { className: "flex items-center gap-1 mb-2", children: ["dag", "logs"].map((z) => /* @__PURE__ */ f(
        "button",
        {
          type: "button",
          onClick: () => d(z),
          className: `text-[11px] px-2 py-1 rounded cursor-pointer ${u === z ? "bg-accent text-accent-fg" : "text-muted hover:text-text bg-bg-elevated"}`,
          "data-testid": `board-job-${t}-view-${z}`,
          children: P(Qw[z])
        },
        z
      )) }),
      te.length > 0 && /* @__PURE__ */ f(qw, { stages: te, statusOf: K, selected: ye, onSelect: me }),
      /* @__PURE__ */ f("div", { "data-testid": `board-job-${t}-view-content`, children: (() => {
        const z = /* @__PURE__ */ f(
          Cw,
          {
            nodes: Q,
            edges: w,
            onNodeClick: ($) => x(X($)),
            selectedId: D ? q(D) : void 0,
            loopAnnotations: V
          }
        );
        return u === "dag" ? z : /* @__PURE__ */ A("div", { ref: p, className: "flex items-start", "data-testid": "board-logs-split", children: [
          /* @__PURE__ */ f("div", { className: "min-w-0 overflow-auto", style: { width: `${g}%` }, children: z }),
          /* @__PURE__ */ f(
            "div",
            {
              role: "separator",
              "aria-orientation": "vertical",
              title: P("apps.board.resize_panes"),
              onPointerDown: C,
              className: "mx-1 w-1.5 shrink-0 cursor-col-resize self-stretch rounded bg-border hover:bg-accent/60 active:bg-accent",
              "data-testid": "board-logs-splitter"
            }
          ),
          /* @__PURE__ */ A("div", { className: "flex min-w-0 flex-1 flex-col gap-2", children: [
            /* @__PURE__ */ f("div", { className: "px-1 text-[12px] font-semibold text-text", children: D ? P("apps.board.log_for_step", { step: he(D) }) : P("apps.board.log_pick_a_node") }),
            /* @__PURE__ */ f(
              Uw,
              {
                entries: N,
                all: R,
                selectedIteration: S ? S.iteration : null,
                onSelect: ($) => {
                  F(!1), _($);
                },
                onAll: () => F(!0)
              }
            ),
            /* @__PURE__ */ f(Ow, { story: e, step: D ?? "", iteration: R || !S ? null : S.iteration, showTry: R, running: (S == null ? void 0 : S.status) === "running" })
          ] })
        ] });
      })() })
    ] }) })
  ] });
}
function Kw({ storyId: e, comment: t }) {
  const n = tt(), [r, i] = U(!1), [o, a] = U(t.text), s = Ke({
    mutationFn: (u) => ke.addComment(e, u),
    onSuccess: () => {
      i(!1), n.invalidateQueries({ queryKey: ["board", "detail", e] });
    }
  }), l = () => {
    const u = o.trim();
    u && s.mutate(P("apps.board.comment_edit_marker", { text: u }));
  };
  return /* @__PURE__ */ A("div", { className: "border border-border rounded-lg px-3 py-2", "data-testid": "board-comment", children: [
    /* @__PURE__ */ A("div", { className: "flex items-center gap-2 text-[11px] text-muted mb-1", children: [
      /* @__PURE__ */ f("span", { className: "font-medium text-text", children: t.author }),
      /* @__PURE__ */ f("span", { children: t.created_at }),
      !r && /* @__PURE__ */ f(
        "button",
        {
          type: "button",
          onClick: () => {
            a(t.text), i(!0);
          },
          className: "ml-auto text-muted hover:text-text cursor-pointer opacity-60 hover:opacity-100",
          "data-testid": "board-comment-edit-start",
          children: /* @__PURE__ */ f(di, { size: 11 })
        }
      )
    ] }),
    r ? /* @__PURE__ */ A("div", { className: "flex flex-col gap-2", "data-testid": "board-comment-edit", children: [
      /* @__PURE__ */ f(
        "textarea",
        {
          value: o,
          onChange: (u) => a(u.target.value),
          rows: 3,
          className: "w-full px-2 py-1.5 text-[13px] rounded-md border border-border bg-bg text-text focus:outline-none focus:ring-1 focus:ring-accent resize-y",
          "data-testid": "board-comment-edit-input",
          autoFocus: !0
        }
      ),
      /* @__PURE__ */ f("div", { className: "text-[11px] text-muted", children: P("apps.board.comment_edit_hint") }),
      s.isError && /* @__PURE__ */ f("span", { className: "text-[11px] text-danger", children: String(s.error) }),
      /* @__PURE__ */ A("div", { className: "flex items-center gap-2 self-end", children: [
        /* @__PURE__ */ f("button", { type: "button", onClick: () => i(!1), className: "text-[12px] text-muted hover:text-text cursor-pointer px-2 py-1", children: P("apps.board.edit_cancel") }),
        /* @__PURE__ */ A(
          "button",
          {
            type: "button",
            disabled: !o.trim() || s.isPending,
            onClick: l,
            className: "flex items-center gap-1 text-[12px] py-1 px-3 rounded-md bg-accent text-accent-fg hover:bg-accent-hover disabled:opacity-50 cursor-pointer",
            "data-testid": "board-comment-edit-save",
            children: [
              /* @__PURE__ */ f(Cn, { size: 12 }),
              P("apps.board.edit_save")
            ]
          }
        )
      ] })
    ] }) : /* @__PURE__ */ f("div", { className: "text-[13px]", children: /* @__PURE__ */ f(nr, { content: t.text }) })
  ] });
}
function Ww({ storyId: e, questions: t }) {
  const n = tt(), [r, i] = U({}), o = Ke({
    mutationFn: (s) => ke.addComment(e, s),
    onSuccess: () => {
      i({}), n.invalidateQueries({ queryKey: ["board", "detail", e] });
    }
  }), a = Object.values(r).some((s) => s.trim());
  return /* @__PURE__ */ A(
    "div",
    {
      className: "border-2 border-accent/40 bg-accent/5 rounded-lg p-3 flex flex-col gap-3",
      "data-testid": "board-open-questions",
      children: [
        /* @__PURE__ */ A("div", { className: "flex items-center gap-2 text-[13px] font-semibold text-text", children: [
          /* @__PURE__ */ f(Wc, { size: 15, className: "text-accent" }),
          P("apps.board.open_questions_title")
        ] }),
        /* @__PURE__ */ f("div", { className: "text-[11px] text-muted -mt-2", children: P("apps.board.open_questions_hint") }),
        t.map((s) => /* @__PURE__ */ A("div", { className: "flex flex-col gap-1.5", "data-testid": `board-open-question-${s.number}`, children: [
          /* @__PURE__ */ A("div", { className: "text-[13px] text-text", children: [
            /* @__PURE__ */ A("span", { className: "font-semibold text-accent mr-1", children: [
              s.number,
              "."
            ] }),
            /* @__PURE__ */ f(nr, { content: s.text })
          ] }),
          /* @__PURE__ */ f(
            "textarea",
            {
              value: r[s.number] ?? "",
              onChange: (l) => i((u) => ({ ...u, [s.number]: l.target.value })),
              placeholder: P("apps.board.open_questions_answer_placeholder"),
              rows: 2,
              className: "w-full px-3 py-3 text-[15px] rounded-md border border-border bg-bg text-text placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-accent resize-y",
              "data-testid": `board-open-question-${s.number}-answer`
            }
          )
        ] }, s.number)),
        /* @__PURE__ */ f("div", { className: "text-[11px] text-muted", children: P("apps.board.open_questions_skip_note") }),
        o.isError && /* @__PURE__ */ f("span", { className: "text-[11px] text-danger", children: String(o.error) }),
        /* @__PURE__ */ A(
          "button",
          {
            type: "button",
            disabled: !a || o.isPending,
            onClick: () => o.mutate(Aw(t, r)),
            className: "w-full flex items-center justify-center gap-1.5 text-[14px] py-3 rounded-md bg-accent text-accent-fg hover:bg-accent-hover disabled:opacity-50 cursor-pointer",
            "data-testid": "board-open-questions-submit",
            children: [
              /* @__PURE__ */ f(zl, { size: 14 }),
              P("apps.board.open_questions_submit")
            ]
          }
        )
      ]
    }
  );
}
function Yw({ storyId: e }) {
  const t = tt(), [n, r] = U(""), [i, o] = U("write"), a = Ke({
    mutationFn: (s) => ke.addComment(e, s),
    onSuccess: () => {
      r(""), o("write"), t.invalidateQueries({ queryKey: ["board", "detail", e] });
    }
  });
  return /* @__PURE__ */ A("div", { className: "border border-border rounded-lg overflow-hidden", "data-testid": "board-comment-composer", children: [
    /* @__PURE__ */ A("div", { className: "flex items-center gap-1 px-2 py-1 border-b border-border bg-bg-elevated", children: [
      /* @__PURE__ */ A(
        "button",
        {
          type: "button",
          onClick: () => o("write"),
          className: `flex items-center gap-1 text-[11px] px-2 py-1 rounded cursor-pointer ${i === "write" ? "bg-accent text-accent-fg" : "text-muted hover:text-text"}`,
          children: [
            /* @__PURE__ */ f(di, { size: 11 }),
            P("apps.board.comment_write")
          ]
        }
      ),
      /* @__PURE__ */ A(
        "button",
        {
          type: "button",
          onClick: () => o("preview"),
          className: `flex items-center gap-1 text-[11px] px-2 py-1 rounded cursor-pointer ${i === "preview" ? "bg-accent text-accent-fg" : "text-muted hover:text-text"}`,
          children: [
            /* @__PURE__ */ f(Yc, { size: 11 }),
            P("apps.board.comment_preview")
          ]
        }
      )
    ] }),
    i === "write" ? /* @__PURE__ */ f(
      "textarea",
      {
        value: n,
        onChange: (s) => r(s.target.value),
        placeholder: P("apps.board.comment_placeholder"),
        rows: 4,
        className: "w-full px-3 py-2 text-[12px] font-mono bg-bg text-text placeholder:text-muted focus:outline-none resize-y",
        "data-testid": "board-comment-input"
      }
    ) : /* @__PURE__ */ f("div", { className: "px-3 py-2 min-h-[80px] text-[13px]", children: n.trim() ? /* @__PURE__ */ f(nr, { content: n }) : /* @__PURE__ */ f("span", { className: "text-muted text-[12px]", children: P("apps.board.comment_nothing_to_preview") }) }),
    /* @__PURE__ */ A("div", { className: "flex items-center justify-between px-2 py-1.5 border-t border-border bg-bg-elevated", children: [
      a.isError && /* @__PURE__ */ f("span", { className: "text-[11px] text-danger", children: String(a.error) }),
      /* @__PURE__ */ f("div", { className: "flex-1" }),
      /* @__PURE__ */ A(
        "button",
        {
          type: "button",
          disabled: !n.trim() || a.isPending,
          onClick: () => a.mutate(n),
          className: "flex items-center gap-1 text-[11px] px-3 py-1.5 rounded-md bg-accent text-accent-fg hover:bg-accent-hover disabled:opacity-50 cursor-pointer",
          "data-testid": "board-comment-submit",
          children: [
            /* @__PURE__ */ f(zl, { size: 12 }),
            P("apps.board.comment_submit")
          ]
        }
      )
    ] })
  ] });
}
function Xw({ storyId: e }) {
  const t = tt(), [n, r] = U(!1), i = Ke({
    mutationFn: () => Promise.all([
      t.invalidateQueries({ queryKey: ["board", "detail", e] }),
      t.invalidateQueries({ queryKey: ["board", "history", e] }),
      t.invalidateQueries({ queryKey: ["board", "stories"] })
    ]),
    onSuccess: () => {
      r(!0), setTimeout(() => r(!1), 2e3);
    }
  });
  return /* @__PURE__ */ A("div", { className: "relative flex items-center", children: [
    /* @__PURE__ */ f(
      "button",
      {
        type: "button",
        onClick: () => i.mutate(),
        disabled: i.isPending,
        className: "cursor-pointer text-muted hover:text-text disabled:opacity-50",
        title: P("apps.board.sync_tooltip"),
        "aria-label": P("apps.board.sync"),
        "data-testid": "board-sync-button",
        children: i.isPending ? /* @__PURE__ */ f(Si, { size: 16, className: "animate-spin" }) : n ? /* @__PURE__ */ f(Cn, { size: 16, className: "text-ok", "data-testid": "board-sync-success" }) : /* @__PURE__ */ f(Kc, { size: 16 })
      }
    ),
    i.isError && /* @__PURE__ */ f("span", { className: "absolute right-0 top-full text-[10px] text-danger whitespace-nowrap", children: P("apps.board.sync_failed") })
  ] });
}
function Gw({ story: e, phases: t, onClose: n }) {
  var x;
  const r = lt({
    queryKey: ["board", "detail", e.id],
    queryFn: () => ke.detail(e.id),
    // Comments live here, and a job like Planning posts its own comment
    // (OPEN QUESTIONS) as a side effect of running - polling, same as
    // historyQuery below, means a comment posted while this modal is
    // already open actually shows up instead of needing a reopen.
    refetchInterval: al
  }), i = lt({
    queryKey: ["board", "history", e.id],
    queryFn: () => ke.history(e.id),
    refetchInterval: al
  }), o = ee(() => {
    var M, B;
    const N = ((M = i.data) == null ? void 0 : M.history) ?? [], R = ((B = i.data) == null ? void 0 : B.current_run) ?? null, F = R ? [...N, R] : N, S = /* @__PURE__ */ new Map();
    for (const q of F) {
      const X = $w(q.phase);
      S.has(X) || S.set(X, []), S.get(X).push(q);
    }
    const I = t.map((q) => q.key);
    return [...S.entries()].sort((q, X) => I.indexOf(q[0]) - I.indexOf(X[0]));
  }, [i.data, t]), a = r.data, s = ee(
    () => Nw((a == null ? void 0 : a.comments) ?? []),
    [a]
  ), l = t.find((N) => N.key === e.phase), u = l ? Ai({ current_run: ((x = i.data) == null ? void 0 : x.current_run) ?? null }, l, s !== null) : null, d = tt(), [c, h] = U(!1), [p, g] = U(""), [y, C] = U(!1), [v, _] = U(""), [b, E] = U(""), D = Ke({
    mutationFn: (N) => ke.updateStory(e.id, N),
    onSuccess: () => {
      d.invalidateQueries({ queryKey: ["board", "detail", e.id] }), d.invalidateQueries({ queryKey: ["board", "stories"] });
    }
  });
  return /* @__PURE__ */ f("div", { className: "absolute inset-0 z-40 flex bg-bg", "data-testid": "board-timeline-drawer", children: /* @__PURE__ */ A("div", { className: "relative flex h-full w-full flex-col bg-bg", children: [
    /* @__PURE__ */ A("div", { className: "flex items-center justify-between px-5 py-4 border-b border-border gap-3", children: [
      /* @__PURE__ */ A("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ f("div", { className: "text-[11px] text-muted", children: e.epic_title }),
        c ? /* @__PURE__ */ A("div", { className: "flex items-center gap-2 mt-0.5", "data-testid": "board-title-edit", children: [
          /* @__PURE__ */ f(
            "input",
            {
              value: p,
              onChange: (N) => g(N.target.value),
              className: "flex-1 min-w-0 px-2 py-1 text-[16px] font-semibold rounded-md border border-border bg-bg text-text focus:outline-none focus:ring-1 focus:ring-accent",
              "data-testid": "board-title-input",
              autoFocus: !0
            }
          ),
          /* @__PURE__ */ f(
            "button",
            {
              type: "button",
              disabled: !p.trim() || D.isPending,
              onClick: () => D.mutate({ title: p.trim() }, { onSuccess: () => h(!1) }),
              className: "text-accent hover:text-accent-hover cursor-pointer disabled:opacity-50",
              "data-testid": "board-title-save",
              children: /* @__PURE__ */ f(Cn, { size: 16 })
            }
          ),
          /* @__PURE__ */ f("button", { type: "button", onClick: () => h(!1), className: "text-muted hover:text-text cursor-pointer", "data-testid": "board-title-cancel", children: /* @__PURE__ */ f(Wn, { size: 16 }) })
        ] }) : /* @__PURE__ */ A("div", { className: "flex items-center gap-1.5 group", children: [
          /* @__PURE__ */ f("div", { className: "text-[16px] font-semibold text-text", children: (a == null ? void 0 : a.title) ?? e.title }),
          /* @__PURE__ */ f(
            "button",
            {
              type: "button",
              onClick: () => {
                g((a == null ? void 0 : a.title) ?? e.title), h(!0);
              },
              className: "text-muted hover:text-text cursor-pointer opacity-60 hover:opacity-100",
              "data-testid": "board-title-edit-start",
              children: /* @__PURE__ */ f(di, { size: 12 })
            }
          )
        ] }),
        /* @__PURE__ */ A("div", { className: "flex items-center gap-2 mt-1.5", children: [
          /* @__PURE__ */ f(bi, { variant: "muted", className: "text-[10px]", children: e.phase_label }),
          (a == null ? void 0 : a.status) && /* @__PURE__ */ f(bi, { variant: "muted", className: "text-[10px]", children: a.status }),
          (a == null ? void 0 : a.owner) && /* @__PURE__ */ f("span", { className: "text-[11px] text-muted", children: a.owner })
        ] })
      ] }),
      /* @__PURE__ */ A("div", { className: "flex items-center gap-3 shrink-0", children: [
        /* @__PURE__ */ f(_c, { story: e, size: 16 }),
        /* @__PURE__ */ f(Fw, { story: e }),
        /* @__PURE__ */ f(_w, { storyId: e.id, title: (a == null ? void 0 : a.title) ?? e.title, chats: (a == null ? void 0 : a.chats) ?? [] }),
        /* @__PURE__ */ f(Xw, { storyId: e.id }),
        /* @__PURE__ */ f("button", { type: "button", onClick: n, className: "cursor-pointer text-muted hover:text-text", "data-testid": "board-timeline-close", children: /* @__PURE__ */ f(Wn, { size: 18 }) })
      ] })
    ] }),
    /* @__PURE__ */ f("div", { className: "flex-1 overflow-y-auto px-8 py-5", children: /* @__PURE__ */ A("div", { className: "mx-auto flex min-w-0 max-w-[1400px] flex-col gap-5", children: [
      r.error && /* @__PURE__ */ f(Ot, { message: String(r.error) }),
      u && /* @__PURE__ */ A(
        "div",
        {
          className: "flex items-center gap-2 text-[13px] font-semibold text-warn bg-warn/10 border-2 border-warn rounded-lg px-3 py-2",
          "data-testid": "board-modal-needs-human",
          children: [
            /* @__PURE__ */ f(uo, { size: 15 }),
            P(Dh[u])
          ]
        }
      ),
      /* @__PURE__ */ A("section", { children: [
        /* @__PURE__ */ A("div", { className: "flex items-center gap-1.5 mb-2", children: [
          /* @__PURE__ */ f("div", { className: "text-[12px] font-medium text-muted", children: P("apps.board.description_title") }),
          !y && /* @__PURE__ */ f(
            "button",
            {
              type: "button",
              onClick: () => {
                const N = Pw((a == null ? void 0 : a.description) ?? "");
                _(N.why), E(N.what), C(!0);
              },
              className: "text-muted hover:text-text cursor-pointer opacity-60 hover:opacity-100",
              "data-testid": "board-description-edit-start",
              children: /* @__PURE__ */ f(di, { size: 11 })
            }
          )
        ] }),
        y ? /* @__PURE__ */ A("div", { className: "flex flex-col gap-3", "data-testid": "board-description-edit", children: [
          /* @__PURE__ */ A("div", { className: "flex flex-col gap-1", children: [
            /* @__PURE__ */ f("label", { className: "text-[11px] font-medium text-muted", children: P("apps.board.spec_why_label") }),
            /* @__PURE__ */ f(
              "textarea",
              {
                value: v,
                onChange: (N) => _(N.target.value),
                rows: 4,
                className: "w-full px-3 py-2 text-[13px] font-mono rounded-md border border-border bg-bg text-text focus:outline-none focus:ring-1 focus:ring-accent resize-y",
                "data-testid": "board-spec-why-input",
                autoFocus: !0
              }
            )
          ] }),
          /* @__PURE__ */ A("div", { className: "flex flex-col gap-1", children: [
            /* @__PURE__ */ f("label", { className: "text-[11px] font-medium text-muted", children: P("apps.board.spec_what_label") }),
            /* @__PURE__ */ f(
              "textarea",
              {
                value: b,
                onChange: (N) => E(N.target.value),
                rows: 6,
                className: "w-full px-3 py-2 text-[13px] font-mono rounded-md border border-border bg-bg text-text focus:outline-none focus:ring-1 focus:ring-accent resize-y",
                "data-testid": "board-spec-what-input"
              }
            )
          ] }),
          /* @__PURE__ */ A("div", { className: "flex items-center gap-2 self-end", children: [
            /* @__PURE__ */ f("button", { type: "button", onClick: () => C(!1), className: "text-[12px] text-muted hover:text-text cursor-pointer px-2 py-1", children: P("apps.board.edit_cancel") }),
            /* @__PURE__ */ A(
              "button",
              {
                type: "button",
                disabled: D.isPending,
                onClick: () => D.mutate(
                  { description: Rw({ why: v, what: b }) },
                  { onSuccess: () => C(!1) }
                ),
                className: "flex items-center gap-1 text-[12px] py-1 px-3 rounded-md bg-accent text-accent-fg hover:bg-accent-hover disabled:opacity-50 cursor-pointer",
                "data-testid": "board-description-save",
                children: [
                  /* @__PURE__ */ f(Cn, { size: 12 }),
                  P("apps.board.edit_save")
                ]
              }
            )
          ] })
        ] }) : /* @__PURE__ */ f("div", { className: "text-[13px]", "data-testid": "board-description", children: a != null && a.description ? /* @__PURE__ */ f(nr, { content: a.description }) : /* @__PURE__ */ f("span", { className: "text-muted", children: P("apps.board.no_description") }) })
      ] }),
      s && /* @__PURE__ */ f("section", { children: /* @__PURE__ */ f(Ww, { storyId: e.id, questions: s }) }),
      /* @__PURE__ */ f(Mw, { storyId: e.id, running: e.current_run !== null || e.phase !== "done" }),
      /* @__PURE__ */ A("section", { children: [
        /* @__PURE__ */ f("div", { className: "text-[12px] font-medium text-muted mb-2", children: P("apps.board.timeline_title") }),
        /* @__PURE__ */ f("div", { className: "flex flex-col gap-2", children: o.length === 0 ? /* @__PURE__ */ f("div", { className: "text-[12px] text-muted", children: P("apps.board.no_history_yet") }) : o.map(([N, R]) => {
          var F, S, I;
          return /* @__PURE__ */ f(
            Vw,
            {
              storyId: e.id,
              phase: N,
              phaseLabel: ((F = t.find((M) => M.key === N)) == null ? void 0 : F.label) ?? N,
              taskKeys: ((S = t.find((M) => M.key === N)) == null ? void 0 : S.tasks) ?? [],
              graph: (I = t.find((M) => M.key === N)) == null ? void 0 : I.graph,
              entries: R,
              storyPhase: e.phase
            },
            N
          );
        }) })
      ] }),
      /* @__PURE__ */ A("section", { children: [
        /* @__PURE__ */ f("div", { className: "text-[12px] font-medium text-muted mb-2", children: P("apps.board.comments_title", { count: (a == null ? void 0 : a.comments.length) ?? 0 }) }),
        /* @__PURE__ */ f("div", { className: "flex flex-col gap-2 mb-3", children: ((a == null ? void 0 : a.comments) ?? []).map((N) => /* @__PURE__ */ f(Kw, { storyId: e.id, comment: N }, N.id)) }),
        /* @__PURE__ */ f(Yw, { storyId: e.id })
      ] })
    ] }) })
  ] }) });
}
const Dc = "/api/apps/team-rocket/config";
async function cl() {
  const e = await fetch(Dc, { credentials: "same-origin" });
  if (!e.ok) throw new Error(`GET /config → ${e.status}`);
  const t = await e.json();
  return t && typeof t == "object" ? t : {};
}
const Ci = {
  list: async () => {
    const e = (await cl()).projects;
    return Array.isArray(e) ? e.filter((t) => !!t && typeof t.name == "string" && typeof t.repo == "string") : [];
  },
  // The whole config file is replaced on PUT, so read it, change `projects`, and write every key back.
  save: async (e) => {
    var r;
    const t = { ...await cl(), projects: e }, n = await fetch(Dc, {
      method: "PUT",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(t)
    });
    if (!n.ok) throw new Error(((r = await n.json().catch(() => null)) == null ? void 0 : r.error) || `PUT /config → ${n.status}`);
  }
};
function Ia({ open: e, onClose: t, title: n, ariaLabel: r, footer: i, headerActions: o, maxWidth: a = 640, children: s }) {
  return oe(() => {
    if (!e) return;
    const l = (u) => {
      u.key === "Escape" && t();
    };
    return window.addEventListener("keydown", l), () => window.removeEventListener("keydown", l);
  }, [e, t]), e ? /* @__PURE__ */ f("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4", onMouseDown: (l) => {
    l.target === l.currentTarget && t();
  }, children: /* @__PURE__ */ A("div", { role: "dialog", "aria-modal": "true", "aria-label": r, className: "flex max-h-[90vh] w-full flex-col rounded-lg border border-border bg-bg-elevated shadow-lg", style: { maxWidth: a }, children: [
    /* @__PURE__ */ A("div", { className: "flex items-center gap-2 border-b border-border px-4 py-3", children: [
      /* @__PURE__ */ f("div", { className: "min-w-0 flex-1 text-[14px] font-semibold text-text", children: n }),
      o,
      /* @__PURE__ */ f("button", { type: "button", "aria-label": P("apps.board.close"), onClick: t, className: "cursor-pointer rounded-md p-1 text-muted hover:bg-bg-hover hover:text-text", children: /* @__PURE__ */ f(Wn, { size: 16 }) })
    ] }),
    /* @__PURE__ */ f("div", { className: "min-h-0 flex-1 overflow-auto px-4 py-3", children: s }),
    i && /* @__PURE__ */ f("div", { className: "flex justify-end gap-2 border-t border-border px-4 py-3", children: i })
  ] }) }) : null;
}
const In = "__other__";
function Jw({ onCreated: e, workspace: t }) {
  var _;
  const [n, r] = U(!1), [i, o] = U(""), [a, s] = U(In), [l, u] = U(""), [d, c] = U(!1), [h, p] = U(""), y = lt({ queryKey: ["board", "projects"], queryFn: Ci.list, enabled: n }).data ?? [];
  oe(() => {
    var b;
    n && a === In && y.length > 0 && s(((b = y.find((E) => E.name === t)) == null ? void 0 : b.name) ?? y[0].name);
  }, [n, y.length, t]);
  const C = a === In ? l.trim() : ((_ = y.find((b) => b.name === a)) == null ? void 0 : _.repo) ?? "", v = async () => {
    c(!0), p("");
    try {
      await ke.createStory(i.trim(), C, a === In ? void 0 : a), o(""), u(""), r(!1), e();
    } catch (b) {
      p(String(b instanceof Error ? b.message : b));
    } finally {
      c(!1);
    }
  };
  return /* @__PURE__ */ A(Le, { children: [
    /* @__PURE__ */ A(nn, { primary: !0, onClick: () => r(!0), "data-testid": "timeline-new-story", children: [
      /* @__PURE__ */ f(Ol, { size: 13 }),
      " ",
      P("apps.board.new_story")
    ] }),
    /* @__PURE__ */ f(
      Ia,
      {
        open: n,
        onClose: () => r(!1),
        title: P("apps.board.new_story"),
        maxWidth: 640,
        footer: /* @__PURE__ */ A(Le, { children: [
          /* @__PURE__ */ f(nn, { onClick: () => r(!1), disabled: d, children: P("apps.board.edit_cancel") }),
          /* @__PURE__ */ f(nn, { primary: !0, onClick: v, busy: d, disabled: !i.trim(), children: P("apps.board.new_story_start") })
        ] }),
        children: /* @__PURE__ */ A("div", { className: "flex flex-col gap-4", children: [
          /* @__PURE__ */ A("label", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ f("span", { className: "text-[13px] font-medium text-text", children: P("apps.board.new_story_what") }),
            /* @__PURE__ */ f(
              "textarea",
              {
                value: i,
                onChange: (b) => o(b.target.value),
                rows: 8,
                autoFocus: !0,
                placeholder: P("apps.board.new_story_text_placeholder"),
                className: "min-h-[160px] w-full resize-y rounded-md border border-border bg-bg px-3 py-2 text-[14px] text-text outline-none focus:border-accent"
              }
            )
          ] }),
          /* @__PURE__ */ A("label", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ f("span", { className: "text-[13px] font-medium text-text", children: P("apps.board.new_story_project") }),
            /* @__PURE__ */ A("div", { className: "relative", children: [
              /* @__PURE__ */ A(
                "select",
                {
                  value: a,
                  onChange: (b) => s(b.target.value),
                  className: "w-full appearance-none rounded-md border border-border bg-bg py-2 pl-3 pr-10 text-[14px] text-text outline-none focus:border-accent",
                  children: [
                    y.map((b) => /* @__PURE__ */ A("option", { value: b.name, children: [
                      b.name,
                      " - ",
                      b.repo
                    ] }, b.name)),
                    /* @__PURE__ */ f("option", { value: In, children: P("apps.board.new_story_other_repo") })
                  ]
                }
              ),
              /* @__PURE__ */ f(on, { size: 15, className: "pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" })
            ] })
          ] }),
          a === In && /* @__PURE__ */ f(To, { value: l, onChange: (b) => u(b.target.value), placeholder: P("apps.board.new_story_repo_placeholder") }),
          h && /* @__PURE__ */ f(Ot, { message: h })
        ] })
      }
    )
  ] });
}
const dl = "/api/apps/team-rocket", pl = {
  list: async () => {
    const e = await fetch(`${dl}/proposals`, { credentials: "same-origin" });
    if (!e.ok) throw new Error(`GET /proposals → ${e.status}`);
    return (await e.json()).proposals;
  },
  decide: async (e, t) => {
    var r;
    const n = await fetch(`${dl}/proposals/${encodeURIComponent(e)}/${t}`, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    });
    if (!n.ok) throw new Error(((r = await n.json().catch(() => null)) == null ? void 0 : r.error) || `${t} → ${n.status}`);
  }
};
function Zw({ open: e, onClose: t }) {
  var o, a;
  const n = tt(), r = lt({ queryKey: ["board", "proposals"], queryFn: pl.list, enabled: e, refetchInterval: e ? 5e3 : !1 }), i = Ke({
    mutationFn: ({ id: s, verdict: l }) => pl.decide(s, l),
    onSettled: () => n.invalidateQueries({ queryKey: ["board", "proposals"] })
  });
  return /* @__PURE__ */ f(Ia, { open: e, onClose: t, title: P("apps.board.learning_title"), maxWidth: 620, footer: /* @__PURE__ */ f(nn, { onClick: t, children: P("apps.board.close") }), children: /* @__PURE__ */ A("div", { className: "flex flex-col gap-3", children: [
    /* @__PURE__ */ f("p", { className: "text-[12px] text-muted", children: P("apps.board.learning_intro") }),
    (r.error || i.error) && /* @__PURE__ */ f(Ot, { message: String(r.error || i.error) }),
    ((o = r.data) == null ? void 0 : o.length) === 0 && /* @__PURE__ */ f("div", { className: "text-[12px] text-muted", children: P("apps.board.learning_none") }),
    (a = r.data) == null ? void 0 : a.map((s) => /* @__PURE__ */ A("div", { className: "rounded-md border border-border p-3", "data-testid": `board-proposal-${s.id}`, children: [
      /* @__PURE__ */ f("div", { className: "text-[13px] font-medium text-text", children: s.title }),
      s.description && /* @__PURE__ */ f("div", { className: "mt-1 whitespace-pre-wrap text-[12px] text-muted", children: s.description }),
      /* @__PURE__ */ A("div", { className: "mt-2 flex justify-end gap-2", children: [
        /* @__PURE__ */ A(nn, { danger: !0, disabled: i.isPending, onClick: () => i.mutate({ id: s.id, verdict: "reject" }), children: [
          /* @__PURE__ */ f(Wn, { size: 13 }),
          " ",
          P("apps.board.learning_reject")
        ] }),
        /* @__PURE__ */ A(nn, { primary: !0, disabled: i.isPending, onClick: () => i.mutate({ id: s.id, verdict: "approve" }), children: [
          /* @__PURE__ */ f(Cn, { size: 13 }),
          " ",
          P("apps.board.learning_approve")
        ] })
      ] })
    ] }, s.id))
  ] }) });
}
function ev({ open: e, onClose: t }) {
  const n = tt(), [r, i] = U(""), [o, a] = U(""), s = lt({ queryKey: ["board", "projects"], queryFn: Ci.list, enabled: e }), l = Ke({
    mutationFn: (c) => Ci.save(c),
    onSettled: () => n.invalidateQueries({ queryKey: ["board", "projects"] })
  }), u = s.data ?? [], d = () => {
    !r.trim() || !o.trim() || l.mutate([...u.filter((c) => c.name !== r.trim()), { name: r.trim(), repo: o.trim() }], {
      onSuccess: () => {
        i(""), a("");
      }
    });
  };
  return /* @__PURE__ */ f(Ia, { open: e, onClose: t, title: P("apps.board.project_settings_title"), maxWidth: 620, footer: /* @__PURE__ */ f(nn, { onClick: t, children: P("apps.board.settings_close") }), children: /* @__PURE__ */ A("div", { className: "flex flex-col gap-4", children: [
    /* @__PURE__ */ f("p", { className: "text-[13px] text-muted", children: P("apps.board.projects_intro") }),
    (s.error || l.error) && /* @__PURE__ */ f(Ot, { message: String(s.error || l.error) }),
    u.length === 0 && !s.isLoading && /* @__PURE__ */ f("div", { className: "text-[13px] text-muted", children: P("apps.board.no_projects_in_settings") }),
    u.map((c) => /* @__PURE__ */ A("div", { className: "flex items-center gap-3 rounded-md border border-border px-3 py-2", "data-testid": `board-project-${c.name}`, children: [
      /* @__PURE__ */ A("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ f("div", { className: "text-[14px] font-medium text-text", children: c.name }),
        /* @__PURE__ */ f("div", { className: "truncate font-mono text-[12px] text-muted", children: c.repo })
      ] }),
      /* @__PURE__ */ f(
        "button",
        {
          type: "button",
          "aria-label": P("apps.board.remove_project"),
          disabled: l.isPending,
          onClick: () => l.mutate(u.filter((h) => h.name !== c.name)),
          className: "cursor-pointer rounded-md p-1.5 text-muted hover:bg-bg-hover hover:text-danger disabled:opacity-50",
          children: /* @__PURE__ */ f(Xc, { size: 15 })
        }
      )
    ] }, c.name)),
    /* @__PURE__ */ A("div", { className: "flex flex-col gap-2 rounded-md border border-dashed border-border p-3", children: [
      /* @__PURE__ */ f("div", { className: "text-[13px] font-medium text-text", children: P("apps.board.add_project") }),
      /* @__PURE__ */ f(To, { value: r, onChange: (c) => i(c.target.value), placeholder: P("apps.board.project_name_placeholder") }),
      /* @__PURE__ */ f(To, { value: o, onChange: (c) => a(c.target.value), placeholder: P("apps.board.project_repo_placeholder") }),
      /* @__PURE__ */ f("div", { className: "flex justify-end", children: /* @__PURE__ */ A(nn, { primary: !0, busy: l.isPending, disabled: !r.trim() || !o.trim(), onClick: d, children: [
        /* @__PURE__ */ f(Ol, { size: 13 }),
        " ",
        P("apps.board.add_project_submit")
      ] }) })
    ] })
  ] }) });
}
const Nc = [
  { key: "answer_needed", labelKey: "apps.board.needs_human_open_questions", bar: "bg-warn", dot: "bg-warn", pill: "bg-warn/15 text-warn" },
  { key: "needs_attention", labelKey: "apps.board.needs_human_gate_failed", bar: "bg-danger", dot: "bg-danger", pill: "bg-danger/15 text-danger" },
  { key: "pick_path", labelKey: "apps.board.needs_human_recommendation_pending", bar: "bg-orange-500", dot: "bg-orange-500", pill: "bg-orange-500/15 text-orange-400" },
  { key: "ready_review", labelKey: "apps.board.needs_human_manual_review", bar: "bg-accent", dot: "bg-accent", pill: "bg-accent/15 text-accent" },
  { key: "running", labelKey: "apps.board.status_running", bar: "bg-info", dot: "bg-info", pill: "bg-info/15 text-info" },
  { key: "paused", labelKey: "apps.board.status_paused", bar: "bg-slate-500", dot: "bg-slate-500", pill: "bg-slate-500/20 text-slate-300" },
  { key: "not_started", labelKey: "apps.board.status_not_started", bar: "bg-muted/50", dot: "bg-muted/50", pill: "bg-muted/15 text-muted" },
  { key: "done", labelKey: "apps.board.status_done", bar: "bg-ok", dot: "bg-ok", pill: "bg-ok/15 text-ok" }
], tv = new Map(Nc.map((e) => [e.key, e])), nv = {
  open_questions: "answer_needed",
  gate_failed: "needs_attention",
  recommendation_pending: "pick_path",
  manual_review: "ready_review"
};
function Pa(e, t) {
  var r;
  let n;
  if (t) n = nv[t];
  else if (e.phase === "done") n = "done";
  else {
    const i = (r = e.current_run) == null ? void 0 : r.status;
    n = i === "running" ? "running" : i === "paused" ? "paused" : i === "failed" ? "needs_attention" : "not_started";
  }
  return tv.get(n);
}
function hl(e, t) {
  if (e == null) return "";
  const n = e instanceof Date ? e : new Date(e);
  return Number.isNaN(n.getTime()) ? "" : new Intl.DateTimeFormat(void 0, { ...t, timeZone: "UTC" }).format(n);
}
function rv(e, t) {
  return e.localeCompare(t);
}
const iv = ai.useNavigate ?? (() => null), ov = 3e3, Ac = 864e5, Kt = 44, Nr = "var(--label-w)", fl = 200, gl = 640, av = 272, ml = "team-rocket.label-w", bl = "team-rocket.workspace", sv = { week: 32, quarter: 6 }, Tc = { week: 140, quarter: 540 }, lv = { week: 21, quarter: 90 };
function Cr(e) {
  if (!e) return null;
  const t = new Date(e.length <= 10 ? `${e}T00:00:00Z` : e);
  return Number.isNaN(t.getTime()) ? null : t;
}
function yl(e) {
  return e.toLocaleDateString([], { day: "numeric", month: "short" });
}
function oi(e) {
  return e.toISOString().slice(0, 10);
}
function Ic(e, t) {
  return Math.round((t.getTime() - e.getTime()) / Ac);
}
function at(e, t) {
  return new Date(e.getTime() + t * Ac);
}
function Ar(e) {
  return new Date(Date.UTC(e.getUTCFullYear(), e.getUTCMonth(), e.getUTCDate()));
}
function uv(e) {
  const t = e.getUTCDay();
  return t === 0 || t === 6;
}
function cv(e) {
  return ee(() => {
    const t = Ar(/* @__PURE__ */ new Date()), n = at(t, -lv[e]), r = sv[e], i = Tc[e] * r;
    return {
      anchor: n,
      pxPerDay: r,
      totalPx: i,
      x: (o) => Ic(n, o) * r,
      dateAt: (o) => at(n, Math.round(o / r))
    };
  }, [e]);
}
function Ra({ scale: e, height: t }) {
  const n = ee(() => {
    if (e.pxPerDay < 10) return [];
    const r = [], i = Math.ceil(e.totalPx / e.pxPerDay);
    for (let o = 0; o <= i; o++) {
      const a = at(e.anchor, o);
      uv(a) && r.push({ x: o * e.pxPerDay });
    }
    return r;
  }, [e]);
  return n.length === 0 ? null : /* @__PURE__ */ f("div", { className: "absolute inset-0 pointer-events-none", style: { width: e.totalPx }, children: n.map((r) => /* @__PURE__ */ f("div", { className: "absolute top-0 bg-[var(--bg-hover)]/40", style: { left: r.x, width: e.pxPerDay, height: t } }, r.x)) });
}
function dv({ scale: e, zoom: t }) {
  const n = ee(() => {
    const r = [], i = Tc[t];
    if (t === "week")
      for (let o = 0; o <= i; o += 7) {
        const a = at(e.anchor, o);
        r.push({ x: o * e.pxPerDay, label: hl(a, { month: "short", day: "numeric" }), major: a.getUTCDate() <= 7 });
      }
    else {
      let o = new Date(Date.UTC(e.anchor.getUTCFullYear(), e.anchor.getUTCMonth(), 1));
      const a = at(e.anchor, i);
      for (; o < a; )
        r.push({
          x: Ic(e.anchor, o) * e.pxPerDay,
          label: hl(o, { month: "short", year: "numeric" }),
          major: o.getUTCMonth() % 3 === 0
        }), o = new Date(Date.UTC(o.getUTCFullYear(), o.getUTCMonth() + 1, 1));
    }
    return r;
  }, [e, t]);
  return /* @__PURE__ */ A("div", { className: "relative isolate h-8 border-b border-border-strong bg-bg", style: { width: e.totalPx }, "data-testid": "timeline-header", children: [
    /* @__PURE__ */ f(Ra, { scale: e, height: "100%" }),
    n.map((r) => /* @__PURE__ */ f(
      "div",
      {
        className: `absolute top-0 h-full border-l ${r.major ? "border-border-strong" : "border-border"} pl-1.5 pt-1.5 text-[10px] whitespace-nowrap ${r.major ? "text-text font-semibold" : "text-muted"}`,
        style: { left: r.x },
        children: r.label
      },
      r.x
    ))
  ] });
}
function Pc({ scale: e, height: t }) {
  const n = e.x(Ar(/* @__PURE__ */ new Date()));
  return n < 0 || n > e.totalPx ? null : /* @__PURE__ */ f("div", { className: "absolute top-0 w-px bg-danger z-10 pointer-events-none", style: { left: n, height: t }, "data-testid": "timeline-today-line", children: /* @__PURE__ */ f("div", { className: "absolute -top-1 -left-[3px] w-[7px] h-[7px] rounded-full bg-danger" }) });
}
function pv({
  story: e,
  scale: t,
  onReschedule: n,
  onOpen: r
}) {
  var _;
  const i = Cr(e.start_date), o = Cr(e.due_date), [a, s] = U(null), l = le(null);
  if (!i || !o)
    return /* @__PURE__ */ A(
      "button",
      {
        type: "button",
        onClick: () => {
          const b = Ar(/* @__PURE__ */ new Date());
          n(oi(b), oi(at(b, 3)));
        },
        className: "absolute top-2 flex items-center gap-1 text-[11px] text-muted hover:text-accent hover:border-accent border border-dashed border-border rounded-full px-2.5 py-1 cursor-pointer transition-colors",
        style: { left: t.x(Ar(/* @__PURE__ */ new Date())) },
        "data-testid": `timeline-schedule-${e.id}`,
        children: [
          /* @__PURE__ */ f(id, { size: 11 }),
          P("apps.board.schedule_story")
        ]
      }
    );
  const u = t.x(i), d = Math.max(t.pxPerDay, t.x(o) - u + t.pxPerDay);
  let c = u, h = d;
  a && (a.mode === "move" && (c = u + a.delta), a.mode === "resize-start" && (c = u + a.delta, h = d - a.delta), a.mode === "resize-end" && (h = d + a.delta)), h = Math.max(t.pxPerDay, h);
  const p = (b) => (E) => {
    E.stopPropagation(), E.preventDefault();
    const D = E.clientX;
    l.current = { mode: b, startX: D, startDate: i, dueDate: o };
    try {
      E.target.setPointerCapture(E.pointerId);
    } catch {
    }
    const x = (S) => {
      s({ mode: b, delta: S.clientX - D });
    }, N = () => {
      document.removeEventListener("pointermove", x), document.removeEventListener("pointerup", F), document.removeEventListener("pointercancel", R), s(null);
    }, R = () => {
      N();
    }, F = (S) => {
      const I = Math.round((S.clientX - D) / t.pxPerDay);
      if (N(), I === 0) {
        b === "move" && r();
        return;
      }
      const M = l.current;
      if (!M) return;
      let B = M.startDate, q = M.dueDate;
      b === "move" && (B = at(M.startDate, I), q = at(M.dueDate, I)), b === "resize-start" && (B = at(M.startDate, I), B >= q && (B = at(q, -1))), b === "resize-end" && (q = at(M.dueDate, I), q <= B && (q = at(B, 1))), n(oi(B), oi(q));
    };
    document.addEventListener("pointermove", x), document.addEventListener("pointerup", F), document.addEventListener("pointercancel", R);
  }, g = Ai(e, { key: e.phase ?? "", manual: e.phase === "review" || e.phase === "done" }, e.pending_open_questions, e.recommendation), C = Pa(e, g).bar, v = h < 90;
  return /* @__PURE__ */ A(
    "div",
    {
      className: `absolute top-1/2 -translate-y-1/2 h-6 rounded-full flex items-center px-2.5 text-[11px] font-medium text-accent-fg cursor-grab select-none shadow-sm hover:brightness-110 transition-[filter] ${C}`,
      style: { left: c, width: h },
      onPointerDown: p("move"),
      "data-testid": `timeline-bar-${e.id}`,
      title: e.title,
      children: [
        /* @__PURE__ */ f(
          "div",
          {
            className: "absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize",
            onPointerDown: p("resize-start"),
            "data-testid": `timeline-bar-resize-start-${e.id}`
          }
        ),
        !v && /* @__PURE__ */ A("span", { className: "truncate flex-1", children: [
          g && /* @__PURE__ */ f(uo, { size: 10, className: "inline mr-1 -mt-0.5" }),
          e.title
        ] }),
        ((_ = e.current_run) == null ? void 0 : _.status) === "running" && /* @__PURE__ */ f(Si, { size: 11, className: "animate-spin ml-1 shrink-0" }),
        /* @__PURE__ */ f(
          "div",
          {
            className: "absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize",
            onPointerDown: p("resize-end"),
            "data-testid": `timeline-bar-resize-end-${e.id}`
          }
        ),
        a && /* @__PURE__ */ f(
          "span",
          {
            className: "pointer-events-none absolute left-full top-1/2 z-30 ml-2 -translate-y-1/2 whitespace-nowrap rounded-md border border-border-strong bg-bg-elevated px-2 py-0.5 text-[11px] font-medium text-text shadow-sm",
            "data-testid": `timeline-bar-dates-${e.id}`,
            children: P("apps.board.drag_dates", {
              start: yl(t.dateAt(c)),
              end: yl(t.dateAt(c + h - t.pxPerDay)),
              days: Math.max(1, Math.round(h / t.pxPerDay))
            })
          }
        ),
        v && !a && /* @__PURE__ */ A("span", { className: "absolute left-full ml-2 text-text text-[11px] whitespace-nowrap", children: [
          g && /* @__PURE__ */ f(uo, { size: 10, className: "inline mr-1 -mt-0.5 text-warn" }),
          e.title
        ] })
      ]
    }
  );
}
function hv({
  story: e,
  scale: t,
  phases: n,
  busy: r,
  striped: i,
  last: o,
  onReschedule: a,
  onOpen: s,
  onApprove: l,
  onRequestChanges: u,
  onResumeImplementation: d,
  onResumePlanning: c
}) {
  var M;
  const { attributes: h, listeners: p, setNodeRef: g, transform: y, transition: C, isDragging: v } = _h({ id: e.id }), _ = n.find((B) => B.key === e.phase) ?? { key: "", manual: !1 }, b = Ai(e, _, e.pending_open_questions, e.recommendation), E = Pa(e, b), D = ((M = e.current_run) == null ? void 0 : M.status) === "running", x = e.phase === "review" && !D && !e.recommendation, N = e.phase === "review" && !D && !!e.recommendation, [R, F] = U(!1), [S, I] = U("");
  return /* @__PURE__ */ A(
    "div",
    {
      ref: g,
      style: { transform: _r.Translate.toString(y), transition: C, height: Kt, opacity: v ? 0.5 : 1 },
      className: `flex group ${i ? "bg-[var(--bg-hover)]/30" : ""} hover:bg-[var(--bg-hover)]/60 transition-colors`,
      "data-testid": `timeline-row-${e.id}`,
      children: [
        /* @__PURE__ */ f("div", { className: "shrink-0 sticky left-0 z-20 bg-bg", style: { width: Nr }, children: /* @__PURE__ */ A(
          "div",
          {
            className: `box-border h-full w-full flex items-center gap-1.5 px-2 border-l border-r border-border-strong cursor-pointer bg-bg group-hover:bg-[var(--bg-hover)] transition-colors ${o ? "border-b border-b-border rounded-bl-lg" : ""}`,
            onClick: s,
            children: [
              /* @__PURE__ */ f(
                "button",
                {
                  type: "button",
                  ...h,
                  ...p,
                  onClick: (B) => B.stopPropagation(),
                  className: "text-muted hover:text-text cursor-grab shrink-0 opacity-40 group-hover:opacity-100 transition-opacity",
                  "data-testid": `timeline-reorder-${e.id}`,
                  children: /* @__PURE__ */ f(ed, { size: 14 })
                }
              ),
              /* @__PURE__ */ f(_c, { story: e }),
              /* @__PURE__ */ A("div", { className: "min-w-0 flex-1", children: [
                /* @__PURE__ */ f("div", { className: "text-[12px] text-text truncate font-medium leading-tight", children: e.title }),
                /* @__PURE__ */ A("div", { className: "flex items-center gap-1 mt-0.5 flex-wrap", children: [
                  E.key !== "not_started" && /* @__PURE__ */ f("span", { className: `rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${E.pill}`, "data-testid": `timeline-status-${e.id}`, children: P(E.labelKey) }),
                  e.priority !== null && e.priority !== void 0 && /* @__PURE__ */ f(bi, { variant: "muted", className: "text-[9px]", children: P("apps.board.priority_short", { priority: e.priority }) })
                ] })
              ] }),
              x && !R && /* @__PURE__ */ f(
                "button",
                {
                  type: "button",
                  onClick: (B) => {
                    B.stopPropagation(), F(!0);
                  },
                  disabled: r,
                  className: "text-ok hover:opacity-80 cursor-pointer disabled:opacity-50 shrink-0",
                  "data-testid": `timeline-advance-${e.id}`,
                  title: P("apps.board.mark_reviewed_done"),
                  children: /* @__PURE__ */ f(td, { size: 16 })
                }
              ),
              x && R && /* @__PURE__ */ A("div", { className: "flex items-center gap-1", onClick: (B) => B.stopPropagation(), children: [
                /* @__PURE__ */ f(
                  "input",
                  {
                    value: S,
                    onChange: (B) => I(B.target.value),
                    placeholder: P("apps.board.mr_url_placeholder"),
                    className: "w-20 px-1 py-0.5 text-[10px] rounded border border-border bg-bg text-text placeholder:text-muted focus:outline-none",
                    "data-testid": `timeline-advance-mr-url-${e.id}`,
                    autoFocus: !0
                  }
                ),
                /* @__PURE__ */ f(
                  "button",
                  {
                    type: "button",
                    disabled: !S.trim() || r,
                    onClick: () => l(S.trim()),
                    className: "text-ok cursor-pointer disabled:opacity-50",
                    "data-testid": `timeline-advance-confirm-${e.id}`,
                    title: P("apps.board.mark_reviewed_done"),
                    children: /* @__PURE__ */ f(Cn, { size: 13 })
                  }
                ),
                /* @__PURE__ */ f(
                  "button",
                  {
                    type: "button",
                    disabled: !S.trim() || r,
                    onClick: () => u(S.trim()),
                    className: "text-warn cursor-pointer disabled:opacity-50",
                    "data-testid": `timeline-request-changes-confirm-${e.id}`,
                    title: P("apps.board.request_changes"),
                    children: /* @__PURE__ */ f(nd, { size: 13 })
                  }
                ),
                /* @__PURE__ */ f(
                  "button",
                  {
                    type: "button",
                    onClick: () => F(!1),
                    className: "text-muted cursor-pointer",
                    "data-testid": `timeline-advance-cancel-${e.id}`,
                    children: /* @__PURE__ */ f(Wn, { size: 13 })
                  }
                )
              ] }),
              N && /* @__PURE__ */ A("div", { className: "flex items-center gap-1", onClick: (B) => B.stopPropagation(), title: e.recommendation ?? "", children: [
                /* @__PURE__ */ f(
                  "button",
                  {
                    type: "button",
                    disabled: r,
                    onClick: d,
                    className: "text-accent hover:opacity-80 cursor-pointer disabled:opacity-50 shrink-0",
                    "data-testid": `timeline-resume-implementation-${e.id}`,
                    title: P("apps.board.loop_to_implementation"),
                    children: /* @__PURE__ */ f(Pl, { size: 15 })
                  }
                ),
                /* @__PURE__ */ f(
                  "button",
                  {
                    type: "button",
                    disabled: r,
                    onClick: c,
                    className: "text-warn hover:opacity-80 cursor-pointer disabled:opacity-50 shrink-0",
                    "data-testid": `timeline-resume-planning-${e.id}`,
                    title: P("apps.board.loop_to_planning"),
                    children: /* @__PURE__ */ f(rd, { size: 15 })
                  }
                )
              ] })
            ]
          }
        ) }),
        /* @__PURE__ */ A("div", { className: `relative isolate shrink-0 overflow-hidden ${o ? "border-b border-border" : ""}`, style: { width: t.totalPx }, children: [
          /* @__PURE__ */ f(Ra, { scale: t, height: Kt }),
          /* @__PURE__ */ f(Pc, { scale: t, height: Kt }),
          /* @__PURE__ */ f(pv, { story: e, scale: t, onReschedule: a, onOpen: s })
        ] })
      ]
    }
  );
}
function fv({ stories: e, scale: t, rowIndex: n }) {
  const r = ee(() => new Map(e.map((o) => [o.id, o])), [e]), i = ee(() => {
    const o = [];
    for (const a of e) {
      Cr(a.due_date);
      const s = Cr(a.start_date), l = n.get(a.id);
      if (!(l === void 0 || !s))
        for (const u of a.depends_on) {
          const d = r.get(u), c = n.get(u);
          if (!d || c === void 0) continue;
          const h = Cr(d.due_date);
          h && o.push({
            x1: t.x(h) + t.pxPerDay,
            y1: c * Kt + Kt / 2,
            x2: t.x(s),
            y2: l * Kt + Kt / 2,
            key: `${u}->${a.id}`
          });
        }
    }
    return o;
  }, [e, t, n, r]);
  return i.length === 0 ? null : /* @__PURE__ */ A(
    "svg",
    {
      className: "absolute top-0 left-0 pointer-events-none z-[5]",
      width: t.totalPx,
      height: e.length * Kt,
      "data-testid": "timeline-dependency-arrows",
      children: [
        /* @__PURE__ */ f("defs", { children: /* @__PURE__ */ f("marker", { id: "timeline-arrowhead", markerWidth: "6", markerHeight: "6", refX: "5", refY: "3", orient: "auto", children: /* @__PURE__ */ f("path", { d: "M0,0 L6,3 L0,6 Z", className: "fill-muted" }) }) }),
        i.map((o) => /* @__PURE__ */ f(
          "path",
          {
            d: `M${o.x1},${o.y1} C${o.x1 + 20},${o.y1} ${o.x2 - 20},${o.y2} ${o.x2},${o.y2}`,
            className: "stroke-muted",
            strokeWidth: 1.5,
            fill: "none",
            markerEnd: "url(#timeline-arrowhead)"
          },
          o.key
        ))
      ]
    }
  );
}
function gv({
  epicId: e,
  epicTitle: t,
  stories: n,
  scale: r,
  phases: i,
  busy: o,
  onReorder: a,
  onReschedule: s,
  onOpen: l,
  onApprove: u,
  onRequestChanges: d,
  onResumeImplementation: c,
  onResumePlanning: h
}) {
  const p = tp(ep(la, { activationConstraint: { distance: 4 } })), g = ee(() => new Map(n.map((b, E) => [b.id, E])), [n]), [y, C] = U(!1), v = Nh(e), _ = (b) => {
    const { active: E, over: D } = b;
    if (!D || E.id === D.id) return;
    const x = n.findIndex((R) => R.id === E.id), N = n.findIndex((R) => R.id === D.id);
    x === -1 || N === -1 || a(ua(n, x, N).map((R) => R.id));
  };
  return /* @__PURE__ */ A("div", { className: "mb-4", "data-testid": `timeline-epic-${e}`, children: [
    /* @__PURE__ */ A("div", { className: "flex", children: [
      /* @__PURE__ */ f("div", { className: "shrink-0 sticky left-0 z-20 bg-bg", style: { width: Nr }, children: /* @__PURE__ */ A(
        "button",
        {
          type: "button",
          onClick: () => C((b) => !b),
          className: `box-border flex h-full w-full items-center gap-1.5 px-2 py-1.5 bg-bg-elevated text-[12px] font-semibold text-text cursor-pointer text-left border border-border rounded-tl-lg ${y ? "rounded-bl-lg" : ""}`,
          "data-testid": `timeline-epic-toggle-${e}`,
          children: [
            y ? /* @__PURE__ */ f(_i, { size: 13, className: "text-muted shrink-0" }) : /* @__PURE__ */ f(on, { size: 13, className: "text-muted shrink-0" }),
            /* @__PURE__ */ f("span", { className: `w-1.5 h-1.5 rounded-full shrink-0 ${v.bar}` }),
            /* @__PURE__ */ f("span", { className: "truncate", children: t }),
            /* @__PURE__ */ A("span", { className: "text-muted font-normal shrink-0", children: [
              "(",
              n.length,
              ")"
            ] })
          ]
        }
      ) }),
      /* @__PURE__ */ f("div", { className: "bg-bg-elevated shrink-0 border-y border-border", style: { width: r.totalPx } })
    ] }),
    !y && /* @__PURE__ */ A("div", { className: "relative", children: [
      /* @__PURE__ */ f("div", { className: "absolute pointer-events-none", style: { left: Nr, top: 0 }, children: /* @__PURE__ */ f(fv, { stories: n, scale: r, rowIndex: g }) }),
      /* @__PURE__ */ f(oh, { sensors: p, collisionDetection: ap, onDragEnd: _, children: /* @__PURE__ */ f(yh, { items: n.map((b) => b.id), strategy: mh, children: /* @__PURE__ */ f("div", { className: "divide-y divide-border", children: n.map((b, E) => /* @__PURE__ */ f(
        hv,
        {
          story: b,
          scale: r,
          phases: i,
          busy: o,
          striped: E % 2 === 1,
          last: E === n.length - 1,
          onReschedule: (D, x) => s(b.id, D, x),
          onOpen: () => l(b),
          onApprove: (D) => u(b.id, D),
          onRequestChanges: (D) => d(b.id, D),
          onResumeImplementation: () => c(b.id),
          onResumePlanning: () => h(b.id)
        },
        b.id
      )) }) }) })
    ] })
  ] });
}
function mv(e, t, n) {
  const r = e.indexOf(t), i = r > 0 ? n.get(e[r - 1]) : null, o = r < e.length - 1 ? n.get(e[r + 1]) : null;
  return i != null && o != null ? (i + o) / 2 : i != null ? i + 1e3 : o != null ? o - 1e3 : 0;
}
function bv() {
  return /* @__PURE__ */ f("div", { className: "flex-1 flex flex-col gap-3 animate-pulse", "data-testid": "timeline-loading", children: [0, 1, 2].map((e) => /* @__PURE__ */ A("div", { className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ f("div", { className: "h-5 w-40 rounded bg-bg-elevated" }),
    /* @__PURE__ */ f("div", { className: "h-11 w-full rounded-md bg-bg-elevated" }),
    /* @__PURE__ */ f("div", { className: "h-11 w-full rounded-md bg-bg-elevated" })
  ] }, e)) });
}
function yv() {
  var me;
  const e = tt(), [t, n] = U(null), r = iv(), i = () => new URLSearchParams(window.location.search).get("story"), o = (m) => {
    const K = `${window.location.pathname}?story=${encodeURIComponent(m.id)}`;
    r ? r(K) : window.history.pushState({ ...window.history.state ?? {}, trStory: m.id }, "", K), n(m);
  }, a = () => {
    i() ? window.history.back() : n(null);
  };
  oe(() => {
    const m = () => {
      i() || n(null);
    };
    return window.addEventListener("popstate", m), () => window.removeEventListener("popstate", m);
  }, []), oe(() => {
    if (!t) return;
    const m = (K) => {
      K.key === "Escape" && a();
    };
    return window.addEventListener("keydown", m), () => window.removeEventListener("keydown", m);
  }, [t]);
  const [s, l] = U(!1), [u, d] = U(!1), [c, h] = U("week"), p = cv(c), g = le(null), [y, C] = U(() => {
    const m = Number(localStorage.getItem(ml));
    return m >= fl && m <= gl ? m : av;
  }), [v, _] = U(() => localStorage.getItem(bl) ?? ""), b = lt({ queryKey: ["board", "projects"], queryFn: Ci.list }), E = (m) => {
    _(m), localStorage.setItem(bl, m);
  }, D = (m) => {
    m.preventDefault();
    const K = m.clientX, Q = y;
    let w = Q;
    const V = ($) => {
      w = Math.min(gl, Math.max(fl, Q + $.clientX - K)), C(w);
    }, z = () => {
      window.removeEventListener("pointermove", V), window.removeEventListener("pointerup", z), localStorage.setItem(ml, String(w));
    };
    window.addEventListener("pointermove", V), window.addEventListener("pointerup", z);
  }, x = (m) => {
    const K = g.current;
    K && K.scrollTo({ left: Math.max(0, p.x(Ar(/* @__PURE__ */ new Date())) - 120), behavior: m ? "smooth" : "auto" });
  }, N = le(""), R = lt({ queryKey: ["board", "phases"], queryFn: ke.phases }), F = lt({
    queryKey: ["board", "stories"],
    queryFn: ke.stories,
    refetchInterval: ov
  }), S = Ke({
    mutationFn: ({ storyId: m, mrUrl: K, outcome: Q }) => ke.advance(m, K, Q),
    onSettled: () => e.invalidateQueries({ queryKey: ["board", "stories"] })
  }), I = Ke({
    mutationFn: (m) => ke.resumeImplementation(m),
    onSettled: () => e.invalidateQueries({ queryKey: ["board", "stories"] })
  }), M = Ke({
    mutationFn: (m) => ke.resumePlanning(m),
    onSettled: () => e.invalidateQueries({ queryKey: ["board", "stories"] })
  }), B = Ke({
    mutationFn: ({ storyId: m, fields: K }) => ke.updateStory(m, K),
    // Optimistic: a dragged bar/row applying its new position only once the
    // `bd update` round-trip (and the subsequent refetch) completes reads as
    // "nothing happened" for however long that takes - `bd` is a real
    // subprocess call, not instant. Patch the cached list immediately so the
    // drop sticks right away; onError rolls it back if the write failed.
    onMutate: async ({ storyId: m, fields: K }) => {
      await e.cancelQueries({ queryKey: ["board", "stories"] });
      const Q = e.getQueryData(["board", "stories"]);
      return e.setQueryData(["board", "stories"], (w) => w && {
        ...w,
        stories: w.stories.map((V) => V.id === m ? { ...V, ...K } : V)
      }), { previous: Q };
    },
    onError: (m, K, Q) => {
      Q != null && Q.previous && e.setQueryData(["board", "stories"], Q.previous);
    },
    // Also invalidate THIS story's own detail cache, not just the list -
    // the modal's sidebar reads from ['board','detail', id] separately, and
    // without this a drag on the timeline left it showing stale dates until
    // its own poll next happened to fire (same bug class the modal's own
    // editable fields already dodge, since those invalidate both).
    onSettled: (m, K, { storyId: Q }) => {
      e.invalidateQueries({ queryKey: ["board", "stories"] }), e.invalidateQueries({ queryKey: ["board", "detail", Q] });
    }
  }), q = ee(() => {
    var Q;
    const m = (((Q = F.data) == null ? void 0 : Q.stories) ?? []).filter((w) => !v || w.workspace === v), K = /* @__PURE__ */ new Map();
    for (const w of m)
      K.has(w.epic_id) || K.set(w.epic_id, { epicTitle: w.epic_title, stories: [] }), K.get(w.epic_id).stories.push(w);
    for (const w of K.values())
      w.stories.sort((V, z) => {
        const $ = V.rank ?? 1 / 0, xe = z.rank ?? 1 / 0;
        return $ !== xe ? $ - xe : (V.priority ?? 99) - (z.priority ?? 99) || rv(V.title, z.title);
      });
    return [...K.entries()].map(([w, V]) => ({ epicId: w, ...V }));
  }, [F.data, v]), X = ee(() => {
    var Q, w;
    const m = /* @__PURE__ */ new Map(), K = ((Q = R.data) == null ? void 0 : Q.phases) ?? [];
    for (const V of (((w = F.data) == null ? void 0 : w.stories) ?? []).filter((z) => !v || z.workspace === v)) {
      const z = K.find((xe) => xe.key === V.phase) ?? { key: "", manual: !1 }, $ = Pa(V, Ai(V, z, V.pending_open_questions, V.recommendation));
      m.set($.key, (m.get($.key) ?? 0) + 1);
    }
    return m;
  }, [F.data, R.data, v]), he = S.isPending || B.isPending || I.isPending || M.isPending, te = R.isLoading || F.isLoading;
  oe(() => {
    var Q;
    const m = i();
    if (!m || t) return;
    const K = (((Q = F.data) == null ? void 0 : Q.stories) ?? []).find((w) => w.id === m);
    K && n(K);
  }, [F.data]), oe(() => {
    te || N.current === c || (N.current = c, x(!1));
  }, [te, c]);
  const ye = (m, K, Q) => {
    const w = new Map(m.map((z) => [z.id, z.rank])), V = mv(Q, K, w);
    B.mutate({ storyId: K, fields: { rank: V } });
  };
  return /* @__PURE__ */ A("div", { className: "relative box-border h-full flex flex-col p-4 overflow-hidden", children: [
    /* @__PURE__ */ A("div", { className: "mb-3 flex items-center justify-between", children: [
      /* @__PURE__ */ A("div", { children: [
        /* @__PURE__ */ A("h1", { className: "text-lg font-semibold text-text flex items-center gap-2", children: [
          /* @__PURE__ */ f(Gc, { size: 20, className: "text-accent" }),
          P("apps.board.title")
        ] }),
        /* @__PURE__ */ A("div", { className: "relative", children: [
          /* @__PURE__ */ A(
            "select",
            {
              value: v,
              onChange: (m) => E(m.target.value),
              "aria-label": P("apps.board.workspace"),
              title: P("apps.board.workspace"),
              className: "cursor-pointer appearance-none rounded-md border border-border bg-bg py-1 pl-2 pr-7 text-[12px] text-text outline-none focus:border-accent",
              "data-testid": "timeline-workspace",
              children: [
                /* @__PURE__ */ f("option", { value: "", children: P("apps.board.all_workspaces") }),
                (b.data ?? []).map((m) => /* @__PURE__ */ f("option", { value: m.name, children: m.name }, m.name))
              ]
            }
          ),
          /* @__PURE__ */ f(on, { size: 13, className: "pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-muted" })
        ] })
      ] }),
      /* @__PURE__ */ A("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ f(
          "button",
          {
            type: "button",
            onClick: () => x(!0),
            className: "cursor-pointer rounded-md border border-border px-2 py-1 text-[12px] text-text hover:bg-bg-hover",
            "data-testid": "timeline-today",
            children: P("apps.board.today")
          }
        ),
        /* @__PURE__ */ f("div", { className: "flex items-center gap-0.5 bg-bg-elevated rounded-full p-0.5", "data-testid": "timeline-zoom-toggle", children: ["week", "quarter"].map((m) => /* @__PURE__ */ f(
          "button",
          {
            type: "button",
            onClick: () => h(m),
            className: `text-[11px] px-3 py-1 rounded-full cursor-pointer transition-colors ${c === m ? "bg-accent text-accent-fg" : "text-muted hover:text-text"}`,
            "data-testid": `timeline-zoom-${m}`,
            children: P(m === "week" ? "apps.board.zoom_week" : "apps.board.zoom_quarter")
          },
          m
        )) }),
        /* @__PURE__ */ A(
          "button",
          {
            type: "button",
            onClick: () => l(!0),
            className: "flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-[12px] text-text hover:bg-bg-hover",
            "data-testid": "timeline-open-learning",
            children: [
              /* @__PURE__ */ f(Jc, { size: 13 }),
              " ",
              P("apps.board.learning_title")
            ]
          }
        ),
        /* @__PURE__ */ f(
          "button",
          {
            type: "button",
            onClick: () => d(!0),
            className: "text-muted hover:text-text cursor-pointer p-1.5 rounded-md hover:bg-bg-hover transition-colors",
            "aria-label": P("apps.board.settings"),
            title: P("apps.board.settings"),
            "data-testid": "timeline-open-settings",
            children: /* @__PURE__ */ f(Zc, { size: 16 })
          }
        ),
        /* @__PURE__ */ f(Jw, { workspace: v, onCreated: () => e.invalidateQueries({ queryKey: ["board", "stories"] }) })
      ] })
    ] }),
    /* @__PURE__ */ A("div", { className: "mb-2 flex flex-wrap items-center gap-x-4 gap-y-1", "data-testid": "timeline-legend", children: [
      /* @__PURE__ */ f("span", { className: "text-[11px] font-medium text-muted", children: P("apps.board.legend_title") }),
      Nc.map((m) => /* @__PURE__ */ A("span", { className: "flex items-center gap-1.5 text-[11px] text-text", "data-testid": `timeline-legend-${m.key}`, children: [
        /* @__PURE__ */ f("span", { className: `h-2.5 w-2.5 rounded-full ${m.dot}` }),
        P(m.labelKey),
        /* @__PURE__ */ f("span", { className: "text-muted", children: X.get(m.key) ?? 0 })
      ] }, m.key))
    ] }),
    (R.error || F.error || B.error) && /* @__PURE__ */ f(Ot, { message: String(R.error || F.error || B.error) }),
    te ? /* @__PURE__ */ f(bv, {}) : /* @__PURE__ */ f("div", { className: "flex-1 overflow-auto", ref: g, style: { "--label-w": `${y}px` }, children: /* @__PURE__ */ A("div", { style: { width: `calc(${y}px + ${p.totalPx}px)` }, children: [
      /* @__PURE__ */ A("div", { className: "sticky top-0 z-30 bg-bg flex", children: [
        /* @__PURE__ */ f("div", { className: "box-border shrink-0 border-r border-border-strong sticky left-0 z-20 bg-bg", style: { width: Nr }, children: /* @__PURE__ */ f(
          "div",
          {
            role: "separator",
            "aria-orientation": "vertical",
            title: P("apps.board.resize_stories"),
            onPointerDown: D,
            className: "absolute right-[-3px] top-0 bottom-0 z-20 w-1.5 cursor-col-resize hover:bg-accent/60 active:bg-accent",
            "data-testid": "timeline-label-resize"
          }
        ) }),
        /* @__PURE__ */ f(dv, { scale: p, zoom: c })
      ] }),
      q.length === 0 ? /* @__PURE__ */ f("div", { className: "text-[12px] text-muted px-1 py-4", children: P("apps.board.no_stories") }) : q.map(({ epicId: m, epicTitle: K, stories: Q }) => {
        var w;
        return /* @__PURE__ */ f(
          gv,
          {
            epicId: m,
            epicTitle: K,
            stories: Q,
            scale: p,
            phases: ((w = R.data) == null ? void 0 : w.phases) ?? [],
            busy: he,
            onReorder: (V) => {
              const z = V.find(($, xe) => {
                var ge;
                return ((ge = Q[xe]) == null ? void 0 : ge.id) !== $;
              }) ?? V[0];
              ye(Q, z, V);
            },
            onReschedule: (V, z, $) => B.mutate({ storyId: V, fields: { start_date: z, due_date: $ } }),
            onOpen: o,
            onApprove: (V, z) => S.mutate({ storyId: V, mrUrl: z, outcome: "approved" }),
            onRequestChanges: (V, z) => S.mutate({ storyId: V, mrUrl: z, outcome: "changes_requested" }),
            onResumeImplementation: (V) => I.mutate(V),
            onResumePlanning: (V) => M.mutate(V)
          },
          m
        );
      }),
      /* @__PURE__ */ A("div", { className: "flex h-[480px]", children: [
        /* @__PURE__ */ f("div", { className: "box-border shrink-0 border-r border-border-strong sticky left-0 z-20 bg-bg", style: { width: Nr } }),
        /* @__PURE__ */ A("div", { className: "relative isolate shrink-0 overflow-hidden", style: { width: p.totalPx }, children: [
          /* @__PURE__ */ f(Ra, { scale: p, height: "100%" }),
          /* @__PURE__ */ f(Pc, { scale: p, height: "100%" })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ f(ev, { open: u, onClose: () => d(!1) }),
    /* @__PURE__ */ f(Zw, { open: s, onClose: () => l(!1) }),
    t && /* @__PURE__ */ f(Gw, { story: t, phases: ((me = R.data) == null ? void 0 : me.phases) ?? [], onClose: a })
  ] });
}
const xv = '/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */@layer properties{@supports (((-webkit-hyphens:none)) and (not (margin-trim:block))) or ((-moz-orient:inline) and (not (color:rgb(from red r g b)))){*,:before,:after,::backdrop{--tw-translate-x:0;--tw-translate-y:0;--tw-translate-z:0;--tw-rotate-x:initial;--tw-rotate-y:initial;--tw-rotate-z:initial;--tw-skew-x:initial;--tw-skew-y:initial;--tw-space-y-reverse:0;--tw-divide-y-reverse:0;--tw-border-style:solid;--tw-leading:initial;--tw-font-weight:initial;--tw-shadow:0 0 #0000;--tw-shadow-color:initial;--tw-shadow-alpha:100%;--tw-inset-shadow:0 0 #0000;--tw-inset-shadow-color:initial;--tw-inset-shadow-alpha:100%;--tw-ring-color:initial;--tw-ring-shadow:0 0 #0000;--tw-inset-ring-color:initial;--tw-inset-ring-shadow:0 0 #0000;--tw-ring-inset:initial;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-offset-shadow:0 0 #0000;--tw-blur:initial;--tw-brightness:initial;--tw-contrast:initial;--tw-grayscale:initial;--tw-hue-rotate:initial;--tw-invert:initial;--tw-opacity:initial;--tw-saturate:initial;--tw-sepia:initial;--tw-drop-shadow:initial;--tw-drop-shadow-color:initial;--tw-drop-shadow-alpha:100%;--tw-drop-shadow-size:initial}}}@layer theme{:root,:host{--color-red-500:oklch(63.7% .237 25.331);--color-orange-400:oklch(75% .183 55.934);--color-orange-500:oklch(70.5% .213 47.604);--color-slate-300:oklch(86.9% .022 252.894);--color-slate-500:oklch(55.4% .046 257.417);--color-black:#000;--spacing:.25rem;--text-sm:.875rem;--text-lg:1.125rem;--font-weight-normal:400;--font-weight-medium:500;--font-weight-semibold:600;--leading-tight:1.25;--leading-relaxed:1.625;--animate-spin:spin 1s linear infinite;--animate-pulse:pulse 2s cubic-bezier(.4, 0, .6, 1) infinite;--default-transition-duration:.15s;--default-transition-timing-function:cubic-bezier(.4, 0, .2, 1)}}@layer base,components;@layer utilities{.pointer-events-none{pointer-events:none}.invisible{visibility:hidden}.visible{visibility:visible}.sr-only{clip-path:inset(50%);white-space:nowrap;border-width:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}.absolute{position:absolute}.fixed{position:fixed}.relative{position:relative}.static{position:static}.sticky{position:sticky}.inset-0{top:0;right:0;bottom:0;left:0}.-top-1{top:calc(var(--spacing) * -1)}.top-0{top:0}.top-1{top:var(--spacing)}.top-1\\/2{top:50%}.top-2{top:calc(var(--spacing) * 2)}.top-full{top:100%}.right-0{right:0}.right-2{right:calc(var(--spacing) * 2)}.right-3{right:calc(var(--spacing) * 3)}.right-\\[-3px\\]{right:-3px}.bottom-0{bottom:0}.-left-\\[3px\\]{left:-3px}.left-0{left:0}.left-full{left:100%}.isolate{isolation:isolate}.z-10{z-index:10}.z-20{z-index:20}.z-30{z-index:30}.z-40{z-index:40}.z-50{z-index:50}.z-\\[5\\]{z-index:5}.container{width:100%}@media (min-width:40rem){.container{max-width:40rem}}@media (min-width:48rem){.container{max-width:48rem}}@media (min-width:64rem){.container{max-width:64rem}}@media (min-width:80rem){.container{max-width:80rem}}@media (min-width:96rem){.container{max-width:96rem}}.mx-1{margin-inline:var(--spacing)}.mx-auto{margin-inline:auto}.my-2{margin-block:calc(var(--spacing) * 2)}.my-3{margin-block:calc(var(--spacing) * 3)}.-mt-0{margin-top:0}.-mt-0\\.5{margin-top:calc(var(--spacing) * -.5)}.-mt-2{margin-top:calc(var(--spacing) * -2)}.mt-0{margin-top:0}.mt-0\\.5{margin-top:calc(var(--spacing) * .5)}.mt-1{margin-top:var(--spacing)}.mt-1\\.5{margin-top:calc(var(--spacing) * 1.5)}.mt-2{margin-top:calc(var(--spacing) * 2)}.mt-3{margin-top:calc(var(--spacing) * 3)}.mt-4{margin-top:calc(var(--spacing) * 4)}.mr-1{margin-right:var(--spacing)}.mb-1{margin-bottom:var(--spacing)}.mb-2{margin-bottom:calc(var(--spacing) * 2)}.mb-3{margin-bottom:calc(var(--spacing) * 3)}.mb-4{margin-bottom:calc(var(--spacing) * 4)}.ml-1{margin-left:var(--spacing)}.ml-2{margin-left:calc(var(--spacing) * 2)}.ml-auto{margin-left:auto}.box-border{box-sizing:border-box}.block{display:block}.contents{display:contents}.flex{display:flex}.grid{display:grid}.hidden{display:none}.inline{display:inline}.inline-block{display:inline-block}.inline-flex{display:inline-flex}.table{display:table}.h-1{height:var(--spacing)}.h-1\\.5{height:calc(var(--spacing) * 1.5)}.h-2{height:calc(var(--spacing) * 2)}.h-2\\.5{height:calc(var(--spacing) * 2.5)}.h-5{height:calc(var(--spacing) * 5)}.h-6{height:calc(var(--spacing) * 6)}.h-8{height:calc(var(--spacing) * 8)}.h-11{height:calc(var(--spacing) * 11)}.h-\\[7px\\]{height:7px}.h-\\[480px\\]{height:480px}.h-full{height:100%}.max-h-80{max-height:calc(var(--spacing) * 80)}.max-h-96{max-height:calc(var(--spacing) * 96)}.max-h-\\[90vh\\]{max-height:90vh}.min-h-0{min-height:0}.min-h-\\[80px\\]{min-height:80px}.min-h-\\[96px\\]{min-height:96px}.min-h-\\[160px\\]{min-height:160px}.w-1{width:var(--spacing)}.w-1\\.5{width:calc(var(--spacing) * 1.5)}.w-2{width:calc(var(--spacing) * 2)}.w-2\\.5{width:calc(var(--spacing) * 2.5)}.w-10{width:calc(var(--spacing) * 10)}.w-20{width:calc(var(--spacing) * 20)}.w-40{width:calc(var(--spacing) * 40)}.w-\\[7px\\]{width:7px}.w-\\[280px\\]{width:280px}.w-\\[300px\\]{width:300px}.w-full{width:100%}.w-px{width:1px}.max-w-\\[1400px\\]{max-width:1400px}.min-w-0{min-width:0}.min-w-\\[120px\\]{min-width:120px}.flex-1{flex:1}.shrink-0{flex-shrink:0}.grow{flex-grow:1}.border-collapse{border-collapse:collapse}.-translate-y-1{--tw-translate-y:calc(var(--spacing) * -1);translate:var(--tw-translate-x) var(--tw-translate-y)}.-translate-y-1\\/2{--tw-translate-y: -50% ;translate:var(--tw-translate-x) var(--tw-translate-y)}.transform{transform:var(--tw-rotate-x, ) var(--tw-rotate-y, ) var(--tw-rotate-z, ) var(--tw-skew-x, ) var(--tw-skew-y, )}.animate-pulse{animation:var(--animate-pulse)}.animate-spin{animation:var(--animate-spin)}.cursor-col-resize{cursor:col-resize}.cursor-ew-resize{cursor:ew-resize}.cursor-grab{cursor:grab}.cursor-pointer{cursor:pointer}.resize{resize:both}.resize-y{resize:vertical}.list-decimal{list-style-type:decimal}.list-disc{list-style-type:disc}.appearance-none{-webkit-appearance:none;-moz-appearance:none;appearance:none}.grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.grid-cols-\\[max-content_1fr\\]{grid-template-columns:max-content 1fr}.flex-col{flex-direction:column}.flex-wrap{flex-wrap:wrap}.items-center{align-items:center}.items-end{align-items:flex-end}.items-start{align-items:flex-start}.justify-between{justify-content:space-between}.justify-center{justify-content:center}.justify-end{justify-content:flex-end}.gap-0{gap:0}.gap-0\\.5{gap:calc(var(--spacing) * .5)}.gap-1{gap:var(--spacing)}.gap-1\\.5{gap:calc(var(--spacing) * 1.5)}.gap-2{gap:calc(var(--spacing) * 2)}.gap-3{gap:calc(var(--spacing) * 3)}.gap-4{gap:calc(var(--spacing) * 4)}.gap-5{gap:calc(var(--spacing) * 5)}:where(.space-y-0>:not(:last-child)){--tw-space-y-reverse:0;margin-block:0}:where(.space-y-0\\.5>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * .5) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * .5) * calc(1 - var(--tw-space-y-reverse)))}.gap-x-3{column-gap:calc(var(--spacing) * 3)}.gap-x-4{column-gap:calc(var(--spacing) * 4)}.gap-y-0{row-gap:0}.gap-y-0\\.5{row-gap:calc(var(--spacing) * .5)}.gap-y-1{row-gap:var(--spacing)}:where(.divide-y>:not(:last-child)){--tw-divide-y-reverse:0;border-bottom-style:var(--tw-border-style);border-top-style:var(--tw-border-style);border-top-width:calc(1px * var(--tw-divide-y-reverse));border-bottom-width:calc(1px * calc(1 - var(--tw-divide-y-reverse)))}:where(.divide-border>:not(:last-child)){border-color:var(--border)}.self-end{align-self:flex-end}.self-stretch{align-self:stretch}.truncate{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.overflow-auto{overflow:auto}.overflow-clip{overflow:clip}.overflow-hidden{overflow:hidden}.overflow-x-auto{overflow-x:auto}.overflow-y-auto{overflow-y:auto}.rounded{border-radius:.25rem}.rounded-full{border-radius:2147483647px}.rounded-lg{border-radius:var(--radius-lg)}.rounded-md{border-radius:var(--radius-md)}.rounded-xl{border-radius:var(--radius-xl)}.rounded-tl-lg{border-top-left-radius:var(--radius-lg)}.rounded-b{border-bottom-right-radius:.25rem;border-bottom-left-radius:.25rem}.rounded-bl-lg{border-bottom-left-radius:var(--radius-lg)}.border{border-style:var(--tw-border-style);border-width:1px}.border-2{border-style:var(--tw-border-style);border-width:2px}.border-y{border-block-style:var(--tw-border-style);border-block-width:1px}.border-t{border-top-style:var(--tw-border-style);border-top-width:1px}.border-r{border-right-style:var(--tw-border-style);border-right-width:1px}.border-b{border-bottom-style:var(--tw-border-style);border-bottom-width:1px}.border-b-2{border-bottom-style:var(--tw-border-style);border-bottom-width:2px}.border-l{border-left-style:var(--tw-border-style);border-left-width:1px}.border-l-2{border-left-style:var(--tw-border-style);border-left-width:2px}.border-dashed{--tw-border-style:dashed;border-style:dashed}.border-accent,.border-accent\\/40{border-color:var(--accent)}@supports (color:color-mix(in lab,red,red)){.border-accent\\/40{border-color:color-mix(in oklab,var(--accent) 40%,transparent)}}.border-border{border-color:var(--border)}.border-border-strong{border-color:var(--border-strong)}.border-danger{border-color:var(--danger)}.border-transparent{border-color:#0000}.border-warn{border-color:var(--warn)}.border-b-border{border-bottom-color:var(--border)}.border-l-accent{border-left-color:var(--accent)}.border-l-border{border-left-color:var(--border)}.border-l-danger{border-left-color:var(--danger)}.border-l-warn{border-left-color:var(--warn)}.bg-\\[var\\(--bg-hover\\)\\]\\/30{background-color:var(--bg-hover)}@supports (color:color-mix(in lab,red,red)){.bg-\\[var\\(--bg-hover\\)\\]\\/30{background-color:color-mix(in oklab,var(--bg-hover) 30%,transparent)}}.bg-\\[var\\(--bg-hover\\)\\]\\/40{background-color:var(--bg-hover)}@supports (color:color-mix(in lab,red,red)){.bg-\\[var\\(--bg-hover\\)\\]\\/40{background-color:color-mix(in oklab,var(--bg-hover) 40%,transparent)}}.bg-accent,.bg-accent\\/5{background-color:var(--accent)}@supports (color:color-mix(in lab,red,red)){.bg-accent\\/5{background-color:color-mix(in oklab,var(--accent) 5%,transparent)}}.bg-accent\\/10{background-color:var(--accent)}@supports (color:color-mix(in lab,red,red)){.bg-accent\\/10{background-color:color-mix(in oklab,var(--accent) 10%,transparent)}}.bg-accent\\/15{background-color:var(--accent)}@supports (color:color-mix(in lab,red,red)){.bg-accent\\/15{background-color:color-mix(in oklab,var(--accent) 15%,transparent)}}.bg-aim{background-color:var(--aim)}.bg-aim-subtle{background-color:var(--aim-subtle)}.bg-bg{background-color:var(--bg)}.bg-bg-elevated{background-color:var(--bg-elevated)}.bg-bg-hover{background-color:var(--bg-hover)}.bg-black{background-color:var(--color-black)}.bg-black\\/50{background-color:#00000080}@supports (color:color-mix(in lab,red,red)){.bg-black\\/50{background-color:color-mix(in oklab,var(--color-black) 50%,transparent)}}.bg-border{background-color:var(--border)}.bg-danger{background-color:var(--danger)}.bg-danger-subtle{background-color:var(--danger-subtle)}.bg-danger\\/10{background-color:var(--danger)}@supports (color:color-mix(in lab,red,red)){.bg-danger\\/10{background-color:color-mix(in oklab,var(--danger) 10%,transparent)}}.bg-danger\\/15{background-color:var(--danger)}@supports (color:color-mix(in lab,red,red)){.bg-danger\\/15{background-color:color-mix(in oklab,var(--danger) 15%,transparent)}}.bg-info,.bg-info\\/15{background-color:var(--info)}@supports (color:color-mix(in lab,red,red)){.bg-info\\/15{background-color:color-mix(in oklab,var(--info) 15%,transparent)}}.bg-muted,.bg-muted\\/15{background-color:var(--muted)}@supports (color:color-mix(in lab,red,red)){.bg-muted\\/15{background-color:color-mix(in oklab,var(--muted) 15%,transparent)}}.bg-muted\\/50{background-color:var(--muted)}@supports (color:color-mix(in lab,red,red)){.bg-muted\\/50{background-color:color-mix(in oklab,var(--muted) 50%,transparent)}}.bg-ok{background-color:var(--ok)}.bg-ok-subtle{background-color:var(--ok-subtle)}.bg-ok\\/15{background-color:var(--ok)}@supports (color:color-mix(in lab,red,red)){.bg-ok\\/15{background-color:color-mix(in oklab,var(--ok) 15%,transparent)}}.bg-orange-500{background-color:var(--color-orange-500)}.bg-orange-500\\/15{background-color:#fe6e0026}@supports (color:color-mix(in lab,red,red)){.bg-orange-500\\/15{background-color:color-mix(in oklab,var(--color-orange-500) 15%,transparent)}}.bg-slate-500{background-color:var(--color-slate-500)}.bg-slate-500\\/20{background-color:#62748e33}@supports (color:color-mix(in lab,red,red)){.bg-slate-500\\/20{background-color:color-mix(in oklab,var(--color-slate-500) 20%,transparent)}}.bg-transparent{background-color:#0000}.bg-warn{background-color:var(--warn)}.bg-warn-subtle{background-color:var(--warn-subtle)}.bg-warn\\/5{background-color:var(--warn)}@supports (color:color-mix(in lab,red,red)){.bg-warn\\/5{background-color:color-mix(in oklab,var(--warn) 5%,transparent)}}.bg-warn\\/10{background-color:var(--warn)}@supports (color:color-mix(in lab,red,red)){.bg-warn\\/10{background-color:color-mix(in oklab,var(--warn) 10%,transparent)}}.bg-warn\\/15{background-color:var(--warn)}@supports (color:color-mix(in lab,red,red)){.bg-warn\\/15{background-color:color-mix(in oklab,var(--warn) 15%,transparent)}}.fill-muted{fill:var(--muted)}.stroke-muted{stroke:var(--muted)}.p-0{padding:0}.p-0\\.5{padding:calc(var(--spacing) * .5)}.p-1{padding:var(--spacing)}.p-1\\.5{padding:calc(var(--spacing) * 1.5)}.p-2{padding:calc(var(--spacing) * 2)}.p-3{padding:calc(var(--spacing) * 3)}.p-4{padding:calc(var(--spacing) * 4)}.px-1{padding-inline:var(--spacing)}.px-1\\.5{padding-inline:calc(var(--spacing) * 1.5)}.px-2{padding-inline:calc(var(--spacing) * 2)}.px-2\\.5{padding-inline:calc(var(--spacing) * 2.5)}.px-3{padding-inline:calc(var(--spacing) * 3)}.px-4{padding-inline:calc(var(--spacing) * 4)}.px-5{padding-inline:calc(var(--spacing) * 5)}.px-6{padding-inline:calc(var(--spacing) * 6)}.px-8{padding-inline:calc(var(--spacing) * 8)}.py-0{padding-block:0}.py-0\\.5{padding-block:calc(var(--spacing) * .5)}.py-1{padding-block:var(--spacing)}.py-1\\.5{padding-block:calc(var(--spacing) * 1.5)}.py-2{padding-block:calc(var(--spacing) * 2)}.py-3{padding-block:calc(var(--spacing) * 3)}.py-4{padding-block:calc(var(--spacing) * 4)}.py-5{padding-block:calc(var(--spacing) * 5)}.py-8{padding-block:calc(var(--spacing) * 8)}.py-\\[2px\\]{padding-block:2px}.pt-1{padding-top:var(--spacing)}.pt-1\\.5{padding-top:calc(var(--spacing) * 1.5)}.pr-1{padding-right:var(--spacing)}.pr-7{padding-right:calc(var(--spacing) * 7)}.pr-10{padding-right:calc(var(--spacing) * 10)}.pb-1{padding-bottom:var(--spacing)}.pb-8{padding-bottom:calc(var(--spacing) * 8)}.pl-1{padding-left:var(--spacing)}.pl-1\\.5{padding-left:calc(var(--spacing) * 1.5)}.pl-2{padding-left:calc(var(--spacing) * 2)}.pl-3{padding-left:calc(var(--spacing) * 3)}.pl-5{padding-left:calc(var(--spacing) * 5)}.text-center{text-align:center}.text-left{text-align:left}.align-top{vertical-align:top}.font-mono{font-family:var(--mono)}.text-lg{font-size:var(--text-lg);line-height:var(--tw-leading,1.75rem)}.text-sm{font-size:var(--text-sm);line-height:var(--tw-leading,1.25rem)}.text-\\[9px\\]{font-size:9px}.text-\\[10px\\]{font-size:10px}.text-\\[11px\\]{font-size:11px}.text-\\[12px\\]{font-size:12px}.text-\\[13px\\]{font-size:13px}.text-\\[14px\\]{font-size:14px}.text-\\[15px\\]{font-size:15px}.text-\\[16px\\]{font-size:16px}.text-\\[18px\\]{font-size:18px}.leading-relaxed{--tw-leading:var(--leading-relaxed);line-height:var(--leading-relaxed)}.leading-tight{--tw-leading:var(--leading-tight);line-height:var(--leading-tight)}.font-medium{--tw-font-weight:var(--font-weight-medium);font-weight:var(--font-weight-medium)}.font-normal{--tw-font-weight:var(--font-weight-normal);font-weight:var(--font-weight-normal)}.font-semibold{--tw-font-weight:var(--font-weight-semibold);font-weight:var(--font-weight-semibold)}.break-words{overflow-wrap:break-word}.whitespace-nowrap{white-space:nowrap}.whitespace-pre-wrap{white-space:pre-wrap}.text-accent{color:var(--accent)}.text-accent-fg{color:var(--accent-fg)}.text-aim{color:var(--aim)}.text-danger{color:var(--danger)}.text-danger-text{color:var(--danger-text)}.text-info{color:var(--info)}.text-muted{color:var(--muted)}.text-ok{color:var(--ok)}.text-ok-text{color:var(--ok-text)}.text-orange-400{color:var(--color-orange-400)}.text-red-500{color:var(--color-red-500)}.text-slate-300{color:var(--color-slate-300)}.text-text{color:var(--text)}.text-warn{color:var(--warn)}.text-warn-text{color:var(--warn-text)}.uppercase{text-transform:uppercase}.italic{font-style:italic}.underline{text-decoration-line:underline}.underline-offset-2{text-underline-offset:2px}.opacity-40{opacity:.4}.opacity-60{opacity:.6}.opacity-70{opacity:.7}.shadow-lg{--tw-shadow:var(--shadow-lg);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.shadow-sm{--tw-shadow:var(--shadow-sm);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.ring{--tw-ring-shadow:var(--tw-ring-inset, ) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.filter{filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.transition{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke,--tw-gradient-from,--tw-gradient-via,--tw-gradient-to,opacity,box-shadow,transform,translate,scale,rotate,filter,-webkit-backdrop-filter,backdrop-filter,display,content-visibility,overlay,pointer-events;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-\\[filter\\]{transition-property:filter;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-all{transition-property:all;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-colors{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke,--tw-gradient-from,--tw-gradient-via,--tw-gradient-to;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-opacity{transition-property:opacity;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.outline-none{--tw-outline-style:none;outline-style:none}.select-none{-webkit-user-select:none;user-select:none}@media (hover:hover){:is(:where(.group):hover .group-hover\\:bg-\\[var\\(--bg-hover\\)\\]){background-color:var(--bg-hover)}:is(:where(.group):hover .group-hover\\:opacity-100){opacity:1}}.placeholder\\:text-muted::placeholder{color:var(--muted)}.first\\:mt-0:first-child{margin-top:0}.last\\:mb-0:last-child{margin-bottom:0}@media (hover:hover){.hover\\:border-accent:hover{border-color:var(--accent)}.hover\\:border-border-strong:hover{border-color:var(--border-strong)}.hover\\:border-danger:hover{border-color:var(--danger)}.hover\\:bg-\\[var\\(--bg-hover\\)\\]\\/60:hover{background-color:var(--bg-hover)}@supports (color:color-mix(in lab,red,red)){.hover\\:bg-\\[var\\(--bg-hover\\)\\]\\/60:hover{background-color:color-mix(in oklab,var(--bg-hover) 60%,transparent)}}.hover\\:bg-accent-hover:hover{background-color:var(--accent-hover)}.hover\\:bg-accent\\/60:hover{background-color:var(--accent)}@supports (color:color-mix(in lab,red,red)){.hover\\:bg-accent\\/60:hover{background-color:color-mix(in oklab,var(--accent) 60%,transparent)}}.hover\\:bg-bg-hover:hover{background-color:var(--bg-hover)}.hover\\:bg-danger-subtle:hover{background-color:var(--danger-subtle)}.hover\\:text-accent:hover{color:var(--accent)}.hover\\:text-accent-hover:hover{color:var(--accent-hover)}.hover\\:text-danger:hover{color:var(--danger)}.hover\\:text-text:hover{color:var(--text)}.hover\\:opacity-80:hover{opacity:.8}.hover\\:opacity-100:hover{opacity:1}.hover\\:brightness-110:hover{--tw-brightness:brightness(110%);filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}}.focus\\:border-accent:focus{border-color:var(--accent)}.focus\\:ring-1:focus{--tw-ring-shadow:var(--tw-ring-inset, ) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.focus\\:ring-accent:focus{--tw-ring-color:var(--accent)}.focus\\:outline-none:focus{--tw-outline-style:none;outline-style:none}.active\\:scale-\\[0\\.97\\]:active{scale:.97}.active\\:bg-accent:active{background-color:var(--accent)}.disabled\\:cursor-not-allowed:disabled{cursor:not-allowed}.disabled\\:border-transparent:disabled{border-color:#0000}.disabled\\:bg-bg-hover:disabled{background-color:var(--bg-hover)}.disabled\\:text-muted:disabled{color:var(--muted)}.disabled\\:opacity-30:disabled{opacity:.3}.disabled\\:opacity-50:disabled{opacity:.5}.disabled\\:opacity-60:disabled{opacity:.6}}@property --tw-translate-x{syntax:"*";inherits:false;initial-value:0}@property --tw-translate-y{syntax:"*";inherits:false;initial-value:0}@property --tw-translate-z{syntax:"*";inherits:false;initial-value:0}@property --tw-rotate-x{syntax:"*";inherits:false}@property --tw-rotate-y{syntax:"*";inherits:false}@property --tw-rotate-z{syntax:"*";inherits:false}@property --tw-skew-x{syntax:"*";inherits:false}@property --tw-skew-y{syntax:"*";inherits:false}@property --tw-space-y-reverse{syntax:"*";inherits:false;initial-value:0}@property --tw-divide-y-reverse{syntax:"*";inherits:false;initial-value:0}@property --tw-border-style{syntax:"*";inherits:false;initial-value:solid}@property --tw-leading{syntax:"*";inherits:false}@property --tw-font-weight{syntax:"*";inherits:false}@property --tw-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-shadow-color{syntax:"*";inherits:false}@property --tw-shadow-alpha{syntax:"<percentage>";inherits:false;initial-value:100%}@property --tw-inset-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-inset-shadow-color{syntax:"*";inherits:false}@property --tw-inset-shadow-alpha{syntax:"<percentage>";inherits:false;initial-value:100%}@property --tw-ring-color{syntax:"*";inherits:false}@property --tw-ring-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-inset-ring-color{syntax:"*";inherits:false}@property --tw-inset-ring-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-ring-inset{syntax:"*";inherits:false}@property --tw-ring-offset-width{syntax:"<length>";inherits:false;initial-value:0}@property --tw-ring-offset-color{syntax:"*";inherits:false;initial-value:#fff}@property --tw-ring-offset-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-blur{syntax:"*";inherits:false}@property --tw-brightness{syntax:"*";inherits:false}@property --tw-contrast{syntax:"*";inherits:false}@property --tw-grayscale{syntax:"*";inherits:false}@property --tw-hue-rotate{syntax:"*";inherits:false}@property --tw-invert{syntax:"*";inherits:false}@property --tw-opacity{syntax:"*";inherits:false}@property --tw-saturate{syntax:"*";inherits:false}@property --tw-sepia{syntax:"*";inherits:false}@property --tw-drop-shadow{syntax:"*";inherits:false}@property --tw-drop-shadow-color{syntax:"*";inherits:false}@property --tw-drop-shadow-alpha{syntax:"<percentage>";inherits:false;initial-value:100%}@property --tw-drop-shadow-size{syntax:"*";inherits:false}@keyframes spin{to{transform:rotate(360deg)}}@keyframes pulse{50%{opacity:.5}}', xl = "team-rocket-board-css";
if (typeof document < "u" && !document.getElementById(xl)) {
  const e = document.createElement("style");
  e.id = xl, e.textContent = xv, document.head.appendChild(e);
}
function Ev() {
  const [e] = U(() => new Pd({ defaultOptions: { queries: { refetchOnWindowFocus: !1, retry: 1 } } }));
  return /* @__PURE__ */ f(ad, { client: e, children: /* @__PURE__ */ f(yv, {}) });
}
export {
  Ev as default
};
