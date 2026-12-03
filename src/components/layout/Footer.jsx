import { Link } from 'react-router-dom';
export default function Footer() {
  return <footer className="site-footer"><div className="container footer-content"><div><Link to="/" className="footer-brand">MZANZI <span className="lime">KO</span> LEAGUE</Link><p>Built for the game. Made for Mzansi.</p></div><nav aria-label="Footer navigation"><Link to="/tournaments">Tournaments</Link><Link to="/rules">League rules</Link><Link to="/winners">Hall of champions</Link></nav></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Mzanzi KO League</span><span>Enter. Compete. Conquer.</span></div></footer>;
}
