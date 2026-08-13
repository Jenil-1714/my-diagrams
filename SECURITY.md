# Security policy

## Scope

This repository contains static HTML/SVG diagram templates and a handful of local, dependency-free Node CLI scripts (`brand-scan.js`, `apply-brand.js`, `build-gallery.js`, `new-type.js`, `lint.js`). There is no server, no database, no user authentication, and no data collection.

The one script that makes a network call is `brand-scan.js`, which fetches a URL you explicitly pass it (your own website, to extract colors/fonts) using Node's built-in `http`/`https` modules — no third-party HTTP library, no telemetry, no data sent anywhere other than the URL you supply.

## Reporting a vulnerability

If you find a security issue — e.g. a way `brand-scan.js`'s CSS parsing or URL fetching could be tricked into unsafe behavior, or unsafe file-write behavior in `apply-brand.js` — please open a GitHub issue with the `security` label, or contact the maintainer directly via the email on their GitHub profile rather than filing a public issue if the report involves a live exploit.

Please include:

- A clear description of the issue and its impact
- Steps to reproduce
- The affected script/file and version (see `skills/diagram-design/SKILL.md` frontmatter `metadata.version`)

## Supported versions

Only the latest commit on `main` is supported. There are no LTS branches.
