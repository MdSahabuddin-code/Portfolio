
import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// ======================================================
// 01. PUBLIC WEBSITE LAYOUT & MAINTENANCE GATE
// ======================================================

import MainLayout from "./layout/MainLayout";
import MaintenanceGate from "./components/MaintenanceGate";
import ScrollToTop from "./components/ScrollToTop";

// ======================================================
// 02. PUBLIC WEBSITE PAGES
// ======================================================

// Eager landing page for instant first paint on "/"
import Home from "./pages/home";

// Code-split secondary public routes
const About = lazy(() => import("./pages/about"));
const Projects = lazy(() => import("./pages/Projects"));
const Services = lazy(() => import("./pages/services"));
const Contact = lazy(() => import("./pages/contact"));
const NotFound = lazy(() => import("./pages/NotFound"));

// ======================================================
// 03. ADMIN AUTHENTICATION
// ======================================================

import AdminLogin from "./admin/pages/AdminLogin";
import ProtectedAdminRoute from "./admin/components/ProtectedAdminRoute";
import { AdminAuthProvider } from "./admin/context/AdminAuthContext";

// ======================================================
// 04. ADMIN LAYOUT
// ======================================================

import AdminLayout from "./admin/components/AdminLayout";

// ======================================================
// 05. ADMIN PAGES
// ======================================================

import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminProjects from "./admin/pages/AdminProjects";
import AdminClientStories from "./admin/pages/AdminClientStories";
import AdminCategories from "./admin/pages/AdminCategories";
import AdminTeamMembers from "./admin/pages/AdminTeam";
import AdminMedia from "./admin/pages/AdminMedia";
import AdminEmails from "./admin/pages/AdminEmails";
import AdminSettings from "./admin/pages/AdminSettings";
import AdminSystemHealth from "./admin/pages/AdminSystemHealth";
import AdminUsers from "./admin/pages/AdminUser";
import AdminActivityLogs from "./admin/pages/AdminActivityLogs";
import AdminSeo from "./admin/pages/AdminSeo";
import AdminMaintenanceMode from "./admin/pages/AdminMaintenanceMode";

// ======================================================
// 06. MAIN APPLICATION COMPONENT
// ======================================================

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

          {/* ==================================================
              07. PUBLIC WEBSITE ROUTES
              Maintenance Gate checks the public API status.
              If enabled, visitors see the Maintenance Page.
              If disabled, the normal website loads.
          ================================================== */}

          <Route element={<MaintenanceGate />}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/services" element={<Services />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>

          {/* ==================================================
              08. ADMIN LOGIN
              Always accessible during maintenance.
          ================================================== */}

          <Route
            path="/admin/login"
            element={<AdminLogin />}
          />

          {/* ==================================================
              09. PROTECTED ADMIN ROUTES
              Admin dashboard remains accessible during
              maintenance mode.
          ================================================== */}

          <Route
            element={
              <AdminAuthProvider>
                <ProtectedAdminRoute />
              </AdminAuthProvider>
            }
          >
            <Route path="/admin" element={<AdminLayout />}>

              {/* ---------- 09.1 DASHBOARD ---------- */}
              <Route
                index
                element={<AdminDashboard />}
              />

              {/* ---------- 09.2 PROJECTS MANAGEMENT ---------- */}
              <Route
                path="projects"
                element={<AdminProjects />}
              />

              {/* ---------- 09.3 CLIENT CHRONICLES ---------- */}
              <Route
                path="client-stories"
                element={<AdminClientStories />}
              />

              {/* ---------- 09.4 CATEGORIES MANAGEMENT ---------- */}
              <Route
                path="categories"
                element={<AdminCategories />}
              />

              {/* ---------- 09.5 TEAM MEMBERS MANAGEMENT ---------- */}
              <Route
                path="team"
                element={<AdminTeamMembers />}
              />

              {/* ---------- 09.6 MEDIA LIBRARY ---------- */}
              <Route
                path="media"
                element={<AdminMedia />}
              />

              {/* ---------- 09.7 EMAILS MANAGEMENT ---------- */}
              <Route
                path="emails"
                element={<AdminEmails />}
              />

              {/* ---------- 09.8 SEO MANAGEMENT ---------- */}
              <Route
                path="seo"
                element={<AdminSeo />}
              />

              {/* ---------- 09.9 MAINTENANCE MODE ---------- */}
              <Route
                path="maintenance"
                element={<AdminMaintenanceMode />}
              />

              {/* ---------- 09.10 SYSTEM HEALTH ---------- */}
              <Route
                path="system-health"
                element={<AdminSystemHealth />}
              />

              {/* ---------- 09.11 ADMIN USERS ---------- */}
              <Route
                path="users"
                element={<AdminUsers />}
              />

              {/* ---------- 09.12 ACTIVITY LOGS ---------- */}
              <Route
                path="activity-logs"
                element={<AdminActivityLogs />}
              />

              {/* ---------- 09.13 ADMIN SETTINGS ---------- */}
              <Route
                path="settings"
                element={<AdminSettings />}
              />

            </Route>
          </Route>

        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

// ======================================================
// 10. EXPORT APP
// ======================================================

export default App;
