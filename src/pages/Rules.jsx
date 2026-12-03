export default function Rules() {
  const rules = [
    ['Entry and eligibility', 'Create an account before requesting entry. The standard format is 20 confirmed players, a R20 entry fee, and a R300 first-place prize. Each live tournament must publish its dates, platform, eligibility criteria, and final rules before registration.'],
    ['Payments and confirmation', 'Payments will be manually checked against the actual bank account by an administrator. Uploading proof does not confirm a place. Only approved entries count toward tournament capacity. Payment submissions are unavailable in this preview.'],
    ['Fair play', 'Respect opponents. Cheating, impersonation, harassment, and manipulated evidence are prohibited. Tournament-specific connection, disconnect, tie-break, and scheduling rules must be published before competition.'],
    ['Results and disputes', 'Both opponents will report independently with supporting evidence. Results must agree before automatic confirmation. Conflicts go to administrator review; players cannot approve their own disputed results.'],
    ['Prizes', 'Winner payouts will be processed manually after the final result is verified. An administrator will record the payout. No payouts or prizes are being offered by the demo tournaments.'],
  ];
  return <section className="container page-section narrow"><p className="eyebrow">RESPECT THE GAME</p><h1>League rules<span className="lime">.</span></h1><p className="page-intro">Foundation guidelines. Final competition rules will be published with each live tournament.</p>{rules.map(([title, text], index) => <article className="rule panel" key={title}><span className="eyebrow">0{index + 1}</span><h2>{title}</h2><p>{text}</p></article>)}</section>;
}
