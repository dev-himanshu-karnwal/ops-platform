import { tableSchema } from '@/lib/types';
import { route } from '@/server/route';
import { readTable } from '@/server/table';

export const POST = route(tableSchema, readTable);
