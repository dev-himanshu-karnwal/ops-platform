import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';

/** Asks questions in the terminal. */
export class Prompt {
  private hidden = false;
  private readonly terminal = createInterface({
    input: process.stdin,
    // Typed characters are printed through here, so this can hide them.
    output: new Writable({
      write: (chunk, _encoding, done) => {
        if (!this.hidden) process.stdout.write(chunk);
        done();
      },
    }),
    terminal: true,
  });

  constructor() {
    this.terminal.on('SIGINT', () => process.exit(130));
  }

  ask(question: string): Promise<string> {
    return this.terminal.question(question);
  }

  /** Doesn't show what is typed. */
  async askHidden(question: string): Promise<string> {
    process.stdout.write(question);
    this.hidden = true;
    const answer = await this.terminal.question('');
    this.hidden = false;
    process.stdout.write('\n');
    return answer;
  }

  close(): void {
    this.terminal.close();
  }
}
