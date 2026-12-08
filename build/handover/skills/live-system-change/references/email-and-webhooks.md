# Email, webhooks, and reusing what exists

Contents: 1 Reuse before you ask for a key, 2 Sending email safely, 3 Unsubscribe, 4 Inbound webhooks,
5 Stand-ins.

## 1. Reuse before you ask for a key or a new service

Before you tell the owner "I need a new key", spend five steps finding what the system already has.

1. List the integrations by NAME only: environment variable names in the config module, the sample env
   file, the deploy settings (names, never values), and the provider adapters in the code.
2. List the sibling services and what each already does. In the WMT build the identity service already
   sent email with its own key. The new email feature relays through that service instead of needing a
   second key, a second domain setup and a second sender reputation.
3. Check the provider's own limits from the account you can read (rate limit, daily cap). If you cannot
   see them, say so. Do not invent a figure; a number you made up (a daily cap of 5,000) is marked
   PROVISIONAL, with an owner, and shown to the owner.
4. Only if nothing fits, ask once, naming what you found and why each does not fit.

Never claim to know an external account's plan or limits you cannot see.

## 2. Sending email safely

- **Claim before you send.** One row per (campaign, recipient) with a unique index. The sender claims a
  row with `UPDATE ... SET status='sending' WHERE status='pending' RETURNING ...` and sends only what it
  claimed. A retry, a second worker or a restarted job cannot mail anyone twice.
- Mark the row `sent` only after the provider accepts. A crash between claim and send leaves a claimed
  row for a person to look at; it is not re-sent blindly.
- **Stay under the provider's rate limit** with a sender-side cap and a pause between batches. Read the
  cap from config, not from the code.
- Skip suppressed addresses (unsubscribed, bounced, complained) before the claim.
- Test a send with a stand-in provider on loopback. Never send to a real address from a test.
- Specs: two workers run at once, each recipient mailed once; a retry after a crash mails nobody twice;
  a suppressed address is never claimed.

## 3. Unsubscribe

- **GET only confirms.** Mail scanners and link previews follow every GET. A GET that unsubscribes
  would unsubscribe people who never clicked. The page shows "Unsubscribe?" and a button.
- **POST unsubscribes.** The button posts. The token is signed and single-purpose; no login needed.
- Send one-click headers: `List-Unsubscribe: <https://.../unsubscribe?t=...>` and
  `List-Unsubscribe-Post: List-Unsubscribe=One-Click`. The mail client posts for the person.
- Repeat unsubscribes answer success and change nothing.
- Specs: GET changes no row; POST sets the flag; a second POST is a no-op; a bad token is refused.

## 4. Inbound webhooks

The money side is in `references/money-invariants.md` section 5. Beyond it:

- Read the raw body, verify the signature with a constant-time compare, then parse.
- Write the event id to a processed-events table first (unique); a replay stops there and answers 2xx.
- Answer fast. Do the work after a durable write; do not call another provider inside the handler.
- Answer 2xx for an event you do not care about, so the provider stops retrying. Answer non-2xx only
  when you want a retry (a database error), never for a bad signature you want to hide.
- Out-of-order events: settle by the row's state, not by arrival order.
- Specs: replay x5, bad signature, unknown reference, event for a settled row, event before the verify
  route, event after it.

## 5. Stand-ins

Agents never call live providers or production hosts (law 16). Use the repo's stand-in servers and mocks
on loopback with their own ports and database names. If a stand-in does not behave like the provider
(it accepts something the provider refuses), fix the stand-in from the provider's documented behaviour,
and say plainly in the hand-back what was not run against the real provider. The lead alone does a
read-only live check (`references/deploy-order.md` section 5).
