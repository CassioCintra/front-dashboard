import { Link, type LinkProps } from 'react-router';
import { type ButtonStyle, classOf } from './style';

export function ButtonLink({
  variant,
  compact,
  ...props
}: LinkProps & ButtonStyle) {
  return <Link {...props} className={classOf({ variant, compact })} />;
}
