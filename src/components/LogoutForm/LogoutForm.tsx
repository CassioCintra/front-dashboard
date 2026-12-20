import { Form } from 'react-router';
import styles from './LogoutForm.module.css';

export function LogoutForm() {
  return (
    <Form method="post" action="/logout">
      <button type="submit" className={styles.logout}>
        Sair
      </button>
    </Form>
  );
}
