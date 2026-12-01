VERDICT E1 (head ba842bc): MERGE
- Preview: 14/14 catalog templates have HTML; looked at code, invite, refund, reveal, receipt, login-invite at 320/600 (+ code 320 dark filter): wordmark, copper, code large, button, nothing cut; wording equals catalog text.
- Attack: <script>, "><img onerror>, javascript: link, quote-break link, HTML in staff wording: all escaped; javascript: never an href (button only for http/https); no live markup.
- From: formatFrom gives "Firstwish" <addr>; quote, backslash, <>, CR/LF stripped (Bcc injection stays inside the quoted name); empty name gives bare address; MAIL_FROM stays bare.
- tsc 0; whole npm run lint 0; gates.sh 0; notices + ports specs 13 suites / 111 tests pass; diff touches only E1-named files.
- Minor, not blocking: wordmark font falls back where Bebas Neue is not installed (normal for mail); footer says "turn off in notice settings in the app" for mutable notices (notice preferences do exist in src/modules/notices).
NOT run: check-contracts/drift/routes separately (gates.sh includes contracts), real Resend send, real mail apps' dark modes (filter only).
