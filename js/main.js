/* Home page: search, filters, recommendations */
const state = { q: '', where: '', type: 'all' };
const list = document.getElementById('results');
const count = document.getElementById('count');

function applyFilters() {
  const q = norm(state.q), where = norm(state.where);
  return JOBS.filter((j) => {
    const textOk = !q || [j.title, j.company, ...j.skills].some((s) => norm(s).includes(q));
    const whereOk = !where || (where.includes('remote') ? j.remote : norm(j.location).includes(where) || (j.remote && where === 'remote'));
    const typeOk = state.type === 'all' || (state.type === 'remote' ? j.remote : j.type === state.type);
    return textOk && whereOk && typeOk;
  });
}
function renderResults() {
  const rows = applyFilters();
  count.textContent = rows.length + (rows.length === 1 ? ' opening' : ' openings');
  list.innerHTML = rows.length ? rows.map((j) => jobCard(j)).join('')
    : '<div class="empty"><p>No openings match these filters.</p><p>Try a broader skill such as "Python", or clear the city.</p></div>';
  bindSaveButtons(list);
}

document.getElementById('search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  state.q = document.getElementById('q').value;
  state.where = document.getElementById('where').value;
  renderResults();
  document.getElementById('openings').scrollIntoView();
});
document.querySelectorAll('.filters .chip').forEach((chip) => chip.addEventListener('click', () => {
  document.querySelectorAll('.filters .chip').forEach((c) => c.setAttribute('aria-pressed', 'false'));
  chip.setAttribute('aria-pressed', 'true');
  state.type = chip.dataset.type;
  renderResults();
}));

/* recommendations from the profile */
async function renderRecommendations() {
  const box = document.getElementById('recommended');
  const note = document.getElementById('notify-note');
  const user = session.user();
  if (!user) {
    box.innerHTML = '<div class="empty"><p>Sign up with your skills to see the openings that fit you.</p><p><a href="signup.html">Create your profile</a></p></div>';
    return;
  }
  const matches = matchJobs(user, JOBS);
  box.innerHTML = matches.length ? matches.map((m) => jobCard(m.job, m)).join('')
    : '<div class="empty"><p>No suitable opportunities for your skills yet.</p><p>Add more skills to your profile to widen the search.</p></div>';
  bindSaveButtons(box);
  if (matches.length && session.token()) {
    try {
      const res = await api('/jobs/matches');
      if (res.notification && res.notification.previewUrl) {
        note.innerHTML = 'A simulated email about these matches was created. <a href="' + esc(res.notification.previewUrl) + '" target="_blank" rel="noopener">Preview it</a> (nothing is sent to a real inbox).';
      }
    } catch (e) { /* server offline: recommendations still work locally */ }
  }
}

document.getElementById('track-list').innerHTML = TRACKS.map((t) => `<div class="track"><h3>${esc(t.name)}</h3><p class="muted">${esc(t.text)}</p></div>`).join('');
renderResults();
renderRecommendations();
