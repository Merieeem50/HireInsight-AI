import type { ButtonHTMLAttributes } from 'react';
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger'; small?: boolean };
// Bouton réutilisable : variant="primary" (bleu), "ghost" (neutre) ou "danger" (rouge).
export default function Button({ variant = 'ghost', small, className = '', ...rest }: Props) {
  return <button className={`btn ${variant === 'ghost' ? '' : variant} ${small ? 'sm' : ''} ${className}`} {...rest} />;
}
