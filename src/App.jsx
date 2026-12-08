import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Eager landing shell for instant first paint on "/"
import MainLayout from "./layout/MainLayout";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/home";

// Code-split secondary public routes
const About = lazy(() => import("./pages/about"));
const Projects = lazy(() => import("./pages/Projects"));
const Services = lazy(() => import("./pages/services"));
const Contact = lazy(() => import("./pages/contact"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Code-split Admin authentication and workspace routes
const AdminLogin = lazy(() => import("./admin/pages/AdminLogin"));
const ProtectedAdminRoute = lazy(() => import("./admin/components/ProtectedAdminRoute"));
const AdminLayout = lazy(() => import("./admin/components/AdminLayout"));
const AdminThemeWrapper = lazy(() =>
  import("./admin/context/AdminThemeContext").then((mod) => ({
    default: mod.AdminThemeProvider,
  }))
);
const AdminDashboard = lazy(() => import("./admin/pages/AdminDashboard"));
const AdminContactUs = lazy(() => import("./admin/pages/AdminContactUs"));
const AdminCategories = lazy(() => import("./admin/pages/AdminCategories"));
const AdminProjects = lazy(() => import("./admin/pages/AdminProjects"));
const AdminMediaLibrary = lazy(() => import("./admin/pages/AdminMediaLibrary"));
const AdminTeam = lazy(() => import("./admin/pages/AdminTeam"));
const AdminServices = lazy(() => import("./admin/pages/AdminServices"));
const AdminEmailSender = lazy(() => import("./admin/pages/AdminEmailSender"));
const AdminEmailReceivers = lazy(() => import("./admin/pages/AdminEmailReceivers"));
const AdminSystemCheck = lazy(() => import("./admin/pages/AdminSystemCheck"));
const AdminSettings = lazy(() => import("./admin/pages/AdminSettings"));

const RouteFallback = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    return () => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    };
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg-color, #171717)",
      }}
      aria-busy="true"
    />
  );
};

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
        <Routes>

          {/* ==============================
              PUBLIC WEBSITE ROUTES
          ============================== */}

          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* ==============================
              ADMIN LOGIN
          ============================== */}

          <Route
            path="/admin/login"
            element={
              <AdminThemeWrapper>
                <AdminLogin />
              </AdminThemeWrapper>
            }
          />

          {/* ==============================
              PROTECTED ADMIN DASHBOARD
          ============================== */}

          <Route element={<ProtectedAdminRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="contactus" element={<AdminContactUs />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="projects" element={<AdminProjects />} />
              <Route path="media" element={<AdminMediaLibrary />} />
              <Route path="team" element={<AdminTeam />} />
              <Route path="services" element={<AdminServices />} />
              <Route path="emails" element={<Navigate to="/admin/emails/sender" replace />} />
              <Route path="emails/sender" element={<AdminEmailSender />} />
              <Route path="emails/receivers" element={<AdminEmailReceivers />} />
              <Route path="system-check" element={<AdminSystemCheck />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>
          </Route>

        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
