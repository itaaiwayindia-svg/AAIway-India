import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ThemeProvider } from "./context/ThemeContext";
import Layout from "./components/Layout/Layout";
import Home from "./pages/Home";
import About from "./pages/About";
import WhatWeDo from "./pages/WhatWeDo";
import Events from "./pages/Events";
import EventDetail from "./pages/EventDetail";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Gallery from "./pages/Gallery";
import Contact from "./pages/Contact";
import LegalPage from "./pages/LegalPage";
import NotFound from "./pages/NotFound";

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/what-we-do" element={<WhatWeDo />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:year" element={<EventDetail />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/terms"
            element={
              <LegalPage
                slug="terms-conditions"
                fallbackTitle="Terms & Conditions"
                canonicalPath="/terms"
              />
            }
          />
          <Route
            path="/refund-policy"
            element={
              <LegalPage
                slug="refund-cancellation-policy"
                fallbackTitle="Refund & Cancellation Policy"
                canonicalPath="/refund-policy"
              />
            }
          />
          <Route
            path="/privacy-policy"
            element={
              <LegalPage
                slug="privacy-policy"
                fallbackTitle="Privacy Policy"
                canonicalPath="/privacy-policy"
              />
            }
          />

          {/* Client-side fallbacks for Vite dev server (production uses FastAPI 301s) */}
          <Route path="/about-2" element={<Navigate to="/about" replace />} />
          <Route path="/services" element={<Navigate to="/events" replace />} />
          <Route
            path="/services-2"
            element={<Navigate to="/what-we-do" replace />}
          />
          <Route path="/blog-2" element={<Navigate to="/blog" replace />} />
          <Route
            path="/contact-2"
            element={<Navigate to="/contact" replace />}
          />
          <Route
            path="/our-work"
            element={<Navigate to="/events/2020" replace />}
          />
          <Route
            path="/terms-conditions"
            element={<Navigate to="/terms" replace />}
          />
          <Route
            path="/refund-cancellation-policy"
            element={<Navigate to="/refund-policy" replace />}
          />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AnimatedRoutes />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;