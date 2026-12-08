/* Progress de coss ui (https://coss.com/ui/docs/components/progress), sobre @base-ui/react.
   Copiado de cosscom/ui (apps/ui/registry/default/ui/progress.tsx) y pasado a JSX; las clases de Tailwind
   se cambiaron por clases propias (progress.css) porque la app no usa Tailwind.
   MIT License. Copyright (c) 2025 coss.com and Origin UI. */
import { Progress as ProgressPrimitive } from '@base-ui/react/progress';

const cx = (...c) => c.filter(Boolean).join(' ');

export function Progress({ className, children, ...props }) {
  return (
    <ProgressPrimitive.Root className={cx('cs-progress', className)} data-slot="progress" {...props}>
      {children || (
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      )}
    </ProgressPrimitive.Root>
  );
}

export function ProgressLabel({ className, ...props }) {
  return <ProgressPrimitive.Label className={cx('cs-progress-label', className)} data-slot="progress-label" {...props} />;
}

export function ProgressTrack({ className, ...props }) {
  return <ProgressPrimitive.Track className={cx('cs-progress-track', className)} data-slot="progress-track" {...props} />;
}

export function ProgressIndicator({ className, ...props }) {
  return <ProgressPrimitive.Indicator className={cx('cs-progress-indicator', className)} data-slot="progress-indicator" {...props} />;
}

export function ProgressValue({ className, ...props }) {
  return <ProgressPrimitive.Value className={cx('cs-progress-value', className)} data-slot="progress-value" {...props} />;
}

export { ProgressPrimitive };
