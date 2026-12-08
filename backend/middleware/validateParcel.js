/**
 * Validates POST /api/v1/parcels request payload before database operations.
 */
const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (!originHubId || typeof originHubId !== 'string' || !originHubId.trim()) {
    errors.push('originHubId is required.');
  }

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    errors.push('destinationCity must be a non-empty string.');
  }

  const numericWeight =
    typeof weightKg === 'string' && weightKg.trim() !== '' ? Number(weightKg) : weightKg;

  if (
    typeof numericWeight !== 'number' ||
    Number.isNaN(numericWeight) ||
    !Number.isFinite(numericWeight)
  ) {
    errors.push('weightKg must be a valid number.');
  } else if (numericWeight < 0.1 || numericWeight > 30) {
    errors.push('weightKg must be between 0.1 and 30 kg.');
  }

  const resolvedServiceType = serviceType === undefined ? 'standard' : serviceType;
  if (!['standard', 'express'].includes(resolvedServiceType)) {
    errors.push('serviceType must be either standard or express.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  req.body.destinationCity = destinationCity.trim();
  req.body.weightKg = numericWeight;
  req.body.serviceType = resolvedServiceType;

  return next();
};

module.exports = validateParcel;
