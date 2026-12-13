-- Three finished visits for the sample family. Fiction. The open week stays as it was.

insert into visits (
  id, family_id, person_id, cadence, occasion, occasion_date, visit_on,
  clean_stone, flowers, flag, photo, note_to_leave, extra_notes, status,
  caretaker_note, completed_at
) values
  (
    '12121212-1212-4121-8121-121212121212',
    '33333333-3333-4333-8333-333333333333',
    '44444444-4444-4444-8444-444444444444',
    'weekly',
    null,
    null,
    '2026-12-07',
    true,
    false,
    false,
    true,
    '',
    '',
    'done',
    'Leaves brushed off the base. The letters are clear.',
    '2026-12-07T16:10:00Z'
  ),
  (
    '13131313-1313-4131-8131-131313131313',
    '33333333-3333-4333-8333-333333333333',
    '44444444-4444-4444-8444-444444444444',
    'one_time',
    null,
    null,
    '2026-11-09',
    false,
    true,
    false,
    true,
    '',
    '',
    'done',
    'A small bunch set at the marker.',
    '2026-11-09T16:10:00Z'
  ),
  (
    '14141414-1414-4141-8141-141414141414',
    '33333333-3333-4333-8333-333333333333',
    '44444444-4444-4444-8444-444444444444',
    'one_time',
    null,
    null,
    '2026-10-12',
    true,
    false,
    false,
    true,
    '',
    '',
    'done',
    'Stone swept, and a photograph taken for the family.',
    '2026-10-12T16:10:00Z'
  );
