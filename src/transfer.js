// Moves progress to another browser, as a file the learner downloads there and uploads here.
const APP = 'rustractive';
const VERSION = 1;
const isDate = (v) => typeof v === 'string' && !Number.isNaN(Date.parse(v));

export const packProgress = (state, now = new Date()) => `${JSON.stringify({ app: APP, version: VERSION, saved: now.toISOString(), ...state }, null, 2)}\n`;

/** Reads such a file. The file may come from anywhere, so only what belongs to this course is kept. */
export function readProgress(text, course, now = new Date()) {
  let file;
  try { file = JSON.parse(text); } catch { /* handled below */ }
  if (file?.app !== APP) throw new Error("This isn't a Rustractive progress file. Choose the file you got from Download progress.");
  if (!(file.version <= VERSION)) throw new Error('This file comes from a newer version of the course. Reload this page, then try again.');
  const has = (part, id) => typeof file[part] === 'object' && file[part] !== null && Object.hasOwn(file[part], id);
  const steps = course.steps.map((s) => s.id);
  const done = Object.fromEntries(steps.filter((id) => has('done', id))
    .map((id) => [id, (isDate(file.done[id]) ? new Date(file.done[id]) : now).toISOString()]));
  const drafts = Object.fromEntries([...course.lessons.map((l) => l.id), 'playground']
    .filter((id) => has('drafts', id) && typeof file.drafts[id] === 'string').map((id) => [id, file.drafts[id]]));
  const last = steps.includes(file.last) ? file.last : null;
  if (!last && !Object.keys(done).length && !Object.keys(drafts).length) throw new Error('This file has no progress in it.');
  return { done, drafts, last, saved: isDate(file.saved) ? new Date(file.saved) : null };
}
