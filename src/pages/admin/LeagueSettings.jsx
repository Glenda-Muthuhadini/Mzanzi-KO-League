import { useState } from 'react';
import { useLeague } from '../../contexts/League';
import Button from '../../components/ui/Button';
import { Pencil } from 'lucide-react';
import LeaguePage from '../../components/ui/LeaguePage';

export default function LeagueSettings() {
  return (
    <LeaguePage admin title="Support settings">
      <SupportSettings />
    </LeaguePage>
  );
}

function SupportSettings() {
  const { settings, commit } = useLeague();
  const [draft, setDraft] = useState(null);
  const [saved, setSaved] = useState(false);
  const { phone, faq } = draft || settings;
  function change(patch) {
    setDraft({ phone, faq, ...patch });
    setSaved(false);
  }
  function field(i, j, value) {
    const items = structuredClone(faq);
    items[i][j] = value;
    change({ faq: items });
  }
  async function save(e) {
    e.preventDefault();
    if (await commit('settings', { ...settings, ...draft })) {
      setSaved(true);
      setDraft(null);
    }
  }
  if (!draft)
    return (
      <section className="panel admin-support">
        <div className="manage-toolbar">
          <h2>Contact and frequently asked questions</h2>
          <Button variant="secondary" onClick={() => change({})}>
            <Pencil size={15} /> Edit support
          </Button>
        </div>
        <p>Public WhatsApp · {phone ? '+' + phone : 'Not set'}</p>
        <details>
          <summary>Support questions ({faq.length})</summary>
          <dl className="admin-info">
            {faq.map(([question, answer], i) => (
              <div key={i}>
                <dt>{question}</dt>
                <dd>{answer}</dd>
              </div>
            ))}
          </dl>
        </details>
        {saved && (
          <span className="lime" role="status">
            Support settings updated
          </span>
        )}
      </section>
    );
  return (
    <section className="panel">
      <h2>Edit support settings</h2>
      <form onSubmit={save}>
        <label>
          Public WhatsApp number with country code (optional)
          <input
            value={phone || ''}
            pattern="[1-9][0-9]{7,14}"
            onChange={(e) => change({ phone: e.target.value })}
          />
        </label>
        <section>
          <h2>Support questions</h2>
          {faq.map(([title, body], i) => (
            <fieldset key={i}>
              <label>
                Question
                <input
                  required
                  maxLength="120"
                  value={title}
                  onChange={(e) => field(i, 0, e.target.value)}
                />
              </label>
              <label>
                Answer
                <textarea
                  rows="3"
                  required
                  maxLength="3000"
                  value={body}
                  onChange={(e) => field(i, 1, e.target.value)}
                />
              </label>
              <Button
                variant="secondary"
                disabled={faq.length === 1}
                onClick={() => change({ faq: faq.filter((_, n) => n !== i) })}
              >
                Remove
              </Button>
            </fieldset>
          ))}
          <Button
            variant="secondary"
            disabled={faq.length >= 30}
            onClick={() => change({ faq: [...faq, ['', '']] })}
          >
            Add item
          </Button>
        </section>
        <div className="ko-buttons">
          <Button type="submit">Publish changes</Button>
          <Button variant="secondary" onClick={() => setDraft(null)}>
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}
