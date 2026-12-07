import { lazy, Suspense } from 'react';
import Home from './pages/Home.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import GalleryViewPage from './pages/GalleryViewPage.jsx';

// Admin code (and Firebase login) loads only on /admin
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));

/** Tiny path router: /gallery, /galleryview, /admin, everything else → home. */
let path = window.location.pathname.slice(import.meta.env.BASE_URL.length).replace(/\/+$/, '');
// "/#galleryview" or "/#gallery-view" (typed with a #) → the /galleryview page
if (!path && /^#gallery-?view$/i.test(window.location.hash)) {
  path = 'galleryview';
  window.history.replaceState(null, '', `${import.meta.env.BASE_URL}galleryview`);
}
// …also when only the # is changed on an open page (the browser doesn't reload then)
window.addEventListener('hashchange', () => {
  if (/^#gallery-?view$/i.test(window.location.hash)) window.location.replace(`${import.meta.env.BASE_URL}galleryview`);
});

export default function App() {
  if (path === 'admin') return <Suspense fallback={null}><AdminPage /></Suspense>;
  if (path === 'galleryview') return <GalleryViewPage />;
  return path === 'gallery' ? <GalleryPage /> : <Home />;
}
