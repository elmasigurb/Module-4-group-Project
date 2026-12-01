import { useEffect, useState } from 'react';
import { Route, Routes, Navigate } from 'react-router';
import { getCurrentUser, onAuthChange } from './api';
import Auth from './components/Auth';
import AppLayout from './components/layout/AppLayout';
import Home from './pages/Home';
import ScanReceipt from './pages/ScanReceipt';
import ReviewReceipt from './pages/ReviewReceipt';
import Receipts from './pages/Receipts';
import ReceiptDetail from './pages/ReceiptDetail';
import EditReceipt from './pages/EditReceipt';
import ReceiptPaperView from './pages/ReceiptPaperView';
import CategoryDetail from './pages/CategoryDetail';
import Reminders from './pages/Reminders';
import Profile from './pages/Profile';

export default function App() {
  const [session, setSession] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then((user) => {
        setSession(!!user);
      })
      .catch(() => setSession(false))
      .finally(() => setLoading(false));

    // Show the sign-in screen again when the user signs out (or the session expires)
    return onAuthChange(setSession);
  }, []);

  if (loading) {
    return (
      <div
        style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}
      >
        Hleður...
      </div>
    );
  }

  if (!session) {
    return <Auth onLoginSuccess={() => setSession(true)} />;
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Home />} />
        <Route path="scan" element={<ScanReceipt />} />
        <Route path="scan/review" element={<ReviewReceipt />} />
        <Route path="receipts" element={<Receipts />} />
        <Route path="receipts/:id" element={<ReceiptDetail />} />
        <Route path="receipts/:id/edit" element={<EditReceipt />} />
        <Route path="categories/:id" element={<CategoryDetail />} />
        <Route path="reminders" element={<Reminders />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="receipts/:id/paper" element={<ReceiptPaperView />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
