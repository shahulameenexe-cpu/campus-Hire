/* CampusHire: connects the signup and login pages to the backend.
   Add  <script src="connect.js"></script>  just before </body> in signup.html and login.html. */
(function () {
  var API = window.CAMPUSHIRE_API || 'http://localhost:5000/api';
  var path = location.pathname.toLowerCase();

  var pw = document.querySelector('input[type="password"]');
  if (!pw) return;

  // the form (or the block of fields, if the page has no <form> tag)
  var root = pw.closest('form');
  if (!root) {
    root = pw.parentElement;
    while (root.parentElement && root.querySelectorAll('input').length < 2) root = root.parentElement;
  }

  function hint(el) {
    var label = el.labels && el.labels[0] ? el.labels[0].textContent : '';
    return (label + ' ' + (el.getAttribute('aria-label') || '') + ' ' + (el.placeholder || '') + ' ' + (el.name || '') + ' ' + (el.id || '')).toLowerCase();
  }
  var inputs = Array.prototype.filter.call(root.querySelectorAll('input'), function (i) {
    return ['password', 'checkbox', 'radio', 'hidden', 'submit', 'button'].indexOf(i.type) === -1;
  });
  var emailEl = inputs.filter(function (i) { return i.type === 'email'; })[0] || inputs.filter(function (i) { return /email/.test(hint(i)); })[0];
  var yearEl = inputs.filter(function (i) { return i.type === 'number' || /year|grad/.test(hint(i)); })[0];
  var skillsEl = inputs.filter(function (i) { return /skill/.test(hint(i)); })[0];
  var nameEl = inputs.filter(function (i) { return i !== emailEl && i !== yearEl && i !== skillsEl && /name/.test(hint(i)); })[0] ||
               inputs.filter(function (i) { return i !== emailEl && i !== yearEl && i !== skillsEl; })[0];
  var agreeEl = root.querySelector('input[type="checkbox"]');

  var isSignup = /signup|sign-up|register/.test(path) ? true : /login|log-in|signin/.test(path) ? false : !!(nameEl || yearEl);

  // the submit button
  var buttons = Array.prototype.slice.call(root.querySelectorAll('button, input[type="submit"]'));
  var submitBtn = buttons.filter(function (b) { return /create|sign|log|register|submit|join/i.test(b.textContent || b.value || ''); })[0] || buttons[buttons.length - 1];
  if (!submitBtn) return;

  // message box
  var box = document.createElement('div');
  box.setAttribute('role', 'alert');
  box.style.cssText = 'display:none;margin:12px 0;padding:10px 14px;border-radius:8px;font-size:14px;line-height:1.4';
  submitBtn.parentNode.insertBefore(box, submitBtn);
  function show(msg, ok) {
    box.textContent = msg; box.style.display = msg ? 'block' : 'none';
    box.style.background = ok ? '#e6f7ee' : '#fdeaea'; box.style.color = ok ? '#14633a' : '#9b1c1c';
    box.style.border = '1px solid ' + (ok ? '#9fd8b8' : '#f2b8b8');
  }

  var busy = false;
  async function go() {
    if (busy) return;
    var email = emailEl ? emailEl.value.trim() : '';
    var password = pw.value;
    if (!email || !password) return show('Enter your email and password.', false);
    var url, body;
    if (isSignup) {
      if (agreeEl && !agreeEl.checked) return show('Please tick the agreement box first.', false);
      body = {
        name: nameEl ? nameEl.value.trim() : '',
        email: email, password: password,
        gradYear: yearEl ? yearEl.value : '',
        skills: skillsEl ? skillsEl.value : ''
      };
      url = '/auth/register';
    } else {
      body = { email: email, password: password };
      url = '/auth/login';
    }
    busy = true; submitBtn.disabled = true; show('Please wait...', true);
    try {
      var res = await fetch(API + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) {
        var detail = data.errors ? ' ' + Object.keys(data.errors).map(function (k) { return data.errors[k]; }).join(' ') : '';
        throw new Error((data.message || 'Request failed.') + (data.errors && data.message === 'Please fix the highlighted fields.' ? detail : ''));
      }
      localStorage.setItem('ch_token', JSON.stringify(data.token));
      localStorage.setItem('ch_user', JSON.stringify(data.user));
      localStorage.setItem('token', data.token);
      show(isSignup ? 'Profile created. Taking you to the home page...' : 'Logged in. Taking you to the home page...', true);
      setTimeout(function () { location.href = 'index.html'; }, 1000);
    } catch (err) {
      show(err instanceof TypeError ? 'Cannot reach the server. Make sure the backend is running (npm start).' : err.message, false);
      busy = false; submitBtn.disabled = false;
    }
  }

  // capture phase on document: runs before any other handler on the page
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button, input[type="submit"]') : null;
    if (b === submitBtn) { e.preventDefault(); e.stopImmediatePropagation(); go(); }
  }, true);
  document.addEventListener('submit', function (e) {
    if (e.target === root || root.contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); go(); }
  }, true);
})();
