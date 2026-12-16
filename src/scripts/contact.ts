/**
 * Contato: copiar e-mail e envio do formulário via fetch.
 * Sem JS, o formulário faz um POST comum e a função redireciona para uma
 * página de confirmação — o envio funciona nos dois casos.
 */

/* ---------- Copiar e-mail ---------- */
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
  const status = document.querySelector<HTMLElement>('[data-copy-status]');
  if (!navigator.clipboard) {
    btn.hidden = true;
    return;
  }
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy!);
      btn.classList.add('is-done');
      if (status) status.textContent = btn.dataset.copiedLabel ?? '';
      setTimeout(() => {
        btn.classList.remove('is-done');
        if (status) status.textContent = '';
      }, 2400);
    } catch {
      /* permissão negada: o link mailto continua disponível */
    }
  });
});

/* ---------- Formulário ---------- */
const form = document.querySelector<HTMLFormElement>('[data-contact-form]');

if (form) {
  const time = form.querySelector<HTMLInputElement>('[data-form-time]');
  if (time) time.value = String(Date.now());

  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const submitLabel = form.querySelector<HTMLElement>('[data-submit-label]')!;
  const status = form.querySelector<HTMLElement>('[data-form-status]')!;
  const defaultLabel = submitLabel.textContent ?? '';
  const fields = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[required], textarea[required]')];

  const validate = (el: HTMLInputElement | HTMLTextAreaElement) => {
    // trim antes de validar: espaços não contam como conteúdo
    const value = el.value.trim();
    let ok = el.checkValidity() && value.length >= (el.minLength > 0 ? el.minLength : 1);
    if (el.type === 'email') ok = ok && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    const err = document.getElementById(el.getAttribute('aria-describedby')!);
    el.setAttribute('aria-invalid', String(!ok));
    if (err) err.textContent = ok ? '' : (err.dataset.msg ?? '');
    return ok;
  };

  fields.forEach((el) => {
    el.addEventListener('blur', () => el.value && validate(el));
    el.addEventListener('input', () => el.getAttribute('aria-invalid') === 'true' && validate(el));
  });

  const setStatus = (state: 'ok' | 'error' | 'invalid' | '', text = '') => {
    status.dataset.state = state;
    status.textContent = text;
    if (state === 'error') {
      const email = status.dataset.email!;
      const a = document.createElement('a');
      a.href = `mailto:${email}`;
      a.textContent = email;
      status.append(' ', a, '.');
    }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const results = fields.map(validate);
    if (results.includes(false)) {
      setStatus('invalid', form.dataset.msgInvalid);
      fields[results.indexOf(false)].focus();
      return;
    }

    submit.setAttribute('aria-busy', 'true');
    submitLabel.textContent = submit.dataset.sending ?? defaultLabel;
    setStatus('');

    try {
      const body = Object.fromEntries(new FormData(form).entries());
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      if (time) time.value = String(Date.now());
      fields.forEach((el) => el.removeAttribute('aria-invalid'));
      setStatus('ok', status.dataset.ok);
    } catch {
      setStatus('error', status.dataset.error);
    } finally {
      submit.removeAttribute('aria-busy');
      submitLabel.textContent = defaultLabel;
    }
  });
}
