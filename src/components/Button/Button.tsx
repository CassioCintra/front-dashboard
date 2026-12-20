import type { ButtonHTMLAttributes } from 'react';
import { type ButtonStyle, classOf } from './style';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyle;

export function Button({ variant, compact, ...props }: Props) {
  return (
    <button
      type="submit"
      {...props}
      className={classOf({ variant, compact })}
    />
  );
}
