onSubmit($('checkin-form'), async () => {
  const res = await api('POST', '/attendance/check-in', { qrToken: $('qr').value.trim() });
  toast(res.message + ' Registration #' + res.attendance.regId + '.');
  $('checkin-form').reset();
});

onSubmit($('fix-form'), async () => {
  const r = await api('PUT', '/registrations/' + $('fix-id').value + '/attendance', {
    attendanceStatus: $('fix-status').value,
  });
  toast('Registration #' + r.regId + ' is now ' + r.attendanceStatus + '.');
});

onSubmit($('report-form'), async () => {
  const rows = await api(
    'GET',
    '/attendance/report?eventId=' + encodeURIComponent($('rep-event').value),
  );
  $('report').innerHTML = table(
    ['Student number', 'Name', 'Event', 'Status'],
    rows.map((r) => [
      esc(r.studentNumber),
      esc(r.fullName),
      esc(r.eventTitle),
      badge(r.attendanceStatus),
    ]),
    'No one has registered for this event yet.',
  );
});