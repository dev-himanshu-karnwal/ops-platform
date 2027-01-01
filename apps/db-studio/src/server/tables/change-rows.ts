import type { RowChange } from '@/lib/types';
import { withClient } from '../db';
import { deleteRows } from './delete-rows';
import { insertRow } from './insert-row';
import { updateCell } from './update-cell';

export const changeRows = (change: RowChange): Promise<void> =>
  withClient(change.session, (client) => {
    switch (change.action) {
      case 'insert':
        return insertRow(client, change);
      case 'update':
        return updateCell(client, change);
      case 'delete':
        return deleteRows(client, change);
    }
  });
