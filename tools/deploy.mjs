/** Publishes dist/ to the gh-pages branch as a single commit. */
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const git = (args, cwd) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
const remote = git(['remote', 'get-url', 'origin']), rev = git(['rev-parse', '--short', 'HEAD']), dir = mkdtempSync(join(tmpdir(), 'ola-'));
cpSync('dist', dir, { recursive: true }); writeFileSync(join(dir, '.nojekyll'), '');
git(['init', '-q', '-b', 'gh-pages'], dir); git(['add', '-A'], dir); git(['commit', '-qm', `Publish ${rev}`], dir); git(['push', '-qf', remote, 'gh-pages'], dir);
rmSync(dir, { recursive: true }); console.log(`Published ${rev}`);
