import Button from '../components/ui/Button';
export default function NotFound() {
  return (
    <section className="container page-section empty-state">
      <p className="eyebrow">404 / OUT OF PLAY</p>
      <h1>This page missed the target.</h1>
      <p>The page or tournament you're looking for could not be found.</p>
      <Button to="/">Back to home</Button>
    </section>
  );
}
