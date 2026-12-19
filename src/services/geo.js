// 距离工具：Haversine 公式计算两点直线距离
const EARTH_RADIUS_KM = 6371;

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

// 计算两点间直线距离（公里，保留 1 位小数）
function getDistanceKm(lng1, lat1, lng2, lat2) {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const km = EARTH_RADIUS_KM * c;
  return Math.round(km * 10) / 10;
}

// 按半径过滤并排序：items 需含 longitude / latitude 字段（camelCase）
// 返回带 distanceKm 字段并按距离升序的数组
function filterNearby(items, lng, lat, radius) {
  return items
    .map((item) => ({
      ...item,
      distanceKm: getDistanceKm(lng, lat, item.longitude, item.latitude),
    }))
    .filter((item) => item.distanceKm <= radius)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

module.exports = { getDistanceKm, filterNearby };
