// What a learner has done. The caller decides where it is saved.
export const EMPTY = { done: {}, drafts: {}, last: null };

export function makeStore(state, save) {
  return {
    isDone: (id) => Object.hasOwn(state.done, id),
    draft: (id) => (Object.hasOwn(state.drafts, id) ? state.drafts[id] : null),
    get isEmpty() { return !state.last && !Object.keys(state.done).length && !Object.keys(state.drafts).length; },
    get last() { return state.last; },
    /** Everything, for a progress file. */
    get all() { return structuredClone(state); },
    /** Add progress from elsewhere. Nothing finished is lost, and code from elsewhere replaces code here. */
    merge({ done, drafts, last }) {
      for (const [id, date] of Object.entries(done)) if (!Object.hasOwn(state.done, id) || date < state.done[id]) state.done[id] = date;
      Object.assign(state.drafts, drafts);
      state.last = last ?? state.last;
      save(state);
    },
    finish(id) { state.done[id] ??= new Date().toISOString(); save(state); },
    visit(id) { if (state.last !== id) { state.last = id; save(state); } },
    saveDraft(id, code) { state.drafts[id] = code; save(state); },
    dropDraft(id) { delete state.drafts[id]; save(state); },
  };
}
