-- SKYVORA — add flight-hours cost estimate fields to charter_requests
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New query).
-- Safe to run even if you've already run schema.sql — this only adds two
-- new columns and won't touch existing data or policies.

alter table charter_requests
  add column if not exists hours numeric;

alter table charter_requests
  add column if not exists estimated_total numeric;
