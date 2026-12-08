const NodeCache = require('node-cache');

const HUBS_CACHE_KEY = 'hubs:all';
const HUBS_CACHE_TTL_SECONDS = 60;

// Shared in-memory cache instance with 60-second TTL
const cache = new NodeCache({
  stdTTL: HUBS_CACHE_TTL_SECONDS,
  checkperiod: 120,
});

module.exports = {
  cache,
  appCache: cache,
  HUBS_CACHE_KEY,
  HUBS_CACHE_TTL_SECONDS,
};
