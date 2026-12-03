import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';

export default function Support() {
  return <section className="container page-section narrow"><p className="eyebrow">WE'RE IN YOUR CORNER</p><h1>League support<span className="lime">.</span></h1><p className="page-intro">A few things to know before you step onto the pitch.</p><div className="support-questions">
    <details open><summary>Can I join a tournament yet?</summary><p>The league is in its preview stage. The listed tournaments are demo data. Tournament entry and payment submissions are not open.</p></details>
    <details><summary>How will payment verification work?</summary><p>When real entries open, an administrator will check each payment against the actual bank transaction. Uploading proof alone will not confirm your place. Do not pay for a demo tournament.</p></details>
    <details><summary>How will results and disputes work?</summary><p>Both players will report independently. Matching reports can confirm a result; conflicting reports will require administrator review. Read the <Link to="/rules">league rules</Link> for the planned process.</p></details>
  </div><aside className="notice"><MessageCircle size={22} aria-hidden="true" /><p>Official WhatsApp support details will be published before live registrations open.</p></aside></section>;
}
