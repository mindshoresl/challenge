import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from '@/pages/login/ui/LoginPage';
import { SignupPage } from '@/pages/signup/ui/SignupPage';
import { SearchPage } from '@/pages/search/ui/SearchPage';
import { NotFoundPage } from '@/pages/not-found/ui/NotFoundPage';
import { PublicRoute } from '@/shared/ui/public-route';
import { ProtectedRoute } from '@/shared/ui/protected-route';
import { TopBar } from '@/shared/ui/top-bar';
import { ErrorBoundary } from '@/shared/ui/error-boundary';

export function App() {
  return (
    <BrowserRouter>
      <div className="min-h-svh flex flex-col">
        <TopBar />
        <main className="flex-1">
          <ErrorBoundary>
            <Routes>
              <Route
                path="/"
                element={
                  <PublicRoute>
                    <LoginPage />
                  </PublicRoute>
                }
              />
              <Route
                path="/signup"
                element={
                  <PublicRoute>
                    <SignupPage />
                  </PublicRoute>
                }
              />
              <Route
                path="/search"
                element={
                  <ProtectedRoute>
                    <SearchPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/404" element={<NotFoundPage />} />
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
          </ErrorBoundary>
        </main>
      </div>
    </BrowserRouter>
  );
}
