import { AuthForm } from '../organisms/AuthForm';
import { AuthTemplate } from '../templates/AuthTemplate';

export function LoginPage() {
  return (
    <AuthTemplate>
      <AuthForm />
    </AuthTemplate>
  );
}
