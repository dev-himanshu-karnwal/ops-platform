import { rowSchema } from '@/lib/types';
import { route } from '@/server/route';
import { changeRows } from '@/server/tables/change-rows';

export const POST = route(rowSchema, changeRows);
