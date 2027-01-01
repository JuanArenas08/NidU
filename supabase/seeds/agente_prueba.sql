-- Completa la cuenta de prueba del agente. Ejecutar en Supabase > SQL Editor. Datos ficticios.
do $$
declare u uuid;
begin
  select id into u from auth.users where email = 'prueba.agente@nidu.test';
  if u is null then raise exception 'No existe la cuenta de prueba del agente'; end if;
  update public.profiles
     set phone = '0991234567',
         avatar_url = 'https://juanarenas08.github.io/NidU/resources/icon.png'
   where id = u;
  insert into public.user_state (user_id, data, version)
  values (u, '{}'::jsonb, 1)
  on conflict (user_id) do nothing;
  update public.user_state
     set data = data || jsonb_build_object(
           'subscribed', true,
           'subRenew', to_char(now() + interval '30 days', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
           'subUntil', null,
           'payMethod', jsonb_build_object('brand','VISA','last4','4242','exp','12/30','kind','credito')),
         updated_at = now()
   where user_id = u;
end $$;
