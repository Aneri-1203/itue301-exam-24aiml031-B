const EventEmitter = require('events');

class ParcelEventEmitter extends EventEmitter {}

const parcelEmitter = new ParcelEventEmitter();

module.exports = parcelEmitter;
