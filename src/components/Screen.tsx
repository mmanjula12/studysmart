import { useEffect, useRef, type ReactNode } from 'react';
import styles from './Screen.module.css';

interface Props {
  title: string;
  subtitle?: ReactNode;
  /** Move keyboard/screen-reader focus to the heading (after switching tabs). */
  focusHeading?: boolean;
  children?: ReactNode;
}

/** One app screen: a heading, a short line under it, then the content. */
export function Screen({ title, subtitle, focusHeading, children }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focusHeading) heading.current?.focus();
  }, [focusHeading, title]);

  return (
    <section className={styles.screen} aria-labelledby="screen-title">
      <h1 id="screen-title" className={styles.title} ref={heading} tabIndex={-1}>
        {title}
      </h1>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      {children}
    </section>
  );
}
