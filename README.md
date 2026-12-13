# Tend

Tend keeps a family profile, the people they remember, and the visits they ask a caretaker to make.

The product screens belong to the `ui` branch. This branch is the API. `src/app/page.tsx` is only a placeholder so the demo sign-in is visible; replace that page and `src/app/layout.tsx` when merging the UI. Leave `src/app/api`, `src/lib`, and `migrations` in place.

## Demo sign-in

Fictional accounts. Not real people.

| Role | How to open it |
| --- | --- |
| Family (The Hart Family) | **Try the demo** |
| Caretaker | **Sign in as the caretaker** |

Those buttons are on the home page and the sign-in page. They open the sample accounts. There is no password for them. A family you create uses the password you choose, and signup only creates a family account.

## Click the demo

1. Open the site. The home page explains weekly, monthly, and occasion visits.
2. Choose **Try the demo**. That signs you in as the Hart family.
3. The home shows Evelyn Hart and Arthur Hart, a weekly clean, a monthly flower visit, and Evelyn's birthday.
4. Open a visit to see requested, scheduled, or done.
5. Sign out.
6. Choose **Sign in as the caretaker**. The list is the same week, grouped by day.
7. Open the birthday visit and choose **Put this day on the schedule**.
8. Open the weekly clean, write a note, and choose **Mark this visit done**. The next weekly day is added.
9. Sign in as the family again. The finished visit shows the caretaker's note.

Accounts you create yourself are separate from the sample week. The sample names, cemetery, and phone number are fiction.

Seeded records:

- Family profile: The Hart Family, phone `(555) 010-0142`, email `family@example.com`, connection `Grandchildren`.
- Evelyn Hart at Hearthstone Memorial Gardens, and Arthur Hart beside her.
- A weekly clean of Evelyn's stone on 2026-12-14 (scheduled).
- A monthly flower visit for Arthur on 2027-01-12 (scheduled).
- Evelyn's birthday on 2026-12-28 (requested), with flowers, a photo, and a note to leave.
- Three finished visits already on the family timeline: a weekly clean on 2026-11-16, monthly flowers on 2026-11-02, and a photograph on 2026-10-19. Each has a caretaker note.

## Storage

Published runs use Postgres (`cursor-app.json` sets `"database": "postgres"`, and the host provides `DATABASE_URL`). Local `npm run dev` uses PGlite in `.pglite/`, which survives a browser refresh and a dev-server restart. Do not commit `.env`, `.pglite/`, or `DATABASE_URL`.

```bash
npm install
npm run dev
```

If a shell already has `DATABASE_URL` pointed at some other database, start the app with `env -u DATABASE_URL npm run dev`.

## How the UI calls it

Same origin. Every state-changing request is `POST`, `PATCH`, or `DELETE` with `Content-Type: application/json`. The browser sends the session cookie when you use `credentials: "include"`.

```ts
await fetch("/api/auth/demo", {
  method: "POST",
  credentials: "include",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ as: "family" }),
});
```

`as` is `"family"` or `"caretaker"`. A new family signs up with `POST /api/auth/login` after `POST /api/auth/signup`. Signup accepts only `role: "family"`.

Sign-in sets an httpOnly cookie named `tend_session`. The token is not in the JSON. Logged-out `GET /api/auth/me` returns `{ "account": null }`.

Dates are `YYYY-MM-DD`. Timestamps are ISO-8601. Booleans are JSON booleans, not strings. Errors are `{ "error": "message" }`.

A family only sees its own profile, people, and visits. The sample caretaker sees that same Hart family week, can schedule a requested visit, and can mark a visit done with a note. Accounts people create stay with that family. Marking a weekly or monthly visit done saves that visit as `done` and adds the next one as `scheduled`. A one-time visit or a special occasion does not repeat.

`GET /api/people` is family-only. The caretaker reads people from the visit objects on the queue.

## Shapes

```ts
type Role = "family" | "caretaker";
type Cadence = "one_time" | "weekly" | "monthly" | "special_occasion";
type VisitStatus = "requested" | "scheduled" | "done";

type FamilyProfile = {
  id: string;
  accountId: string;
  name: string;
  phone: string;
  email: string;
  connection: string;
};

type Account = {
  id: string;
  email: string;
  role: Role;
  name: string;
  family: FamilyProfile | null;
};

type Person = {
  id: string;
  familyId: string;
  name: string;
  cemetery: string;
  plotNotes: string;
  remembrance: string;
};

type Visit = {
  id: string;
  cadence: Cadence;
  occasion: string | null;
  occasionDate: string | null;
  visitOn: string;
  tasks: {
    cleanStone: boolean;
    flowers: boolean;
    flag: boolean;
    photo: boolean;
    noteToLeave: string;
    extraNotes: string;
  };
  status: VisitStatus;
  caretakerNote: string | null;
  completedAt: string | null;
  person: Person;
  family: FamilyProfile;
};
```

`Account.email` is the login. `FamilyProfile.email` is the contact email and starts as the same address. `connection` is how the family is tied to the people they remember.

`occasion` and `occasionDate` are set only when `cadence` is `special_occasion`. `visitOn` is the queue date. For a new special occasion, omit `visitOn` and it copies `occasionDate`.

New visits start as `requested`. The caretaker sends `{ "status": "scheduled" }` to accept one. Only the caretaker can mark a visit done, and `note` is required.

## Routes

| Request | Who | Body | Response |
| --- | --- | --- | --- |
| `GET /api/demo` | anyone | | demo emails, password, seeded ids |
| `GET /api/health` | anyone | | `{ "ok": true }` |
| `POST /api/auth/signup` | anyone | `{ email, password, role: "family", name, phone?, connection? }` | `201 { account }` |
| `POST /api/auth/login` | anyone | `{ email, password }` | `{ account }` |
| `POST /api/auth/demo` | anyone | `{ as: "family" \| "caretaker" }` | `{ account }` for the sample accounts only |
| `POST /api/auth/logout` | signed in | | `{ "ok": true }` |
| `GET /api/auth/me` | anyone | | `{ account }` or `{ "account": null }` |
| `GET /api/family` | family | | `{ profile }` |
| `PATCH /api/family` | family | `{ name?, phone?, email?, connection? }` | `{ profile, account }` |
| `GET /api/people` | family | | `{ people }` |
| `POST /api/people` | family | `{ name, cemetery?, plotNotes?, remembrance? }` | `201 { person }` |
| `GET /api/people/:id` | family | | `{ person }` |
| `PATCH /api/people/:id` | family | person fields | `{ person }` |
| `DELETE /api/people/:id` | family | | `{ "ok": true }` — 409 if visits remain |
| `GET /api/visits` | family or caretaker | | `{ visits }` — family sees its own; caretaker sees all. Optional `?status=requested\|scheduled\|done` |
| `POST /api/visits` | family | `{ personId, cadence, visitOn?, occasion?, occasionDate?, tasks? }` | `201 { visit }` |
| `GET /api/visits/:id` | family (own) or caretaker | | `{ visit }` |
| `PATCH /api/visits/:id` | family | visit fields, including `personId` and `tasks` | `{ visit }` |
| `PATCH /api/visits/:id` | caretaker | `{ "status": "scheduled" }` | `{ visit }` |
| `DELETE /api/visits/:id` | family | | `{ "ok": true }` |
| `POST /api/visits/:id/done` | caretaker | `{ "note": "Stone swept." }` | `{ visit, nextVisit }` |
| `GET /api/caretaker/queue` | caretaker | | `{ days: [{ date, visits }] }` — requested and scheduled only, earliest date first |

Tasks on create default to `false` and `""`. Send only the booleans and notes you want to change on patch.

Example visit, the seeded weekly clean:

```json
{
  "id": "66666666-6666-4666-8666-666666666666",
  "cadence": "weekly",
  "occasion": null,
  "occasionDate": null,
  "visitOn": "2026-12-14",
  "tasks": {
    "cleanStone": true,
    "flowers": false,
    "flag": false,
    "photo": false,
    "noteToLeave": "",
    "extraNotes": "Brush leaves off the base and keep the letters clear."
  },
  "status": "scheduled",
  "caretakerNote": null,
  "completedAt": null,
  "person": {
    "id": "44444444-4444-4444-8444-444444444444",
    "familyId": "33333333-3333-4333-8333-333333333333",
    "name": "Evelyn Hart",
    "cemetery": "Hearthstone Memorial Gardens",
    "plotNotes": "Garden lawn, section C, row 12. Third marker from the maple.",
    "remembrance": "She kept the garden gate painted blue and saved the last slice of pie."
  },
  "family": {
    "id": "33333333-3333-4333-8333-333333333333",
    "accountId": "11111111-1111-4111-8111-111111111111",
    "name": "The Hart Family",
    "phone": "(555) 010-0142",
    "email": "family@example.com",
    "connection": "Grandchildren"
  }
}
```
