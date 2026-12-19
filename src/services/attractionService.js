// 景点服务（薄封装）
const { ok, fail } = require('./response');
const attractionRepo = require('../repositories/attractionRepository');

module.exports = {
  getNearbyAttractions(lng, lat, radius) {
    try {
      return ok({ list: attractionRepo.findNearby(lng, lat, radius) });
    } catch (e) {
      return fail(e);
    }
  },

  getAttractionsByDestination(destinationId) {
    try {
      return ok({ list: attractionRepo.findByDestinationId(destinationId) });
    } catch (e) {
      return fail(e);
    }
  },

  getAttractionById(id) {
    try {
      return ok(attractionRepo.findById(id));
    } catch (e) {
      return fail(e);
    }
  },
};
