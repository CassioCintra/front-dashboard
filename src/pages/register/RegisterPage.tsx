import { Link } from 'react-router';
import { AccessLayout } from '../../components/AccessLayout';
import { TextField } from '../../components/TextField';
import { AccessForm } from '../../forms/AccessForm';

export function RegisterPage() {
  return (
    <AccessLayout
      title="Criar conta"
      description="Depois é só criar um workspace ou aceitar um convite."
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
