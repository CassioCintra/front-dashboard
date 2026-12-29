import type { ReactNode } from 'react';
import { Form, useActionData, useNavigation } from 'react-router';
import { Button, ButtonLink } from '../components/Button';
import styles from './AccessForm.module.css';
import type { Refusal } from './refusal';

interface Props {
  submit: string;
  submitting: string;
  danger?: boolean;
  cancelTo?: string;
  children?: ReactNode;
}

export function AccessForm({
  submit,
  submitting,
  danger,
  cancelTo,
  children,
}: Props) {
  const refusal = useActionData<Refusal>();
  const busy = useNavigation().state !== 'idle';
  const confirm = (
    <Button variant={danger ? 'danger' : 'primary'} disabled={busy}>
      {busy ? submitting : submit}
    </Button>
  );
  return (
    <Form method="post" className={styles.form}>
      {children}
      {refusal && !busy && (
        <p role="alert" className={styles.refusal}>
          {refusal.message}
        </p>
      )}
      {cancelTo ? (
        <div className={styles.pair}>
          <ButtonLink variant="secondary" to={cancelTo}>
            Cancelar
          </ButtonLink>
          {confirm}
        </div>
      ) : (
        confirm
      )}
    </Form>
  );
}
