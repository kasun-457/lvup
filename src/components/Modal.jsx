import Card from "./Card.jsx";

export default function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <Card title={title} onClose={onClose}>
          {children}
        </Card>
      </div>
    </div>
  );
}
