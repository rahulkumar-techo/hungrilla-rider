/**
 * Bounded TTL & LRU Deduplication Service
 * Prevents duplicate processing from Socket.IO + Push delivery races,
 * double-tapping notification banners, and OS restart duplication.
 */
export class DeduplicationService {
  private readonly ttlMs: number;
  private readonly maxCapacity: number;
  private readonly cache = new Map<string, number>();

  constructor(ttlMs = 3000, maxCapacity = 200) {
    this.ttlMs = ttlMs;
    this.maxCapacity = maxCapacity;
  }

  /**
   * Generates a deterministic deduplication key for an event or notification.
   */
  public generateKey(prefix: string, identifier?: string, subType?: string): string {
    const id = identifier || "unknown";
    const type = subType || "generic";
    return `${prefix}:${type}:${id}`;
  }

  /**
   * Checks if an event is a duplicate. If not duplicate, marks it as processed.
   * @returns true if already processed (duplicate), false if new.
   */
  public isDuplicate(key: string): boolean {
    const now = Date.now();
    this.purgeExpired(now);

    const timestamp = this.cache.get(key);
    if (timestamp && now - timestamp < this.ttlMs) {
      return true;
    }

    // Maintain max capacity (LRU drop oldest)
    if (this.cache.size >= this.maxCapacity) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }

    this.cache.set(key, now);
    return false;
  }

  /**
   * Cleans up expired entries from the cache.
   */
  private purgeExpired(now = Date.now()): void {
    for (const [key, timestamp] of this.cache.entries()) {
      if (now - timestamp > this.ttlMs) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Clears the entire deduplication cache.
   */
  public clear(): void {
    this.cache.clear();
  }

  /**
   * Returns current active cache size.
   */
  public size(): number {
    return this.cache.size;
  }
}

export const deduplicationService = new DeduplicationService();
