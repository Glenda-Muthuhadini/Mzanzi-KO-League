import { LockKeyhole } from 'lucide-react';
import Button from './Button';
export default function FoundationPage({ eyebrow = 'PLAYER AREA', title, description, children }) {
  return <section className="container page-section"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="page-intro">{description}</p>{children}<div className="empty-state"><LockKeyhole size={30} className="lime" /><h2>Ready for the next phase.</h2><p>This page is part of the project foundation. Live operations will be enabled after the backend and access policies are reviewed.</p><Button to="/tournaments" variant="secondary">Explore tournaments</Button></div></section>;
}
