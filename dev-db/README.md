# Development database connection check

This is a local-only, command-line connectivity check. It is not an HTTP route and is not a shared assessment backend.

Use a dedicated, disposable test PostgreSQL database containing no real hospital or patient data. Confirm its owner, isolation, region, plan and connection string through the approved provider. Do not use a production database. The environment name is a guardrail, not proof that a database is safe.

In a trusted local development environment, install locked dependencies with `npm ci --ignore-scripts` in this folder. Run `npm test` for mocked checks. Configure `QUICKWIN_ENV` as `development` or `test` and `QUICKWIN_TEST_DATABASE_URL` through a secure local secret mechanism. Do not paste credentials into chat, source files or GitHub. Run `npm run check` locally. The command prints only a generic success or failure message.

The check executes SELECT 1 inside a read-only transaction and rolls it back. It only accepts the named test endpoint, database and role, and requires TLS certificate verification. The role name alone does not prove its database privileges; verify those separately. The revised script successfully connected to the test database from a Windows development computer. Automated tests also check target validation and the installed driver's TLS settings; they do not establish a real TLS connection. A separate AI reviewer reviewed the earlier revision; the latest test changes have not yet been independently reviewed. Remove the test database and revoke its credentials through the provider when it is no longer needed.

The check rejects non-empty `PG*` environment variables so they cannot silently change connection settings. Clear any such variables in the current development shell before running it.

## Windows development check

Node.js 26.14.0 on Windows was used for the recorded verification. The target endpoint, database and role are deliberately hard-coded; changing the target requires a reviewed code change. Do not use `setx` or paste a connection string into a visible terminal or chat.

From PowerShell in this folder, run the following command first, then use Neon to copy the connection string for the designated test branch and read-only role. Return to PowerShell and press Enter without pasting. The secret is used only by this PowerShell session.

```powershell
$env:QUICKWIN_ENV = 'test'; Write-Host 'Copy the test connection string in Neon, then press Enter here without pasting.'; Read-Host | Out-Null; $env:QUICKWIN_TEST_DATABASE_URL = Get-Clipboard; node check-connection.mjs
```

Close the PowerShell window when finished and replace the clipboard contents with ordinary text. Never share screenshots containing credentials. Review non-empty `PG*` settings if the guard reports them; do not disable the guard.
