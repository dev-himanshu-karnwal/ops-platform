import { querySchema } from '@/lib/types';
import { runStatements } from '@/server/query';
import { route } from '@/server/route';

export const POST = route(querySchema, (input, signal) =>
  runStatements(input.session, input.statements, input.maxRows, signal),
);
