const base = process.env.API_BASE ?? "http://127.0.0.1:3000";
const phase = process.argv[2] ?? "all";
const persistPath = "/tmp/tend-persist.json";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function cookieHeader(response) {
  const list = typeof response.headers.getSetCookie === "function" ? response.headers.getSetCookie() : [];
  return list.map((item) => item.split(";")[0]).join("; ");
}

async function api(path, { method = "GET", body, cookie = "", origin = method !== "GET" } = {}) {
  const headers = { accept: "application/json" };
  if (cookie) headers.cookie = cookie;
  if (origin) headers.origin = base;
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetch(base + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  return { status: response.status, data, cookie: cookieHeader(response) || cookie };
}

const SAMPLE_PASSWORD = "example-pass-1";

async function login(email, password = SAMPLE_PASSWORD) {
  const result = await api("/api/auth/login", {
    method: "POST",
    body: { email, password },
  });
  assert(result.status === 200, `login ${email} failed: ${result.status} ${JSON.stringify(result.data)}`);
  assert(result.cookie.includes("tend_session="), "login did not set a session cookie");
  return result;
}

async function enterDemo(as) {
  const result = await api("/api/auth/demo", { method: "POST", body: { as } });
  assert(result.status === 200, `demo ${as} failed: ${result.status} ${JSON.stringify(result.data)}`);
  assert(result.cookie.includes("tend_session="), "demo did not set a session cookie");
  return result;
}

async function verifyPersist() {
  const { readFile } = await import("node:fs/promises");
  const saved = JSON.parse(await readFile(persistPath, "utf8"));
  const signedIn = await login(saved.email);
  const me = await api("/api/auth/me", { cookie: signedIn.cookie });
  assert(me.status === 200, "session did not survive restart");
  assert(me.data.account?.family?.phone === saved.phone, `phone changed across restart: ${JSON.stringify(me.data)}`);
  const people = await api("/api/people", { cookie: signedIn.cookie });
  assert(
    people.data.people.some((person) => person.name === saved.personName),
    "person did not survive restart",
  );
  console.log("persist ok");
}

async function main() {
  if (phase === "persist") {
    await verifyPersist();
    return;
  }

  const health = await api("/api/health");
  assert(health.status === 200 && health.data.ok === true, "health failed");

  const page = await fetch(base + "/");
  const html = await page.text();
  assert(html.includes("Try the demo") && html.includes("Sign in as the caretaker"), "demo buttons are not obvious");
  assert(html.includes("family@example.com") && html.includes("caretaker@example.com"), "demo emails are not obvious");
  assert(!/password for both/i.test(html), "the home page must not publish a sample password");

  const demo = await api("/api/demo");
  assert(demo.data.password === undefined, "demo payload must not include a password");
  assert(demo.data.family.email === "family@example.com", "demo family email");

  const blocked = await api("/api/auth/login", {
    method: "POST",
    body: { email: "family@example.com", password: "incorrect-password" },
    origin: false,
  });
  assert(blocked.status === 403, `cross-site login should be blocked, got ${blocked.status}`);

  const wrong = await api("/api/auth/login", {
    method: "POST",
    body: { email: "family@example.com", password: "not-the-demo" },
  });
  assert(wrong.status === 401, "wrong password should be 401");

  const anon = await api("/api/family");
  assert(anon.status === 401, "family profile requires sign-in");

  const passwordLogin = await api("/api/auth/login", {
    method: "POST",
    body: { email: "family@example.com", password: "incorrect-password" },
  });
  assert(passwordLogin.status === 401, "sample family must not accept a password");

  const caretakerSignup = await api("/api/auth/signup", {
    method: "POST",
    body: {
      email: `caretaker.${Date.now()}@example.com`,
      password: SAMPLE_PASSWORD,
      role: "caretaker",
      name: "Not a caretaker",
    },
  });
  assert(caretakerSignup.status === 403, `caretaker signup should be refused, got ${caretakerSignup.status}`);

  const familyLogin = await enterDemo("family");
  const familyCookie = familyLogin.cookie;
  assert(familyLogin.data.account.role === "family", "family role");
  assert(familyLogin.data.account.family.connection === "Grandchildren", "connection missing");
  assert(familyLogin.data.account.family.phone === "(555) 010-0142", "demo phone changed");

  const me = await api("/api/auth/me", { cookie: familyCookie });
  assert(me.data.account.email === "family@example.com", "me did not keep the session");

  const people = await api("/api/people", { cookie: familyCookie });
  assert(people.data.people.length === 2, `expected 2 people, got ${people.data.people.length}`);
  const evelyn = people.data.people.find((person) => person.name === "Evelyn Hart");
  const arthur = people.data.people.find((person) => person.name === "Arthur Hart");
  assert(evelyn && arthur, "seeded people missing");
  assert(evelyn.cemetery === "Hearthstone Memorial Gardens", "cemetery missing");
  assert(evelyn.remembrance.includes("garden gate"), "remembrance missing");

  const visits = await api("/api/visits", { cookie: familyCookie });
  assert(visits.data.visits.length === 6, `expected 6 demo visits, got ${visits.data.visits.length}`);
  const finished = visits.data.visits.filter((visit) => visit.status === "done");
  assert(finished.length === 3, `expected 3 finished visits, got ${finished.length}`);
  assert(finished.every((visit) => typeof visit.caretakerNote === "string" && visit.caretakerNote.length > 8), "finished note");
  const weekly = visits.data.visits.find((visit) => visit.id === demo.data.visits[0].id);
  const monthly = visits.data.visits.find((visit) => visit.id === demo.data.visits[1].id);
  const occasion = visits.data.visits.find((visit) => visit.id === demo.data.visits[2].id);
  assert(weekly?.cadence === "weekly" && weekly.tasks.cleanStone === true && weekly.status === "scheduled", "weekly clean");
  assert(weekly.visitOn === "2026-12-14" && weekly.person.name === "Evelyn Hart", "weekly date or person");
  assert(monthly?.cadence === "monthly" && monthly.tasks.flowers === true && monthly.person.name === "Arthur Hart", "monthly flowers");
  assert(monthly.visitOn === "2027-01-12", "monthly date");
  assert(occasion?.cadence === "special_occasion" && occasion.occasion === "Birthday", "occasion");
  assert(occasion.occasionDate === "2026-12-28" && occasion.status === "requested", "occasion date or status");
  assert(occasion.tasks.photo === true && occasion.tasks.noteToLeave.includes("Happy birthday"), "occasion tasks");

  const familyQueue = await api("/api/caretaker/queue", { cookie: familyCookie });
  assert(familyQueue.status === 403, "family must not open the caretaker queue");

  const caretakerLogin = await enterDemo("caretaker");
  const caretakerCookie = caretakerLogin.cookie;
  assert(caretakerLogin.data.account.role === "caretaker" && caretakerLogin.data.account.family === null, "caretaker shape");
  const caretakerFamily = await api("/api/family", { cookie: caretakerCookie });
  assert(caretakerFamily.status === 403, "caretaker must not edit a family profile");

  const queue = await api("/api/caretaker/queue", { cookie: caretakerCookie });
  assert(queue.status === 200, "queue failed");
  const queuedIds = queue.data.days.flatMap((day) => day.visits.map((visit) => visit.id));
  for (const visit of demo.data.visits) assert(queuedIds.includes(visit.id), `queue missing ${visit.label}`);
  for (const visit of finished) assert(!queuedIds.includes(visit.id), `finished visit still queued ${visit.id}`);
  const dates = queue.data.days.map((day) => day.date);
  assert(dates.every((date, index) => index === 0 || dates[index - 1] <= date), "queue is not ordered by date");
  const queuedWeekly = queue.data.days.flatMap((day) => day.visits).find((visit) => visit.id === weekly.id);
  assert(queuedWeekly.family.phone === "(555) 010-0142", "queue should include the family contact");

  const stamp = Date.now();
  const email = `persist.${stamp}@example.com`;
  const phone = `(555) 010-${String(stamp).slice(-4)}`;
  const signup = await api("/api/auth/signup", {
    method: "POST",
    body: {
      email,
      password: SAMPLE_PASSWORD,
      role: "family",
      name: "The Example Family",
      phone,
      connection: "Friends",
    },
  });
  assert(signup.status === 201, `signup failed ${signup.status} ${JSON.stringify(signup.data)}`);
  const newCookie = signup.cookie;
  const duplicate = await api("/api/auth/signup", {
    method: "POST",
    body: { email, password: SAMPLE_PASSWORD, role: "family", name: "The Example Family" },
  });
  assert(duplicate.status === 409, "duplicate signup");

  const oddName = "Eve'); drop table people;--";
  const createdPerson = await api("/api/people", {
    method: "POST",
    cookie: newCookie,
    body: { name: oddName, cemetery: "Example Memorial", plotNotes: "Row 1", remembrance: "A kind neighbor." },
  });
  assert(createdPerson.status === 201, "create person");
  assert(createdPerson.data.person.name === oddName, "name was not stored literally");

  const hidden = await api(`/api/people/${createdPerson.data.person.id}`, { cookie: familyCookie });
  assert(hidden.status === 404, "another family could read the person");

  const createdVisit = await api("/api/visits", {
    method: "POST",
    cookie: newCookie,
    body: {
      personId: createdPerson.data.person.id,
      cadence: "weekly",
      visitOn: "2026-12-16",
      tasks: { cleanStone: true, flag: true, noteToLeave: "A flag for winter." },
    },
  });
  assert(createdVisit.status === 201, `create visit ${createdVisit.status} ${JSON.stringify(createdVisit.data)}`);

  const hiddenVisit = await api(`/api/visits/${createdVisit.data.visit.id}`, { cookie: familyCookie });
  assert(hiddenVisit.status === 404, "another family could read the visit");

  const patched = await api("/api/family", {
    method: "PATCH",
    cookie: newCookie,
    body: { phone: "(555) 010-0160", connection: "Neighbors" },
  });
  assert(patched.status === 200 && patched.data.profile.phone === "(555) 010-0160", "profile patch");
  assert(patched.data.profile.connection === "Neighbors", "connection patch");
  const reread = await api("/api/family", { cookie: newCookie });
  assert(reread.data.profile.connection === "Neighbors", "profile did not stick");
  assert(createdVisit.data.visit.tasks.flag === true, "flag task");
  assert(createdVisit.data.visit.status === "requested", "new visits start requested");

  const familyDone = await api(`/api/visits/${createdVisit.data.visit.id}/done`, {
    method: "POST",
    cookie: newCookie,
    body: { note: "Families do not mark the queue done." },
  });
  assert(familyDone.status === 403, "family must not mark done");

  const queueAfter = await api("/api/caretaker/queue", { cookie: caretakerCookie });
  const queuedAfter = queueAfter.data.days.flatMap((day) => day.visits.map((visit) => visit.id));
  assert(!queuedAfter.includes(createdVisit.data.visit.id), "caretaker must not see another family's visit");

  const hiddenSchedule = await api(`/api/visits/${createdVisit.data.visit.id}`, {
    method: "PATCH",
    cookie: caretakerCookie,
    body: { status: "scheduled" },
  });
  assert(hiddenSchedule.status === 404, "caretaker must not schedule another family's visit");
  const hiddenDone = await api(`/api/visits/${createdVisit.data.visit.id}/done`, {
    method: "POST",
    cookie: caretakerCookie,
    body: { note: "Stone swept and the flag set." },
  });
  assert(hiddenDone.status === 404, "caretaker must not finish another family's visit");

  const sampleVisit = await api("/api/visits", {
    method: "POST",
    cookie: familyCookie,
    body: {
      personId: evelyn.id,
      cadence: "weekly",
      visitOn: "2026-12-18",
      tasks: { cleanStone: true },
    },
  });
  assert(sampleVisit.status === 201, "sample family can request a visit");
  const scheduled = await api(`/api/visits/${sampleVisit.data.visit.id}`, {
    method: "PATCH",
    cookie: caretakerCookie,
    body: { status: "scheduled" },
  });
  assert(scheduled.status === 200 && scheduled.data.visit.status === "scheduled", "caretaker schedule");
  const done = await api(`/api/visits/${sampleVisit.data.visit.id}/done`, {
    method: "POST",
    cookie: caretakerCookie,
    body: { note: "Stone swept and the flag set." },
  });
  assert(done.status === 200, `mark done failed ${done.status} ${JSON.stringify(done.data)}`);
  assert(done.data.visit.status === "done", "status done");
  assert(done.data.visit.caretakerNote === "Stone swept and the flag set.", "caretaker note");
  assert(done.data.nextVisit?.cadence === "weekly", "weekly visit should schedule the next one");
  assert(done.data.nextVisit.visitOn === "2026-12-25", `next weekly date was ${done.data.nextVisit?.visitOn}`);
  assert(done.data.nextVisit.status === "scheduled", "next visit should be scheduled");
  const again = await api(`/api/visits/${sampleVisit.data.visit.id}/done`, {
    method: "POST",
    cookie: caretakerCookie,
    body: { note: "Already finished." },
  });
  assert(again.status === 409, "marking done twice");
  await api(`/api/visits/${sampleVisit.data.visit.id}`, { method: "DELETE", cookie: familyCookie });
  await api(`/api/visits/${done.data.nextVisit.id}`, { method: "DELETE", cookie: familyCookie });

  const special = await api("/api/visits", {
    method: "POST",
    cookie: newCookie,
    body: {
      personId: createdPerson.data.person.id,
      cadence: "special_occasion",
      occasion: "Winter visit",
      occasionDate: "2026-12-30",
      tasks: { flowers: true },
    },
  });
  assert(special.status === 201 && special.data.visit.visitOn === "2026-12-30", "occasion visitOn");
  const hiddenSpecial = await api(`/api/visits/${special.data.visit.id}/done`, {
    method: "POST",
    cookie: caretakerCookie,
    body: { note: "Flowers left for the winter visit." },
  });
  assert(hiddenSpecial.status === 404, "caretaker must not finish another family's occasion");

  const sampleSpecial = await api("/api/visits", {
    method: "POST",
    cookie: familyCookie,
    body: {
      personId: evelyn.id,
      cadence: "special_occasion",
      occasion: "Winter visit",
      occasionDate: "2026-12-30",
      tasks: { flowers: true },
    },
  });
  const specialDone = await api(`/api/visits/${sampleSpecial.data.visit.id}/done`, {
    method: "POST",
    cookie: caretakerCookie,
    body: { note: "Flowers left for the winter visit." },
  });
  assert(specialDone.status === 200 && specialDone.data.nextVisit === null, "a special occasion does not repeat");
  await api(`/api/visits/${sampleSpecial.data.visit.id}`, { method: "DELETE", cookie: familyCookie });

  const blockedDelete = await api(`/api/people/${createdPerson.data.person.id}`, {
    method: "DELETE",
    cookie: newCookie,
  });
  assert(blockedDelete.status === 409, "person with visits should not delete");

  const stillThere = await api("/api/people", { cookie: newCookie });
  assert(stillThere.data.people.length === 1, "people table survived the odd name");

  const loggedOut = await api("/api/auth/logout", { method: "POST", cookie: newCookie });
  assert(loggedOut.status === 200, "logout");
  const after = await api("/api/auth/me", { cookie: loggedOut.cookie });
  assert(after.data.account === null, "logout did not clear the session");

  const { writeFile } = await import("node:fs/promises");
  await writeFile(
    persistPath,
    JSON.stringify({ email, phone: "(555) 010-0160", personName: oddName }),
  );
  console.log("check ok");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
