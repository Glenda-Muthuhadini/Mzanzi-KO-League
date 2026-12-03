import { Route, Routes } from 'react-router-dom';
import PageLayout from './components/layout/PageLayout';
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
import Payment from './pages/Payment';
import MatchReport from './pages/MatchReport';
import NotFound from './pages/NotFound';
import AdminDashboard from './pages/admin/AdminDashboard';
import Payments from './pages/admin/Payments';
import ManageTournaments from './pages/admin/ManageTournaments';
import ManageMatches from './pages/admin/ManageMatches';
import Payouts from './pages/admin/Payouts';
export default function App() {
  return <Routes><Route element={<PageLayout />}>
    <Route index element={<Home />} /><Route path="tournaments" element={<Tournaments />} /><Route path="tournaments/:id" element={<TournamentDetails />} /><Route path="login" element={<Login />} /><Route path="register" element={<Register />} /><Route path="winners" element={<Winners />} /><Route path="rules" element={<Rules />} />
    <Route element={<ProtectedRoute />}><Route path="dashboard" element={<Dashboard />} /><Route path="payment/:id" element={<Payment />} /><Route path="matches/:id/report" element={<MatchReport />} /></Route>
    <Route element={<ProtectedRoute admin />}><Route path="admin" element={<AdminDashboard />} /><Route path="admin/payments" element={<Payments />} /><Route path="admin/tournaments" element={<ManageTournaments />} /><Route path="admin/matches" element={<ManageMatches />} /><Route path="admin/payouts" element={<Payouts />} /></Route>
    <Route path="support" element={<Support />} /><Route path="*" element={<NotFound />} />
  </Route></Routes>;
}
