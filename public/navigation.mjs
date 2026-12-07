const views = new Set(['jobs', 'profile', 'resume', 'tracker', 'settings']);

export function readRoute(hash) {
  const [page, rawId, extra] = String(hash).replace(/^#\/?/, '').split('/');
  if (!views.has(page) || extra !== undefined) return {view: 'jobs', id: null};
  if (rawId && (page === 'jobs' || page === 'resume')) {
    try { return {view: page, id: decodeURIComponent(rawId)}; } catch {}
  }
  return {view: page, id: null};
}

export function routeHash(view, id) {
  const page = views.has(view) ? view : 'jobs';
  return '#' + page + ((page === 'jobs' || page === 'resume') && id ? '/' + encodeURIComponent(id) : '');
}

export function themeColors(hex) {
  const luminance = [1, 3, 5].map(offset => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }).reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
  const white = 1.05 / (luminance + 0.05);
  const black = (luminance + 0.05) / 0.05;
  return {onAccent: white >= black ? '#fff' : '#000', ink: white >= 4.5 ? hex : '#19233a'};
}

// Identity includes the row/job ID as well as the action. Never focus a
// similarly named control from a different application or experience.
export function focusToken(el) {
  if (!el || !el.matches('button,a,input,select,textarea,summary,[tabindex]')) return null;
  const attributes = Array.from(el.attributes)
    .filter(a => ['id','name','href','aria-label'].includes(a.name) || a.name.startsWith('data-'))
    .map(a => [a.name, a.value]);
  if (!attributes.length) return null;
  const stable = attributes.some(([name]) => name === 'id')
    ? attributes.filter(([name]) => name === 'id')
    : attributes.filter(([name]) => name !== 'aria-label');
  // Localized accessible names can change while the control keeps its identity.
  let selection;
  try {
    if (typeof el.selectionStart === 'number') selection = [el.selectionStart, el.selectionEnd, el.selectionDirection];
  } catch {}
  return {tag: el.localName, attributes: stable.length ? stable : attributes, selection};
}

export function restoreFocus(token, root = document) {
  if (!token) return false;
  const el = [...root.querySelectorAll(token.tag)].find(node =>
    token.attributes.every(([name, value]) => node.getAttribute(name) === value) &&
    !node.disabled && !node.closest('[hidden]') && node.getClientRects().length);
  if (!el) return false;
  el.focus({preventScroll: true});
  if (token.selection) {
    try { el.setSelectionRange(...token.selection); } catch {}
  }
  return true;
}

export function showFormError(form, message, fieldName) {
  const field = fieldName && form.elements.namedItem(fieldName);
  const control = field?.focus ? field : null;
  const id = form.id + '-validation';
  let note = document.getElementById(id);
  if (!note) {
    note = document.createElement('p');
    note.id = id;
    note.className = 'error';
    note.setAttribute('role', 'alert');
  }
  // A form may be retried with a different invalid field.
  clearFormError(form);
  note.textContent = message;
  if (control) {
    for (let details=control.closest('details'); details; details=details.parentElement?.closest('details')) details.open=true;
    (control.closest('label') || control).after(note);
    control.setAttribute('aria-invalid', 'true');
    const descriptions = (control.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    control.setAttribute('aria-describedby', [...new Set([...descriptions, id])].join(' '));
    control.focus();
  } else {
    form.prepend(note);
    note.tabIndex = -1;
    note.focus();
  }
}

export function clearFormError(form) {
  const id = form.id + '-validation';
  form.querySelector('[id="' + id + '"]')?.remove();
  for (const field of form.querySelectorAll('[aria-invalid="true"]')) {
    const descriptions = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    if (!descriptions.includes(id)) continue;
    field.removeAttribute('aria-invalid');
    const rest = descriptions.filter(value => value !== id).join(' ');
    if (rest) field.setAttribute('aria-describedby', rest);
    else field.removeAttribute('aria-describedby');
  }
}
