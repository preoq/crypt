import { useId, type InputHTMLAttributes } from 'react';
import { Input } from '../atoms/Input';
import { Label } from '../atoms/Label';

export function FormField({ label, ...input }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} {...input} />
    </div>
  );
}
