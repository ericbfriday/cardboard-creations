import { useEffect, useRef, type ReactNode } from 'react';
import { Printer, X } from 'lucide-react';

/** The sheet's one print action; the same button the blueprint sheets use. */
export function PrintButton({ label = 'Print this sheet' }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="focus-ink flex h-11 items-center gap-2 rounded-[3px] border-draft bg-draft px-3 text-[14px] font-medium leading-none tracking-[0.02em] text-white hover:bg-draft-deep"
    >
      <Printer className="size-4" aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
      <span className="sr-only sm:hidden">{label}</span>
    </button>
  );
}

interface ModalSheetProps {
  /** Id prefix for the dialog's heading; the sheet is keyed by what it shows. */
  id: string;
  eyebrow: string;
  title: string;
  /** The title block, on paper only: label and value pairs. */
  block: ReadonlyArray<[string, ReactNode]>;
  /** Extra actions between the title and the print button. */
  actions?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}

/**
 * A native modal dialog laid out like an engineering sheet, for the block templates
 * and the plans. While it is open it is the only thing that prints.
 */
export function ModalSheet({ id, eyebrow, title, block, actions, onClose, children }: ModalSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    el.showModal();
    document.documentElement.setAttribute('data-sheet-open', '');
    return () => {
      el.close();
      document.documentElement.removeAttribute('data-sheet-open');
      if (opener.current?.isConnected) opener.current.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      className="sheet quiet-scroll fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none overflow-y-auto sm:m-auto sm:h-[min(60rem,calc(100dvh-2rem))] sm:w-[min(68rem,calc(100vw-2rem))]"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // A click on the ::backdrop targets the dialog itself but lands outside its box.
        const r = e.currentTarget.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose();
      }}
    >
      <div className="sheet-scroll">
        <article className="mod-sheet border border-draft bg-sheet sm:m-4">
          {/* Screen header with the sheet's actions */}
          <header className="no-print sticky top-0 z-10 flex items-start justify-between gap-3 border-b-2 border-draft bg-sheet px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="eyebrow text-ink-mute">{eyebrow}</p>
              <h2 id={`${id}-title`} className="mt-1 text-[22px] leading-[1.15] tracking-[-0.01em] sm:text-[28px]">
                {title}
              </h2>
            </div>
            <div className="flex shrink-0 gap-2">
              {actions}
              <PrintButton />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close sheet"
                className="flex size-11 items-center justify-center rounded-[3px] border border-rule-strong bg-sheet text-ink-soft hover:border-draft hover:text-draft"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Print header: the sheet's title block, on paper only */}
          <header className="print-only border-b-2 border-draft px-0 py-0 font-mono text-[11pt]">
            <div className="grid grid-cols-[auto_1fr_auto_auto] divide-x divide-draft">
              {block.map(([label, value]) => (
                <div key={label} className="px-3 py-2">
                  <span className="block text-[8pt] uppercase tracking-[0.08em]">{label}</span>
                  {value}
                </div>
              ))}
            </div>
          </header>

          {children}
        </article>
      </div>
    </dialog>
  );
}
