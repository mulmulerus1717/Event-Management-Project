// Builds the submission zip from the last commit. Git leaves out .git and every ignored
// file (node_modules, .env, uploaded photos), so nothing private can slip in.
import { execFileSync } from 'node:child_process';

const NAME = 'event-management-portal';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: 'pipe' });

try {
  const uncommitted = git('status', '--porcelain').trimEnd();
  if (uncommitted) {
    console.warn('WARNING: these changes are not committed, so they are NOT in the zip:');
    console.warn(`${uncommitted}\n`);
  }

  git('archive', '--format=zip', `--prefix=${NAME}/`, `--output=${NAME}.zip`, 'HEAD');
  const fileCount = git('ls-tree', '-r', '--name-only', 'HEAD').trim().split('\n').length;
  console.log(`Created ${NAME}.zip with ${fileCount} files.`);
} catch (error) {
  console.error(`Could not create the zip. It needs Git and a commit.\n${error.stderr || error.message}`);
  process.exitCode = 1;
}
