/* Contact form: validated in the browser, nothing is transmitted */
const cform = document.getElementById('contact-form');
cform.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(cform).entries());
  const errs = {};
  if (!v.name.trim()) errs.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errs.email = 'Enter a valid email address.';
  if (v.message.trim().length < 10) errs.message = 'Say a little more before sending.';
  ['name', 'email', 'message'].forEach((n) => {
    const f = cform.querySelector('[name="' + n + '"]').closest('.field');
    f.classList.toggle('invalid', !!errs[n]); f.querySelector('.error').textContent = errs[n] || '';
  });
  const b = cform.querySelector('.banner');
  if (Object.keys(errs).length) { b.hidden = true; return; }
  cform.reset(); b.hidden = false;
  toast('Message recorded ');
});
