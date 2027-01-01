import { dump } from './dump';
import { exclusive } from './exclusive';
import { assertSameServer } from './same-server';

export const createBackup = () =>
  exclusive(async () => {
    await assertSameServer();
    return { name: await dump('manual') };
  });
