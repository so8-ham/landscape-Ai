import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import ProtectedRoute from "./components/common/ProtectedRoute.jsx";
import Sidebar from "./components/common/Sidebar.jsx";
import Navbar from "./components/common/Navbar.jsx";

import Home from "./pages/Home.jsx";
import AboutUs from "./pages/AboutUs.jsx";
import Services from "./pages/Services.jsx";
import Blog from "./pages/Blog.jsx";
import Careers from "./pages/Careers.jsx";
import ContactUs from "./pages/ContactUs.jsx";
import Clients from "./pages/Clients.jsx";
import Testimonials from "./pages/Testimonials.jsx";
import Faqs from "./pages/Faqs.jsx";
import Legal from "./pages/Legal.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import VerifyEmail from "./pages/VerifyEmail.jsx";
import Billing from "./pages/Billing.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Properties from "./pages/Properties.jsx";
import AddProperty from "./pages/AddProperty.jsx";
import PropertyDetails from "./pages/PropertyDetails.jsx";
import UploadDocuments from "./pages/UploadDocuments.jsx";
import Analysis from "./pages/Analysis.jsx";
import Report from "./pages/Report.jsx";

import AdminRoute from "./components/admin/AdminRoute.jsx";
import AdminLayout from "./components/admin/AdminLayout.jsx";
import AdminLogin from "./pages/admin/AdminLogin.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminCms from "./pages/admin/AdminCms.jsx";
import AdminUsers from "./pages/admin/AdminUsers.jsx";
import AdminProperties from "./pages/admin/AdminProperties.jsx";
import AdminDocuments from "./pages/admin/AdminDocuments.jsx";
import AdminAnalyses from "./pages/admin/AdminAnalyses.jsx";
import AdminFindings from "./pages/admin/AdminFindings.jsx";
import AdminReports from "./pages/admin/AdminReports.jsx";
import AdminSystem from "./pages/admin/AdminSystem.jsx";
import AdminActivityLogs from "./pages/admin/AdminActivityLogs.jsx";
import AdminSettings from "./pages/admin/AdminSettings.jsx";

const AppLayout = ({ children }) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#FAF7F2] text-[#111111]">
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onOpenSidebar={() => setMobileSidebarOpen(true)} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
};

const ProtectedPage = ({ children }) => (
  <ProtectedRoute>
    <AppLayout>{children}</AppLayout>
  </ProtectedRoute>
);

const AdminPage = ({ children }) => (
  <AdminRoute>
    <AdminLayout>{children}</AdminLayout>
  </AdminRoute>
);

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/services" element={<Services />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/testimonials" element={<Testimonials />} />
          <Route path="/faqs" element={<Faqs />} />
          <Route path="/legal" element={<Legal />} />
          <Route path="/privacy" element={<Legal />} />
          <Route path="/terms" element={<Legal />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route
            path="/verify-email"
            element={
              <ProtectedPage>
                <VerifyEmail />
              </ProtectedPage>
            }
          />
          <Route
            path="/billing"
            element={
              <ProtectedPage>
                <Billing />
              </ProtectedPage>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedPage>
                <Dashboard />
              </ProtectedPage>
            }
          />
          <Route
            path="/properties"
            element={
              <ProtectedPage>
                <Properties />
              </ProtectedPage>
            }
          />
          <Route
            path="/properties/new"
            element={
              <ProtectedPage>
                <AddProperty />
              </ProtectedPage>
            }
          />
          <Route
            path="/properties/:id"
            element={
              <ProtectedPage>
                <PropertyDetails />
              </ProtectedPage>
            }
          />
          <Route
            path="/properties/:id/upload"
            element={
              <ProtectedPage>
                <UploadDocuments />
              </ProtectedPage>
            }
          />
          <Route
            path="/analyses/:id"
            element={
              <ProtectedPage>
                <Analysis />
              </ProtectedPage>
            }
          />
          <Route
            path="/reports/:id"
            element={
              <ProtectedPage>
                <Report />
              </ProtectedPage>
            }
          />

          {/* Admin Panel Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={<Navigate to="/admin/dashboard" replace />}
          />
          <Route
            path="/admin/dashboard"
            element={
              <AdminPage>
                <AdminDashboard />
              </AdminPage>
            }
          />
          <Route
            path="/admin/cms"
            element={
              <AdminPage>
                <AdminCms />
              </AdminPage>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminPage>
                <AdminUsers />
              </AdminPage>
            }
          />
          <Route
            path="/admin/properties"
            element={
              <AdminPage>
                <AdminProperties />
              </AdminPage>
            }
          />
          <Route
            path="/admin/documents"
            element={
              <AdminPage>
                <AdminDocuments />
              </AdminPage>
            }
          />
          <Route
            path="/admin/analyses"
            element={
              <AdminPage>
                <AdminAnalyses />
              </AdminPage>
            }
          />
          <Route
            path="/admin/findings"
            element={
              <AdminPage>
                <AdminFindings />
              </AdminPage>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <AdminPage>
                <AdminReports />
              </AdminPage>
            }
          />
          <Route
            path="/admin/system"
            element={
              <AdminPage>
                <AdminSystem />
              </AdminPage>
            }
          />
          <Route
            path="/admin/activity-logs"
            element={
              <AdminPage>
                <AdminActivityLogs />
              </AdminPage>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <AdminPage>
                <AdminSettings />
              </AdminPage>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
