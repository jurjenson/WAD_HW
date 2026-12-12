# hw4

## PostgreSQL setup

The server connects to a local PostgreSQL database named `hw4`. It defaults to
user `postgres` and password `postgres`; override the connection settings with
the standard `PGUSER`, `PGPASSWORD`, `PGDATABASE`, `PGHOST`, and `PGPORT`
environment variables.

In PowerShell, set the password for the server process before starting it:

```powershell
$env:PGPASSWORD = "your-postgres-password"
cd .\server
npm start
```

Use the password configured for your local PostgreSQL `postgres` role. The
database must already exist; the server creates its `users` and `posts` tables
when it starts.

Start the Vue app separately from the `hw4` directory with `npm run dev`.
