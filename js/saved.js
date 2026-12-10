/* Saved roles page */
const savedBox = document.getElementById('saved-list');
function renderSaved() {
  const rows = saved.ids().map((id) => JOBS.find((j) => j.id === id)).filter(Boolean);
  savedBox.innerHTML = rows.length ? rows.map((j) => jobCard(j)).join('')
    : '<div class="empty"><p>You have not saved any roles yet.</p><p><a href="index.html#openings">Browse openings</a> and press Save role.</p></div>';
  bindSaveButtons(savedBox, renderSaved);
}
renderSaved();
