import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { api, getToken, setExpiryHandler, setToken } from './api.js';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import { DataState } from './components/ui.jsx';
import Catalog from './pages/Catalog.jsx';
import ServicePage from './pages/ServicePage.jsx';
import Checkout from './pages/Checkout.jsx';
import AuthPage, { RegistrationChoice } from './pages/AuthPage.jsx';
import PartnerMembers from './pages/PartnerMembers.jsx';
import ClientOrders from './pages/ClientOrders.jsx';
import PartnerOrders from './pages/PartnerOrders.jsx';
import PartnerProfile from './pages/PartnerProfile.jsx';
import PartnerServices from './pages/PartnerServices.jsx';
import AdminCompanies from './pages/AdminCompanies.jsx';
import AdminContent from './pages/AdminContent.jsx';

const home = {
  client: '/orders',
  company: '/company/orders',
  admin: '/admin/companies',
};

function newSession(token) {
  return { token, user: null, error: '', loading: Boolean(token) };
}

function RequireRole({ role, session, retry, children }) {
  const location = useLocation();

  if (session.loading || session.error) {
    return <DataState result={{ ...session, reload: retry }} />;
  }
  if (!session.user) {
    return <Navigate to="/login" replace state={{ next: location.pathname + location.search, role }} />;
  }
  if (session.user.role !== role) {
    return (
      <div className="access-message">
        <h2>Этот раздел недоступен для вашего аккаунта</h2>
        <Link className="btn btn-primary" to={home[session.user.role]}>
          Мой кабинет
        </Link>
      </div>
    );
  }
  return children;
}

export default function App() {
  const [session, setSession] = useState(() => newSession(getToken()));
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    function syncSession() {
      const token = getToken();
      setSession((current) => (current.token === token ? current : newSession(token)));
    }

    function onStorage(event) {
      if (event.storageArea === localStorage) syncSession();
    }

    setExpiryHandler(syncSession);
    window.addEventListener('storage', onStorage);
    return () => {
      setExpiryHandler(() => {});
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    if (!session.token || !session.loading) return;
    const controller = new AbortController();
    const token = session.token;
    api
      .me(controller.signal)
      .then((user) => {
        if (!controller.signal.aborted) {
          setSession((current) =>
            current.token === token ? { token, user, error: '', loading: false } : current,
          );
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setSession((current) =>
            current.token === token
              ? { token, user: null, error: error.message, loading: false }
              : current,
          );
        }
      });
    return () => controller.abort();
  }, [session.token, session.loading]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  function signedIn({ accessToken, user }, mode) {
    setToken(accessToken);
    setSession({ token: accessToken, user, error: '', loading: false });
    if (location.state?.role === user.role) {
      navigate(location.state.next, { replace: true });
    } else {
      const path = mode === 'register' && user.role === 'company' ? '/company/profile' : home[user.role];
      navigate(path, { replace: true });
    }
  }

  function logout() {
    setToken(null);
    setSession(newSession(null));
    navigate('/', { replace: true });
  }

  function guard(role, screen) {
    return (
      <RequireRole role={role} session={session} retry={() => setSession(newSession(getToken()))}>
        {screen}
      </RequireRole>
    );
  }

  return (
    <>
      <Header user={session.user} logout={logout} />
      <main className="main-wrap">
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/services/:id" element={<ServicePage />} />
          <Route path="/services/:id/order" element={guard('client', <Checkout />)} />
          <Route
            path="/login"
            element={
              session.user ? (
                <Navigate to={home[session.user.role]} replace />
              ) : (
                <AuthPage key="login" mode="login" onSuccess={signedIn} />
              )
            }
          />
          <Route
            path="/register"
            element={
              session.user ? (
                <Navigate to={home[session.user.role]} replace />
              ) : (
                <RegistrationChoice />
              )
            }
          />
          <Route path="/register/client" element={session.user ? <Navigate to={home[session.user.role]} replace /> : <AuthPage key="client" mode="register" accountType="client" onSuccess={signedIn} />} />
          <Route path="/register/company" element={session.user ? <Navigate to={home[session.user.role]} replace /> : <AuthPage key="company" mode="register" accountType="company" onSuccess={signedIn} />} />
          <Route path="/orders" element={guard('client', <ClientOrders />)} />
          <Route path="/company/orders" element={guard('company', <PartnerOrders />)} />
          <Route path="/company/services" element={guard('company', <PartnerServices />)} />
          <Route path="/company/profile" element={guard('company', <PartnerProfile isOwner={session.user?.isCompanyOwner} />)} />
          <Route path="/company/members" element={guard('company', session.user?.isCompanyOwner ? <PartnerMembers /> : <Navigate to="/company/orders" replace />)} />
          <Route path="/admin/companies" element={guard('admin', <AdminCompanies />)} />
          <Route path="/admin/content" element={guard('admin', <AdminContent />)} />
          <Route
            path="*"
            element={
              <div className="access-message">
                <h2>Страница не найдена</h2>
                <Link className="btn btn-primary" to="/">
                  Вернуться в каталог
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer cabinetPath={home[session.user?.role]} />
    </>
  );
}
