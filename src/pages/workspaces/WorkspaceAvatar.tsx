import { initialsOf } from '../../text/initials';
import styles from './WorkspaceAvatar.module.css';

const COLORS = [styles.purple, styles.blue, styles.green];

interface Props {
  name: string;
  position: number;
}

export function WorkspaceAvatar({ name, position }: Props) {
  return (
    <span
      className={`${styles.avatar} ${COLORS[position % COLORS.length]}`}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </span>
  );
}
