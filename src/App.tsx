import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { InitialPreloaderController } from './components/InitialPreloader';
import { PageTransition, SmoothScrollProvider } from './components/motion';
import {
  FooterSection,
  InquiryDrawer,
  Navbar,
} from './components/sections';
import { EventConfigProvider } from './context/EventConfigContext';
import { HomePage } from './pages/HomePage';

// Lazy-load secondary routes so Vercel initial bundle stays fast
const SpaceDetailPage = lazy(() =>
  import('./pages/SpaceDetailPage').then((m) => ({ default: m.SpaceDetailPage }))
);
const StaysPage = lazy(() =>
  import('./pages/StaysPage').then((m) => ({ default: m.StaysPage }))
);
const EventsPage = lazy(() =>
  import('./pages/EventsPage').then((m) => ({ default: m.EventsPage }))
);
const StudioPage = lazy(() =>
  import('./pages/StudioPage').then((m) => ({ default: m.StudioPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function RouteSuspenseFallback() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="flex min-h-[70vh] flex-col items-center justify-center bg-alabaster px-6 pt-28 text-center"
    >
      <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-brass">
        Serendib Grand Pavilion
      </p>
      <div className="mt-5 h-[1.5px] w-32 overflow-hidden rounded-full bg-brass/20">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-brass" />
      </div>
    </div>
  );
}

export function App() {
  return (
    <>
      <InitialPreloaderController />
      <ErrorBoundary scope="app">
        <BrowserRouter>
        <SmoothScrollProvider>
          <EventConfigProvider>
            <div className="flex min-h-screen flex-col bg-alabaster text-espresso">
              <Navbar />

              <main className="flex-1">
                <PageTransition>
                  {(location) => (
                    <ErrorBoundary scope="route" resetKey={location.pathname}>
                      <Suspense fallback={<RouteSuspenseFallback />}>
                        <Routes location={location} key={location.pathname}>
                          <Route path="/" element={<HomePage />} />
                          <Route path="/spaces/:slug" element={<SpaceDetailPage />} />
                          <Route path="/stays" element={<StaysPage />} />
                          <Route path="/events" element={<EventsPage />} />
                          <Route path="/studio" element={<StudioPage />} />
                          <Route path="*" element={<NotFoundPage />} />
                        </Routes>
                      </Suspense>
                    </ErrorBoundary>
                  )}
                </PageTransition>
              </main>

              <FooterSection />
              <InquiryDrawer />
            </div>
          </EventConfigProvider>
        </SmoothScrollProvider>
      </BrowserRouter>
      </ErrorBoundary>
    </>
  );
}

export default App;
