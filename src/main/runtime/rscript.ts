import { execFile } from 'node:child_process';
import type { RscriptStatus } from '../../shared/runtime';

interface CommandResult {
  exitCode: number;
  stdout: string;
  stderr: string;
  error?: string;
}

interface DetectOptions {
  env?: NodeJS.ProcessEnv;
  now?: () => Date;
  platform?: NodeJS.Platform;
  runner?: CommandRunner;
}

type CommandRunner = (command: string, args: string[]) => Promise<CommandResult>;

const DEFAULT_TIMEOUT_MS = 5000;

export function parseRscriptVersion(output: string): string | undefined {
  return output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean);
}

export function firstOutputLine(output: string): string | undefined {
  return output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean);
}

export function createExecFileRunner(timeoutMs = DEFAULT_TIMEOUT_MS): CommandRunner {
  return (command, args) =>
    new Promise((resolve) => {
      execFile(
        command,
        args,
        {
          maxBuffer: 1024 * 1024,
          timeout: timeoutMs,
          windowsHide: true
        },
        (error, stdout, stderr) => {
          const processError = error as
            | (Error & { code?: number | string; signal?: string })
            | null;
          const exitCode =
            typeof processError?.code === 'number' ? processError.code : processError ? 1 : 0;

          resolve({
            exitCode,
            stdout: String(stdout ?? ''),
            stderr: String(stderr ?? ''),
            error: processError?.message
          });
        }
      );
    });
}

export async function detectRscript(options: DetectOptions = {}): Promise<RscriptStatus> {
  const env = options.env ?? process.env;
  const now = options.now ?? (() => new Date());
  const platform = options.platform ?? process.platform;
  const runner = options.runner ?? createExecFileRunner();
  const checkedAt = now().toISOString();

  const configuredPath = env.FIG2RCODE_RSCRIPT_PATH || env.RSCRIPT_PATH;
  if (configuredPath) {
    return verifyRscript(configuredPath, checkedAt, runner);
  }

  const lookupCommand = platform === 'win32' ? 'where.exe' : '/usr/bin/env';
  const lookupArgs = platform === 'win32' ? ['Rscript'] : ['which', 'Rscript'];
  const lookupResult = await runner(lookupCommand, lookupArgs);
  const resolvedPath = firstOutputLine(lookupResult.stdout);

  if (lookupResult.exitCode !== 0 || !resolvedPath) {
    return {
      available: false,
      checkedAt,
      error: 'Rscript was not found on PATH. Install R or set FIG2RCODE_RSCRIPT_PATH.'
    };
  }

  return verifyRscript(resolvedPath, checkedAt, runner);
}

async function verifyRscript(
  rscriptPath: string,
  checkedAt: string,
  runner: CommandRunner
): Promise<RscriptStatus> {
  const versionResult = await runner(rscriptPath, ['--version']);
  const version = parseRscriptVersion(`${versionResult.stdout}\n${versionResult.stderr}`);

  if (versionResult.exitCode === 0 && version) {
    return {
      available: true,
      checkedAt,
      path: rscriptPath,
      version
    };
  }

  return {
    available: false,
    checkedAt,
    path: rscriptPath,
    version,
    error: versionResult.error || 'Rscript was found but did not return a usable version.'
  };
}
