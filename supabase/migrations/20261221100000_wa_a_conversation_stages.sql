-- WA-a WhatsApp board: the AI says where a conversation stands (Fred 2026-12-21, "for conversations that AI engine
-- deem completed automatically mark as done and make them disappear from the whatsapp page / board").
-- Additive only: two new status values, who set the status, the hold a person puts on the AI by reopening a
-- card, and the direction of a message (every message stored so far came in). No row is changed.

-- 'replied' = Tech Squad answered, not finished yet (blue, on the board);
-- 'quiet'   = only greetings / small talk, never on the board.
alter table public.wa_conversations drop constraint wa_conversations_status_check;
alter table public.wa_conversations add constraint wa_conversations_status_check
  check (status in ('open', 'in_progress', 'replied', 'done', 'dismissed', 'quiet'));

alter table public.wa_conversations
  add column status_by text check (status_by in ('ai', 'person')),
  add column ai_hold boolean not null default false;
comment on column public.wa_conversations.status_by is 'WA-a: who set the status last, the AI reading or a person (null = before WA-a)';
comment on column public.wa_conversations.ai_hold is 'WA-a: a person brought this card back from finished; the AI does not hide or close it until a person closes it';

alter table public.wa_messages
  add column direction text not null default 'in' check (direction in ('in', 'out'));
comment on column public.wa_messages.direction is 'WA-a: in = received, out = sent by Tech Squad (nothing captures these yet)';

update public.automations set
  notes = 'F28-b / WA-a: after a conversation has been quiet for two minutes, Claude reads the thread and updates its card on the WhatsApp board (service call, follow-up, quote, scheduling or FYI; low = a request, normal = something not working, urgent = cannot wait) and says where it stands: small talk (kept off the board), waiting on us, replied, or resolved (marked done). A new subject in the same chat starts a new card.'
where id = 900503;
