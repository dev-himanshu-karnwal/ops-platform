import { type NewAdmin, newAdminSchema } from '@ops/contracts';
import { Prompt } from './prompt.js';

/** Asks for the details. Throws a message fit to show if they aren't valid. */
export async function askNewAdmin(): Promise<NewAdmin> {
  const prompt = new Prompt();
  const input = {
    name: await prompt.ask('Name: '),
    email: await prompt.ask('Email: '),
    password: await prompt.askHidden('Password (at least 12 characters): '),
  };
  const repeated = await prompt.askHidden('Password again: ');
  prompt.close();

  const result = newAdminSchema.safeParse(input);
  if (!result.success) throw new Error(result.error.issues[0]!.message);
  if (repeated !== input.password) {
    throw new Error('The passwords are different.');
  }
  return result.data;
}
