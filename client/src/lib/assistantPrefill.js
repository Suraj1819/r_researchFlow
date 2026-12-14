import { useEffect, useRef } from 'react';

const mounted = new Map();
const pending = new Map();
const DRAFT_TIMEOUT = 15_000;

function formKey(form, owner) {
  return JSON.stringify([owner, form]);
}

function applyDraft(handler, entry) {
  clearTimeout(entry.timer);

  Promise.resolve()
    .then(() => handler(entry.draft))
    .then((result) => entry.complete({ status: 'applied', count: result?.length ?? 0 }),
      () => entry.complete({ status: 'error', count: 0 }));
}

export function publishPrefill(form, draft, owner) {
  const key = formKey(form, owner);
  const appliesImmediately = mounted.has(key);

  const result = new Promise((complete) => {
    const previous = pending.get(key);
    if (previous) {
      clearTimeout(previous.timer);
      pending.delete(key);
      previous.complete({ status: 'superseded', count: 0 });
    }

    const entry = { draft, complete };
    const handler = mounted.get(key);
    if (handler) {
      applyDraft(handler, entry);
      return;
    }

    entry.timer = setTimeout(() => {
      if (pending.get(key) === entry) pending.delete(key);
      complete({ status: 'timeout', count: 0 });
    }, DRAFT_TIMEOUT);
    pending.set(key, entry);
  });

  return { appliesImmediately, result };
}

export function useAssistantPrefill(form, apply, owner) {
  const latest = useRef(apply);

  useEffect(() => {
    latest.current = apply;
  }, [apply]);

  useEffect(() => {
    if (!form || !owner) return undefined;

    const key = formKey(form, owner);
    const handler = (draft) => latest.current(draft);
    mounted.set(key, handler);

    const entry = pending.get(key);
    if (entry) {
      pending.delete(key);
      applyDraft(handler, entry);
    }

    return () => {
      if (mounted.get(key) === handler) mounted.delete(key);
    };
  }, [form, owner]);
}

export function mergePrefill(current, { fields = {}, overwrite = false } = {}) {
  const next = { ...current };

  for (const [key, value] of Object.entries(fields)) {
    if (!Object.hasOwn(current, key)) continue;
    if (typeof value !== 'string' || !value.trim()) continue;

    const filled = String(current[key] ?? '').trim() !== '';
    if (overwrite || !filled) next[key] = value;
  }

  return next;
}
