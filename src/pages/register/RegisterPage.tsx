import { Link, useLoaderData } from 'react-router';
import { AccessLayout } from '../../components/AccessLayout';
import { TextField } from '../../components/TextField';
import { AccessForm } from '../../forms/AccessForm';
import type { RegisterForm } from './register.route';

export function RegisterPage() {
  const { invitedEmail } = useLoaderData<RegisterForm>();
  return (
    <AccessLayout
      title="Criar conta"
      description={
        invitedEmail
          ? 'Crie a conta com o e-mail do convite. Depois disso, o convite é aceito.'
          : 'Depois é só criar um workspace ou aceitar um convite.'
      }
      footer={
        <>
          <span>Já tem conta?</span>
          <Link to="/login">Entrar</Link>
        </>
      }
    >
      <AccessForm submit="Criar conta" submitting="Criando…">
        <TextField
          label="Nome completo"
          name="fullName"
          autoComplete="name"
          maxLength={200}
          required
        />
        <TextField
          label="E-mail"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={100}
          required
          {...(invitedEmail && {
            defaultValue: invitedEmail,
            readOnly: true,
            hint: 'O e-mail do convite.',
          })}
        />
        <TextField
          label="Nome de usuário"
          name="username"
          hint="De 3 a 50: letras minúsculas, números, ponto, _ ou -."
          pattern="[a-z0-9][a-z0-9._\-]{2,49}"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
        <TextField
          label="Senha"
          name="password"
          hint="Pelo menos 8 caracteres."
          type="password"
          autoComplete="new-password"
          pattern=".{8,}"
          maxLength={72}
          required
        />
      </AccessForm>
    </AccessLayout>
  );
}
