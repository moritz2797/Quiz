create policy "quiz lesen" on realtime.messages for select to authenticated using (realtime.topic() = 'quiz');
create policy "quiz senden" on realtime.messages for insert to authenticated with check (realtime.topic() = 'quiz');
