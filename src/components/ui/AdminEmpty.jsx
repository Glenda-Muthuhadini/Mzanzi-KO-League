export default function AdminEmpty({ icon: Icon, title, children }) {
  return (
    <div className="admin-empty">
      <span aria-hidden="true">
        <Icon size={25} />
      </span>
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
