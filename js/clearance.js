async function loadResults() {
  const q = new URLSearchParams({
    orgId: $('cl-org').value,
    academicYear: $('cl-ay').value,
    semester: $('cl-sem').value,
  });
  const rows = await api('GET', '/clearance/memberships?' + q);
  $('results').innerHTML = table(
    ['Student number', 'Name', 'Clearance status'],
    rows.map((r) => [esc(r.studentNumber), esc(r.fullName), badge(r.clearanceStatus)]),
    'No members found for this term.',
  );
}

onSubmit($('clear-form'), async () => {
  const res = await api('POST', '/clearance/process-semester', {
    orgId: +$('cl-org').value,
    academicYear: $('cl-ay').value,
    semester: $('cl-sem').value,
  });
  toast(res.message);
  await loadResults();
});

$('refresh').addEventListener('click', (ev) => {
  if ($('clear-form').reportValidity()) run(ev.currentTarget, loadResults);
});