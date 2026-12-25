import { inline } from './markdown.js';

export function gradeQuiz(chapter, answers) {
  const results = chapter.quiz.map((q, i) => {
    const correct = answers[i] === q.answer;
    return { correct, why: correct ? inline(q.why) : '' };
  });
  return { passed: results.every((r) => r.correct), results };
}
