import { useNavigate, useParams } from 'react-router';
import { Drawer } from '../../components/Drawer';
import { AccessForm } from '../../forms/AccessForm';
import { useOpenWorkspace } from '../workspace/workspace.route';
import { useMembers } from './members.route';
import { membersPath } from './paths';

export function RemoveMemberDrawer() {
  const { user, workspace } = useOpenWorkspace();
  const members = useMembers();
  const userId = useParams().userId!;
  const navigate = useNavigate();
  const member = members.find((candidate) => candidate.userId === userId);
  const yourself = userId === user.id;
  const list = membersPath(workspace.id);
  return (
    <Drawer
      centered
      title={member ? `Remover ${member.name}?` : 'Remover membro'}
      onClose={() => void navigate(list)}
    >
      {member ? (
        <>
          <p>
            {yourself
              ? `Você deixa de ter acesso a ${workspace.name}.`
              : `${member.email} deixa de ter acesso a ${workspace.name}.`}{' '}
            O acesso já aberto acaba em até 5 minutos, e para voltar é preciso
            um novo convite.
          </p>
          <AccessForm
            cancelTo={list}
            danger
            submit={yourself ? 'Sair do workspace' : 'Remover membro'}
            submitting="Removendo…"
          />
        </>
      ) : (
        <p>Essa pessoa não está mais no workspace.</p>
      )}
    </Drawer>
  );
}
