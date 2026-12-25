# BlindCode Contest Load Simulator

A standalone Node.js tool for exercising a running BlindCode API with synthetic participants. It creates temporary teams using the admin bulk endpoint, sends concurrent heartbeat and submission traffic, checks the public leaderboard, then removes the temporary teams. It does not edit application source files.

## Run

Use a disposable contest/API environment. The script needs the API URL, contest code, and an admin JWT. Never publish the token.

```sh
BLINDCODE_API=http://localhost:4000 \
BLINDCODE_CONTEST=BC1234 \
BLINDCODE_TOKEN=your_admin_jwt \
node simulator/run.mjs
```

Optional: `PARTICIPANTS=100` (default), `CONCURRENCY=25` (default), `RUN_SECONDS=30` (default), `SEED=blindcode-demo`.

The simulator adds uniquely named synthetic teams and attempts cleanup after the run. Use only a disposable contest: if interrupted, temporary teams may remain. Submission requests are deliberately synthetic and test API persistence/UI notification paths, not the code execution service.

Outputs timestamped JSON and Markdown files under `simulator/reports/`. Review the Markdown before publishing. Report values describe this run and machine/environment; they are not production capacity claims.
