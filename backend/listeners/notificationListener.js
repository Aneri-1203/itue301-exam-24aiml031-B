const parcelEmitter = require('../events/parcelEvents');

const SMS_DELAY_MS = 1000;
let listenersRegistered = false;

/**
 * Registers asynchronous event listeners for parcel lifecycle events.
 * Uses setTimeout to simulate non-blocking SMS dispatch after HTTP response.
 */
const registerNotificationListeners = () => {
  if (listenersRegistered) {
    return;
  }

  parcelEmitter.on('parcel:booked', (payload) => {
    setTimeout(() => {
      try {
        console.log(
          `[SMS NOTIFICATION] Dispatched booking confirmation for ${payload.trackingId} -> ${payload.destinationCity} (${payload.serviceType}, ₹${payload.charge})`
        );
        parcelEmitter.emit('notification:dispatched', {
          type: 'parcel:booked',
          trackingId: payload.trackingId,
          dispatchedAt: new Date().toISOString(),
        });
      } catch (error) {
        console.error(`[SMS NOTIFICATION ERROR] ${error.message}`);
      }
    }, SMS_DELAY_MS);
  });

  parcelEmitter.on('parcel:statusUpdated', (payload) => {
    setTimeout(() => {
      try {
        console.log(
          `[SMS NOTIFICATION] Status update for ${payload.trackingId}: ${payload.previousStatus} -> ${payload.status}`
        );
      } catch (error) {
        console.error(`[SMS NOTIFICATION ERROR] ${error.message}`);
      }
    }, SMS_DELAY_MS);
  });

  listenersRegistered = true;
};

module.exports = { registerNotificationListeners, SMS_DELAY_MS };
