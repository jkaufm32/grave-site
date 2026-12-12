export type Role = "family" | "caretaker";

export type FamilyProfile = {
  id: string;
  accountId: string;
  name: string;
  phone: string;
  email: string;
  connection: string;
};

export type Account = {
  id: string;
  email: string;
  role: Role;
  name: string;
  family: FamilyProfile | null;
};

export type Person = {
  id: string;
  familyId: string;
  name: string;
  cemetery: string;
  plotNotes: string;
  remembrance: string;
};

export type Cadence = "one_time" | "weekly" | "monthly" | "special_occasion";

export type VisitStatus = "requested" | "scheduled" | "done";

export type VisitTasks = {
  cleanStone: boolean;
  flowers: boolean;
  flag: boolean;
  photo: boolean;
  noteToLeave: string;
  extraNotes: string;
};

export type Visit = {
  id: string;
  cadence: Cadence;
  occasion: string | null;
  occasionDate: string | null;
  visitOn: string;
  tasks: VisitTasks;
  status: VisitStatus;
  caretakerNote: string | null;
  completedAt: string | null;
  person: Person;
  family: FamilyProfile;
};

export type QueueDay = {
  date: string;
  visits: Visit[];
};
