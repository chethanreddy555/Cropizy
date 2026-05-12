import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc }               from 'firebase/firestore';
import { auth, db }                  from './firebase/adminConfig';

import Sidebar      from './components/Sidebar';
import Login        from './pages/Login';
import Dashboard    from './pages/Dashboard';
import Users        from './pages/Users';
import Listings     from './pages/Listings';
import Orders       from './pages/Orders';
import Disputes     from './pages/Disputes';
import MandiPrices  from './pages/MandiPrices';
import ExportDocs   from './pages/ExportDocs';
import Payouts      from './pages/Payouts';
import Transporters from './pages/Transporters';

// ── Layout ──────────────────────────────────────────────────────────────────

function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

// ── Auth Guard ───────────────────────────────────────────────────────────────
// Checks TWO things:
//   1. Firebase Auth — is the user signed in?
//   2. adminUsers/{uid} Firestore doc — does this user have admin role?
//
// If either check fails → sign out and redirect to /login.
// This prevents any regular app user from accessing the admin panel
// even if they know the URL.

function RequireAdmin({ user, isAdmin, loading }) {
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-4xl mb-4">🌱</p>
          <p className="text-gray-500 text-sm">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

// ── Unauthorized screen ──────────────────────────────────────────────────────

function Unauthorized() {
  const handleSignOut = () => signOut(auth);
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <p className="text-5xl mb-4">🚫</p>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Access Denied</h2>
        <p className="text-gray-500 text-sm mb-6">
          Your account does not have admin privileges.
        </p>
        <button
          onClick={handleSignOut}
          className="bg-red-500 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-red-600"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}

// ── Root App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [user,    setUser]    = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      // ── Step 2: verify adminUsers/{uid} exists in Firestore ────────────
      try {
        const adminDoc = await getDoc(doc(db, 'adminUsers', firebaseUser.uid));
        if (adminDoc.exists() && adminDoc.data()?.role === 'admin') {
          setUser(firebaseUser);
          setIsAdmin(true);
        } else {
          // Signed in to Firebase but not in adminUsers — kick them out
          console.warn('[Admin] User is authenticated but not an admin:', firebaseUser.uid);
          await signOut(auth);
          setUser(null);
          setIsAdmin(false);
        }
      } catch (err) {
        console.error('[Admin] adminUsers check failed:', err.message);
        await signOut(auth);
        setUser(null);
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    });

    return unsub;
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route
          path="/login"
          element={
            loading ? null : (user && isAdmin)
              ? <Navigate to="/" replace />
              : <Login />
          }
        />

        {/* Unauthorized — shown when signed in but not admin */}
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Protected — requires Firebase Auth + adminUsers doc */}
        <Route element={<RequireAdmin user={user} isAdmin={isAdmin} loading={loading} />}>
          <Route element={<AdminLayout />}>
            <Route path="/"             element={<Dashboard />} />
            <Route path="/users"        element={<Users />} />
            <Route path="/listings"     element={<Listings />} />
            <Route path="/orders"       element={<Orders />} />
            <Route path="/disputes"     element={<Disputes />} />
            <Route path="/mandi"        element={<MandiPrices />} />
            <Route path="/exports"      element={<ExportDocs />} />
            <Route path="/payouts"      element={<Payouts />} />
            <Route path="/transporters" element={<Transporters />} />
            <Route path="*"             element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
