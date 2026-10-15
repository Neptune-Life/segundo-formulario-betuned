# Configuración de Supabase

## Tablas

Ejecuta este SQL en el editor de Supabase:

```sql
create extension if not exists pgcrypto;

create type public.event_request_status as enum ('draft', 'submitted');
create type public.portfolio_media_type as enum ('photo', 'video');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.event_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status public.event_request_status not null default 'draft',
  current_step text not null default 'welcome',
  progress_pct int not null default 0 check (progress_pct between 0 and 100),
  category text,
  answers jsonb not null default '{}'::jsonb,
  last_saved_at timestamptz not null default now(),
  reminder_sent_at timestamptz,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index event_requests_user_status_idx on public.event_requests(user_id, status);
create index event_requests_reminder_idx on public.event_requests(status, last_saved_at) where reminder_sent_at is null;

create table public.portfolio_venues (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  aliases text[] not null default '{}',
  place_id text unique,
  lat double precision,
  lng double precision,
  created_at timestamptz not null default now()
);

create table public.portfolio_media (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.portfolio_venues(id) on delete cascade,
  type public.portfolio_media_type not null,
  url text not null,
  thumbnail_url text,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create index portfolio_media_venue_idx on public.portfolio_media(venue_id);
```

## Row Level Security

```sql
alter table public.profiles enable row level security;
alter table public.event_requests enable row level security;
alter table public.portfolio_venues enable row level security;
alter table public.portfolio_media enable row level security;

create policy "Users read own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "Users update own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Users read own requests"
on public.event_requests for select
using (auth.uid() = user_id);

create policy "Users create own requests"
on public.event_requests for insert
with check (auth.uid() = user_id);

create policy "Users update own requests"
on public.event_requests for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Authenticated users read venues"
on public.portfolio_venues for select
to authenticated
using (true);

create policy "Authenticated users read portfolio media"
on public.portfolio_media for select
to authenticated
using (true);
```

La clave de servicio solo se utiliza dentro de Edge Functions; nunca se expone en el navegador.

## Storage

```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'event-request-files',
  'event-request-files',
  false,
  10485760,
  array['application/pdf','image/jpeg','image/png','image/webp']
);

create policy "Users upload own request files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'event-request-files'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users read own request files"
on storage.objects for select to authenticated
using (
  bucket_id = 'event-request-files'
  and (storage.foldername(name))[1] = auth.uid()::text
);
```

Guarda los archivos con la ruta `{user_id}/{request_id}/{uuid}-{filename}`.

## Consultas previstas

```ts
await supabase.from('event_requests').upsert({
  id,
  user_id: user.id,
  status: 'draft',
  current_step,
  progress_pct,
  category,
  answers,
  last_saved_at: new Date().toISOString(),
});

await supabase
  .from('portfolio_venues')
  .select('id,name,portfolio_media(*)')
  .or(`place_id.eq.${placeId},aliases.cs.{${venueName}}`)
  .maybeSingle();
```

## Edge Function de recordatorios

Crea `supabase/functions/send-draft-reminders/index.ts`:

```ts
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { Resend } from 'npm:resend';

Deno.serve(async (request) => {
  const cronSecret = Deno.env.get('CRON_SECRET');
  if (request.headers.get('authorization') !== `Bearer ${cronSecret}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );
  const resend = new Resend(Deno.env.get('RESEND_API_KEY')!);
  const threshold = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const { data: drafts, error } = await supabase
    .from('event_requests')
    .select('id,user_id,current_step,profiles(first_name,email)')
    .eq('status', 'draft')
    .lt('last_saved_at', threshold)
    .is('reminder_sent_at', null);

  if (error) throw error;

  for (const draft of drafts ?? []) {
    const profile = Array.isArray(draft.profiles) ? draft.profiles[0] : draft.profiles;
    if (!profile?.email) continue;
    const resumeUrl = `${Deno.env.get('APP_URL')}/request/${draft.id}`;

    await resend.emails.send({
      from: 'BeTuned <community@betuned.co>',
      to: profile.email,
      subject: 'Tu evento sigue guardado',
      html: `<p>Hola ${profile.first_name},</p><p>Tu solicitud se quedó en el paso <strong>${draft.current_step}</strong>.</p><p><a href="${resumeUrl}">Continuar mi solicitud</a></p>`,
    });

    await supabase
      .from('event_requests')
      .update({ reminder_sent_at: new Date().toISOString() })
      .eq('id', draft.id);
  }

  return Response.json({ processed: drafts?.length ?? 0 });
});
```

Configura los secretos:

```bash
supabase secrets set RESEND_API_KEY=... APP_URL=https://presupuesto.betuned.co CRON_SECRET=...
```

Programa la función cada hora con Supabase Cron:

```sql
select cron.schedule(
  'send-draft-reminders-hourly',
  '0 * * * *',
  $$
  select net.http_post(
    url := 'https://PROJECT_REF.supabase.co/functions/v1/send-draft-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer CRON_SECRET'
    ),
    body := '{}'::jsonb
  );
  $$
);
```

En producción, almacena `CRON_SECRET` en Vault y construye la cabecera desde el secreto, en lugar de escribirlo directamente en la consulta.
