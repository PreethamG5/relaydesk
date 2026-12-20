# Relaydesk

[Open the live desk](https://preethamg5.github.io/relaydesk/) · [Release notes](CHANGELOG.md) · [Give feedback](https://github.com/PreethamG5/relaydesk/issues/new) · [Contribute](CONTRIBUTING.md)

An independent agency has a project it cannot take on. Relaydesk helps it pass the brief to a trusted partner, collect a decision and remember when to follow up. It runs in a browser without a server account, tracker or paid API.

## Get started

1. Explore the sample desk. Choose **New referral** to start your own, or **Import** to review a partner's message.
2. Describe the project without client identifiers, set an optional private follow-up date and copy the message. Send it in a trusted channel.
3. The partner opens the link or pastes it into **Import**. After checking the sender and confirming, they choose **Accepted** or **Passed**, then **Prepare reply**. They send that message back.
4. Import their reply on the original desk. Mark work **Won** when confirmed. Open the grid icon for the drag-and-drop board. Follow-ups include dated open work and pending incoming decisions.

Use two browser profiles to test both sides. Two tabs in the same profile share a workspace. Keyboard shortcuts include **N** for a new referral, **/** for search and **Escape** to close a dialog.

## Upgrade and recovery

Existing users can refresh the same Pages address in the same browser. Version 1.1 reads existing v1 records directly. There is no account migration. Desktop and mobile browsers keep separate copies.

Use **Menu → Download JSON backup** on the personal desk. Store this file privately. It contains unencrypted notes, project history and follow-up dates. **Restore from backup** validates and previews the merge. It adds missing records and skips existing IDs, even if a backup record is newer. To recover an earlier state separately, use another browser profile. CSV is a filtered report, not a backup.

## Privacy and limits

- Local data can disappear if you clear site data or change browser profiles. Other scripts on the same origin can access local storage. Keep confidential information out of this tool and use a dedicated origin for sensitive deployments.
- Shared links use a URL fragment. Handoffs are readable and unsigned. Anyone with a message can read or alter it. Verify a decision with the sender before relying on it. Private notes, follow-ups and history stay outside handoffs.
- Reminders appear in the app only. No live synchronization, remote revocation, push notifications or background telemetry.
- Open value includes pending and accepted budgets for the whole desk. Won value is an estimate, not collected revenue. Zero means unspecified. Amounts are in whole Indian rupees. Partners are grouped by exact name.
- **Feedback** opens a public GitHub issue draft. Optional counts are local, self-reported and exclude the sample desk. Review and redact before posting. Never attach a backup.

## Run locally

Download the repository and open index.html in a recent browser. For a stable local origin, run `python -m http.server 8080 --bind 127.0.0.1` and open http://127.0.0.1:8080. Deploy index.html on HTTPS.

With Node.js 22 or newer, run `node build.js` then `node --test test.js`. No dependency installation is required. Edit template.html, style.css, core.js and app.js. Commit the rebuilt index.html with the source.

The portable RD1 format uses UTF-8 JSON encoded with unpadded base64url. A brief carries v, id, from, to, title, service, budget and brief. A reply carries v, id and stage. See core.js for limits and conflict handling.

[MIT license](LICENSE)
