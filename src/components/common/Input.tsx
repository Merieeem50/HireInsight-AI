import type { ReactNode } from 'react';
type Props = { label: string; error?: string; as?: 'input' | 'textarea' | 'select'; children?: ReactNode } & Record<string, any>;
// Champ de formulaire avec libellé et message d'erreur. as="textarea" ou as="select" pour changer le type.
export default function Input({ label, error, as = 'input', children, ...rest }: Props) {
  const Tag: any = as;
  return (
    <div className="field">
      <label>{label}</label>
      <Tag {...rest}>{children}</Tag>
      {error && <div className="err">{error}</div>}
    </div>
  );
}
