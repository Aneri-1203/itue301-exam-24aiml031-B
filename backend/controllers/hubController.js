const Hub = require('../models/Hub');

/**
 * GET /api/v1/hubs
 * Public endpoint returning all hubs sorted by name.
 */
const getHubs = async (req, res, next) => {
  try {
    const hubs = await Hub.find().sort({ name: 1 });
    return res.status(200).json({
      success: true,
      count: hubs.length,
      hubs,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/hubs/:id
 * Agent-only endpoint to toggle a hub's isOperational status.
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

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getHubs, toggleHubOperational };
