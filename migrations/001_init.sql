-- Tend accounts, people, and visit requests.
-- Demo rows use fictional example.com addresses. Keep ids aligned with src/lib/demo.ts.

create table accounts (
  id text primary key,
  email text not null unique,
  password_hash text not null,
  role text not null check (role in ('family', 'caretaker')),
  name text not null,
  created_at timestamptz not null default now()
);

create table sessions (
  token text primary key,
  account_id text not null references accounts (id),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index sessions_account_idx on sessions (account_id);

create table families (
  id text primary key,
  account_id text not null unique references accounts (id),
  name text not null,
  phone text not null default '',
  email text not null,
  connection text not null default '',
  created_at timestamptz not null default now()
);

create table people (
  id text primary key,
  family_id text not null references families (id),
  name text not null,
  cemetery text not null default '',
  plot_notes text not null default '',
  remembrance text not null default '',
  created_at timestamptz not null default now()
);

create index people_family_idx on people (family_id);

create table visits (
  id text primary key,
  family_id text not null references families (id),
  person_id text not null references people (id),
  cadence text not null check (cadence in ('one_time', 'weekly', 'monthly', 'special_occasion')),
  occasion text,
  occasion_date date,
  visit_on date not null,
  clean_stone boolean not null default false,
  flowers boolean not null default false,
  flag boolean not null default false,
  photo boolean not null default false,
  note_to_leave text not null default '',
  extra_notes text not null default '',
  status text not null check (status in ('requested', 'scheduled', 'done')),
  caretaker_note text,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index visits_family_idx on visits (family_id);
create index visits_queue_idx on visits (status, visit_on);

-- Public demo password for both accounts: tend-demo
-- Hash format: scrypt$salt$hash (Node scrypt, N=16384, r=8, p=1, 32 bytes)
insert into accounts (id, email, password_hash, role, name) values
  (
    '11111111-1111-4111-8111-111111111111',
    'family@example.com',
    'scrypt$a6bfb791a8f95d55de36dca118e015e6$e8d1e828a0b5c9b2a674ee7af57d4a04b912928e50c3a635f66c0c8d7c280e43',
    'family',
    'The Hart Family'
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    'caretaker@example.com',
    'scrypt$a6bfb791a8f95d55de36dca118e015e6$e8d1e828a0b5c9b2a674ee7af57d4a04b912928e50c3a635f66c0c8d7c280e43',
    'caretaker',
    'Hearthstone caretaker'
  );

insert into families (id, account_id, name, phone, email, connection) values
  (
    '33333333-3333-4333-8333-333333333333',
    '11111111-1111-4111-8111-111111111111',
    'The Hart Family',
    '(555) 010-0142',
    'family@example.com',
    'Grandchildren'
  );

insert into people (id, family_id, name, cemetery, plot_notes, remembrance) values
  (
    '44444444-4444-4444-8444-444444444444',
    '33333333-3333-4333-8333-333333333333',
    'Evelyn Hart',
    'Hearthstone Memorial Gardens',
    'Garden lawn, section C, row 12. Third marker from the maple.',
    'She kept the garden gate painted blue and saved the last slice of pie.'
  ),
  (
    '55555555-5555-4555-8555-555555555555',
    '33333333-3333-4333-8333-333333333333',
    'Arthur Hart',
    'Hearthstone Memorial Gardens',
    'Garden lawn, section C, row 12, beside Evelyn.',
    'He walked the long way home so he could pass the river.'
  );

insert into visits (
  id, family_id, person_id, cadence, occasion, occasion_date, visit_on,
  clean_stone, flowers, flag, photo, note_to_leave, extra_notes, status
) values
  (
    '66666666-6666-4666-8666-666666666666',
    '33333333-3333-4333-8333-333333333333',
    '44444444-4444-4444-8444-444444444444',
    'weekly',
    null,
    null,
    '2026-12-14',
    true,
    false,
    false,
    false,
    '',
    'Brush leaves off the base and keep the letters clear.',
    'scheduled'
  ),
  (
    '77777777-7777-4777-8777-777777777777',
    '33333333-3333-4333-8333-333333333333',
    '55555555-5555-4555-8555-555555555555',
    'monthly',
    null,
    null,
    '2027-01-12',
    false,
    true,
    false,
    false,
    '',
    'A small bunch is enough.',
    'scheduled'
  ),
  (
    '88888888-8888-4888-8888-888888888888',
    '33333333-3333-4333-8333-333333333333',
    '44444444-4444-4444-8444-444444444444',
    'special_occasion',
    'Birthday',
    '2026-12-28',
    '2026-12-28',
    false,
    true,
    false,
    true,
    'Happy birthday, Grandma. We miss your pie.',
    'Please take a photo by the marker.',
    'requested'
  );
