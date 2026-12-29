import { BrowserRouter, Route, Routes } from 'react-router';
import { Layout } from './components/Layout.jsx';
import { RedirectHome, RequireAdmin, RequireUser } from './components/RouteGuards.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { AdminCategoriesPage } from './pages/AdminCategoriesPage.jsx';
import { AdminEventsPage } from './pages/AdminEventsPage.jsx';
import { CreateEventPage } from './pages/CreateEventPage.jsx';
import { EventListPage } from './pages/EventListPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireUser />}>
            <Route element={<Layout />}>
              <Route path="/events" element={<EventListPage />} />
              <Route path="/events/new" element={<CreateEventPage />} />
              <Route element={<RequireAdmin />}>
                <Route path="/admin/events" element={<AdminEventsPage />} />
                <Route path="/admin/categories" element={<AdminCategoriesPage />} />
              </Route>
              {/* "/" and unknown addresses open the start page of the user's role. */}
              <Route path="*" element={<RedirectHome />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
