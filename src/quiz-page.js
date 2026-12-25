export function startQuiz({ post }) {
  const form = document.getElementById('quiz');
  const score = document.getElementById('score');
  const sets = [...form.querySelectorAll('fieldset')];

  form.addEventListener('change', (e) => {
    const set = e.target.closest('fieldset');
    set.classList.remove('ok', 'no');
    set.querySelector('.why').textContent = '';
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const answers = sets.map((_, i) => Number(new FormData(form).get(`q${i}`)));
    const data = await post('quiz', { chapter: form.dataset.chapter, answers });
    data.results.forEach((r, i) => {
      sets[i].classList.toggle('ok', r.correct);
      sets[i].classList.toggle('no', !r.correct);
      sets[i].querySelector('.why').innerHTML = r.correct ? `<strong>Correct.</strong> ${r.why}` : '<strong>Not quite.</strong> Have another go.';
    });
    const n = data.results.filter((r) => r.correct).length;
    score.textContent = data.passed ? 'All correct. Chapter quiz complete.' : `${n} of ${sets.length} correct`;
    if (data.passed) document.getElementById('next').classList.remove('ghost');
  });
}
