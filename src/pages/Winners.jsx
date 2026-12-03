import { Trophy } from 'lucide-react';
import Button from '../components/ui/Button';
export default function Winners() {
  return <section className="container page-section"><p className="eyebrow">THE HALL OF CHAMPIONS</p><h1>Greatness leaves a mark<span className="lime">.</span></h1><p className="page-intro">Completed tournaments and verified champions will be celebrated here.</p><div className="empty-state"><Trophy size={48} className="lime" /><h2>The first crown is still waiting.</h2><p>No completed tournaments or real winners have been published.</p><Button to="/tournaments" variant="secondary">Find your next challenge</Button></div></section>;
}
