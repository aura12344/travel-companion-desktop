// 导航跳转适配层（navigationProvider）
// 按供应商拼接导航 URI，预留高德 / 百度 / 腾讯三家；默认供应商与模式从环境变量读取。
// openNavigation 通过系统外部浏览器打开，打开失败返回明确提示。

const { shell } = require('electron');

const PROVIDER = (process.env.NAVIGATION_PROVIDER || 'amap').toLowerCase();
const DEFAULT_MODE = process.env.NAVIGATION_DEFAULT_MODE || 'driving';
const VALID_MODES = ['driving', 'walking', 'transit'];

// 三家供应商的 URI 模板（{key} 占位符会在 buildNavigationUrl 中替换）
const TEMPLATES = {
  amap: {
    url: 'https://uri.amap.com/navigation?from={originLng},{originLat},{originName}&to={targetLng},{targetLat},{targetName}&mode={mode}&policy=1',
  },
  baidu: {
    url: 'https://api.map.baidu.com/direction?origin=latlng:{originLat},{originLng}|name:{originName}&destination=latlng:{targetLat},{targetLng}|name:{targetName}&mode={mode}&output=html',
  },
  qq: {
    url: 'https://apis.map.qq.com/uri/v1/routeplan?type={mode}&from={originLng},{originLat},{originName}&to={targetLng},{targetLat},{targetName}',
  },
};

// 校验并拼接导航 URI；缺起点/终点坐标时抛出明确错误
function buildNavigationUrl(origin, target, mode) {
  if (!origin || origin.lng == null || origin.lat == null) {
    const err = new Error('缺少起点坐标，无法生成导航');
    err.code = 'NAV_NO_ORIGIN';
    throw err;
  }
  if (!target || target.lng == null || target.lat == null) {
    const err = new Error('缺少终点坐标，无法生成导航');
    err.code = 'NAV_NO_TARGET';
    throw err;
  }
  const template = TEMPLATES[PROVIDER] || TEMPLATES.amap;
  const m = VALID_MODES.includes(mode) ? mode : DEFAULT_MODE;
  const values = {
    originLng: origin.lng,
    originLat: origin.lat,
    originName: encodeURIComponent(origin.name || '起点'),
    targetLng: target.lng,
    targetLat: target.lat,
    targetName: encodeURIComponent(target.name || '终点'),
    mode: m,
  };
  return template.url.replace(/\{(\w+)\}/g, (_, key) =>
    values[key] != null ? String(values[key]) : ''
  );
}

// 拼接并打开外部导航；成功返回 { code:0, data:{url} }，失败返回明确提示
async function openNavigation(origin, target, mode) {
  try {
    const url = buildNavigationUrl(origin, target, mode);
    await shell.openExternal(url);
    return { code: 0, message: 'ok', data: { url } };
  } catch (e) {
    return { code: 1, message: e && e.message ? e.message : '导航打开失败', data: null };
  }
}

module.exports = { buildNavigationUrl, openNavigation };
