/* Accordion de coss ui (https://coss.com/ui/docs/components/accordion), sobre @base-ui/react.
   Copiado de cosscom/ui (apps/ui/registry/default/ui/accordion.tsx) y pasado a JSX; las clases de Tailwind
   se cambiaron por clases propias (coss.css) y el ícono de lucide-react por un SVG con el mismo trazo.
   MIT License. Copyright (c) 2025 coss.com and Origin UI. */
import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion';

const cx = (...c) => c.filter(Boolean).join(' ');

export function Accordion(props) {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} className={cx('cs-acc', props.className)} />;
}

export function AccordionItem({ className, ...props }) {
  return <AccordionPrimitive.Item className={cx('cs-acc-item', className)} data-slot="accordion-item" {...props} />;
}

export function AccordionTrigger({ className, children, ...props }) {
  return (
    <AccordionPrimitive.Header className="cs-acc-head">
      <AccordionPrimitive.Trigger className={cx('cs-acc-trigger', className)} data-slot="accordion-trigger" {...props}>
        {children}
        <svg className="cs-acc-ind" data-slot="accordion-indicator" viewBox="0 0 24 24" width="16" height="16" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AccordionPanel({ className, children, ...props }) {
  return (
    <AccordionPrimitive.Panel className="cs-acc-panel" data-slot="accordion-panel" {...props}>
      <div className={cx('cs-acc-body', className)}>{children}</div>
    </AccordionPrimitive.Panel>
  );
}

export { AccordionPrimitive, AccordionPanel as AccordionContent };
