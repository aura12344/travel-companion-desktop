import { createHashRouter } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import DestinationPage from '../pages/DestinationPage';
import AttractionPage from '../pages/AttractionPage';
import ItineraryPage from '../pages/ItineraryPage';
import MyFavoritesPage from '../pages/MyFavoritesPage';
import ReviewSubmitPage from '../pages/ReviewSubmitPage';

// 使用 hash 路由，兼容 Electron 打包后的 file:// 加载
const router = createHashRouter([
  { path: '/', element: <HomePage /> },
  { path: '/destination/:id', element: <DestinationPage /> },
  { path: '/attraction/:id', element: <AttractionPage /> },
  { path: '/itinerary', element: <ItineraryPage /> },
  { path: '/favorites', element: <MyFavoritesPage /> },
  { path: '/review', element: <ReviewSubmitPage /> },
]);

export default router;
