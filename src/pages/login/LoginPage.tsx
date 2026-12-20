import { Link } from 'react-router';
import { AccessLayout } from '../../components/AccessLayout';
import { TextField } from '../../components/TextField';
import { UsersIcon } from '../../components/icons';
import { AccessForm } from '../../forms/AccessForm';
import styles from './LoginPage.module.css';

export function LoginPage() {
  return (
    <AccessLayout
      title="Entrar no Switchboard"
      description="Use sua conta corporativa para acessar seus workspaces."
      footer={
        <>
          <span>Ainda não tem conta?</span>
          <Link to="/register">Criar conta</Link>
        </>
      }
    >
      <AccessForm submit="Entrar" submitting="Entrando…">
        <TextField
          label="E-mail ou nome de usuário"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={255}
          required
        />
        <TextField
          label="Senha"
          name="password"
          type="password"
          autoComplete="current-password"
          maxLength={255}
          required
        />
      </AccessForm>
      <p className={styles.note}>
        <UsersIcon />
        Sessão protegida: expira após 30 min sem uso.
      </p>
    </AccessLayout>
  );
}
