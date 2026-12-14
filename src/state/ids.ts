let counter = 0;

/** A short id that is unique on this device. (crypto.randomUUID is not available
 *  on plain-http school servers, so we don't rely on it.) */
export function makeId(): string {
  counter = (counter + 1) % 1e6;
  return Date.now().toString(36) + counter.toString(36) + Math.random().toString(36).slice(2, 6);
}
