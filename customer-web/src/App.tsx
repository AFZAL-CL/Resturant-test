import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import TrackOrder from './pages/TrackOrder';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import DineIn from './pages/DineIn';
import QRHandler from './pages/QRHandler';
import DriverDashboard from './pages/DriverDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import FloatingTrackButton from './components/FloatingTrackButton';
import InstallPrompt from './components/InstallPrompt';
import { useAuth } from './context/AuthContext';

function App() {
  const { isAuthenticated, user } = useAuth();
  const isDriver = user?.role === 'driver';

  useEffect(() => {
    if (isAuthenticated) {
      import('./utils/pushNotifications').then(({ registerPushNotifications }) => {
        registerPushNotifications();
      });
    }
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen bg-gray-50">
      {!isDriver && <Navbar />}
      <div className={!isDriver ? "pt-16" : ""}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu/:branchId" element={<Menu />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success/:orderId" element={<OrderSuccess />} />
          <Route path="/order/:orderId" element={<TrackOrder />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dine-in/:branchId" element={<DineIn />} />
          <Route path="/table/:tableId" element={<QRHandler />} />

          {/* Protected Routes */}
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />

          {/* Driver Route */}
          <Route path="/driver" element={
            <ProtectedRoute>
              <DriverDashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </div>
      {!isDriver && <FloatingTrackButton />}
      <InstallPrompt />
    </div>
  );
}

export default App;
