// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');
navToggle?.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

// Boot line + typing hero name
const bootLine = document.getElementById('bootLine');
const typeTarget = document.getElementById('typeName');
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const bootMessages = [
  '> initializing session...',
  '> loading profile: MUHAMMAD_OWAIS_QUADRI',
  '> role: D365_F&O_TECHNICAL_CONSULTANT',
  '> status: ready'
];
const fullName = 'Muhammad Owais Quadri';

function typeText(el, text, speed, done){
  let i = 0;
  el.textContent = '';
  const iv = setInterval(() => {
    el.textContent += text[i];
    i++;
    if(i >= text.length){ clearInterval(iv); if(done) done(); }
  }, speed);
}

function runBootSequence(){
  let idx = 0;
  bootLine.textContent = bootMessages[0];
  const iv = setInterval(() => {
    idx++;
    if(idx < bootMessages.length){
      bootLine.textContent = bootMessages[idx];
    } else {
      clearInterval(iv);
      typeText(typeTarget, fullName, 55);
    }
  }, 420);
}

if(prefersReduced){
  bootLine.textContent = '> status: ready';
  typeTarget.textContent = fullName;
} else {
  runBootSequence();
}

// Ninja toggle
const mascotToggle = document.getElementById('mascotToggle');
mascotToggle?.addEventListener('click', () => {
  const hidden = document.body.classList.toggle('mascots-hidden');
  mascotToggle.textContent = hidden ? 'Show ninja' : 'Hide ninja';
});
