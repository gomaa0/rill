// Prepares Rill on your own computer: npm run local -- you@example.com
// Safe to run again. It never replaces an existing .env.local.
import { execFileSync, execSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';

const email = process.argv[2]?.trim();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Add the email you will sign in with:  npm run local -- you@example.com');
  process.exit(1);
}
try { execSync('docker info', { stdio: 'ignore' }); } catch {
  console.error('Docker isn\'t running. Start Docker Desktop, wait until it is ready, then try again.');
  process.exit(1);
}

console.log('Starting the local database. The first time downloads a lot and can take several minutes.');
execSync('npx supabase start', { stdio: ['ignore', 'ignore', 'inherit'] });
execSync('npx supabase migration up', { stdio: ['ignore', 'ignore', 'inherit'] });

if (existsSync('.env.local')) console.log('Keeping your existing .env.local.');
else {
  const status = execSync('npx supabase status -o env', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const value = (name) => {
    const found = status.match(new RegExp(`^${name}="?([^"\\r\\n]+)`, 'm'))?.[1];
    if (!found) throw new Error(`Supabase did not report ${name}`);
    return found;
  };
  writeFileSync('.env.local', `NEXT_PUBLIC_SUPABASE_URL=${value('API_URL')}
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${value('PUBLISHABLE_KEY')}
SUPABASE_SECRET_KEY=${value('SECRET_KEY')}
CRON_SECRET=${randomBytes(24).toString('hex')}
# Optional: your YouTube Data API v3 key. Without it, channels can't be looked up.
YOUTUBE_API_KEY=
`, { mode: 0o600 });
}

execFileSync('docker', ['exec', '-i', 'supabase_db_rill', 'psql', '-U', 'postgres', '-q', '-v', 'ON_ERROR_STOP=1', '-v', `email=${email}`],
  { input: "update private.settings set owner_email = :'email';\n", stdio: ['pipe', 'inherit', 'inherit'] });

console.log(`
Ready. Next:
  1. npm run dev
  2. Open http://localhost:3000 and sign in as ${email}
  3. Read the code at http://127.0.0.1:54324 (emails stay on this computer)
`);
