onSubmit($('create-form'), async () => {
  const e = await api('POST', '/events', {
    orgId: +$('c-org').value,
    venueId: +$('c-venue').value,
    eventTitle: $('c-title').value.trim(),
    eventDate: $('c-date').value,
    startTime: time($('c-start').value),
    endTime: time($('c-end').value),
    academicYear: $('c-ay').value,
    semester: $('c-sem').value,
    maxSlots: +$('c-slots').value,
    osasStatus: $('c-status').value,
  });
  toast('Event created (ID ' + e.eventId + ').');
  $('create-form').reset();
});

onSubmit($('update-form'), async () => {
  const body = {},
    add = (k, v) => v !== '' && (body[k] = v);
  add('osasStatus', $('u-status').value);
  add('eventDate', $('u-date').value);
  add('startTime', time($('u-start').value));
  add('endTime', time($('u-end').value));
  if ($('u-venue').value) body.venueId = +$('u-venue').value;
  if ($('u-slots').value) body.maxSlots = +$('u-slots').value;
  if (!Object.keys(body).length) return toast('Choose at least one field to change.', 'error');
  const e = await api('PUT', '/events/' + $('u-id').value, body);
  toast('Event ' + e.eventId + ' updated. Status: ' + e.osasStatus + '.');
});