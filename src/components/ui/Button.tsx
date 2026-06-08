import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactElement,
  ReactNode,
} from 'react';
import { cloneElement, isValidElement } from 'react';

import { cx } from '@/lib/utils/cx';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'border-transparent bg-mint-400 text-ink-950 hover:bg-mint-400/88 shadow-[0_12px_30px_rgb(53_215_161_/_0.22)]',
  secondary:
    'border-ink-950/10 bg-white text-ink-950 hover:border-ink-950/24 hover:bg-pearl-100',
  outline:
    'border-pearl-50/28 bg-transparent text-pearl-50 hover:bg-pearl-50/10',
  ghost: 'border-transparent bg-transparent text-pearl-50 hover:bg-pearl-50/10',
  danger:
    'border-coral-400/30 bg-coral-400/12 text-ink-950 hover:bg-coral-400/18',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3 text-sm',
  md: 'min-h-10 px-4 text-sm',
  lg: 'min-h-12 px-5 text-base',
  icon: 'size-10 p-0',
};

type SharedButtonProps = {
  asChild?: false;
  className?: string;
  size?: ButtonSize;
  variant?: ButtonVariant;
};

type NativeButtonProps = SharedButtonProps &
  ButtonHTMLAttributes<HTMLButtonElement>;

type ButtonAsChildProps = Omit<SharedButtonProps, 'asChild'> & {
  asChild: true;
  children: ReactElement<AnchorHTMLAttributes<HTMLAnchorElement>>;
};

type ButtonProps = NativeButtonProps | ButtonAsChildProps;

export function Button(props: ButtonProps) {
  const { className, size = 'md', variant = 'primary', ...restProps } = props;

  const classes = cx(
    'inline-flex items-center justify-center gap-2 rounded-control border font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-mint-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55',
    variantClasses[variant],
    sizeClasses[size],
    className,
  );

  if ('asChild' in restProps && restProps.asChild) {
    const { children } = restProps;

    if (!isValidElement(children)) {
      return null;
    }

    return cloneElement(children, {
      className: cx(classes, children.props.className),
    });
  }

  const buttonProps = restProps as ButtonHTMLAttributes<HTMLButtonElement> & {
    children?: ReactNode;
  };

  return <button className={classes} type="button" {...buttonProps} />;
}
