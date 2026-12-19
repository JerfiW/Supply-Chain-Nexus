# Windows setup
From the project folder in PowerShell, run each line separately. Skip creation if .venv already exists.

```powershell
py -3.13 -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m pytest
cd frontend
npm.cmd ci
npm.cmd test
npm.cmd run build
npm.cmd run e2e
npm.cmd run dev
```

The tests check the Python model, map geometry and Edge interactions. Close any server occupying port 5174 before browser tests. The final command starts the site. Open the displayed address including /Supply-Chain-Nexus/ and stop with Ctrl+C. For later starts only run the last command inside frontend.

Use Node 26 and installed Microsoft Edge. If commands disappear, reopen VS Code and run py -0p, node -v, npm.cmd -v and git --version. Plain python may select 3.11. Choose .venv/Scripts/python.exe in VS Code. npm.cmd avoids PowerShell script restrictions.

See [architecture](ARCHITECTURE.md) for folder roles. Geography is pinned in package-lock.json. Review boundary changes, licence and coverage before upgrading world-atlas and rerun all tests. There is no economic refresh command yet.
