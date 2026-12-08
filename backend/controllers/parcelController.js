const crypto = require('crypto');
const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const parcelEmitter = require('../events/parcelEvents');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const generateTrackingId = () => {
  const timestampPart = Date.now().toString(36).toUpperCase();
  const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `SP-${timestampPart}-${randomPart}`;
};

const calculateCharge = (weightKg, serviceType) => {
  return Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
};

/**
 * POST /api/v1/parcels
 * Books a parcel for the authenticated customer after verifying hub and computing server charge.
 */
const createParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!mongoose.Types.ObjectId.isValid(originHubId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid originHubId.',
      });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist.',
      });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub is currently not operational.',
      });
    }

    const charge = calculateCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const customer = await Customer.findById(req.user.id).select('email').lean();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity,
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    });

    // Emit parcel-booked asynchronously; HTTP 201 returns without waiting for 2s SMS
    parcelEmitter.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer?.email || null,
    });

    return res.status(201).json({
      success: true,
      parcel,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/parcels
 * Agent-only endpoint returning all parcels sorted newest first for operational management.
 */
const getAllParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email');

    return res.status(200).json({
      success: true,
      count: parcels.length,
      parcels,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/parcels/my
 * Returns only the authenticated customer's parcels, sorted newest first.
 */
const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      count: parcels.length,
      parcels,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/parcels/:id/cancel
 * Cancels a booked parcel owned by the authenticated user.
 */
const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: only the parcel owner can cancel this booking.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a parcel with status '${parcel.status}'. Only booked parcels can be cancelled.`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/parcels/:id/status
 * Agent-only sequential transition along FLOW: booked -> in-transit -> out-for-delivery -> delivered.
 */
const updateParcelStatus = async (req, res, next) => {
  try {
    const { status } = req.body || {};

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    const requestedIndex = FLOW.indexOf(status);

    if (currentIndex === -1) {
      return res.status(400).json({
        success: false,
        message: `Parcel with status '${parcel.status}' cannot be updated.`,
      });
    }

    if (requestedIndex === -1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status '${status}'. Allowed statuses: ${FLOW.join(', ')}.`,
      });
    }

    if (requestedIndex !== currentIndex + 1) {
      const nextAllowed = FLOW[currentIndex + 1];
      return res.status(400).json({
        success: false,
        message: nextAllowed
          ? `Invalid status transition from '${parcel.status}' to '${status}'. Next allowed status is '${nextAllowed}'.`
          : `Parcel is already '${parcel.status}' and cannot transition further.`,
      });
    }

    parcel.status = status;
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  FLOW,
  createParcel,
  getAllParcels,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
