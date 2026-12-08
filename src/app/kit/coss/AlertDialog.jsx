/* Alert Dialog de coss ui (https://coss.com/ui/docs/components/alert-dialog), sobre @base-ui/react.
   Copiado de cosscom/ui (apps/ui/registry/default/ui/alert-dialog.tsx) y pasado a JSX; las clases de Tailwind
   se cambiaron por clases propias (coss.css). En celular queda pegado abajo, como en el original.
   MIT License. Copyright (c) 2025 coss.com and Origin UI. */
import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';

const cx = (...c) => c.filter(Boolean).join(' ');

export const AlertDialogCreateHandle = AlertDialogPrimitive.createHandle;
export const AlertDialog = AlertDialogPrimitive.Root;
export const AlertDialogPortal = AlertDialogPrimitive.Portal;

export function AlertDialogTrigger(props) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />;
}

export function AlertDialogBackdrop({ className, ...props }) {
  return <AlertDialogPrimitive.Backdrop className={cx('cs-ad-backdrop', className)} data-slot="alert-dialog-backdrop" {...props} />;
}

export function AlertDialogViewport({ className, ...props }) {
  return <AlertDialogPrimitive.Viewport className={cx('cs-ad-viewport', className)} data-slot="alert-dialog-viewport" {...props} />;
}

export function AlertDialogPopup({ className, bottomStickOnMobile = true, portalProps, ...props }) {
  return (
    <AlertDialogPortal {...portalProps}>
      <AlertDialogBackdrop />
      <AlertDialogViewport className={bottomStickOnMobile ? 'cs-ad-stick' : undefined}>
        <AlertDialogPrimitive.Popup className={cx('cs-ad-popup', bottomStickOnMobile && 'cs-ad-popup-stick', className)}
          data-slot="alert-dialog-popup" {...props} />
      </AlertDialogViewport>
    </AlertDialogPortal>
  );
}

export function AlertDialogHeader({ className, ...props }) {
  return <div className={cx('cs-ad-header', className)} data-slot="alert-dialog-header" {...props} />;
}

export function AlertDialogFooter({ className, variant = 'default', ...props }) {
  return <div className={cx('cs-ad-footer', variant === 'default' && 'cs-ad-footer-bar', variant === 'bare' && 'cs-ad-footer-bare', className)}
    data-slot="alert-dialog-footer" {...props} />;
}

export function AlertDialogTitle({ className, ...props }) {
  return <AlertDialogPrimitive.Title className={cx('cs-ad-title', className)} data-slot="alert-dialog-title" {...props} />;
}

export function AlertDialogDescription({ className, ...props }) {
  return <AlertDialogPrimitive.Description className={cx('cs-ad-desc', className)} data-slot="alert-dialog-description" {...props} />;
}

export function AlertDialogClose(props) {
  return <AlertDialogPrimitive.Close data-slot="alert-dialog-close" {...props} />;
}

export { AlertDialogPrimitive, AlertDialogBackdrop as AlertDialogOverlay, AlertDialogPopup as AlertDialogContent };
