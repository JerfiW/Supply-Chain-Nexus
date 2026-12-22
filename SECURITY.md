# Reporting a security issue

[Report a vulnerability privately on GitHub](https://github.com/JerfiW/Supply-Chain-Nexus/security/advisories/new). Sign in and use **Report a vulnerability**. Please keep suspected vulnerabilities out of public issues, discussions, pull requests and the wiki.

We focus on the current public site and the latest code on `main`, including the data pipeline, build and release workflows. For an older version, include the affected tag or commit.

- Describe what happened, the affected page or component, the possible impact and how to reproduce it safely on a local copy.
- Remove credentials, private URLs, personal details and sensitive data from examples and screenshots. If a credential you own may have leaked, revoke or rotate it immediately. Do not send the credential.
- Avoid testing against live infrastructure, other people's data or upstream providers. Stop if you encounter private information.

Maintainers should review the report privately, confirm the scope, test a fix and coordinate disclosure with the reporter. A suspected data integrity incident should pause publication of the affected snapshot until reviewed. Follow the [deployment and rollback guide](docs/DEPLOYMENT.md).

For ordinary data corrections, documentation suggestions and bugs without security implications, follow [Contributing](CONTRIBUTING.md).

## Operational safeguards

Pages supplies static HTML. Its early meta Content Security Policy limits scripts and workers to this origin, denies objects, base URL changes and forms, and limits connections to this origin and the Umami collection endpoint. Inline styles remain necessary for charts and map layout. The no-referrer policy limits link leakage. Same-origin content still needs trust, including other projects on this user domain. Meta CSP cannot set [frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors). No custom HTTP headers or clickjacking protection are assumed.

Application checks and Pages disable npm install scripts. Review changes to lockfiles and explicit test/build commands, which still execute code. Keep PR jobs read-only without secrets, pinned action revisions and separate main-only deployment privileges. Analytics uses a public ID only. See [privacy](docs/PRIVACY.md).
