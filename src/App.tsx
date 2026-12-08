import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PageTransition, SmoothScrollProvider } from './components/motion';
import {
  FooterSection,
  InquiryDrawer,
  Navbar,
} from './components/sections';
import { EventConfigProvider } from './context/EventConfigContext';
import {
  EventsPage,
  HomePage,
  SpaceDetailPage,
  StaysPage,
  StudioPage,
} from './pages';

export function App() {
  return (
    <BrowserRouter>
      <SmoothScrollProvider>
        <EventConfigProvider>
          <div className="flex min-h-screen flex-col bg-alabaster text-espresso">
            <Navbar />

            <main className="flex-1">
              <PageTransition>
                {(location) => (
                  <Routes location={location} key={location.pathname}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/spaces/:slug" element={<SpaceDetailPage />} />
                    <Route path="/stays" element={<StaysPage />} />
                    <Route path="/events" element={<EventsPage />} />
                    <Route path="/studio" element={<StudioPage />} />
                    <Route path="*" element={<HomePage />} />
                  </Routes>
                )}
              </PageTransition>
            </main>

            <FooterSection />
            <InquiryDrawer />
          </div>
        </EventConfigProvider>
      </SmoothScrollProvider>
    </BrowserRouter>
  );
}

export default App;
