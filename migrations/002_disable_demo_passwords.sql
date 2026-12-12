-- Sample accounts are opened by the demo route. A stored password must not sign them in.
update accounts
set password_hash = 'disabled'
where id in (
  '11111111-1111-4111-8111-111111111111',
  '22222222-2222-4222-8222-222222222222'
);
