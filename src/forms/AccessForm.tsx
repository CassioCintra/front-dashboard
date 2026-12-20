import type { ReactNode } from 'react';
import { Form, useActionData, useNavigation } from 'react-router';
import { Button } from '../components/Button';
import styles from './AccessForm.module.css';
import type { Refusal } from './refusal';

interface Props {
  submit: string;
  submitting: string;
  danger?: boolean;
  children?: ReactNode;
}

export function AccessForm({ submit, submitting, danger, children }: Props) {
  const refusal = useActionData<Refusal>();
  const busy = useNavigation().state !== 'idle';
  return (
    <Form method="post" className={styles.form}>
      {children}
      {refusal && !busy && (
        <p role="alert" className={styles.refusal}>
          {refusal.message}
        </p>
      )}
      <Button variant={danger ? 'danger' : 'primary'} disabled={busy}>
        {busy ? submitting : submit}
      </Button>
    </Form>
  );
}
