document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const phrases = ['a Computer Science student', 'a part-time barista', 'a dancer', 'a future developer', 'a sunshine','a yapper'];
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

const videos = ['contemporary', 'femme', 'female_dancehall'];
const photos = [
    ['exhibit_one.jpg', 'Exhibit photo number 1'],
    ['flowers.jpg', 'Flowers photo - Lilies'],
    ['exhibit_two.jpg', 'Exhibit photo number 2'],
    ['photobooth_one.jpg', 'Photobooth with Gwen'],
    ['photobooth_two.jpg', 'Photobooth with Veris & Euni'],
    ['photobooth_three.jpg', 'Photobooth with Ash'],
    ['dance.jpg', 'Photo after our dance performance'],
    ['photobooth_four.jpg', 'Photobooth with Pen, Sai, and Wayne'],
    ['host.jpg', 'Photo of me hosting with Veris'],
    ['bear_latte.png', 'Hot white mocha latte with bear art I made'],
    ['barista.jpg', 'Photo of me working as a barista'],
    ['capybara_latte.png', 'Hot white mocha latte with capybara art I made']
];
const grid = document.getElementById('galleryGrid');
grid.innerHTML =
    videos.map(v => `
        <div class="col-12 col-md-4 gallery-item" data-type="video">
            <video class="gallery-video" controls><source src="videos/${v}.mp4" type="video/mp4"></video>
        </div>`).join('') +
    photos.map(([file, alt]) => `
        <div class="col-6 col-md-4 col-lg-3 gallery-item" data-type="photo">
            <img src="images/${file}" alt="${alt}" class="gallery-image" loading="lazy">
        </div>`).join('');

document.getElementById('galleryFilter').addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    document.querySelectorAll('#galleryFilter .btn').forEach(b => b.classList.toggle('active', b === btn));
    grid.querySelectorAll('.gallery-item').forEach(item => {
        item.classList.toggle('d-none', btn.dataset.filter !== 'all' && item.dataset.type !== btn.dataset.filter);
    });
});

const photoModal = new bootstrap.Modal(document.getElementById('photoModal'));
grid.addEventListener('click', e => {
    if (!e.target.matches('.gallery-image')) return;
    document.getElementById('photoBig').src = e.target.src;
    document.getElementById('photoBig').alt = e.target.alt;
    document.getElementById('photoCaption').textContent = e.target.alt;
    photoModal.show();
});

const bar = document.getElementById('progress');
const toTop = document.getElementById('toTop');
window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (window.scrollY / max * 100) + '%';
    toTop.classList.toggle('show', window.scrollY > 500);
}, { passive: true });
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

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

document.querySelectorAll('.flip').forEach(card => {
    card.addEventListener('click', () => card.setAttribute('aria-pressed', card.classList.toggle('flipped')));
});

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
