import assert from 'node:assert/strict';
import test from 'node:test';
import { detectRscript, parseRscriptVersion } from '../src/main/runtime/rscript.ts';

const fixedNow = (): Date => new Date('2026-05-20T12:00:00.000Z');

test('parseRscriptVersion returns the first non-empty version line', () => {
  assert.equal(
    parseRscriptVersion('\nRscript (R) version 4.4.1 (2024-06-14)\n'),
    'Rscript (R) version 4.4.1 (2024-06-14)'
  );
});

test('detectRscript reports unavailable when Rscript is not on PATH', async () => {
  const status = await detectRscript({
    env: {},
    now: fixedNow,
    platform: 'darwin',
    runner: async () => ({
      exitCode: 1,
      stdout: '',
      stderr: '',
      error: 'not found'
    })
  });

  assert.equal(status.available, false);
  assert.equal(status.checkedAt, '2026-05-20T12:00:00.000Z');
  assert.match(status.error ?? '', /not found on PATH/);
});

test('detectRscript verifies a configured Rscript path before PATH lookup', async () => {
  const calls: string[] = [];
  const status = await detectRscript({
    env: {
      FIG2RCODE_RSCRIPT_PATH: '/opt/R/bin/Rscript'
    },
    now: fixedNow,
    runner: async (command, args) => {
      calls.push(`${command} ${args.join(' ')}`);

      return {
        exitCode: 0,
        stdout: 'Rscript (R) version 4.3.3 (2024-02-29)\n',
        stderr: ''
      };
    }
  });

  assert.equal(status.available, true);
  assert.equal(status.path, '/opt/R/bin/Rscript');
  assert.equal(status.version, 'Rscript (R) version 4.3.3 (2024-02-29)');
  assert.deepEqual(calls, ['/opt/R/bin/Rscript --version']);
});

test('detectRscript resolves Rscript from PATH and reads version from stderr', async () => {
  const status = await detectRscript({
    env: {},
    now: fixedNow,
    platform: 'darwin',
    runner: async (command) => {
      if (command === '/usr/bin/env') {
        return {
          exitCode: 0,
          stdout: '/usr/local/bin/Rscript\n',
          stderr: ''
        };
      }

      return {
        exitCode: 0,
        stdout: '',
        stderr: 'Rscript (R) version 4.4.2 (2024-10-31)\n'
      };
    }
  });

  assert.equal(status.available, true);
  assert.equal(status.path, '/usr/local/bin/Rscript');
  assert.equal(status.version, 'Rscript (R) version 4.4.2 (2024-10-31)');
});
