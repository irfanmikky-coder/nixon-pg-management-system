import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  DoorClosed,
  BedDouble,
  Users,
  ClipboardList,
  KeyRound,
  IndianRupee,
  CreditCard,
  Receipt,
  Wrench,
  BarChart3,
  Settings,
  History,
  UserCircle,
  Search,
} from 'lucide-react';

import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './routes/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import PortalLayout from './layouts/PortalLayout';

// Public Pages
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import FacilitiesPage from './pages/public/FacilitiesPage';
import RoomsPreviewPage from './pages/public/RoomsPreviewPage';
import RoomDetailPage from './pages/public/RoomDetailPage';
import ContactPage from './pages/public/ContactPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import CustomerBookingsPage from './pages/customer/CustomerBookingsPage';
import CustomerHistoryPage from './pages/customer/CustomerHistoryPage';
import CustomerProfilePage from './pages/customer/CustomerProfilePage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import FloorManagementPage from './pages/admin/FloorManagementPage';
import RoomManagementPage from './pages/admin/RoomManagementPage';
import BedManagementPage from './pages/admin/BedManagementPage';
import StudentManagementPage from './pages/admin/StudentManagementPage';
import BookingRequestsPage from './pages/admin/BookingRequestsPage';
import AllocationManagementPage from './pages/admin/AllocationManagementPage';
import RentManagementPage from './pages/admin/RentManagementPage';
import PaymentManagementPage from './pages/admin/PaymentManagementPage';
import ExpenseManagementPage from './pages/admin/ExpenseManagementPage';
import MaintenanceManagementPage from './pages/admin/MaintenanceManagementPage';
import ReportsPage from './pages/admin/ReportsPage';
import SettingsPage from './pages/admin/SettingsPage';

const CUSTOMER_NAV = [
  { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/customer/rooms', label: 'Browse Rooms', icon: Search },
  { to: '/customer/bookings', label: 'My Requests', icon: ClipboardList },
  { to: '/customer/history', label: 'Stay & Rent History', icon: History },
  { to: '/customer/profile', label: 'My Profile', icon: UserCircle },
];

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/floors', label: 'Floors', icon: Building2 },
  { to: '/admin/rooms', label: 'Rooms', icon: DoorClosed },
  { to: '/admin/beds', label: 'Beds', icon: BedDouble },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/bookings', label: 'Booking Requests', icon: ClipboardList },
  { to: '/admin/allocations', label: 'Bed Allocations', icon: KeyRound },
  { to: '/admin/rent', label: 'Rent Records', icon: IndianRupee },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/expenses', label: 'Expenses', icon: Receipt },
  { to: '/admin/maintenance', label: 'Maintenance', icon: Wrench },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const App = () => (
  <BrowserRouter>
    <ToastProvider>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/facilities" element={<FacilitiesPage />} />
            <Route path="/rooms" element={<RoomsPreviewPage />} />
            <Route path="/rooms/:id" element={<RoomDetailPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Customer Protected Portal */}
          <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
            <Route
              path="/customer"
              element={<PortalLayout title="Customer Portal" navItems={CUSTOMER_NAV} />}
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<CustomerDashboard />} />
              <Route
                path="rooms"
                element={
                  <RoomsPreviewPage
                    detailBasePath="/customer/rooms"
                    title="Browse Nixon PG Rooms"
                  />
                }
              />
              <Route path="rooms/:id" element={<RoomDetailPage />} />
              <Route path="bookings" element={<CustomerBookingsPage />} />
              <Route path="history" element={<CustomerHistoryPage />} />
              <Route path="profile" element={<CustomerProfilePage />} />
            </Route>
          </Route>

          {/* Admin Protected Portal */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route
              path="/admin"
              element={<PortalLayout title="Nixon PG Admin" navItems={ADMIN_NAV} />}
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="floors" element={<FloorManagementPage />} />
              <Route path="rooms" element={<RoomManagementPage />} />
              <Route path="beds" element={<BedManagementPage />} />
              <Route path="students" element={<StudentManagementPage />} />
              <Route path="bookings" element={<BookingRequestsPage />} />
              <Route path="allocations" element={<AllocationManagementPage />} />
              <Route path="rent" element={<RentManagementPage />} />
              <Route path="payments" element={<PaymentManagementPage />} />
              <Route path="expenses" element={<ExpenseManagementPage />} />
              <Route path="maintenance" element={<MaintenanceManagementPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  </BrowserRouter>
);

export default App;
