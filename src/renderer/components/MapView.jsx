import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// 默认瓦片：高德地图（国内可直连、无需密钥）
const DEFAULT_TILE_URL = 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}';
const TILE_ATTRIBUTION = '&copy; 高德地图';
const DEFAULT_CENTER = { lng: 114.3055, lat: 30.5928 }; // 武汉
const ROUTE_LINE_COLOR = '#1668DC';

// 目的地/景点定位针（divIcon，避免 Electron 打包后默认图标路径缺失）
function pinIcon(selected) {
  const color = selected ? '#0B3D91' : '#1668DC';
  const size = selected ? 38 : 30;
  const html = `<div class="map-pin${selected ? ' selected' : ''}" style="width:${size}px;height:${size}px;">
    <svg viewBox="0 0 24 32" width="${size}" height="${size}">
      <path d="M12 1C6.5 1 2 5.5 2 11.5 2 19 12 31 12 31s10-12 10-19.5C22 5.5 17.5 1 12 1z" fill="${color}" stroke="#fff" stroke-width="1"/>
      <circle cx="12" cy="11.5" r="4" fill="#fff"/>
    </svg>
  </div>`;
  return L.divIcon({ className: '', html, iconSize: [size, size], iconAnchor: [size / 2, size] });
}

// 当前位置：青蓝脉冲圆点
function currentIcon() {
  const size = 22;
  const html = `<div class="map-current" style="width:${size}px;height:${size}px;"><span class="map-current-dot"></span></div>`;
  return L.divIcon({ className: '', html, iconSize: [size, size], iconAnchor: [size / 2, size / 2] });
}

// 行程节点：青蓝圆形标点，带序号
function routeNodeIcon(seq, selected) {
  const size = selected ? 30 : 24;
  const bg = selected ? '#0F3D7A' : '#22B8CF';
  const html = `<div class="map-route-node${selected ? ' selected' : ''}" style="width:${size}px;height:${size}px;background:${bg};">
    <span>${seq}</span>
  </div>`;
  return L.divIcon({ className: '', html, iconSize: [size, size], iconAnchor: [size / 2, size / 2] });
}

function validPoint(m) {
  return m && m.lng != null && m.lat != null;
}

const MapView = forwardRef(function MapView(
  { markers = [], currentPosition = null, selectedId = null, onMarkerClick, center, zoom, route = null },
  ref
) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const [tileError, setTileError] = useState(false);
  const [loading, setLoading] = useState(true);

  // 初始化地图（仅一次）
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const c = center || DEFAULT_CENTER;
    const map = L.map(containerRef.current, {
      center: [c.lat, c.lng],
      zoom: zoom ?? 11,
      zoomControl: true,
    });
    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);
    const tileUrl = (window.electronAPI && window.electronAPI.mapTileUrl) || DEFAULT_TILE_URL;
    L.tileLayer(tileUrl, { attribution: TILE_ATTRIBUTION, maxZoom: 18, subdomains: ['1', '2', '3', '4'] })
      .on('tileload', () => setLoading(false))
      .on('tileerror', () => setTileError(true))
      .addTo(map);

    // 兜底：瓦片迟迟不返回时也清除加载态，避免一直显示「加载中」
    const loadingTimer = setTimeout(() => setLoading(false), 4000);

    return () => {
      clearTimeout(loadingTimer);
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // 渲染标记 / 路线节点与连线
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    const allPoints = [];
    const nodes = route && Array.isArray(route.nodes) ? route.nodes.filter(validPoint) : [];

    if (nodes.length > 0) {
      // 路线：起点（当前位置）→ 节点，按序连线
      const start = validPoint(currentPosition) ? [currentPosition.lat, currentPosition.lng] : null;
      const nodePts = nodes.map((n) => [n.lat, n.lng]);
      const path = start ? [start, ...nodePts] : nodePts;
      if (path.length >= 2) {
        L.polyline(path, { color: ROUTE_LINE_COLOR, weight: 3, opacity: 0.85 }).addTo(layer);
      }
      if (start) allPoints.push(start);

      nodes.forEach((n) => {
        const isSelected = selectedId != null && String(n.id) === String(selectedId);
        const marker = L.marker([n.lat, n.lng], { icon: routeNodeIcon(n.seq, isSelected) });
        if (n.name) marker.bindTooltip(String(n.name), { direction: 'top', offset: L.point(0, -8) });
        marker.on('click', () => {
          if (onMarkerClick) onMarkerClick(n.id);
        });
        marker.addTo(layer);
        allPoints.push([n.lat, n.lng]);
      });
    } else {
      const validMarkers = markers.filter(validPoint);
      validMarkers.forEach((m) => {
        const isSelected = selectedId != null && String(m.id) === String(selectedId);
        const marker = L.marker([m.lat, m.lng], { icon: pinIcon(isSelected) });
        if (m.name) marker.bindTooltip(String(m.name), { direction: 'top', offset: L.point(0, -10) });
        marker.on('click', () => {
          if (onMarkerClick) onMarkerClick(m.id);
        });
        marker.addTo(layer);
        allPoints.push([m.lat, m.lng]);
      });
    }

    if (validPoint(currentPosition)) {
      L.marker([currentPosition.lat, currentPosition.lng], { icon: currentIcon() }).addTo(layer);
      allPoints.push([currentPosition.lat, currentPosition.lng]);
    }

    // 有标记时自适应视野
    if (allPoints.length > 0 && !center && !zoom) {
      if (allPoints.length === 1) {
        map.setView(allPoints[0], 13);
      } else {
        map.fitBounds(L.latLngBounds(allPoints), { padding: [40, 40] });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markers, currentPosition, selectedId, route]);

  // 暴露给页面：点击列表项时让地图聚焦到对应标记/节点
  useImperativeHandle(ref, () => ({
    focusMarker(id) {
      const map = mapRef.current;
      if (!map) return;
      const nodes = route && Array.isArray(route.nodes) ? route.nodes : [];
      const m = markers.find((x) => String(x.id) === String(id)) || nodes.find((x) => String(x.id) === String(id));
      if (validPoint(m)) map.flyTo([m.lat, m.lng], Math.max(map.getZoom(), 14));
    },
  }));

  const empty =
    markers.length === 0 && !(route && Array.isArray(route.nodes) && route.nodes.length > 0) && !validPoint(currentPosition);

  let overlay = null;
  if (tileError) overlay = <div className="map-fallback">地图暂时不可用，可查看下方列表</div>;
  else if (loading) overlay = <div className="map-fallback">地图加载中...</div>;
  else if (empty) overlay = <div className="map-fallback">暂无地图标记</div>;

  return (
    <div className="map-wrap">
      <div ref={containerRef} className="map-view" />
      {overlay}
    </div>
  );
});

export default MapView;
