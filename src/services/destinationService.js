// 目的地服务（薄封装）
const { ok, fail } = require('./response');
const destinationRepo = require('../repositories/destinationRepository');
const bestTimeTipRepo = require('../repositories/bestTimeTipRepository');

module.exports = {
  searchDestinations(keyword, lng, lat) {
    try {
      return ok({ list: destinationRepo.search(keyword, lng, lat) });
    } catch (e) {
      return fail(e);
    }
  },

  getNearbyDestinations(lng, lat, radius) {
    try {
      return ok({ list: destinationRepo.findNearby(lng, lat, radius) });
    } catch (e) {
      return fail(e);
    }
  },

  getDestinationById(id) {
    try {
      return ok(destinationRepo.findById(id));
    } catch (e) {
      return fail(e);
    }
  },

  getBestTimeTips(destinationId) {
    try {
      return ok({ list: bestTimeTipRepo.findByDestinationId(destinationId) });
    } catch (e) {
      return fail(e);
    }
  },
};
