interface CacheEntry<T> {
  value: T;
  expiry: number;
}

class Cache {
  private store: Map<string, CacheEntry<unknown>>;
  private defaultTTL: number;

  constructor(defaultTTL: number = 5 * 60 * 1000) {
    this.store = new Map();
    this.defaultTTL = defaultTTL;
  }

  private generateKey(prefix: string, ...args: unknown[]): string {
    return `${prefix}:${args.map(a => JSON.stringify(a)).join(':')}`;
  }

  get<T>(prefix: string, ...args: unknown[]): T | null {
    const key = this.generateKey(prefix, ...args);
    const entry = this.store.get(key) as CacheEntry<T> | undefined;

    if (!entry) return null;

    if (Date.now() > entry.expiry) {
      this.store.delete(key);
      return null;
    }

    return entry.value;
  }

  set<T>(value: T, prefix: string, ...args: unknown[]): void {
    const key = this.generateKey(prefix, ...args);
    const expiry = Date.now() + this.defaultTTL;
    this.store.set(key, { value, expiry });
  }

  setWithTTL<T>(value: T, ttl: number, prefix: string, ...args: unknown[]): void {
    const key = this.generateKey(prefix, ...args);
    const expiry = Date.now() + ttl;
    this.store.set(key, { value, expiry });
  }

  has(prefix: string, ...args: unknown[]): boolean {
    const key = this.generateKey(prefix, ...args);
    const entry = this.store.get(key);

    if (!entry) return false;

    if (Date.now() > entry.expiry) {
      this.store.delete(key);
      return false;
    }

    return true;
  }

  delete(prefix: string, ...args: unknown[]): void {
    const key = this.generateKey(prefix, ...args);
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  cleanup(): number {
    const now = Date.now();
    let removed = 0;

    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiry) {
        this.store.delete(key);
        removed++;
      }
    }

    return removed;
  }

  size(): number {
    this.cleanup();
    return this.store.size;
  }
}

const cache = new Cache();

export { cache, Cache, type CacheEntry };
