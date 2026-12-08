/* Skeleton de coss ui (https://coss.com/ui/docs/components/skeleton), copiado de cosscom/ui
   (apps/ui/registry/default/ui/skeleton.tsx) y pasado a JSX; las clases de Tailwind se cambiaron por .cs-skel (coss.css).
   SkeletonImg: muestra el Skeleton en el lugar de una imagen hasta que termina de cargar.
   MIT License. Copyright (c) 2025 coss.com and Origin UI. */
import { useState } from 'react';

const cx = (...c) => c.filter(Boolean).join(' ');

export function Skeleton({ className, ...props }) {
  return <div className={cx('cs-skel', className)} data-slot="skeleton" {...props} />;
}

export function SkeletonImg({ className, wrapClassName, alt = '', ...props }) {
  const [ok, setOk] = useState(false);
  return (
    <span className={cx('cs-skel-img', wrapClassName)} data-loaded={ok || undefined}>
      {!ok && <Skeleton className="cs-skel-fill" aria-hidden="true" />}
      <img alt={alt} className={className} onLoad={() => setOk(true)} onError={() => setOk(true)} {...props} />
    </span>
  );
}
