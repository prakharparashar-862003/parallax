// Caching Layer — Transparent Retrieval Cache
// Category: Knowledge Infrastructure
// Responsibility: Cache retrieval results per industry with
// dimension-aware freshness policies.
//
// Implementation: in-memory Map with timestamp-based TTL enforcement.
// Thread-safe (single-threaded JS runtime).

import type { CuratedKnowledgeCorpus, CacheConfig } from "@parallax/shared";

// ── Cache Entry ──────────────────────────────────────────────

interface CacheEntry {
  corpus: CuratedKnowledgeCorpus;
  storedAt: number; // Date.now()
  ttlHours: number;
}

// ── Default TTLs per architecture spec ───────────────────────

/**
 * Default TTL configuration as specified in architecture.md.
 * - Market data: 720 hours (30 days)
 * - Company/funding data: 168 hours (7 days)
 * - News/current events: 24 hours
 * - Government statistics: 2160 hours (90 days)
 * - LLM knowledge: 720 hours (30 days)
 */
export const DEFAULT_CACHE_CONFIG: CacheConfig = {
  default_ttls: {
    market_data_hours: 720,
    company_funding_hours: 168,
    news_events_hours: 24,
    government_stats_hours: 2160,
    llm_knowledge_hours: 720,
  },
  max_entries: 1000,
  eviction_policy: "lru",
};

// ── In-Memory Store ─────────────────────────────────────────

/** The in-memory cache store. */
const store = new Map<string, CacheEntry>();

/** LRU tracking: ordered list of keys, most recently used at the end. */
const lruOrder: string[] = [];

// ── Private Helpers ─────────────────────────────────────────

function isExpired(entry: CacheEntry): boolean {
  const ageMs = Date.now() - entry.storedAt;
  const ttlMs = entry.ttlHours * 60 * 60 * 1000;
  return ageMs >= ttlMs;
}

function touchLRU(key: string): void {
  const idx = lruOrder.indexOf(key);
  if (idx !== -1) {
    lruOrder.splice(idx, 1);
  }
  lruOrder.push(key);
}

function evictIfNeeded(): void {
  const maxEntries = DEFAULT_CACHE_CONFIG.max_entries;
  while (store.size >= maxEntries) {
    // Remove expired entries first (opportunistic cleanup)
    let evicted = false;
    for (const [key, entry] of store) {
      if (isExpired(entry)) {
        store.delete(key);
        const idx = lruOrder.indexOf(key);
        if (idx !== -1) lruOrder.splice(idx, 1);
        evicted = true;
        break;
      }
    }
    if (evicted) continue;

    // If no expired entries, evict LRU
    if (lruOrder.length > 0) {
      const lruKey = lruOrder.shift()!;
      store.delete(lruKey);
    } else {
      // Fallback: nothing to evict — stop to avoid infinite loop
      break;
    }
  }
}

// ── Public API ──────────────────────────────────────────────

/**
 * Get a cached corpus for the given key.
 * Returns null on cache miss or expired entry.
 *
 * Cache key format: `{industry_name}:{depth}`
 */
export function get(key: string): CuratedKnowledgeCorpus | null {
  const entry = store.get(key);
  if (!entry) return null;

  if (isExpired(entry)) {
    store.delete(key);
    const idx = lruOrder.indexOf(key);
    if (idx !== -1) lruOrder.splice(idx, 1);
    return null;
  }

  touchLRU(key);
  return entry.corpus;
}

/**
 * Store a corpus in the cache with an optional TTL override.
 * Default TTL is 720 hours (30 days) if not specified.
 *
 * Cache key format: `{industry_name}:{depth}`
 */
export function set(
  key: string,
  value: CuratedKnowledgeCorpus,
  ttlHours?: number
): void {
  evictIfNeeded();

  const ttl = ttlHours ?? DEFAULT_CACHE_CONFIG.default_ttls.market_data_hours;

  store.set(key, {
    corpus: value,
    storedAt: Date.now(),
    ttlHours: ttl,
  });

  touchLRU(key);
}

/**
 * Remove a specific entry from the cache.
 */
export function invalidate(key: string): void {
  store.delete(key);
  const idx = lruOrder.indexOf(key);
  if (idx !== -1) lruOrder.splice(idx, 1);
}

/**
 * Remove all entries from the cache.
 */
export function clear(): void {
  store.clear();
  lruOrder.length = 0;
}

/**
 * Return the number of entries currently in the cache (including expired).
 */
export function size(): number {
  return store.size;
}

// ── Re-exports ───────────────────────────────────────────────

export type { CuratedKnowledgeCorpus, CacheConfig };
