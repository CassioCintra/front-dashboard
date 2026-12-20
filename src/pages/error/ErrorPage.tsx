import { AccessLayout } from '../../components/AccessLayout';
import { Button } from '../../components/Button';

export function ErrorPage() {
  return (
    <AccessLayout
      title="Algo deu errado"
      description="Não foi possível abrir o Switchboard agora."
    >
      <Button type="button" onClick={() => window.location.assign('/')}>
        Tentar de novo
      </Button>
    </AccessLayout>
  );
}
