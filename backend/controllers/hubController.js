const Hub = require('../models/Hub');
const { appCache, HUBS_CACHE_KEY, HUBS_CACHE_TTL_SECONDS } = require('../utils/cache');

/**
 * GET /api/v1/hubs
 * Public endpoint returning all hubs sorted by name, cached for 60 seconds.
 */
const getHubs = async (req, res, next) => {
  try {
    const cachedHubs = appCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      console.log('[CACHE HIT] GET /api/v1/hubs served from NodeCache');
      return res.status(200).json({
        success: true,
        cached: true,
        count: cachedHubs.length,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    appCache.set(HUBS_CACHE_KEY, hubs, HUBS_CACHE_TTL_SECONDS);
    res.set('X-Cache', 'MISS');
    console.log('[CACHE MISS] GET /api/v1/hubs queried MongoDB and cached for 60s');

    return res.status(200).json({
      success: true,
      cached: false,
      count: hubs.length,
      hubs,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/hubs/:id
 * Agent-only endpoint to toggle a hub's isOperational status and invalidate hubs cache.
 */
const toggleHubOperational = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    appCache.del(HUBS_CACHE_KEY);
    console.log(`[CACHE INVALIDATE] Cleared '${HUBS_CACHE_KEY}' after updating hub ${hub._id}`);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getHubs, toggleHubOperational };
