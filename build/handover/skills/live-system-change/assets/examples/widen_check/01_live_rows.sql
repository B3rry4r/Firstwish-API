-- Live-shaped rows: what main's code really wrote before the migration.
-- One of every state, including the awkward ones (an overpayment, a failed
-- second payment kept for a refund, a pending row nobody finished).
INSERT INTO "Signup" ("id", "email", "status", "amountKobo", "paidKobo", "paidAt", "txId") VALUES
  ('s1', 'a@example.test', 'pending', 200000, NULL,   NULL,                  NULL),
  ('s2', 'b@example.test', 'pending', 200000, NULL,   NULL,                  NULL),
  ('s3', 'c@example.test', 'paid',    200000, 200000, '2026-10-12 09:00:00', 'tx-1001'),
  ('s4', 'd@example.test', 'paid',    200000, 210000, '2026-10-12 09:05:00', 'tx-1002'),
  ('s5', 'e@example.test', 'failed',  200000, 200000, '2026-10-12 09:10:00', 'tx-1003');
