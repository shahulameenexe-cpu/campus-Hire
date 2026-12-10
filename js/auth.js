/* Sign-up and login forms */
function setError(form, name, msg) {
  const field = form.querySelector('[name="' + name + '"]');
  if (!field) return;
  const wrap = field.closest('.field');
  wrap.classList.toggle('invalid', !!msg);
  wrap.querySelector('.error').textContent = msg || '';
}
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function showBanner(form, msg, kind) {
  const b = form.querySelector('.banner');
  b.textContent = msg; b.className = 'banner ' + kind; b.hidden = !msg;
}

const signup = document.getElementById('signup-form');
if (signup) signup.addEventListener('submit', async (e) => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(signup).entries());
  const errs = {};
  if (!v.name.trim()) errs.name = 'Enter your full name.';
  if (!v.gradYear || v.gradYear < 2000 || v.gradYear > 2100) errs.gradYear = 'Enter a graduation year.';
  if (!emailOk(v.email.trim())) errs.email = 'Enter a valid email address.';
  if (v.password.length < 8) errs.password = 'Password must be at least 8 characters.';
  ['name', 'gradYear', 'email', 'password'].forEach((n) => setError(signup, n, errs[n]));
  if (Object.keys(errs).length) return showBanner(signup, 'Fix the highlighted fields and try again.', 'err');
  showBanner(signup, '', '');
  const btn = signup.querySelector('button[type="submit"]'); btn.disabled = true;
  try {
    const data = await api('/auth/register', { method: 'POST', body: JSON.stringify({ ...v, skills: v.skills }) });
    session.login(data.token, data.user);
    location.href = 'index.html#recommended-title';
  } catch (err) {
    if (err.errors) Object.entries(err.errors).forEach(([n, m]) => setError(signup, n, m));
    showBanner(signup, err.message, 'err');
  } finally { btn.disabled = false; }
});

const login = document.getElementById('login-form');
if (login) login.addEventListener('submit', async (e) => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(login).entries());
  const errs = {};
  if (!emailOk(v.email.trim())) errs.email = 'Enter a valid email address.';
  if (!v.password) errs.password = 'Enter your password.';
  ['email', 'password'].forEach((n) => setError(login, n, errs[n]));
  if (Object.keys(errs).length) return showBanner(login, 'Fix the highlighted fields and try again.', 'err');
  const btn = login.querySelector('button[type="submit"]'); btn.disabled = true;
  try {
    const data = await api('/auth/login', { method: 'POST', body: JSON.stringify(v) });
    session.login(data.token, data.user);
    location.href = 'index.html#recommended-title';
  } catch (err) { showBanner(login, err.message, 'err'); }
  finally { btn.disabled = false; }
});
