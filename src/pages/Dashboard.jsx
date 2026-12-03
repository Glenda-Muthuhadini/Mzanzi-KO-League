import FoundationPage from '../components/ui/FoundationPage';
import { useAuth } from '../hooks/useAuth';
export default function Dashboard() {
  const { user } = useAuth();
  return <FoundationPage title="Your player dashboard" description={`Welcome, ${user?.email || 'player'}. Your entries, verified payments, and upcoming fixtures will live here.`}><div className="detail-stats">{['Tournament entries', 'Upcoming fixtures', 'Notifications'].map(label => <div className="panel" key={label}><span>{label}</span><strong>Not connected</strong></div>)}</div></FoundationPage>;
}
