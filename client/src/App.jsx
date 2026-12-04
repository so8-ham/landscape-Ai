import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/common/ProtectedRoute.jsx";
import Sidebar from "./components/common/Sidebar.jsx";
import Navbar from "./components/common/Navbar.jsx";

import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Properties from "./pages/Properties.jsx";
import AddProperty from "./pages/AddProperty.jsx";
import PropertyDetails from "./pages/PropertyDetails.jsx";
import UploadDocuments from "./pages/UploadDocuments.jsx";
import Analysis from "./pages/Analysis.jsx";
import Report from "./pages/Report.jsx";

const AppLayout = ({ children }) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F7F7F5] text-[#0F172A]">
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

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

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

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
