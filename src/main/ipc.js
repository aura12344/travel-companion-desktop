// IPC handler 注册：把 service 层能力通过 ipcMain.handle 暴露给渲染进程
// 通道命名约定：data:<模块>:<方法>
const { ipcMain } = require('electron');
const destinationService = require('../services/destinationService');
const attractionService = require('../services/attractionService');
const reviewService = require('../services/reviewService');
const itineraryService = require('../services/itineraryService');
const favoriteService = require('../services/favoriteService');
const navigationProvider = require('../providers/navigationProvider');

function registerIpcHandlers() {
  ipcMain.handle('data:destination:searchDestinations', (_e, keyword, lng, lat) =>
    destinationService.searchDestinations(keyword, lng, lat)
  );
  ipcMain.handle('data:destination:getNearbyDestinations', (_e, lng, lat, radius) =>
    destinationService.getNearbyDestinations(lng, lat, radius)
  );
  ipcMain.handle('data:destination:getDestinationById', (_e, id) =>
    destinationService.getDestinationById(id)
  );
  ipcMain.handle('data:destination:getBestTimeTips', (_e, destinationId) =>
    destinationService.getBestTimeTips(destinationId)
  );
  ipcMain.handle('data:attraction:getNearbyAttractions', (_e, lng, lat, radius) =>
    attractionService.getNearbyAttractions(lng, lat, radius)
  );
  ipcMain.handle('data:attraction:getAttractionsByDestination', (_e, destinationId) =>
    attractionService.getAttractionsByDestination(destinationId)
  );
  ipcMain.handle('data:attraction:getAttractionById', (_e, id) =>
    attractionService.getAttractionById(id)
  );
  ipcMain.handle('data:review:getReviews', (_e, targetType, targetId, sort, period) =>
    reviewService.getReviews(targetType, targetId, sort, period)
  );
  ipcMain.handle('data:review:getReviewSummary', (_e, targetType, targetId) =>
    reviewService.getReviewSummary(targetType, targetId)
  );
  ipcMain.handle('data:review:createReview', (_e, payload) =>
    reviewService.createReview(payload)
  );
  ipcMain.handle('data:favorite:addFavorite', (_e, payload) =>
    favoriteService.addFavorite(payload)
  );
  ipcMain.handle('data:favorite:removeFavorite', (_e, id) =>
    favoriteService.removeFavorite(id)
  );
  ipcMain.handle('data:favorite:getMyFavorites', (_e, lng, lat) =>
    favoriteService.getMyFavorites(lng, lat)
  );
  ipcMain.handle('data:itinerary:createItinerary', (_e, payload) =>
    itineraryService.generateItinerary(payload)
  );
  ipcMain.handle('data:itinerary:getMyItineraries', () =>
    itineraryService.getMyItineraries()
  );
  ipcMain.handle('data:itinerary:removeItinerary', (_e, id) =>
    itineraryService.removeItinerary(id)
  );
  ipcMain.handle('navigation:openNavigation', (_e, origin, target, mode) =>
    navigationProvider.openNavigation(origin, target, mode)
  );
}

module.exports = { registerIpcHandlers };
