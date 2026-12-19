// 前端接口封装：统一调用 window.electronAPI，接口不存在或调用失败时抛出带提示的错误
function getAPI() {
  if (!window.electronAPI) {
    throw new Error('应用接口未就绪，请在桌面应用中打开');
  }
  return window.electronAPI;
}

async function call(method, ...args) {
  const api = getAPI();
  const res = await api[method](...args);
  if (!res || res.code !== 0) {
    throw new Error((res && res.message) || '请求失败，请稍后重试');
  }
  return res.data;
}

export const searchDestinations = (keyword, lng, lat) => call('searchDestinations', keyword, lng, lat);
export const getNearbyDestinations = (lng, lat, radius) => call('getNearbyDestinations', lng, lat, radius);
export const getDestinationById = (id) => call('getDestinationById', id);
export const getBestTimeTips = (destinationId) => call('getBestTimeTips', destinationId);
export const getNearbyAttractions = (lng, lat, radius) => call('getNearbyAttractions', lng, lat, radius);
export const getAttractionsByDestination = (destinationId) => call('getAttractionsByDestination', destinationId);
export const getAttractionById = (id) => call('getAttractionById', id);
export const getReviews = (targetType, targetId, sort, period) => call('getReviews', targetType, targetId, sort, period);
export const getReviewSummary = (targetType, targetId) => call('getReviewSummary', targetType, targetId);
export const createReview = (payload) => call('createReview', payload);
export const addFavorite = (payload) => call('addFavorite', payload);
export const removeFavorite = (id) => call('removeFavorite', id);
export const getMyFavorites = (lng, lat) => call('getMyFavorites', lng, lat);
export const createItinerary = (payload) => call('createItinerary', payload);
export const getMyItineraries = () => call('getMyItineraries');
export const removeItinerary = (id) => call('removeItinerary', id);
export const openNavigation = (origin, target, mode) => call('openNavigation', origin, target, mode);
