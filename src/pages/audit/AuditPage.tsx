import { useRef } from 'react';
import {
  useLoaderData,
  useNavigate,
  useNavigation,
  useSearchParams,
} from 'react-router';
import type { AuditEvent } from '../../api/audit';
import type { Flag } from '../../api/flags';
import type { Member } from '../../api/members';
import { ButtonLink } from '../../components/Button';
import { useOpenWorkspace } from '../workspace/workspace.route';
import { AuditFilters, type Choice } from './AuditFilters';
import { AuditRow } from './AuditRow';
import { type Audit, MAX_PAGES, PAGE_SIZE } from './audit.route';
import { daysOf } from './events';
import {
  type AuditFilter,
  changeFilter,
  filterOf,
  isFiltering,
  NO_FILTER,
  searchOf,
} from './filter';
import styles from './AuditPage.module.css';

const UNKNOWN_PERSON = 'Pessoa desconhecida';

export function AuditPage() {
  const { workspace, flags } = useOpenWorkspace();
  const { events, total, pages, hasMore, members } = useLoaderData<Audit>();
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const loading = useNavigation().state === 'loading';
  const askedForMore = useRef(false);
  const filter = filterOf(search);
  const people = peopleOf(members, events, filter.person);
  const apply = (next: AuditFilter) =>
    void navigate(searchOf(next), { preventScrollReset: true });

  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.title}>Auditoria</h1>
        <output className={styles.subtitle}>
          Quem mudou o quê, e quando. {describeTotal(total)}
        </output>
      </header>
      {total === 0 && !isFiltering(filter) ? (
        <section className={styles.nothing}>
          <h2>Nada aconteceu por aqui ainda</h2>
          <p>As mudanças feitas neste workspace aparecem aqui.</p>
        </section>
      ) : (
        <>
          <AuditFilters
            filter={filter}
            people={people}
            flags={flagsOf(flags, events, filter.flag)}
            seesInvites={workspace.role === 'ADMIN'}
            onChange={(changes) => apply(changeFilter(filter, changes))}
          />
          {events.length === 0 ? (
            <p className={styles.nothing}>
              Nenhum evento com esses filtros.{' '}
              <button type="button" onClick={() => apply(NO_FILTER)}>
                Limpar filtros
              </button>
            </p>
          ) : (
            <div className={styles.list} aria-busy={loading}>
              {daysOf(events).map((day) => (
                <section key={day.name} aria-label={day.name}>
                  <h2 className={styles.day}>{day.name}</h2>
                  <ul>
                    {day.events.map((event) => (
                      <AuditRow
                        key={event.id}
                        event={event}
                        person={nameOf(event, people)}
                        position={Math.max(
                          people.findIndex(({ id }) => id === event.actorId),
                          0,
                        )}
                      />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
          {hasMore && pages < MAX_PAGES && (
            <ButtonLink
              compact
              variant="secondary"
              to={searchOf(filter, pages + 1)}
              replace
              preventScrollReset
              onClick={() => {
                askedForMore.current = true;
              }}
            >
              {loading ? 'Carregando…' : 'Carregar mais'}
            </ButtonLink>
          )}
          {pages > 1 && !(hasMore && pages < MAX_PAGES) && (
            <p
              className={styles.end}
              tabIndex={-1}
              ref={(end) => {
                if (askedForMore.current) end?.focus();
                askedForMore.current = false;
              }}
            >
              {hasMore
                ? `Estes são os ${MAX_PAGES * PAGE_SIZE} eventos mais recentes. Use os filtros para achar os mais antigos.`
                : 'Não há mais eventos.'}
            </p>
          )}
        </>
      )}
    </div>
  );
}

function describeTotal(total: number): string {
  if (total === 0) return 'Nenhum evento.';
  return total === 1
    ? '1 evento.'
    : `${total.toLocaleString('pt-BR')} eventos.`;
}

function peopleOf(
  members: Member[],
  events: AuditEvent[],
  selected: string,
): Choice[] {
  const names = new Map<string, string>();
  if (selected) names.set(selected, UNKNOWN_PERSON);
  for (const { actorId, actorName } of events) {
    if (actorId && actorName && !isNamed(names, actorId)) {
      names.set(actorId, actorName);
    }
  }
  for (const { userId, name } of members) names.set(userId, name);
  return [...names]
    .map(([id, name]) => ({ id, name }))
    .sort((one, other) => one.name.localeCompare(other.name, 'pt-BR'));
}

function isNamed(names: Map<string, string>, id: string): boolean {
  return (names.get(id) ?? UNKNOWN_PERSON) !== UNKNOWN_PERSON;
}

function nameOf(event: AuditEvent, people: Choice[]): string {
  return (
    event.actorName ??
    people.find(({ id }) => id === event.actorId)?.name ??
    UNKNOWN_PERSON
  );
}

function flagsOf(
  flags: Flag[],
  events: AuditEvent[],
  selected: string,
): string[] {
  const names = new Set(flags.map(({ flagName }) => flagName));
  for (const { source, resourceId } of events) {
    if (source === 'FLAG_EVENT' && resourceId) names.add(resourceId);
  }
  if (selected) names.add(selected);
  return [...names].sort((one, other) => one.localeCompare(other));
}
