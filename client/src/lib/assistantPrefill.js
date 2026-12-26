import { useEffect, useRef } from 'react';

const mounted = new Map();
const pending = new Map();
const DRAFT_TIMEOUT = 15_000;

/**
 * Generates a stable composite key scoped to both owner (user id) and form name.
 * Returns null when either identifier is missing.
 */
function formKey(form, owner) {
  if (!form || !owner) return null;
  return JSON.stringify([String(owner), String(form)]);
}

/**
 * Clones the draft payload safely so external mutations cannot corrupt
 * a queued prefill while waiting for the target route to mount.
 */
function cloneDraft(draft) {
  if (!draft || typeof draft !== 'object') return draft;

  const cloned = { ...draft };
  if (draft.fields && typeof draft.fields === 'object' && !Array.isArray(draft.fields)) {
    cloned.fields = { ...draft.fields };
  }
  return cloned;
}

/**
 * Normalizes the return value of a form's apply(draft) callback into a safe non-negative integer.
 * Supports:
 * - number (e.g. 3)
 * - array of filled field keys (e.g. ['title', 'branch'])
 * - object with numeric count (e.g. { count: 3 })
 * - object with appliedKeys array (e.g. { appliedKeys: ['title'] })
 */
function normalizeCount(result) {
  if (typeof result === 'number' && Number.isFinite(result)) {
    return Math.max(0, Math.floor(result));
  }
  if (Array.isArray(result)) {
    return result.length;
  }
  if (result && typeof result === 'object') {
    if (typeof result.count === 'number' && Number.isFinite(result.count)) {
      return Math.max(0, Math.floor(result.count));
    }
    if (Array.isArray(result.appliedKeys)) {
      return result.appliedKeys.length;
    }
  }
  return 0;
}

/**
 * Safely settles a pending entry once.
 */
function settleEntry(entry, payload) {
  if (!entry || entry.settled) return;
  entry.settled = true;
  if (entry.timer) {
    clearTimeout(entry.timer);
    entry.timer = null;
  }
  entry.complete(payload);
}

/**
 * Executes a mounted form handler with a draft and resolves the caller's promise.
 */
function applyDraft(handler, entry) {
  if (entry.settled) return;

  Promise.resolve()
    .then(() => handler(entry.draft))
    .then(
      (result) => {
        settleEntry(entry, {
          status: 'applied',
          count: normalizeCount(result),
        });
      },
      (error) => {
        settleEntry(entry, {
          status: 'error',
          count: 0,
          error: error instanceof Error ? error.message : 'Prefill handler failed',
        });
      },
    );
}

/**
 * Publishes an assistant prefill draft for a specific user (owner) and form.
 * - If the target form is already mounted, it applies immediately.
 * - Otherwise, it queues the draft until the form mounts or DRAFT_TIMEOUT expires.
 * - Any earlier pending draft for the same (owner, form) is marked as `superseded`.
 */
export function publishPrefill(form, draft, owner) {
  const key = formKey(form, owner);
  if (!key) {
    return {
      appliesImmediately: false,
      result: Promise.resolve({ status: 'invalid', count: 0 }),
    };
  }

  const appliesImmediately = mounted.has(key);

  const result = new Promise((complete) => {
    const previous = pending.get(key);
    if (previous) {
      pending.delete(key);
      settleEntry(previous, { status: 'superseded', count: 0 });
    }

    const entry = {
      draft: cloneDraft(draft),
      settled: false,
      timer: null,
      complete,
    };

    const handler = mounted.get(key);
    if (handler) {
      applyDraft(handler, entry);
      return;
    }

    entry.timer = setTimeout(() => {
      if (pending.get(key) === entry) {
        pending.delete(key);
      }
      settleEntry(entry, { status: 'timeout', count: 0 });
    }, DRAFT_TIMEOUT);

    pending.set(key, entry);
  });

  return { appliesImmediately, result };
}

/**
 * Checks whether a queued prefill is currently waiting for this form and owner.
 */
export function hasPendingPrefill(form, owner) {
  const key = formKey(form, owner);
  return key ? pending.has(key) : false;
}

/**
 * Cancels and clears a queued prefill (useful on logout or route reset).
 * If called with no arguments, clears all pending drafts.
 */
export function clearPendingPrefill(form, owner) {
  if (!form && !owner) {
    for (const entry of pending.values()) {
      settleEntry(entry, { status: 'cancelled', count: 0 });
    }
    pending.clear();
    return;
  }

  const key = formKey(form, owner);
  if (!key) return;

  const entry = pending.get(key);
  if (entry) {
    pending.delete(key);
    settleEntry(entry, { status: 'cancelled', count: 0 });
  }
}

/**
 * React hook for forms to register themselves as targets for assistant autofill.
 * Uses a ref for `apply` so forms don't needlessly unregister/re-register on every render.
 */
export function useAssistantPrefill(form, apply, owner) {
  const latest = useRef(apply);

  useEffect(() => {
    latest.current = apply;
  }, [apply]);

  useEffect(() => {
    const key = formKey(form, owner);
    if (!key) return undefined;

    const handler = (draft) => latest.current?.(draft);
    mounted.set(key, handler);

    const entry = pending.get(key);
    if (entry) {
      pending.delete(key);
      applyDraft(handler, entry);
    }

    return () => {
      if (mounted.get(key) === handler) {
        mounted.delete(key);
      }
    };
  }, [form, owner]);
}

/**
 * Merges incoming prefill fields into the current form state and returns detailed metadata:
 * `{ next, count, appliedKeys }`
 */
export function mergePrefillWithMeta(current, { fields = {}, overwrite = false } = {}) {
  const safeCurrent = current && typeof current === 'object' ? current : {};
  const next = { ...safeCurrent };
  const appliedKeys = [];

  if (!fields || typeof fields !== 'object') {
    return { next, count: 0, appliedKeys };
  }

  for (const [key, value] of Object.entries(fields)) {
    if (!Object.hasOwn(safeCurrent, key)) continue;
    if (typeof value !== 'string') continue;

    const trimmed = value.trim();
    if (!trimmed) continue;

    const currentVal = safeCurrent[key];
    const isFilled = String(currentVal ?? '').trim() !== '';

    if (overwrite || !isFilled) {
      if (currentVal !== value) {
        next[key] = value;
        appliedKeys.push(key);
      }
    }
  }

  return {
    next,
    count: appliedKeys.length,
    appliedKeys,
  };
}

/**
 * Backward-compatible helper that returns only the merged state object.
 */
export function mergePrefill(current, options = {}) {
  return mergePrefillWithMeta(current, options).next;
}