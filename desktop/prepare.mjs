// Menjalankan skrip persiapan sesuai sistem operasi: Windows -> prepare.ps1, macOS/Linux -> prepare.sh
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const r = process.platform === 'win32'
  ? spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(dir, 'prepare.ps1')], { stdio: 'inherit' })
  : spawnSync('bash', [path.join(dir, 'prepare.sh')], { stdio: 'inherit' });

process.exit(r.status === null ? 1 : r.status);
