import { Form, useLoaderData, useNavigation } from 'react-router';
import type { User } from '../../api/session';
import { AccessLayout } from '../../components/AccessLayout';
import { Button } from '../../components/Button';

export function WelcomePage() {
  const user = useLoaderData<User>();
  const submitting = useNavigation().state !== 'idle';
  return (
    <AccessLayout
      title="Login realizado"
      description={`Você entrou como ${user.name}.`}
    >
      <Form method="post">
        <Button disabled={submitting}>Sair</Button>
      </Form>
    </AccessLayout>
  );
}
