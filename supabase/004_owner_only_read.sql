-- Replace YOUR_ADMIN_EMAIL (all three places) with your admin login email, then run.
drop policy "Allow authenticated read on charter_requests" on charter_requests;
drop policy "Allow authenticated read on contact_messages" on contact_messages;
drop policy "Allow authenticated read on membership_signups" on membership_signups;
create policy "Owner read charter_requests" on charter_requests for select to authenticated
  using (auth.jwt() ->> 'email' = 'YOUR_ADMIN_EMAIL');
create policy "Owner read contact_messages" on contact_messages for select to authenticated
  using (auth.jwt() ->> 'email' = 'YOUR_ADMIN_EMAIL');
create policy "Owner read membership_signups" on membership_signups for select to authenticated
  using (auth.jwt() ->> 'email' = 'YOUR_ADMIN_EMAIL');
