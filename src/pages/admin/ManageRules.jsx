import { useState } from 'react';
import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import AdminEmpty from '../../components/ui/AdminEmpty';
import { useLeague } from '../../contexts/League';
import LeaguePage from '../../components/ui/LeaguePage';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';

export default function ManageRules() {
  const { settings, commit } = useLeague();
  const [editor, setEditor] = useState(null);
  const { rules, terms } = settings;
  function open(mode, index) {
    setEditor({ mode, index, original: mode === 'terms' ? terms : rules[index] });
  }
  function save(fields) {
    const { mode, index, original } = editor;
    if (mode === 'terms') {
      if (terms !== original)
        throw Error('The terms have changed. Close the form and reopen it to review them.');
      if (!fields.terms.trim()) throw Error('Enter the tournament terms.');
      return commit('settings', { ...settings, terms: fields.terms.trim() });
    }
    const next = [...rules];
    if (mode !== 'add' && JSON.stringify(original) !== JSON.stringify(rules[index])) {
      throw Error('This rule has changed. Close the form and review the current rule.');
    }
    if (mode === 'remove') {
      next.splice(index, 1);
    } else {
      const item = [fields.title.trim(), fields.body.trim()];
      if (!item[0] || !item[1]) throw Error('Enter both a title and a rule.');
      if (mode === 'add') next.push(item);
      else next[index] = item;
    }
    if (next.length < 1 || next.length > 30) throw Error('Keep between 1 and 30 league rules.');
    return commit('settings', { ...settings, rules: next });
  }
  const titles = {
    add: 'Add rule',
    edit: 'Edit rule',
    terms: 'Edit tournament terms',
    remove: 'Remove rule',
  };
  return (
    <LeaguePage admin title="League rules">
      <div className="manage-toolbar">
        <h2>
          Published rules <span>{rules.length}</span>
        </h2>
        <div className="ko-buttons">
          <Button variant="secondary" to="/rules">
            View public rules
          </Button>
          <Button aria-haspopup="dialog" disabled={rules.length >= 30} onClick={() => open('add')}>
            <Plus size={17} />
            Add rule
          </Button>
        </div>
      </div>
      {!rules.length ? (
        <AdminEmpty icon={BookOpen} title="No league rules yet">
          Add a rule to publish it on the league rules page.
        </AdminEmpty>
      ) : (
        <table className="manage-table rules-table" aria-label="Published league rules">
          <thead>
            <tr>
              <th>Title</th>
              <th>Rule</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rules.map(([title, body], index) => (
              <tr key={index}>
                <th scope="row">{title}</th>
                <td className="rule-body">{body}</td>
                <td>
                  <div className="ko-buttons">
                    <Button
                      variant="secondary"
                      aria-haspopup="dialog"
                      onClick={() => open('edit', index)}
                    >
                      <Pencil size={15} />
                      Edit
                    </Button>
                    <Button
                      variant="secondary"
                      aria-label={'Remove ' + title}
                      disabled={rules.length === 1}
                      onClick={() => open('remove', index)}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {rules.length >= 30 && <p>All 30 rules are in use. Remove one to add another.</p>}
      <section className="panel manage-terms">
        <div className="manage-toolbar">
          <h2>Tournament terms and conditions</h2>
          <Button variant="secondary" aria-haspopup="dialog" onClick={() => open('terms')}>
            <Pencil size={15} />
            Edit terms
          </Button>
        </div>
        <p className="rule-body">{terms}</p>
      </section>
      {editor && (
        <Modal
          title={titles[editor.mode]}
          onClose={() => setEditor(null)}
          onSubmit={save}
          submitLabel={
            editor.mode === 'remove'
              ? 'Remove rule'
              : editor.mode === 'add'
              ? 'Publish rule'
              : 'Save changes'
          }
        >
          {editor.mode === 'terms' ? (
            <>
              <label>
                Terms (one per line)
                <textarea
                  required
                  rows="8"
                  maxLength={4000}
                  name="terms"
                  defaultValue={editor.original}
                />
              </label>
              <p>Changes apply to new entries across all tournaments.</p>
            </>
          ) : editor.mode === 'remove' ? (
            <p>Remove “{editor.original[0]}” from the public league rules?</p>
          ) : (
            <>
              <label>
                Title
                <input name="title" required maxLength={120} defaultValue={editor.original?.[0]} />
              </label>
              <label>
                Rule
                <textarea
                  name="body"
                  required
                  maxLength={3000}
                  rows="6"
                  defaultValue={editor.original?.[1]}
                />
              </label>
            </>
          )}
        </Modal>
      )}
    </LeaguePage>
  );
}
