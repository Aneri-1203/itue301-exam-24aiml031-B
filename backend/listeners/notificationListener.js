const parcelEmitter = require('../events/parcelEvents');

const SMS_DELAY_MS = 2000;
let listenersRegistered = false;

/**
 * Registers asynchronous event listeners for parcel booking notifications exactly once.
 * Simulates a 2-second SMS dispatch without blocking the HTTP response.
 */
const registerNotificationListeners = () => {
  if (listenersRegistered) {
    return;
  }

  parcelEmitter.on('parcel-booked', (payload) => {
    try {
      if (!payload || !payload.trackingId) {
        throw new Error('Invalid parcel-booked payload: trackingId is missing.');
      }

      const startTimestamp = new Date().toISOString();
      console.log(
        `[NOTIFY] start ${startTimestamp} | trackingId=${payload.trackingId} destination=${payload.destinationCity} email=${payload.customerEmail || 'unknown'}`
      );

      setTimeout(() => {
        try {
          const doneTimestamp = new Date().toISOString();
          console.log(
            `[NOTIFY] done ${doneTimestamp} | Simulated SMS sent to ${payload.customerEmail || 'customer'} for ${payload.trackingId} (${payload.destinationCity})`
          );
          parcelEmitter.emit('notification-done', {
            trackingId: payload.trackingId,
            destinationCity: payload.destinationCity,
            customerEmail: payload.customerEmail,
            completedAt: doneTimestamp,
          });
        } catch (asyncError) {
          console.error(`[NOTIFY ERROR] ${asyncError.message}`);
        }
      }, SMS_DELAY_MS);
    } catch (error) {
      console.error(`[NOTIFY ERROR] ${error.message}`);
    }
  });

  listenersRegistered = true;
};

module.exports = { registerNotificationListeners, SMS_DELAY_MS };
