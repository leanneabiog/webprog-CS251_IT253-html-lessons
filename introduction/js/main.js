document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* type effect */
const phrases = ['a 2nd Year Computer Science student', 'a part-time barista at a local cafe', 'a contemporary and femme dancer', 'a future developer or software engineer','a hyper person and yapper'];
const typedEl = document.getElementById('typed');
let p = 0, c = 0, deleting = false;

function type() {
    const word = phrases[p];
    typedEl.textContent = word.slice(0, c);
    if (!deleting && c === word.length) { deleting = true; return setTimeout(type, 1400); }
    if (deleting && c === 0) { deleting = false; p = (p + 1) % phrases.length; }
    c += deleting ? -1 : 1;
    setTimeout(type, deleting ? 40 : 80);
}
if (reduceMotion) typedEl.textContent = phrases[0]; else type();

/* skills */
const skills = [
    { name: 'HTML & CSS', level: 75 },
    { name: 'JavaScript', level: 60 },
    { name: 'Java', level: 55 },
    { name: 'Python', level: 60 },
    { name: 'SQL & Databases', level: 65 }
];
document.getElementById('skillList').innerHTML = skills.map(s => `
    <div class="col-md-6">
        <div class="d-flex justify-content-between"><span>${s.name}</span><span class="soft">${s.level}%</span></div>
        <div class="progress" role="progressbar" aria-label="${s.name}" aria-valuenow="${s.level}" aria-valuemin="0" aria-valuemax="100">
            <div class="progress-bar" data-level="${s.level}"></div>
        </div>
    </div>`).join('');

const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('show');
        e.target.querySelectorAll('.progress-bar').forEach(b => b.style.width = b.dataset.level + '%');
        observer.unobserve(e.target);
    });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

/* progress bar */
const bar = document.getElementById('progress');
const toTop = document.getElementById('toTop');
window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (window.scrollY / max * 100) + '%';
    toTop.classList.toggle('show', window.scrollY > 500);
}, { passive: true });
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* night / matcha mode */
const root = document.documentElement;
const themeBtn = document.getElementById('themeToggle');
function label() { themeBtn.textContent = root.getAttribute('data-bs-theme') === 'light' ? '☾ Night mode' : '☀ Matcha mode'; }
themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-bs-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-bs-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    label();
});
label();

/* flip cards */
document.querySelectorAll('.flip').forEach(card => {
    card.addEventListener('click', () => card.setAttribute('aria-pressed', card.classList.toggle('flipped')));
});

/* heart click */
document.addEventListener('click', e => {
    if (reduceMotion) return;
    for (let i = 0; i < 3; i++) {
        const heart = document.createElement('span');
        heart.className = 'heart';
        heart.textContent = '♡';
        heart.style.left = (e.clientX + Math.random() * 30 - 15) + 'px';
        heart.style.top = (e.clientY + Math.random() * 20 - 10) + 'px';
        heart.style.fontSize = (14 + Math.random() * 14) + 'px';
        heart.style.color = i === 1 ? '#E58FAE' : 'var(--pink)';
        heart.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
        heart.addEventListener('animationend', () => heart.remove());
        document.body.appendChild(heart);
    }
});
