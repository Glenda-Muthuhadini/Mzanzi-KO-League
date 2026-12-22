import { useState } from 'react';
import { Camera, Pencil, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useLeague } from '../contexts/League';
import LeaguePage from '../components/ui/LeaguePage';
import Button from '../components/ui/Button';

const playerFields = [
  ['name', 'Display name'],
  ['handle', 'eFootball ID'],
  ['platform', 'Gaming platform'],
  ['contact', 'WhatsApp (optional)'],
];

// Store only a square thumbnail, without the source photo's metadata.
async function thumbnail(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5242880) {
    throw Error('Choose a JPG, PNG or WebP up to 5 MB.');
  }
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 144;
    const size = Math.min(image.width, image.height);
    canvas
      .getContext('2d')
      .drawImage(image, (image.width - size) / 2, (image.height - size) / 2, size, size, 0, 0, 144, 144);
    return canvas.toDataURL('image/jpeg', 0.8);
  } finally {
    image.close();
  }
}

export default function Profile({ admin = false }) {
  const { user } = useAuth();
  const { profile, adminProfile, commit } = useLeague();
  const record = admin ? adminProfile : profile;
  const [editing, setEditing] = useState(false);
  const [photo, setPhoto] = useState();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const preview = photo === undefined ? record?.photo : photo;
  async function pickPhoto(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = '';
    setBusy(true);
    setError('');
    try {
      setPhoto(await thumbnail(file));
    } catch (err) {
      setError(err instanceof DOMException ? 'Unable to read this image.' : err.message);
    } finally {
      setBusy(false);
    }
  }
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const details = Object.fromEntries(new FormData(event.currentTarget));
    if (photo !== undefined) details.photo = photo;
    setBusy(true);
    setError('');
    setSaved(false);
    try {
      if (await commit('profile', { kind: admin ? 'admin' : 'player', details })) {
        setPhoto(undefined);
        setEditing(false);
        setSaved(true);
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <LeaguePage admin={admin} title={admin ? 'Admin profile' : 'My profile'}>
      <div className="hub-profile">
        {admin && !editing ? (
          <section className="panel">
            <div className="profile-identity">
              <div className="profile-photo">
                {record?.photo ? <img src={record.photo} alt="" /> : <UserRound size={36} />}
              </div>
              <div>
                <strong className="profile-role">
                  <ShieldCheck size={17} /> Administrator
                </strong>
                <h3>{record?.name || 'Administrator account'}</h3>
              </div>
            </div>
            <dl className="admin-info">
              <div>
                <dt>Full name</dt>
                <dd>{record?.name || 'Not set'}</dd>
              </div>
              <div>
                <dt>Email address</dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>Phone number</dt>
                <dd>{record?.phone || 'Not set'}</dd>
              </div>
            </dl>
            <div className="ko-buttons">
              <Button
                onClick={() => {
                  setEditing(true);
                  setSaved(false);
                }}
              >
                <Pencil size={16} /> Edit profile
              </Button>
              <Button to="/reset-password" variant="secondary">
                Change password
              </Button>
            </div>
            {saved && (
              <span className="lime" role="status">
                Profile saved
              </span>
            )}
          </section>
        ) : (
          <form className="panel" onSubmit={save} onChange={() => setSaved(false)}>
            <div className="profile-identity">
              <div className="profile-photo">
                {preview ? <img src={preview} alt="Profile preview" /> : <UserRound size={36} />}
              </div>
              <div>
                <strong className="profile-role">
                  {admin ? (
                    <>
                      <ShieldCheck size={17} /> Administrator
                    </>
                  ) : (
                    'Player'
                  )}
                </strong>
                <div className="ko-buttons">
                  <label className="button button-secondary photo-picker">
                    <Camera size={16} /> {preview ? 'Change photo' : 'Add photo'}
                    <input
                      type="file"
                      className="sr-only"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={busy}
                      onChange={pickPhoto}
                    />
                  </label>
                  {preview && (
                    <Button
                      variant="secondary"
                      disabled={busy}
                      onClick={() => {
                        setPhoto(null);
                        setSaved(false);
                        setError('');
                      }}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            </div>
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
            {admin ? (
              <>
                <p>Only you can see these account details.</p>
                <label>
                  Full name
                  <input
                    name="name"
                    autoComplete="name"
                    defaultValue={record?.name}
                    required
                    maxLength={100}
                    pattern=".*\S.*"
                  />
                </label>
                <label>
                  Email address
                  <input type="email" readOnly value={user.email || ''} />
                </label>
                <label>
                  Phone number (optional)
                  <input
                    name="phone"
                    autoComplete="tel"
                    type="tel"
                    defaultValue={record?.phone || ''}
                    maxLength={30}
                  />
                </label>
              </>
            ) : (
              <>
                <p>
                  Your display name appears in public brackets and results. Keep personal details out of
                  it.
                </p>
                {playerFields.map(([key, label]) => (
                  <label key={key}>
                    {label}
                    <input
                      name={key}
                      required={key !== 'contact'}
                      pattern=".*\S.*"
                      maxLength={30}
                      defaultValue={record?.[key] || ''}
                    />
                  </label>
                ))}
              </>
            )}
            <div className="ko-buttons">
              <Button type="submit" disabled={busy}>
                Save profile
              </Button>
              {admin ? (
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={() => {
                    setEditing(false);
                    setPhoto(undefined);
                    setError('');
                  }}
                >
                  Cancel
                </Button>
              ) : (
                <Button to="/reset-password" variant="secondary">
                  Change password
                </Button>
              )}
            </div>
            {saved && (
              <span className="lime" role="status">
                Profile saved
              </span>
            )}
          </form>
        )}
      </div>
    </LeaguePage>
  );
}
