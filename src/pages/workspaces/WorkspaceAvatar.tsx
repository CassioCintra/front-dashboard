import styles from './WorkspaceAvatar.module.css';

const COLORS = [styles.purple, styles.blue, styles.green];

interface Props {
  name: string;
  position: number;
}

export function WorkspaceAvatar({ name, position }: Props) {
  const initials = name
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('');
  return (
    <span
      className={`${styles.avatar} ${COLORS[position % COLORS.length]}`}
      aria-hidden="true"
    >
      {initials.toUpperCase()}
    </span>
  );
}
