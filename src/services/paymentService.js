import { supabase } from '../lib/supabase';
const bucket = () => supabase.storage.from('payment-proofs');
export async function uploadProof(uid, ref, file) {
  const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'application/pdf': 'pdf' }[file.type];
  if (!ext || !file.size || file.size > 5242880) throw Error('Choose a JPG, PNG or PDF up to 5 MB.');
  const path = uid + '/' + ref + '/' + crypto.randomUUID() + '.' + ext;
  const { error } = await bucket().upload(path, file);
  if (error) throw error;
  return path;
}
export async function downloadProof(path) {
  const { data, error } = await bucket().download(path);
  if (error) return alert(error.message);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(data);
  a.download = path.split('/').pop();
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
