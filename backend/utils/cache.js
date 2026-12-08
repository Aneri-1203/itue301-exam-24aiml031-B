const NodeCache = require('node-cache');

const HUBS_CACHE_KEY = 'hubs:all';
const HUBS_CACHE_TTL_SECONDS = 60;

// Shared in-memory cache with 60-second default TTL
const appCache = new NodeCache({
  stdTTL: HUBS_CACHE_TTL_SECONDS,
  checkperiod: 120,
});

module.exports = {
  appCache,
  HUBS_CACHE_KEY,
  HUBS_CACHE_TTL_SECONDS,
};
