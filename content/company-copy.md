# Company Intel copy

Paste-ready values for the admin panel (Settings → Company). Authored 14 September 2026.

## General

Company name: `Redmoon`

Tagline: `Designing software for people and agents`

Founded year: `2025`

## SEO tab

Page title: `Redmoon | Design-led software studio`

Meta description (this is what the Overview tab renders as the About card):

```
Redmoon is an independent software studio with a design habit and a bet. The bet: software is about to be driven as much by agents as by people, so we design products where the AI works inside the interface instead of answering questions beside it. Yomimaru, our Japanese reading app, puts the tutor inside the sentence you are reading rather than in a panel next to it. Tangence, our task manager for solo founders, lets AI sort every bug and idea you capture before your coding agent picks it up. Yomitabi, our travel journal of Japan, takes Yomimaru's Japanese layer on the road.
```

Keywords: `redmoon, software studio, design-led software, ai agent software, yomimaru, yomitabi, tangence, independent software studio`

Short version, if this field is ever wired up as an actual `<meta name="description">` (159 characters, survives Google's truncation):

```
Redmoon is an independent software studio designing products where the AI works inside the interface, not beside it. Makers of Yomimaru, Yomitabi and Tangence.
```

## Contact tab

Email: `contact@redmoon.red`
Support email: `support@redmoon.red`
Phone: `+817085382026`

Address, corrected. The stored version had an Estonian street with the country set to France and an unrelated postal code, and it rendered as one run-on line under Headquarters.

| Field | Value |
|---|---|
| Street | `Ruunaoja tn 3` |
| City | `Tallinn` |
| State/Province | `Harju maakond` |
| Postal code | `11415` |
| Country | `Estonia` |

Renders as: Ruunaoja tn 3, Tallinn, Harju maakond, 11415, Estonia

The full registered address used in the legal documents is Ruunaoja tn 3, Lasnamäe linnaosa, Tallinn, Harju maakond 11415, Estonia.

## Social tab

Twitter/X: `https://x.com/redmoonsystems`
LinkedIn: `https://www.linkedin.com/company/redmoon-systems/`
GitHub: `https://github.com/0xKlyyze`

LinkedIn is the company page (live since September 2026). It replaces the founder's personal profile, which stood in before the company page existed and stays on the founder's Person node. The stored value was once missing its protocol, so the browser read it as a path on redmoon.red and the link went nowhere: paste the full URL.

## Legal tab

Host the four documents in `content/legal/`, then paste each URL into its field. The modal only renders a clickable View button when the value starts with `http`. Pasting the markdown itself produces a dead "Available" label with no way to read it.

- Privacy policy → `content/legal/privacy-policy.md`
- Terms of service → `content/legal/terms-of-service.md`
- Cookie policy → `content/legal/cookie-policy.md`
- Refund policy → `content/legal/refund-policy.md`

## Registered company details

Verified against the Estonian e-Business Register on 14 September 2026 (ariregister.rik.ee/eng/company/17506382).

| | |
|---|---|
| Legal name | Redmoon Systems OÜ |
| Registry code | 17506382 |
| EUID | EEARIREG.17506382 |
| Legal form | Private limited company (osaühing) |
| Status | Entered into the register |
| Registered | 13 May 2026 |
| Share capital | 1 EUR |
| Registered address | Ruunaoja tn 3, Lasnamäe linnaosa, Tallinn, Harju maakond 11415, Estonia |
| VAT | Not liable to VAT, no VAT number |

"Redmoon" is the brand and stays the display name in the modal. "Redmoon Systems OÜ" is the legal name and is what the four documents use.

## Before publishing the legal documents

No placeholders remain. Mail sent to the redmoon.red addresses is received by Cloudflare Email Routing (MX: route1/2/3.mx.cloudflare.net) and forwarded to Gmail, and the privacy policy names both.
