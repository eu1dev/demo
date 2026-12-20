# IskolarBayan: Setup and Handoff Instructions

The frontend (HTML, CSS, JavaScript) is done and runs on mock data. The backend (controllers) still needs to be written and connected. This file explains where everything goes and how to run it. What is still left to do is in section 11.

## 1. Final folder layout

Everything goes at the root of the `IskolarBayanApi` repo.

```
IskolarBayanApi/
├── Controllers/              NEW: backend (controllers)
├── wwwroot/                  NEW: the frontend folder
│   ├── index.html, events.html, attendance.html, clearance.html
│   ├── css/styles.css
│   ├── js/                   api.js, ui.js, mock-api.js, one script per page
│   └── img/pup-logo.png
├── Data/                     already there
├── Models/Entities/          already there
├── appsettings.json
├── appsettings.Development.json
└── Program.cs                small edit (see step 4)
```

## 2. Database

The database `iskolarbayan_db` is already created and the backup is imported. What is left:

1. Run `seed_demo.sql` once (extra events, students and registrations for the demo and tests). Both SQL files are in the repo's `db/` folder (repo owner: add them there if they are missing).
2. To reset the data, re-import the backup (it drops and recreates every table), then run `seed_demo.sql` again.

On a new machine, install XAMPP and Git, start Apache and MySQL, create `iskolarbayan_db` with collation **`utf8mb4_unicode_ci`** (a different collation makes `ProcessSemesterClearance` fail), then import the backup. Use XAMPP on Windows. The triggers use capitalized table names, which only work on Windows or when `lower_case_table_names=1` is set.

## 3. Connection string (repo owner)

Put it in `appsettings.Development.json`, not `appsettings.json`, so the password stays off GitHub. Check that `.gitignore` covers it, or let each person keep their own copy.

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "server=localhost;port=3306;database=iskolarbayan_db;user=root;password="
  }
}
```

## 4. Finish the frontend pull request

The frontend files are already on the `frontend` branch. What is left:

1. On GitHub, switch to the `frontend` branch, open `Program.cs`, and click the pencil icon.
2. Add these two lines right after `app.UseHttpsRedirection();` (`UseDefaultFiles` must come before `UseStaticFiles`):

```csharp
app.UseDefaultFiles();
app.UseStaticFiles();
```

3. Commit directly to the `frontend` branch.
4. Open a pull request with base `main` and compare `frontend`. The repo owner reviews and merges it.

## 5. Write the controllers (backend developer)

1. Create a branch: `git checkout -b controllers`.
2. Create a `Controllers` folder at the repo root. Add the controllers below, using EF Core async queries (`ToListAsync`, `FirstOrDefaultAsync`, `SaveChangesAsync`). Use raw SQL only for `ProcessSemesterClearance`.
3. Follow the API contract doc exactly: routes, JSON property names (camelCase), status codes, and error messages.
4. Commit, push, and open a pull request for the repo owner to review and merge.

| # | Method and route | Purpose |
| --- | --- | --- |
| 1 | `GET /api/events/approved` | List approved events |
| 2 | `POST /api/events` | Create an event |
| 3 | `PUT /api/events/{eventId}` | Edit or approve an event |
| 4 | `POST /api/registrations` | Register a student |
| 5 | `GET /api/registrations?eventId=` | List an event's registrations |
| 6 | `DELETE /api/registrations/{regId}` | Cancel a registration |
| 7 | `POST /api/attendance/check-in` | QR check-in |
| 8 | `PUT /api/registrations/{regId}/attendance` | Correct attendance |
| 9 | `GET /api/attendance/report?eventId=` | Attendance report |
| 10 | `POST /api/clearance/process-semester` | Run clearance |
| 11 | `GET /api/clearance/memberships?orgId=&academicYear=&semester=` | Show clearance results |

**Rules to remember**

- Every error returns `{ "message": "..." }`.
- The three event trigger errors return 400 with the exact database text: "Only active organizations may create events.", "Max slots exceeds venue capacity.", "Venue is already booked for that time."
- Registration: 404 if the event or student does not exist, 409 if already registered or if the event is full. Add 1 to `slotsTaken` on registration and subtract 1 on cancel, in the same transaction. No trigger does this.
- Registration responses include `qrToken` (the database generates it). Listings never include it.
- Check-in: 404 for an unknown token, 409 if already checked in.
- Attendance PUT: only Registered, Attended or Absent are allowed. Set `checkedInAt` for Attended and clear it for the others, or the database rejects the update.
- Clearance returns `{ "message": "..." }`. The procedure raises no errors.

## 6. Run it

```
dotnet run
```

Open `https://localhost:{port}/index.html` (the port is shown in the terminal).

## 7. Switch from mock data to the real API

The pages use a built-in fake API until you change one setting. After the controllers are merged:

1. Open `wwwroot/js/api.js`.
2. Change `USE_MOCK: true` to `USE_MOCK: false`.
3. Reload the page. The pages now call the real endpoints.
4. Click through all four pages against the real API and fix any route or field mismatches. Do this at least a day or two before the defense.

If the pages are opened from somewhere other than the API project (for example VS Code Live Server), also set `API_BASE` in `api.js` to the full API URL, for example `https://localhost:7001/api`, and enable CORS in `Program.cs`.

## 8. Try it without the backend

Double-click `wwwroot/index.html`. No install or `npm` is needed. The data resets when the page reloads.

## 9. Testing (tester)

1. Reset the database (section 2, step 2) before each full run.
2. Run the cases in the API Test Cases doc in order. Save one screenshot per test, named with its ID (for example `R01.png`).
3. Record Pass or Fail, and send failures to the owner: the backend developer for controllers, the repo owner for database or setup.

## 10. Troubleshooting

| Problem | Fix |
| --- | --- |
| `npm` is not recognized | Not needed. There is no build step. |
| Logo or styles missing | The `css`, `js` and `img` folders must stay next to the HTML files inside `wwwroot`. |
| API will not start | `ConnectionStrings:DefaultConnection` is missing from `appsettings.Development.json`. |
| `ProcessSemesterClearance` fails with a collation error | The database was created with the wrong collation. Recreate it as `utf8mb4_unicode_ci` and re-import. |
| Trigger errors say a table does not exist | Use XAMPP on Windows, or set `lower_case_table_names=1`. |
| "Cannot reach the API" toast | The API is not running, or `API_BASE` is wrong. |
| CORS error in the browser console | Serve the pages from the API project, or enable CORS in `Program.cs`. |
| QR camera does not work | Browsers only allow the camera on `https` or `localhost`. |

## 11. Remaining work

Tick these off as they are finished.

**Frontend**

- [ ] Add the two `Program.cs` lines on the `frontend` branch and commit
- [ ] Open the pull request from `frontend` into `main`, and the repo owner merges it

**Database**

- [ ] Run `seed_demo.sql` once, and check it worked: four approved events appear, and event 4 is full
- [ ] Add both SQL files to the `db/` folder in the repo

**Backend (backend developer and repo owner)**

- [ ] Add the connection string to `appsettings.Development.json`, and make sure that file is in `.gitignore`
- [ ] Write the 11 endpoints on the `controllers` branch, following the API contract
- [ ] Add the capacity logic: check slots on registration, add 1 on register, subtract 1 on cancel
- [ ] Open the pull request, and the repo owner reviews and merges it

**Integration**

- [ ] Run `dotnet run` and open `/index.html`
- [ ] Set `USE_MOCK` to `false` in `wwwroot/js/api.js`
- [ ] Click through all four pages against the real API and fix any mismatches (a day or two before the defense)

**Testing (tester)**

- [ ] Reset the database, then run the 25 test cases in order
- [ ] Save one screenshot per test, named with its ID, and record Pass or Fail
- [ ] Fix failures with the right owner, run the failed tests again, and fill in the summary table

**Presentation (everyone)**

- [ ] Entity Framework bonus evidence: the schema, the scaffold command, and a persistence proof (create a record, restart the server, check the database)
- [ ] Architecture diagram, slide deck and roles matrix
- [ ] Setup guide, and the final document with the test results
- [ ] Git history shows commits from all four members
- [ ] One full timed dry run (12 minutes plus 5 minutes of Q&A) with seed data loaded, a clean console and the Network tab ready
