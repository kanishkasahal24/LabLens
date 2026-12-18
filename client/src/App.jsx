import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AddReportPage = lazy(() => import('./pages/AddReportPage'));
const ReportDetailPage = lazy(() => import('./pages/ReportDetailPage'));
const TrendsPage = lazy(() => import('./pages/TrendsPage'));
const ComparePage = lazy(() => import('./pages/ComparePage'));
const BiomarkerGuidePage = lazy(() => import('./pages/BiomarkerGuidePage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const HealthAdvisoryPage = lazy(() => import('./pages/HealthAdvisoryPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// Doctor Pages
const DoctorDashboardPage = lazy(() => import('./pages/DoctorDashboardPage'));
const DoctorRequestsPage = lazy(() => import('./pages/DoctorRequestsPage'));
const DoctorPatientDetailPage = lazy(() => import('./pages/DoctorPatientDetailPage'));

const PageFallback = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: 'var(--text-muted)' }}>
    Loading...
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Suspense fallback={<PageFallback />}>
              <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Onboarding Route (both Patient and Doctor) */}
              <Route
                path="/onboarding"
                element={
                  <ProtectedRoute>
                    <OnboardingPage />
                  </ProtectedRoute>
                }
              />

              {/* Shared Profile Route */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Protected Patient Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute roles={['patient']}>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/add-report"
                element={
                  <ProtectedRoute roles={['patient']}>
                    <AddReportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trends"
                element={
                  <ProtectedRoute roles={['patient']}>
                    <TrendsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/compare"
                element={
                  <ProtectedRoute roles={['patient']}>
                    <ComparePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/advisory"
                element={
                  <ProtectedRoute roles={['patient']}>
                    <HealthAdvisoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/guide"
                element={
                  <ProtectedRoute>
                    <BiomarkerGuidePage />
                  </ProtectedRoute>
                }
              />

              {/* Report Detail View (Accessible by Patient owner OR Doctor with active link) */}
              <Route
                path="/reports/:id"
                element={
                  <ProtectedRoute>
                    <ReportDetailPage />
                  </ProtectedRoute>
                }
              />

              {/* Protected Doctor Routes */}
              <Route
                path="/doctor"
                element={
                  <ProtectedRoute roles={['doctor']}>
                    <DoctorDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor/requests"
                element={
                  <ProtectedRoute roles={['doctor']}>
                    <DoctorRequestsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor/patients/:id"
                element={
                  <ProtectedRoute roles={['doctor']}>
                    <DoctorPatientDetailPage />
                  </ProtectedRoute>
                }
              />

              {/* Fallback Catch-all 404 Route */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            </Suspense>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
