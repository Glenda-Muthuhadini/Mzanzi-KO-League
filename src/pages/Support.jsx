import { useLeague } from '../contexts/League';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';

export default function Support() {
  const {
    settings: { phone, faq },
  } = useLeague();
  return (
    <section className="container page-section narrow">
      <header className="ko-banner">
        <p className="eyebrow">WE'RE IN YOUR CORNER</p>
        <h1>
          League support<span className="lime">.</span>
        </h1>
        <p className="page-intro">A few things to know before you step onto the pitch.</p>
      </header>
      <div className="support-questions">
        <details>
          <summary>How do I recover my account?</summary>
          <p>
            <Link to="/forgot-password">Request a password reset</Link> using your registered email
            address.
          </p>
        </details>
        {faq.map(([title, body], i) => (
          <details key={i}>
            <summary>{title}</summary>
            <p>{body}</p>
          </details>
        ))}
      </div>
      <aside className="notice">
        <MessageCircle size={22} aria-hidden="true" />
        <p>
          {/^[1-9]\d{7,14}$/.test(phone) ? (
            <a className="lime" href={'https://wa.me/' + phone}>
              Contact support on WhatsApp
            </a>
          ) : (
            'For match issues, raise a dispute from your dashboard.'
          )}{' '}
          Include the tournament name and match round. Never send passwords or banking details.
        </p>
      </aside>
    </section>
  );
}
