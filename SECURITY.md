# Reporting a security issue

[Report a vulnerability privately on GitHub](https://github.com/JerfiW/Supply-Chain-Nexus/security/advisories/new). Sign in and use **Report a vulnerability**. Please keep suspected vulnerabilities out of public issues, discussions, pull requests and the wiki.

We focus on the current public site and the latest code on `main`, including the data pipeline, build and release workflows. For an older version, include the affected tag or commit.

- Describe what happened, the affected page or component, the possible impact and how to reproduce it safely on a local copy.
- Remove credentials, private URLs, personal details and sensitive data from examples and screenshots. If a credential you own may have leaked, revoke or rotate it immediately. Do not send the credential.
- Avoid testing against live infrastructure, other people's data or upstream providers. Stop if you encounter private information.

Maintainers should review the report privately, confirm the scope, test a fix and coordinate disclosure with the reporter. A suspected data integrity incident should pause publication of the affected snapshot until reviewed. Follow the [deployment and rollback guide](docs/DEPLOYMENT.md).

For ordinary data corrections, documentation suggestions and bugs without security implications, follow [Contributing](CONTRIBUTING.md).
