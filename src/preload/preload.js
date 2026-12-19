// preload 桥接层：通过 contextBridge 暴露只读查询方法给渲染进程
// 只暴露查询方法，不暴露 db 实例，写操作接口本次不开放
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // 地图瓦片地址（读取环境变量，未配置时由前端使用默认浅色瓦片）
  mapTileUrl: process.env.MAP_TILE_URL || '',
  openNavigation: (origin, target, mode) =>
    ipcRenderer.invoke('navigation:openNavigation', origin, target, mode),
  searchDestinations: (keyword, lng, lat) =>
    ipcRenderer.invoke('data:destination:searchDestinations', keyword, lng, lat),
  getNearbyDestinations: (lng, lat, radius) =>
    ipcRenderer.invoke('data:destination:getNearbyDestinations', lng, lat, radius),
  getDestinationById: (id) =>
    ipcRenderer.invoke('data:destination:getDestinationById', id),
  getBestTimeTips: (destinationId) =>
    ipcRenderer.invoke('data:destination:getBestTimeTips', destinationId),
  getNearbyAttractions: (lng, lat, radius) =>
    ipcRenderer.invoke('data:attraction:getNearbyAttractions', lng, lat, radius),
  getAttractionsByDestination: (destinationId) =>
    ipcRenderer.invoke('data:attraction:getAttractionsByDestination', destinationId),
  getAttractionById: (id) =>
    ipcRenderer.invoke('data:attraction:getAttractionById', id),
  getReviews: (targetType, targetId, sort, period) =>
    ipcRenderer.invoke('data:review:getReviews', targetType, targetId, sort, period),
  getReviewSummary: (targetType, targetId) =>
    ipcRenderer.invoke('data:review:getReviewSummary', targetType, targetId),
  createReview: (payload) =>
    ipcRenderer.invoke('data:review:createReview', payload),
  addFavorite: (payload) =>
    ipcRenderer.invoke('data:favorite:addFavorite', payload),
  removeFavorite: (id) =>
    ipcRenderer.invoke('data:favorite:removeFavorite', id),
  getMyFavorites: (lng, lat) =>
    ipcRenderer.invoke('data:favorite:getMyFavorites', lng, lat),
  createItinerary: (payload) =>
    ipcRenderer.invoke('data:itinerary:createItinerary', payload),
  getMyItineraries: () =>
    ipcRenderer.invoke('data:itinerary:getMyItineraries'),
  removeItinerary: (id) =>
    ipcRenderer.invoke('data:itinerary:removeItinerary', id),
});
