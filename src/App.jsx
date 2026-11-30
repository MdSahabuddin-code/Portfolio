
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Public Website Layout
import MainLayout from "./layout/MainLayout";

// Public Pages
import Home from "./pages/home";
import About from "./pages/about";
import Projects from "./pages/Projects";
import Services from "./pages/services";
import Contact from "./pages/contact";

// Admin Authentication
import AdminLogin from "./admin/pages/AdminLogin";
import ProtectedAdminRoute from "./admin/components/ProtectedAdminRoute";
import { AdminThemeProvider } from "./admin/context/AdminThemeContext";

// Admin Dashboard
import AdminLayout from "./admin/components/AdminLayout";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminContactUs from "./admin/pages/AdminContactUs";
import AdminCategories from "./admin/pages/AdminCategories";
import AdminProjects from "./admin/pages/AdminProjects";
import AdminMediaLibrary from "./admin/pages/AdminMediaLibrary";
import AdminTeam from "./admin/pages/AdminTeam";
import AdminServices from "./admin/pages/AdminServices";
import AdminEmailSender from "./admin/pages/AdminEmailSender";
import AdminEmailReceivers from "./admin/pages/AdminEmailReceivers";
import AdminSystemCheck from "./admin/pages/AdminSystemCheck";
import AdminSettings from "./admin/pages/AdminSettings";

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

        <Route
          path="/admin/login"
          element={
            <AdminThemeProvider>
              <AdminLogin />
            </AdminThemeProvider>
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
    </BrowserRouter>
  );
}

export default App;
