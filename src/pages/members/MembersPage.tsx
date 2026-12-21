import { useState } from 'react';
import { Outlet } from 'react-router';
import type { Member } from '../../api/members';
import { ButtonLink } from '../../components/Button';
import { useOpenWorkspace } from '../workspace/workspace.route';
import { InvitesCard } from './InvitesCard';
import { MemberRow } from './MemberRow';
import { useMembers } from './members.route';
import { membersPath } from './paths';
import { ROLES, RolesCard } from './RolesCard';
import styles from './Card.module.css';

export function MembersPage() {
  const { workspace } = useOpenWorkspace();
  const { members, invites } = useMembers();
  const [search, setSearch] = useState('');
  const admin = workspace.role === 'ADMIN';
  const shown = members.filter((member) => matches(member, search));
  return (
    <>
      <section className={styles.card} aria-labelledby="members-title">
        <header className={styles.head}>
          <h2 id="members-title">Membros & permissões</h2>
          <p>{describeMembers(members)}</p>
        </header>
        <div className={styles.toolbar}>
          {admin && (
            <ButtonLink compact to={`${membersPath(workspace.id)}/invite`}>
              Convidar
            </ButtonLink>
          )}
          <input
            type="search"
            aria-label="Filtrar membros"
            placeholder="filtrar…"
            value={search}
            spellCheck={false}
            onChange={({ target }) => setSearch(target.value)}
          />
        </div>
        {shown.length > 0 ? (
          <ul className={styles.list}>
            {shown.map((member, position) => (
              <MemberRow
                key={member.userId}
                member={member}
                position={position}
                editable={admin}
              />
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>Ninguém com esse nome ou e-mail.</p>
        )}
      </section>
      {invites && <InvitesCard invites={invites} />}
      <RolesCard members={members} />
      <Outlet />
    </>
  );
}

function matches({ name, email }: Member, search: string): boolean {
  const wanted = search.trim().toLocaleLowerCase('pt-BR');
  return `${name} ${email}`.toLocaleLowerCase('pt-BR').includes(wanted);
}

function describeMembers(members: Member[]): string {
  const total = members.length === 1 ? '1 membro' : `${members.length} membros`;
  const byRole = ROLES.map(({ role, plural }) => {
    const count = members.filter((member) => member.role === role).length;
    return `${count} ${count === 1 ? role.toLowerCase() : plural}`;
  });
  return `${[total, ...byRole].join(' · ')}.`;
}
