/* Shared helpers: header/footer, session, saved roles, matching, API, PWA registration */
const API_BASE = window.CAMPUSHIRE_API || 'http://localhost:5000/api';
const KEY = { token: 'ch_token', user: 'ch_user', saved: 'ch_saved' };

const store = {
  get(k, fallback) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
};
const session = {
  token: () => store.get(KEY.token, null),
  user: () => store.get(KEY.user, null),
  login(token, user) { store.set(KEY.token, token); store.set(KEY.user, user); },
  logout() { store.del(KEY.token); store.del(KEY.user); },
};

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (session.token()) headers.Authorization = 'Bearer ' + session.token();
  let res;
  try { res = await fetch(API_BASE + path, { ...options, headers }); }
  catch (e) { throw { network: true, message: 'Cannot reach the CampusHire server. Start the backend (npm start in /backend) and try again.' }; }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw { status: res.status, message: data.message || 'Request failed.', errors: data.errors || {} };
  return data;
}

/* saved roles (browser localStorage) */
const saved = {
  ids: () => store.get(KEY.saved, []),
  has: (id) => saved.ids().includes(Number(id)),
  toggle(id) {
    id = Number(id);
    const list = saved.ids();
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    store.set(KEY.saved, next);
    return next.includes(id);
  },
};

/* rule-based matching: same weights as backend/utils/matcher.js (Table 4.2) */
const WEIGHTS = { skills: 50, interests: 20, jobType: 15, location: 10, education: 5 };
const norm = (s) => String(s || '').trim().toLowerCase();
function scoreJob(user, job) {
  const reasons = [];
  const jobSkills = job.skills.map(norm), mine = (user.skills || []).map(norm);
  const matched = jobSkills.filter((s) => mine.includes(s));
  if (matched.length) reasons.push('Skills: ' + matched.join(', '));
  const hay = norm(job.track + ' ' + job.title);
  const interest = (user.interests || []).some((i) => i && hay.includes(norm(i))) ? 1 : 0;
  if (interest) reasons.push('Interest in ' + job.track);
  const type = !user.preferredType || user.preferredType === job.type ? 1 : 0;
  const loc = norm(user.preferredLocation);
  const where = !loc ? (job.remote ? 1 : 0.5) : job.remote || norm(job.location).includes(loc) ? 1 : 0;
  if (loc && where) reasons.push(job.remote ? 'Remote available' : 'Location: ' + job.location);
  const edu = /bca|bsc|b\.?tech|mca|computer|cs|it/i.test(user.qualification || 'BCA') ? 1 : 0;
  const total = (jobSkills.length ? matched.length / jobSkills.length : 0) * WEIGHTS.skills + interest * WEIGHTS.interests + type * WEIGHTS.jobType + where * WEIGHTS.location + edu * WEIGHTS.education;
  return { job, score: Math.round(total), reasons, skillMatches: matched.length };
}
function matchJobs(user, jobs) {
  return jobs.map((j) => scoreJob(user, j)).filter((m) => m.skillMatches > 0).sort((a, b) => b.score - a.score);
}

/* small utilities */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('show'), 2400);
}
function jobCard(job, extra) {
  const isSaved = saved.has(job.id);
  return `<article class="job">
    <div><h3><a href="job-details.html?id=${job.id}">${esc(job.title)}</a></h3><p class="co">${esc(job.company)}</p></div>
    ${extra && extra.score != null ? `<div><span class="score">${extra.score}%</span> <span class="muted">match</span></div><p class="why">${esc(extra.reasons.join(' | '))}</p>` : ''}
    <div class="tags"><span class="tag type">${esc(job.type)}</span><span class="tag">${esc(job.location)}${job.remote && job.location !== 'Remote' ? ' (remote option)' : ''}</span><span class="tag">${esc(job.stipend)}</span></div>
    <div class="tags">${job.skills.map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</div>
    <div class="actions"><a class="btn small" href="job-details.html?id=${job.id}">View details</a>
    <button class="btn small ghost save-btn" data-id="${job.id}" aria-pressed="${isSaved}">${isSaved ? 'Saved' : 'Save role'}</button></div>
  </article>`;
}
function bindSaveButtons(root, onChange) {
  root.querySelectorAll('.save-btn').forEach((btn) => btn.addEventListener('click', () => {
    const now = saved.toggle(btn.dataset.id);
    btn.textContent = now ? 'Saved' : 'Save role'; btn.setAttribute('aria-pressed', now);
    toast(now ? 'Role saved' : 'Role removed from saved');
    if (onChange) onChange();
  }));
}

/* header and footer */
const WEB_ICON = `<svg viewBox="0 0 32 32" fill="none" stroke="#ff4559" stroke-width="1.6" aria-hidden="true"><path d="M16 2v28M2 16h28M5 5l22 22M27 5L5 27"/><circle cx="16" cy="16" r="5"/><circle cx="16" cy="16" r="10"/></svg>`;
function renderChrome() {
  const page = location.pathname.split('/').pop() || 'index.html';
  const user = session.user();
  const link = (href, label) => `<li><a href="${href}" ${page === href ? 'aria-current="page"' : ''}>${label}</a></li>`;
  const header = document.getElementById('site-header');
  if (header) header.innerHTML = `<div class="wrap nav">
    <a class="brand" href="index.html">${WEB_ICON}<span>Campus<b>Hire</b></span></a>
    <button class="nav-toggle" aria-expanded="false" aria-controls="nav-links">Menu</button>
    <ul class="nav-links" id="nav-links">
      ${link('index.html', 'Home')}${link('saved.html', 'Saved roles')}${link('about.html', 'About')}${link('contact.html', 'Contact')}
      ${user ? `<li><span class="muted">Hi, ${esc(user.name.split(' ')[0])}</span></li><li><a href="#" id="logout">Log out</a></li>`
             : `${link('login.html', 'Log in')}<li><a class="btn small" href="signup.html">Sign up</a></li>`}
      <li><button class="btn small ghost install-bar" id="install">Install app</button></li>
    </ul></div>`;
  const footer = document.getElementById('site-footer');
  if (footer) footer.innerHTML = `<div class="wrap"><span>CampusHire - mini project, BCA 2026-27. Sample openings only.</span>
    <span><a href="about.html">About</a><a href="contact.html">Contact</a><a href="privacy.html">Privacy</a></span></div>`;
  const toggle = document.querySelector('.nav-toggle');
  if (toggle) toggle.addEventListener('click', () => {
    const open = document.getElementById('nav-links').classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  const out = document.getElementById('logout');
  if (out) out.addEventListener('click', (e) => { e.preventDefault(); session.logout(); toast('You are logged out'); setTimeout(() => (location.href = 'index.html'), 600); });
}

/* PWA: service worker + install prompt */
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); deferredInstall = e;
  const b = document.getElementById('install');
  if (b) { b.classList.add('show'); b.onclick = async () => { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; b.classList.remove('show'); }; }
});
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

document.addEventListener('DOMContentLoaded', renderChrome);
