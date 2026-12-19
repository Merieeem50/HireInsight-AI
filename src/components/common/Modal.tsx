import type { ReactNode } from 'react';
// Fenêtre modale. Se ferme en cliquant en dehors.
export default function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal"><h1 style={{ marginBottom: 10 }}>{title}</h1>{children}</div>
    </div>
  );
}
