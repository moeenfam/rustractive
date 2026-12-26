// Parses the lesson files. The format is documented in README.md.

/** Split on heading lines, ignoring anything inside ``` fences. */
function split(text, prefix) {
  const parts = [{ head: null, body: [] }];
  let fenced = false;
  for (const line of text.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    if (!fenced && line.startsWith(prefix)) parts.push({ head: line.slice(prefix.length).trim(), body: [] });
    else parts.at(-1).body.push(line);
  }
  return parts.map((p) => ({ head: p.head, body: p.body.join('\n').trim() }));
}
const unfence = (s) => s.replace(/^```\w*\n/, '').replace(/\n?```$/, '');

function parseQuiz(body) {
  return body.split(/^\? /m).slice(1).map((block) => {
    const q = { text: '', options: [], answer: -1, why: '' };
    for (const line of block.trim().split('\n')) {
      const o = line.match(/^\(( |x)\) (.*)$/);
      if (o) { if (o[1] === 'x') q.answer = q.options.length; q.options.push(o[2]); }
      else if (line.startsWith('= ')) q.why = line.slice(2);
      else q.text += (q.text ? '\n' : '') + line;
    }
    return q;
  });
}

function parseLesson(head, body, chapter, puzzles) {
  const [slug, title] = head.split('|').map((s) => s.trim());
  const [prose, ...sections] = split(body, '### ');
  const get = (n) => sections.find((s) => s.head.toLowerCase() === n)?.body ?? null;
  const id = `${chapter.slug}/${slug}`;
  const code = puzzles[id] ?? {};
  const lesson = {
    id, slug, title, chapter, prose: prose.body,
    task: get('task') ?? '',
    starter: code.starter,
    solution: code.solution,
    tests: code.tests?.trimEnd() ?? null,
    output: get('output') === null ? null : unfence(get('output')),
    hint: get('hint') ?? '',
    require: (get('require') ?? '').split('\n').filter(Boolean).map((l) => {
      const [re, message] = l.split(' => ');
      const forbid = re.startsWith('!');
      return { forbid, regex: new RegExp(forbid ? re.slice(1) : re), message };
    }),
  };
  if (!title || !lesson.task || !code.starter || !code.solution) throw new Error(`Lesson ${lesson.id} is incomplete`);
  if (lesson.output === null && !lesson.tests) throw new Error(`Lesson ${lesson.id} has nothing to check`);
  return lesson;
}

/**
 * `files` is a list of { file, text } in course order.
 * `puzzles` maps a lesson id to the text of its Rust files: { starter, solution, tests }.
 */
export function parseCourse(files, sources, puzzles) {
  const chapters = files.map(({ file, text }, i) => {
    const [, top] = split(text, '# ');
    const [intro, ...parts] = split(top.body, '## ');
    const chapter = { number: i + 1, slug: file.replace(/^\d+-|\.md$/g, ''), title: top.head, summary: intro.body, quiz: [] };
    chapter.sources = sources.chapters[chapter.slug] ?? [];
    chapter.part = sources.parts?.find((p) => p.first === chapter.slug) ?? null; // set on the first chapter of a part
    chapter.lessons = parts.filter((p) => !['Quiz', 'Recap'].includes(p.head)).map((p) => parseLesson(p.head, p.body, chapter, puzzles));
    chapter.recap = parts.find((p) => p.head === 'Recap')?.body ?? '';
    const quiz = parts.find((p) => p.head === 'Quiz');
    if (quiz) chapter.quiz = parseQuiz(quiz.body);
    for (const q of chapter.quiz) if (q.answer < 0) throw new Error(`${file}: a quiz question has no answer`);
    return chapter;
  });
  const lessons = chapters.flatMap((c) => c.lessons);
  // One linear path through the course: lessons, then each chapter's quiz.
  const steps = chapters.flatMap((c) => [
    ...c.lessons.map((l) => ({ id: l.id, url: `/learn/${l.id}`, title: l.title })),
    ...(c.quiz.length ? [{ id: `${c.slug}/quiz`, url: `/learn/${c.slug}/quiz`, title: `${c.title} quiz` }] : []),
  ]);
  return { sources: sources.general, chapters, lessons, steps, byId: new Map(lessons.map((l) => [l.id, l])) };
}
