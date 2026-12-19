# IskolarBayan: Setup and Handoff Instructions

The frontend (HTML, CSS, JavaScript) is done and runs on mock data. The backend (controllers) still needs to be written and connected. This file explains where everything goes and how to run it.

## 1. Final folder layout

Everything goes at the root of the `IskolarBayanApi` repo.

```
IskolarBayanApi/
├── Controllers/              NEW: backend (controllers)
├── wwwroot/                  NEW: the frontend folder
│   ├── index.html            redirects to pages/index.html
│   ├── pages/                index.html, events.html, attendance.html, clearance.html
│   ├── css/styles.css
│   ├── js/                   api.js, ui.js, mock-api.js, one script per page
│   └── img/pup-logo.png
├── Data/                     already there
├── Models/Entities/          already there
├── appsettings.json
├── appsettings.Development.json
└── Program.cs                small edit (see step 4)
```

## 2. Database (everyone, once)

1. Install XAMPP and Git. Start Apache and MySQL in the XAMPP control panel.
2. In phpMyAdmin, create a database named `iskolarbayan_db` with collation **`utf8mb4_unicode_ci`**. A different collation makes `ProcessSemesterClearance` fail.
3. Import `iskolarbayan_backup_20261215.sql` into it.
4. Run `seed_demo.sql` once (extra events, students and registrations for the demo and tests).
5. To reset the data, re-import the backup (it drops and recreates every table), then run `seed_demo.sql` again.

Use XAMPP on Windows. The triggers use capitalized table names, which only work on Windows or when `lower_case_table_names=1` is set.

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

1. Add these two lines right after `app.UseHttpsRedirection();` (`UseDefaultFiles` must come before `UseStaticFiles`):

```csharp
app.UseDefaultFiles();
app.UseStaticFiles();
```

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

If the pages are opened from somewhere other than the API project (for example VS Code Live Server), also set `API_BASE` in `api.js` to the full API URL, for example `https://localhost:7001/api`, and enable CORS in `Program.cs`.

## 8. Try it without the backend

Double-click `wwwroot/pages/index.html`. No install or `npm` is needed. The data resets when the page reloads.

## 9. Testing (tester)

1. Reset the database (step 2.5) before each full run.
2. Run the cases in the API Test Cases doc in order. Save one screenshot per test, named with its ID (for example `R01.png`).
3. Record Pass or Fail, and send failures to the owner: the backend developer for controllers, the repo owner for database or setup.

## 10. Troubleshooting

| Problem | Fix |
| --- | --- |
| `npm` is not recognized | Not needed. There is no build step. |
| Logo or styles missing | The `css`, `js`, `img` and `pages` folders must stay together inside `wwwroot`. |
| API will not start | `ConnectionStrings:DefaultConnection` is missing from `appsettings.Development.json`. |
| `ProcessSemesterClearance` fails with a collation error | The database was created with the wrong collation. Recreate it as `utf8mb4_unicode_ci` and re-import. |
| Trigger errors say a table does not exist | Use XAMPP on Windows, or set `lower_case_table_names=1`. |
| "Cannot reach the API" toast | The API is not running, or `API_BASE` is wrong. |
| CORS error in the browser console | Serve the pages from the API project, or enable CORS in `Program.cs`. |
| QR camera does not work | Browsers only allow the camera on `https` or `localhost`. |