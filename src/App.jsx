
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Public Website Layout
import MainLayout from "./layout/MainLayout";

// Public Pages
import Home from "./pages/home";
import About from "./pages/about";
import Projects from "./pages/Projects";
import Services from "./pages/services";
import Contact from "./pages/contact";
import NotFound from "./pages/NotFound";

// Admin Authentication
import AdminLogin from "./admin/pages/AdminLogin";
import ProtectedAdminRoute from "./admin/components/ProtectedAdminRoute";
import { AdminAuthProvider } from "./admin/context/AdminAuthContext";

// Admin Layout
import AdminLayout from "./admin/components/AdminLayout";

// Admin Pages
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminProjects from "./admin/pages/AdminProjects";
import AdminCategories from "./admin/pages/AdminCategories";
import AdminTeamMembers from "./admin/pages/AdminTeam";
import AdminMedia from "./admin/pages/AdminMedia";
import AdminEmails from "./admin/pages/AdminEmails";
import AdminSettings from "./admin/pages/AdminSettings";
import AdminSystemHealth from "./admin/pages/AdminSystemHealth";
import AdminUsers from "./admin/pages/AdminUser";
import AdminActivityLogs from "./admin/pages/AdminActivityLogs";
import AdminSEO from "./admin/pages/AdminSeo";

function App() {
  return (
    <BrowserRouter>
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
        </Route>

        {/* ==============================
            ADMIN LOGIN
        ============================== */}

        <Route path="/admin/login" element={<AdminLogin />} />

        {/* ==============================
            PROTECTED ADMIN ROUTES
        ============================== */}

        <Route
          element={
            <AdminAuthProvider>
              <ProtectedAdminRoute />
            </AdminAuthProvider>
          }
        >
          <Route path="/admin" element={<AdminLayout />}>

            {/* Dashboard */}
            <Route index element={<AdminDashboard />} />

            {/* Projects Management */}
            <Route path="projects" element={<AdminProjects />} />

            {/* Categories Management */}
            <Route path="categories" element={<AdminCategories />} />

            {/* Team Members Management */}
            <Route path="team" element={<AdminTeamMembers />} />

            {/* Media Library */}
            <Route path="media" element={<AdminMedia />} />

            {/* Emails Management */}
            <Route path="emails" element={<AdminEmails />} />

            {/* SEO Management */}
            <Route path="seo" element={<AdminSeo />} />

            {/* System Health */}
            <Route path="system-health" element={<AdminSystemHealth />} />

            {/* Admin Users */}
            <Route path="users" element={<AdminUsers />} />

            {/* Activity Logs */}
            <Route path="activity-logs" element={<AdminActivityLogs />} />

            {/* Admin Settings */}
            <Route path="settings" element={<AdminSettings />} />

          </Route>
        </Route>

        {/* ==============================
            404 - PAGE NOT FOUND
        ============================== */}

        <Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
