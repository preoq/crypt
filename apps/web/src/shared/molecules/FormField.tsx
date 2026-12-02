import { useId, type InputHTMLAttributes } from 'react';
import { ErrorText } from '../atoms/ErrorText';
import { Input } from '../atoms/Input';
import { Label } from '../atoms/Label';

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

/** Molecule: an input whose label is visually hidden and shown as the placeholder, with its error underneath. */
export function FormField({ label, error, ...input }: FormFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div>
      <Label htmlFor={id} className="sr-only">
        {label}
      </Label>
      <Input
        id={id}
        placeholder={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...input}
      />
      {error && (
        <ErrorText id={errorId} className="mt-1.5">
          {error}
        </ErrorText>
      )}
    </div>
  );
}
