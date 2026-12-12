/** Fictional demo sign-in. Not real people. Password is public on purpose. */
export const DEMO_PASSWORD = "tend-demo";

export const DEMO_FAMILY = {
  email: "family@example.com",
  name: "The Hart Family",
  phone: "(555) 010-0142",
  connection: "Grandchildren",
  accountId: "11111111-1111-4111-8111-111111111111",
  familyId: "33333333-3333-4333-8333-333333333333",
};

export const DEMO_CARETAKER = {
  email: "caretaker@example.com",
  name: "Hearthstone caretaker",
  accountId: "22222222-2222-4222-8222-222222222222",
};

export const DEMO_PEOPLE = [
  { id: "44444444-4444-4444-8444-444444444444", name: "Evelyn Hart" },
  { id: "55555555-5555-4555-8555-555555555555", name: "Arthur Hart" },
] as const;

export const DEMO_VISITS = [
  {
    id: "66666666-6666-4666-8666-666666666666",
    cadence: "weekly",
    visitOn: "2026-12-14",
    label: "Weekly clean",
    personId: DEMO_PEOPLE[0].id,
  },
  {
    id: "77777777-7777-4777-8777-777777777777",
    cadence: "monthly",
    visitOn: "2027-01-12",
    label: "Monthly flowers",
    personId: DEMO_PEOPLE[1].id,
  },
  {
    id: "88888888-8888-4888-8888-888888888888",
    cadence: "special_occasion",
    visitOn: "2026-12-28",
    label: "Birthday",
    personId: DEMO_PEOPLE[0].id,
  },
] as const;

export function demoPayload() {
  return {
    notice: "Fictional demo sign-in. These are not real people.",
    password: DEMO_PASSWORD,
    family: {
      email: DEMO_FAMILY.email,
      name: DEMO_FAMILY.name,
      accountId: DEMO_FAMILY.accountId,
      familyId: DEMO_FAMILY.familyId,
    },
    caretaker: {
      email: DEMO_CARETAKER.email,
      name: DEMO_CARETAKER.name,
      accountId: DEMO_CARETAKER.accountId,
    },
    people: DEMO_PEOPLE.map((person) => ({ id: person.id, name: person.name })),
    visits: DEMO_VISITS.map((visit) => ({
      id: visit.id,
      cadence: visit.cadence,
      visitOn: visit.visitOn,
      label: visit.label,
      personId: visit.personId,
    })),
  };
}
