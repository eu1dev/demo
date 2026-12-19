let events = [];

async function loadEvents() {
  events = await api('GET', '/events/approved');
  $('events').innerHTML = table(
    ['Event', 'Date', 'Slots'],
    events.map((e) => [
      esc(e.eventTitle),
      esc(e.eventDate),
      e.slotsTaken +
        ' / ' +
        e.maxSlots +
        (e.slotsTaken >= e.maxSlots ? ' ' + badge('Full').replace('badge', 'badge bad') : ''),
    ]),
    'No approved events yet. Approve an event on the Manage events page.',
  );
  const opts = events
    .map(
      (e) =>
        '<option value="' +
        e.eventId +
        '">' +
        esc(e.eventTitle) +
        ' (' +
        esc(e.eventDate) +
        ')</option>',
    )
    .join('');
  $('reg-event').innerHTML = $('list-event').innerHTML =
    opts || '<option value="">No events available</option>';
}

async function loadRegs() {
  const id = $('list-event').value;
  const rows = await api('GET', '/registrations?eventId=' + encodeURIComponent(id));
  $('regs').innerHTML = table(
    ['Reg ID', 'Student ID', 'Status', 'Registered', 'Checked in', ''],
    rows.map((r) => [
      r.regId,
      r.studentId,
      badge(r.attendanceStatus),
      fmtDT(r.registeredAt),
      fmtDT(r.checkedInAt),
      '<button class="alt sm" data-cancel="' + r.regId + '">Cancel registration</button>',
    ]),
    'No one has registered for this event yet.',
  );
}

onSubmit($('reg-form'), async () => {
  const res = await api('POST', '/registrations', {
    eventId: +$('reg-event').value,
    studentId: +$('reg-student').value,
  });
  toast(res.message);
  $('reg-result').hidden = false;
  $('reg-result').innerHTML =
    'Registration <strong>#' +
    res.registration.regId +
    '</strong>. QR token for check-in: <code>' +
    esc(res.registration.qrToken) +
    '</code>';
  await loadEvents();
  if ($('list-event').value)
    (($('list-event').value = res.registration.eventId),
      ($('reg-event').value = res.registration.eventId));
  await loadRegs();
});

onSubmit($('list-form'), loadRegs);

$('regs').addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-cancel]');
  if (!btn || !confirm('Cancel this registration?')) return;
  run(btn, async () => {
    await api('DELETE', '/registrations/' + btn.dataset.cancel);
    toast('Registration cancelled.');
    await loadEvents();
    await loadRegs();
  });
});

run(null, loadEvents);