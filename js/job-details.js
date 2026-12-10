/* Job details page: the opening is chosen by ?id= in the address */
const box = document.getElementById('detail');
const id = Number(new URLSearchParams(location.search).get('id'));
const job = JOBS.find((j) => j.id === id);

if (!job) {
  box.innerHTML = '<div class="empty"><p>We could not find that opening.</p><p><a href="index.html">Back to all openings</a></p></div>';
} else {
  document.title = job.title + ' - CampusHire';
  const user = session.user();
  const m = user ? scoreJob(user, job) : null;
  box.innerHTML = `
    <div>
      <p class="muted">${esc(job.track)}</p>
      <h1 style="font-size:clamp(2rem,5vw,3.2rem)">${esc(job.title)}</h1>
      <p class="muted">${esc(job.company)} - ${esc(job.location)}${job.remote ? ' (remote option)' : ''}</p>
      <h2>Responsibilities</h2><ul>${job.responsibilities.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
      <h2>Requirements</h2><ul>${job.requirements.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
    </div>
    <aside class="card">
      <div class="tags" style="margin-bottom:1rem"><span class="tag type">${esc(job.type)}</span><span class="tag">${esc(job.stipend)}</span></div>
      <h3>Skills asked for</h3>
      <div class="tags" style="margin-bottom:1rem">${job.skills.map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</div>
      ${m ? `<p><span class="score">${m.score}%</span> <span class="muted">match with your profile</span></p><p class="why">${esc(m.reasons.join(' | ') || 'No skills in common yet.')}</p>` : '<p class="muted"><a href="login.html">Log in</a> to see how well this fits your profile.</p>'}
      <div class="actions" style="display:flex;gap:.5rem;flex-wrap:wrap">
        <button class="btn" id="apply">Apply</button>
        <button class="btn ghost save-btn" data-id="${job.id}" aria-pressed="${saved.has(job.id)}">${saved.has(job.id) ? 'Saved' : 'Save role'}</button>
      </div>
      <p class="hint">Apply shows a confirmation only. No application is sent to a company.</p>
      <div class="banner ok" id="applied" hidden>Application noted for ${esc(job.company)}. This is a demo, so nothing was sent.</div>
    </aside>`;
  bindSaveButtons(box);
  document.getElementById('apply').addEventListener('click', () => {
    document.getElementById('applied').hidden = false;
    toast('Application confirmed (demo)');
  });
}
