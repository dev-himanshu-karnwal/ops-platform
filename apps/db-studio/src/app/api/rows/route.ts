import { rowSchema } from '@/lib/types';
import { route } from '@/server/route';
import { changeRows } from '@/server/table';

export const POST = route(rowSchema, changeRows);
