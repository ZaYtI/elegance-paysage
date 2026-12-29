/** What the site asked Next's cache to do. */
export const cacheCalls = { refreshed: [] as string[], saved: [] as unknown[] };

export function revalidateTag(tag: string) {
  cacheCalls.refreshed.push(tag);
}

export function unstable_cache<T>(load: () => Promise<T>) {
  return async () => {
    const value = await load();
    cacheCalls.saved.push(value);
    return value;
  };
}
