import ConfirmEmail from './pages/ConfirmEmail';
import AuthForm from './features/auth/AuthForm';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import PageLayout from './components/layout/PageLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './features/auth/ProtectedRoute';
import Home from './pages/Home';
import Tournaments from './pages/Tournaments';
import TournamentDetails from './pages/TournamentDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import Winners from './pages/Winners';
import Rules from './pages/Rules';
import Support from './pages/Support';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Payment from './pages/Payment';
import MatchReport from './pages/MatchReport';
import NotFound from './pages/NotFound';
import AdminDashboard from './pages/admin/AdminDashboard';
import LeagueSettings from './pages/admin/LeagueSettings';
import Payments from './pages/admin/Payments';
import ManageTournaments from './pages/admin/ManageTournaments';
import ManageRules from './pages/admin/ManageRules';
import ManageMatches from './pages/admin/ManageMatches';
import Payouts from './pages/admin/Payouts';
export default function App() {
  const { user, dashboard } = useAuth();
  return (
    <Routes>
      <Route element={user ? <DashboardLayout /> : <PageLayout />}>
        <Route path="forgot-password" element={<AuthForm key="forgot" mode="forgot" />} />
        <Route path="reset-password" element={<AuthForm key="reset" mode="reset" />} />
        <Route path="confirm-email" element={<ConfirmEmail />} />
        <Route index element={user ? <Navigate to={dashboard} replace /> : <Home />} />
        <Route path="tournaments" element={<Tournaments />} />
        <Route path="tournaments/:id" element={<TournamentDetails />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="winners" element={<Winners />} />
        <Route path="rules" element={<Rules />} />
        <Route path="support" element={<Support />} />
        <Route path="*" element={<NotFound />} />
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<Dashboard defaultLanding />} />
          <Route path="dashboard/player" element={<Dashboard />} />
          <Route path="dashboard/matches" element={<Dashboard view="matches" />} />
          <Route path="dashboard/entries" element={<Dashboard view="entries" />} />
          <Route path="dashboard/profile" element={<Profile key="player" />} />
          <Route path="payment/:id" element={<Payment />} />
          <Route path="matches/:id/report" element={<MatchReport />} />
        </Route>
        <Route element={<ProtectedRoute admin />}>
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="admin/support" element={<LeagueSettings />} />
          <Route path="admin/profile" element={<Profile key="admin" admin />} />
          <Route path="admin/payments" element={<Payments />} />
          <Route path="admin/tournaments" element={<ManageTournaments />} />
          <Route path="admin/rules" element={<ManageRules />} />
          <Route path="admin/matches" element={<ManageMatches />} />
          <Route path="admin/payouts" element={<Payouts />} />
        </Route>
      </Route>
    </Routes>
  );
}
