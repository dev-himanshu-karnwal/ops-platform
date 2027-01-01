import { useEffect, useState } from 'react';

/** The value once it stops changing, so typing doesn't call the API each time. */
export function useDelayed<T>(value: T, ms = 300): T {
  const [delayed, setDelayed] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDelayed(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return delayed;
}
