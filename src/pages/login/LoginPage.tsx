import { Form, useActionData, useNavigation } from 'react-router';
import { AccessLayout } from '../../components/AccessLayout';
import { Button } from '../../components/Button';
import { TextField } from '../../components/TextField';
import { UsersIcon } from '../../components/UsersIcon';
import type { LoginRefusal } from './login.route';
import styles from './LoginPage.module.css';

export function LoginPage() {
  const refusal = useActionData<LoginRefusal>();
  const submitting = useNavigation().state !== 'idle';
  return (
    <AccessLayout
      title="Entrar no Switchboard"
      description="Use sua conta corporativa para acessar seus workspaces."
    >
      <Form method="post" className={styles.form}>
        <TextField
          label="Nome de usuário"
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
        {refusal && !submitting && (
          <p role="alert" className={styles.refusal}>
            {refusal.message}
          </p>
        )}
        <Button disabled={submitting}>
          {submitting ? 'Entrando…' : 'Entrar'}
        </Button>
      </Form>
      <p className={styles.note}>
        <UsersIcon />
        Sessão protegida: expira após 30 min sem uso.
      </p>
    </AccessLayout>
  );
}
