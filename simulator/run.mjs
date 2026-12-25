import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { readFile } from 'node:fs/promises';

async function envFile(path) {
  try { return Object.fromEntries((await readFile(new URL(path, import.meta.url), 'utf8')).split(/\r?\n/).map(line => line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)).filter(Boolean).map(m => [m[1], m[2].replace(/^['"]|['"]$/g, '')])); }
  catch { return {}; }
}
const apiEnv = await envFile('../apps/api/.env');
const desktopEnv = await envFile('../apps/desktop/.env');
const adminEnv = await envFile('../apps/admin/.env');
const cloud = apiEnv.ENV === 'CLOUD';
const guessedUrl = cloud ? (desktopEnv.VITE_TAURI_BACKEND_URL_CLOUD || adminEnv.VITE_BACKEND_URL_CLOUD) : (desktopEnv.VITE_TAURI_BACKEND_URL_LOCAL || adminEnv.VITE_BACKEND_URL_LOCAL);

const base = (process.env.BLINDCODE_API || guessedUrl || `http://localhost:${apiEnv.PORT || 4000}`).replace(/\/$/, '');
const contest = process.env.BLINDCODE_CONTEST;
const token = process.env.SIMULATOR_KEY || apiEnv.SIMULATOR_KEY;
const count = Number(process.env.PARTICIPANTS || 100);
const concurrency = Number(process.env.CONCURRENCY || 25);
const runSeconds = Number(process.env.RUN_SECONDS || 30);
if (!contest || !token) throw new Error('Set BLINDCODE_CONTEST and BLINDCODE_TOKEN.');
if (![count, concurrency, runSeconds].every(Number.isFinite) || count < 1 || count > 10000 || concurrency < 1 || runSeconds < 1) throw new Error('Invalid participant, concurrency, or duration setting.');

const prefix = `LOAD-${Date.now().toString(36)}-${randomUUID().slice(0, 5)}`;
const headers = { 'content-type': 'application/json', 'x-simulator-key': token };
const calls = [];
async function request(label, path, options = {}) {
  const start = performance.now();
  let status = 0; let ok = false; let error;
  try {
    const response = await fetch(`${base}${path}`, { ...options, headers: { ...headers, ...options.headers } });
    status = response.status; ok = response.ok;
    if (!ok) error = (await response.text()).slice(0, 240);
    return await response.json().catch(() => ({}));
  } catch (e) { error = String(e); return {}; }
  finally { calls.push({ label, ms: performance.now() - start, status, ok, error }); }
}
const auth = { method: 'POST' };
const contestPath = `/contests/${encodeURIComponent(contest)}`;
const teams = Array.from({ length: count }, (_, i) => ({ name: `${prefix}-${String(i + 1).padStart(4, '0')}`, password: randomUUID().slice(0, 10), members: [{ name: `Load User ${i + 1}`, enroll: 900000 + i }] }));
const createdIds = [];
const started = new Date();
try {
  const contestData = await request('contest lookup', `/contests/code/${encodeURIComponent(contest)}`, { headers: {} });
  const problem = contestData.problemIds?.[0];
  if (!problem?._id) throw new Error('Contest lookup failed or contest has no problems. Check API URL/code.');
  const add = await request('seed participants', `${contestPath}/simulation/seed`, { method: 'POST', body: JSON.stringify({ teams }) });
  for (const p of add.participants || []) createdIds.push(String(p._id));
  if (!createdIds.length) throw new Error('Seeded participants were not visible in participant list.');

  let cursor = 0; let completed = 0;
  const deadline = performance.now() + runSeconds * 1000;
  const workers = Array.from({ length: Math.min(concurrency, createdIds.length) }, async () => {
    while (performance.now() < deadline) {
      const id = createdIds[cursor++ % createdIds.length];
      await request('heartbeat', `${contestPath}/participants/${id}/heartbeat`, { ...auth, body: JSON.stringify({ status: 'coding', compiles: 1, currentProblemId: problem._id }) });
      await request('submission', `${contestPath}/participants/${id}/submit`, { ...auth, body: JSON.stringify({ passed: true, timeTaken: 1, peeks: 0, difficulty: problem.difficulty, problemId: problem._id }) });
      completed += 1;
    }
  });
  await Promise.all(workers);
  const board = await request('leaderboard read', `${contestPath}/leaderboard`, { method: 'GET', headers: {} });
  const matching = Array.isArray(board) ? board.filter(p => String(p.name).startsWith(prefix)) : [];
  const solved = matching.filter(p => (p.solvedProblemIds || []).some(id => String(id?._id || id) === String(problem._id))).length;
  const summary = { prefix, participants: createdIds.length, concurrency: Math.min(concurrency, createdIds.length), runSeconds, submissionAttempts: completed, leaderboardVisible: matching.length, solvedVisible: solved, startedAt: started.toISOString(), finishedAt: new Date().toISOString(), calls };
  await save(summary);
} finally {
  if (createdIds.length) {
    await request('cleanup', `${contestPath}/simulation/seed`, { method: 'DELETE', body: JSON.stringify({ participantIds: createdIds }) });
  }
}

async function save(s) {
  const dir = new URL('./reports/', import.meta.url);
  await mkdir(dir, { recursive: true });
  const stamp = new Date().toISOString().replaceAll(':', '-');
  const stats = (key) => {
    const values = s.calls.filter(c => c.label === key).map(c => c.ms).sort((a, b) => a - b);
    const percentile = p => values.length ? Number(values[Math.min(values.length - 1, Math.ceil(values.length * p) - 1)].toFixed(1)) : 0;
    return { count: values.length, p50: percentile(.5), p95: percentile(.95), p99: percentile(.99), failures: s.calls.filter(c => c.label === key && !c.ok).length };
  };
  const metrics = Object.fromEntries(['heartbeat', 'submission', 'leaderboard read'].map(k => [k, stats(k)]));
  const report = { ...s, metrics };
  await writeFile(new URL(`${stamp}.json`, dir), JSON.stringify(report, null, 2));
  const markdown = `# BlindCode load run\n\n- Participants: ${s.participants}\n- Concurrent workers: ${s.concurrency}\n- Duration: ${s.runSeconds}s\n- Submission attempts: ${s.submissionAttempts}\n- Synthetic teams visible on leaderboard: ${s.leaderboardVisible}/${s.participants}\n- Solved status visible: ${s.solvedVisible}/${s.participants}\n\n| Endpoint | Requests | p50 ms | p95 ms | p99 ms | Failed |\n|---|---:|---:|---:|---:|---:|\n${Object.entries(metrics).map(([k, v]) => `| ${k} | ${v.count} | ${v.p50} | ${v.p95} | ${v.p99} | ${v.failures} |`).join('\n')}\n\nRun ID: \`${s.prefix}\`. Measurements are specific to this environment and are not a production capacity guarantee.\n`;
  await writeFile(new URL(`${stamp}.md`, dir), markdown);
  console.log(markdown);
}
