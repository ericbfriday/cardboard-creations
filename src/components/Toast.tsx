import { cx } from '../lib/format';
import type { Toast as ToastData } from './BlueprintSheet';

/** A brief, announced confirmation. Replaces itself so only the latest message shows. */
export function Toast({ toast }: { toast: ToastData | null }) {
  return (
    <div aria-live="polite" role="status" className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
      {toast ? (
        <div
          key={toast.id}
          className={cx(
            'sheet-in max-w-[36rem] border px-4 py-3 text-center text-[14px] font-medium shadow-[var(--shadow-lift)]',
            toast.tone === 'warn' ? 'border-orange bg-orange-soft text-ink' : 'border-draft bg-draft text-white',
          )}
        >
          {toast.message}
        </div>
      ) : null}
    </div>
  );
}
