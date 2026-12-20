# Relaydesk

A small, local-first referral board for independent agencies and freelancers. Pass a project to someone you trust, record their decision and see which introductions turned into work. No server account, paid API or package installation needed.

[Open the live board](https://preethamg5.github.io/relaydesk/)

## Try it

Open [index.html](index.html) in a recent browser after downloading the repository. For a stable local origin, run `python -m http.server 8080 --bind 127.0.0.1` and open http://127.0.0.1:8080. Use HTTPS on a public host.

1. Explore the fictional sample board. Choose **New referral** to enter your separate personal workspace.
2. Prepare an anonymous project brief with permission. Copy the message and send it privately.
3. The recipient opens their copy, chooses **Import**, pastes the message, checks the sender and confirms. They select Accepted or Passed, then choose **Prepare reply** and send the copied message back.
4. Import the reply in the original browser. Update to Won when confirmed. You can also move cards manually and use the CSV export for reports.

To test on one machine, use two separate browser profiles. Tabs on the same origin and profile share a workspace.

## Boundaries

- Data is stored per browser and origin. Local file storage support varies. Clearing data or changing origins can lose access. CSV reports omit private notes and cannot restore the board.
- Shared messages contain readable, unsigned data. Links use a URL fragment. Anyone with the message can read it or change it. Verify the sender independently. Never include client identifiers or confidential details. There is no remote revocation or live synchronization.
- Budgets use whole Indian rupees. Zero means unspecified. Won value is a project estimate. Activity captures locally recorded stages. Partners are grouped by exact business name.
- This is a tool for existing partners. There is no public directory or tracking of off-platform outcomes.

## Development

Use Node.js 22 or newer. Run `node build.js` then `node --test test.js`. The build combines template.html, style.css, core.js and app.js into one portable HTML file. Commit the rebuilt index.html alongside source changes. Deploy index.html to any static HTTPS host.

The RD1 format uses UTF-8 JSON encoded with unpadded base64url. A brief carries v, id, from, to, title, service, budget and brief. A reply carries only v, id and stage. See src/core.js for field limits and conflict handling.

## Contributing

Report reproducible issues with browser version and fictional examples. Avoid screenshots with real customer data. Keep changes small, include a regression test and verify a two-profile exchange. Useful early contributions include multi-currency reporting, accessible keyboard shortcuts and encrypted local backups. Discuss changes to the exchange format before implementation.

Licensed under MIT.
