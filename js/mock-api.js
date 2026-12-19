// Fake API for building the UI before the backend exists. It follows the API contract and the seed data.
// Data resets when the page reloads. Not used when CONFIG.USE_MOCK is false.
(function () {
  const uuid = () =>
    crypto.randomUUID
      ? crypto.randomUUID()
      : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) =>
          ((Math.random() * 16) | 0).toString(16),
        );
  const now = () => new Date().toISOString().slice(0, 19);
  const students = {
    1: ['2024-00001-MN-0', 'Juan Dela Cruz'],
    2: ['2024-00002-MN-0', 'Maria Santos'],
    3: ['2024-00003-MN-0', 'Jose Reyes'],
    4: ['2023-00004-MN-0', 'Ana Villanueva'],
    5: ['2025-00005-MN-0', 'Carlo Mendoza'],
  };
  const orgs = { 1: 'Active', 2: 'Pending' },
    cap = { 1: 500, 2: 300 };
  const ev = (
    eventId,
    venueId,
    eventTitle,
    eventDate,
    startTime,
    endTime,
    maxSlots,
    slotsTaken,
    osasStatus,
  ) => ({
    eventId,
    orgId: 1,
    venueId,
    eventTitle,
    eventDate,
    startTime,
    endTime,
    academicYear: '2026-2027',
    semester: '1st',
    maxSlots,
    slotsTaken,
    osasStatus,
  });
  const events = [
    ev(1, 1, 'Database Design Seminar', '2026-11-20', '09:00:00', '12:00:00', 100, 3, 'Approved'),
    ev(2, 2, 'Web Development Workshop', '2027-01-15', '13:00:00', '16:00:00', 150, 2, 'Approved'),
    ev(
      3,
      1,
      'Cybersecurity Awareness Talk',
      '2027-01-20',
      '09:00:00',
      '11:00:00',
      200,
      1,
      'Approved',
    ),
    ev(
      4,
      2,
      'Hackathon Orientation (Full)',
      '2027-01-22',
      '13:00:00',
      '15:00:00',
      2,
      2,
      'Approved',
    ),
    ev(5, 1, 'Org General Assembly', '2027-01-27', '14:00:00', '17:00:00', 300, 0, 'Pending'),
    ev(
      6,
      2,
      'Community Outreach Program',
      '2027-01-29',
      '10:00:00',
      '12:00:00',
      100,
      0,
      'Cancelled',
    ),
  ];
  const reg = (regId, eventId, studentId, attendanceStatus) => ({
    regId,
    eventId,
    studentId,
    qrToken: uuid(),
    attendanceStatus,
    registeredAt: '2026-11-15T10:00:00',
    checkedInAt: attendanceStatus === 'Attended' ? '2026-11-20T09:10:00' : null,
  });
  const regs = [
    reg(1, 1, 1, 'Attended'),
    reg(2, 1, 2, 'Registered'),
    reg(3, 1, 3, 'Registered'),
    reg(4, 2, 3, 'Registered'),
    reg(5, 2, 4, 'Registered'),
    reg(6, 3, 1, 'Registered'),
    reg(7, 4, 1, 'Registered'),
    reg(8, 4, 2, 'Registered'),
  ];
  const members = [
    { membershipId: 1, studentId: 1, paid: true, has: true, clearanceStatus: 'Pending' },
    { membershipId: 2, studentId: 2, paid: false, has: true, clearanceStatus: 'Pending' },
    { membershipId: 3, studentId: 3, paid: false, has: false, clearanceStatus: 'Pending' },
  ];
  let nextEvent = 7,
    nextReg = 9;

  const fail = (status, message) => {
    throw { status, message };
  };
  const need = (o, keys) =>
    keys.forEach(
      (k) =>
        (o[k] === undefined || o[k] === '' || o[k] === null) &&
        fail(400, 'Please fill in all required fields.'),
    );
  const id = (v) =>
    /^\d+$/.test(String(v)) ? Number(v) : fail(400, 'The ID is missing or invalid.');
  const overlaps = (a, b) =>
    a.eventDate === b.eventDate &&
    a.venueId === b.venueId &&
    a.startTime < b.endTime &&
    b.startTime < a.endTime;
  function triggers(e, selfId) {
    if (orgs[e.orgId] !== 'Active') fail(400, 'Only active organizations may create events.');
    if (Number(e.maxSlots) > cap[e.venueId]) fail(400, 'Max slots exceeds venue capacity.');
    if (
      ['Pending', 'Approved'].includes(e.osasStatus) &&
      events.some(
        (o) =>
          o.eventId !== selfId && ['Pending', 'Approved'].includes(o.osasStatus) && overlaps(e, o),
      )
    )
      fail(400, 'Venue is already booked for that time.');
  }
  const findEvent = (v) =>
    events.find((e) => e.eventId === id(v)) || fail(404, 'The event does not exist.');
  const pub = ({ qrToken, ...r }) => r;

  const routes = [
    [
      'GET',
      /^\/events\/approved$/,
      () =>
        events
          .filter((e) => e.osasStatus === 'Approved')
          .map(({ eventId, eventTitle, eventDate, maxSlots, slotsTaken }) => ({
            eventId,
            eventTitle,
            eventDate,
            maxSlots,
            slotsTaken,
          })),
    ],
    [
      'POST',
      /^\/events$/,
      (m, q, b) => {
        need(b, [
          'orgId',
          'venueId',
          'eventTitle',
          'eventDate',
          'startTime',
          'endTime',
          'academicYear',
          'semester',
          'maxSlots',
        ]);
        if (!orgs[b.orgId]) fail(404, 'The organization does not exist.');
        if (!cap[b.venueId]) fail(404, 'The venue does not exist.');
        const e = {
          ...b,
          orgId: +b.orgId,
          venueId: +b.venueId,
          maxSlots: +b.maxSlots,
          osasStatus: b.osasStatus || 'Pending',
          eventId: nextEvent++,
          slotsTaken: 0,
        };
        try {
          triggers(e);
        } catch (x) {
          nextEvent--;
          throw x;
        }
        events.push(e);
        return [201, e];
      },
    ],
    [
      'PUT',
      /^\/events\/([^/]+)$/,
      (m, q, b) => {
        const e = findEvent(m[1]),
          n = { ...e, ...b, eventId: e.eventId, slotsTaken: e.slotsTaken };
        if (!cap[n.venueId]) fail(404, 'The venue does not exist.');
        triggers(n, e.eventId);
        Object.assign(e, n);
        return e;
      },
    ],
    [
      'POST',
      /^\/registrations$/,
      (m, q, b) => {
        need(b, ['eventId', 'studentId']);
        const e = findEvent(b.eventId);
        if (!students[b.studentId]) fail(404, 'The student does not exist.');
        if (regs.some((r) => r.eventId === e.eventId && r.studentId === +b.studentId))
          fail(409, 'The student is already registered for this event.');
        if (e.slotsTaken >= e.maxSlots) fail(409, 'The event is full.');
        const r = {
          regId: nextReg++,
          eventId: e.eventId,
          studentId: +b.studentId,
          qrToken: uuid(),
          attendanceStatus: 'Registered',
          registeredAt: now(),
          checkedInAt: null,
        };
        regs.push(r);
        e.slotsTaken++;
        return [
          201,
          {
            message: 'Registration successful.',
            registration: {
              regId: r.regId,
              eventId: r.eventId,
              studentId: r.studentId,
              qrToken: r.qrToken,
              attendanceStatus: r.attendanceStatus,
              registeredAt: r.registeredAt,
            },
          },
        ];
      },
    ],
    [
      'GET',
      /^\/registrations$/,
      (m, q) => {
        const e = findEvent(q.get('eventId'));
        return regs.filter((r) => r.eventId === e.eventId).map(pub);
      },
    ],
    [
      'DELETE',
      /^\/registrations\/([^/]+)$/,
      (m) => {
        const i = regs.findIndex((r) => r.regId === id(m[1]));
        if (i < 0) fail(404, 'The registration does not exist.');
        events.find((e) => e.eventId === regs[i].eventId).slotsTaken--;
        regs.splice(i, 1);
        return [204, null];
      },
    ],
    [
      'POST',
      /^\/attendance\/check-in$/,
      (m, q, b) => {
        if (!b.qrToken || !/^[0-9a-f-]{36}$/i.test(b.qrToken))
          fail(400, 'The QR token is missing or not valid.');
        const r =
          regs.find((x) => x.qrToken === b.qrToken) ||
          fail(404, 'The QR token does not match a registration.');
        if (r.attendanceStatus === 'Attended') fail(409, 'The student has already checked in.');
        r.attendanceStatus = 'Attended';
        r.checkedInAt = now();
        return {
          message: 'Attendance recorded successfully.',
          attendance: {
            regId: r.regId,
            attendanceStatus: r.attendanceStatus,
            checkedInAt: r.checkedInAt,
          },
        };
      },
    ],
    [
      'PUT',
      /^\/registrations\/([^/]+)\/attendance$/,
      (m, q, b) => {
        const rid = id(m[1]);
        if (!['Registered', 'Attended', 'Absent'].includes(b.attendanceStatus))
          fail(400, 'The status must be Registered, Attended or Absent.');
        const r =
          regs.find((x) => x.regId === rid) || fail(404, 'The registration does not exist.');
        r.attendanceStatus = b.attendanceStatus;
        r.checkedInAt = b.attendanceStatus === 'Attended' ? now() : null;
        return { regId: r.regId, attendanceStatus: r.attendanceStatus, checkedInAt: r.checkedInAt };
      },
    ],
    [
      'GET',
      /^\/attendance\/report$/,
      (m, q) => {
        const e = findEvent(q.get('eventId'));
        return regs
          .filter((r) => r.eventId === e.eventId)
          .map((r) => ({
            studentNumber: students[r.studentId][0],
            fullName: students[r.studentId][1],
            eventTitle: e.eventTitle,
            attendanceStatus: r.attendanceStatus,
          }));
      },
    ],
    [
      'POST',
      /^\/clearance\/process-semester$/,
      (m, q, b) => {
        need(b, ['orgId', 'academicYear', 'semester']);
        members.forEach(
          (x) => (x.clearanceStatus = !x.has ? 'Pending' : x.paid ? 'Cleared' : 'Not Cleared'),
        );
        return { message: 'Semester clearance processed successfully.' };
      },
    ],
    [
      'GET',
      /^\/clearance\/memberships$/,
      (m, q) => {
        ['orgId', 'academicYear', 'semester'].forEach(
          (k) => q.get(k) || fail(400, 'Please fill in all required fields.'),
        );
        return members.map((x) => ({
          membershipId: x.membershipId,
          studentNumber: students[x.studentId][0],
          fullName: students[x.studentId][1],
          clearanceStatus: x.clearanceStatus,
        }));
      },
    ],
  ];

  window.mockRequest = function (method, path, body) {
    return new Promise((resolve, reject) =>
      setTimeout(() => {
        try {
          const [p, qs] = path.split('?'),
            q = new URLSearchParams(qs || '');
          const r =
            routes.find((x) => x[0] === method && x[1].test(p)) ||
            (() => fail(404, 'Unknown endpoint: ' + method + ' ' + p))();
          let out = r[2](p.match(r[1]), q, JSON.parse(JSON.stringify(body || {})));
          if (Array.isArray(out) && typeof out[0] === 'number' && !(out.length > 2)) out = out[1];
          resolve(JSON.parse(JSON.stringify(out)));
        } catch (e) {
          reject(e.status ? e : { status: 500, message: 'Mock error: ' + e.message });
        }
      }, 200),
    );
  };
})();