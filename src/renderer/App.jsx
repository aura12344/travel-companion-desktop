import { RouterProvider } from 'react-router-dom';
import router from './router';
import { GeolocationProvider } from './stores/geolocation';

export default function App() {
  return (
    <GeolocationProvider>
      <RouterProvider router={router} />
    </GeolocationProvider>
  );
}
