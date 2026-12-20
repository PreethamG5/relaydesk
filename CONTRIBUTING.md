# Contributing to Relaydesk

To report a problem, open an issue with a short title, device and browser, reproduction steps, expected behavior and what happened. Use fictional businesses and sample amounts. Please do not post real briefs, handoff codes, browser storage, backups or customer details.

Feature proposals are welcome. Describe the task you cannot complete, how often it occurs and what you do today. Discuss changes to storage and the RD1 exchange format before implementation.

## Pull request checklist

- Make the smallest change that solves the issue and link it to the report.
- Run `node build.js` and `node --test test.js` using Node 22 or newer. Commit the rebuilt index.html. Include a regression test for fixes.
- Check the list and board at narrow and wide widths. Try keyboard navigation.
- For exchange changes, use two profiles and test a brief, reply and duplicate import. Confirm notes and dates stay private.
- For persistence changes, check a v1 board and an overlapping restore. Preserve the ability to use the app offline.
- Summarize the change and any remaining limitations in the pull request.

If you suspect a security issue, contact the maintainer privately through the contact options on their GitHub profile before disclosing details. Avoid public reports containing confidential data.
