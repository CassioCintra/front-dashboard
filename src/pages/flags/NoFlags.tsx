import { FlagIcon } from '../../components/icons';
import styles from './NoFlags.module.css';

export function NoFlags() {
  return (
    <section className={styles.empty}>
      <span className={styles.icon}>
        <FlagIcon />
      </span>
      <h2>Nenhuma flag ainda</h2>
      <p>
        As flags criadas neste workspace aparecem aqui. No seu serviço, a
        anotação usa o nome da flag:
      </p>
      <pre>
        <code>{`@FeatureFlag("checkout_v2")
public Receipt pay(Order order) { … }`}</code>
      </pre>
    </section>
  );
}
