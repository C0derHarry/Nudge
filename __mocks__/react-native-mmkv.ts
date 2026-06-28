const store = new Map<string, string | number | boolean>();

export class MMKV {
  getString(key: string): string | undefined {
    const v = store.get(key);
    return typeof v === 'string' ? v : undefined;
  }
  set(key: string, value: string | number | boolean): void {
    store.set(key, value);
  }
  getBoolean(key: string): boolean | undefined {
    const v = store.get(key);
    return typeof v === 'boolean' ? v : undefined;
  }
  delete(key: string): void {
    store.delete(key);
  }
  clearAll(): void {
    store.clear();
  }
}
