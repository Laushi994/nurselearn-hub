const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

document.getElementById('year').textContent = new Date().getFullYear();

const search = document.getElementById('courseSearch');
const cards = [...document.querySelectorAll('.course-card')];
const emptyState = document.getElementById('emptyState');
search.addEventListener('input', () => {
  const term = search.value.trim().toLowerCase();
  let visible = 0;
  cards.forEach(card => {
    const match = (card.dataset.search + ' ' + card.innerText).toLowerCase().includes(term);
    card.hidden = !match;
    if (match) visible++;
  });
  emptyState.hidden = visible !== 0;
});

const quizOptions = document.getElementById('quizOptions');
const quizFeedback = document.getElementById('quizFeedback');
quizOptions.querySelectorAll('button').forEach(button => {
  button.addEventListener('click', () => {
    const correct = button.dataset.answer === 'true';
    quizFeedback.textContent = correct
      ? 'Correct! A thermometer is used to measure body temperature.'
      : 'Not quite. The correct answer is thermometer, which measures body temperature.';
    quizOptions.querySelectorAll('button').forEach(option => option.disabled = true);
  });
});
