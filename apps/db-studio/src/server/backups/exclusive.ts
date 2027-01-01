let busy = false;
/** One backup or restore at a time. */
export async function exclusive<T>(work: () => Promise<T>): Promise<T> {
  if (busy) throw new Error('A backup or restore is already running');
  busy = true;
  try {
    return await work();
  } finally {
    busy = false;
  }
}
