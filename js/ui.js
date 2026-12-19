const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const time = (v) => (v && v.length === 5 ? v + ':00' : v);
const fmtDT = (v) => (v ? v.replace('T', ' ').slice(0, 16) : '—');

function toast(msg, type) {
  const el = document.createElement('div');
  el.className = 'toast' + (type === 'error' ? ' error' : '');
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.textContent = msg;
  $('toasts').append(el);
  setTimeout(() => el.remove(), type === 'error' ? 7000 : 4000);
}

function badge(status) {
  const good = ['Approved', 'Attended', 'Cleared'],
    bad = ['Rejected', 'Cancelled', 'Absent', 'Not Cleared'];
  return (
    '<span class="badge ' +
    (good.includes(status) ? 'good' : bad.includes(status) ? 'bad' : '') +
    '">' +
    esc(status) +
    '</span>'
  );
}

// Runs fn while the button is disabled; shows API errors as a toast.
async function run(btn, fn) {
  if (btn) btn.disabled = true;
  try {
    return await fn();
  } catch (e) {
    toast(e.message || 'Something went wrong.', 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

// Wires a form: checks required fields, then calls handler(btn).
function onSubmit(form, handler) {
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (!form.reportValidity()) return;
    run(ev.submitter, () => handler(ev.submitter));
  });
}

function table(headers, rows, emptyText) {
  if (!rows.length) return '<p class="empty">' + esc(emptyText) + '</p>';
  return (
    '<div class="tablewrap"><table><thead><tr>' +
    headers.map((h) => '<th scope="col">' + h + '</th>').join('') +
    '</tr></thead><tbody>' +
    rows.map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') +
    '</tbody></table></div>'
  );
}