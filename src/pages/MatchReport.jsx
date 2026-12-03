import { useParams } from 'react-router-dom';
import FoundationPage from '../components/ui/FoundationPage';
import { MATCH_NOTICE } from '../features/matches/reportRules';
export default function MatchReport() {
  const { id } = useParams();
  return <FoundationPage title="Submit a match result" description={MATCH_NOTICE}><p className="small muted">Match reference: {id}</p></FoundationPage>;
}
