import { spawn } from 'node:child_process';
import type { Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { projectRoot } from './folder';

/** Runs a Postgres tool inside the database container. */
export async function inContainer(
  args: string[],
  io: { input?: Readable; output?: Writable } = {},
): Promise<string> {
  const child = spawn(
    'docker',
    ['compose', 'exec', '-T', 'postgres', ...args],
    { cwd: projectRoot() },
  );
  let errors = '';
  let text = '';
  child.stderr.on('data', (d) => (errors += d));
  if (!io.output) child.stdout.on('data', (d) => (text += d));

  const exit = new Promise<void>((resolve, reject) => {
    child.on('error', reject);
    child.on('close', (code) =>
      code === 0
        ? resolve()
        : reject(new Error(errors.trim() || `${args[0]} failed (${code})`)),
    );
  });
  // If the tool stops early the pipe breaks too; its own error says why.
  const input = io.input
    ? pipeline(io.input, child.stdin).catch(() => {})
    : child.stdin.end();
  const output = io.output && pipeline(child.stdout, io.output);
  await Promise.all([exit, input, output]);
  return text.trim();
}
