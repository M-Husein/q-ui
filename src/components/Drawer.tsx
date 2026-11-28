import React, { useEffect, useId, useRef } from 'react';

export type DrawerPosition = 'start' | 'end' | 'top' | 'bottom' | 'fullscreen';
export type DrawerVariant = 'default' | 'translucent' | 'sheet' | 'instant';
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl';

/** Panel width per size. `md` matches DaisyUI's `w-80` (20rem). */
const SIZE_WIDTH: Record<DrawerSize, string> = {
  sm: '16rem',
  md: '20rem',
  lg: '24rem',
  xl: '32rem',
};

export interface DrawerProps
  extends Omit<
    React.ComponentPropsWithoutRef<'dialog'>,
    'open' | 'onClose' | 'onOpen' | 'title' | 'children'
  > {
  open: boolean;
  onClose: () => void;
  onOpen?: () => void;
  /** Edge the panel is docked to. `sheet` variant always docks to `bottom`. */
  position?: DrawerPosition;
  variant?: DrawerVariant;
  size?: DrawerSize;
  /** Arbitrary panel width, e.g. `"28rem"`. Overrides `size`. */
  width?: string;
  /** Panel height for `top` / `bottom` / `sheet`. */
  height?: string;
  title?: React.ReactNode;
  /** Full replacement for the default header (title + close button). */
  header?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /**
   * `true` renders a dismissing backdrop, `'static'` keeps it but ignores
   * clicks, `false` removes it (and opens non-modally).
   */
  backdrop?: boolean | 'static';
  /** Close on Escape. */
  keyboard?: boolean;
  /** Allow the page behind to keep scrolling. With `backdrop={false}` the
   * drawer opens non-modally (`show()`, no focus trap). */
  scroll?: boolean;
  lockScroll?: boolean;
  /** Element focused after the drawer opens (defaults to the first focusable). */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Keep the dialog mounted while closed (needed for `position`/variant swaps). */
  forceRender?: boolean;
  /** @deprecated use `backdrop`. */
  closeOnBackdropClick?: boolean;
  ref?: React.Ref<HTMLDialogElement>;
}

export const Drawer = ({
  open,
  onClose,
  onOpen,
  position = 'start',
  variant = 'default',
  size,
  width,
  height,
  title,
  header,
  footer,
  backdrop = true,
  keyboard = true,
  scroll = false,
  lockScroll = true,
  initialFocusRef,
  forceRender = false,
  closeOnBackdropClick,
  className = '',
  style,
  children,
  onClick,
  ...rest
}: DrawerProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Set while we close the dialog ourselves, so the native `close` event does
  // not bounce back into `onClose` (which would desync a controlled parent).
  const closingRef = useRef(false);
  const titleId = `${useId()}-title`;

  // `backdrop` decides modal vs non-modal; the legacy prop still wins.
  const backdropMode: boolean | 'static' =
    closeOnBackdropClick === false ? false : backdrop;
  const isModal = backdropMode !== false;
  const lockPage = lockScroll && isModal && !scroll;

  const hasOpened = useRef(open || forceRender);
  if (open) hasOpened.current = true;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        closingRef.current = false;
        if (isModal) dialog.showModal();
        else dialog.show();
        initialFocusRef?.current?.focus();
        onOpen?.();
      }
    } else if (dialog.open) {
      closingRef.current = true;
      dialog.close();
    }
  }, [open, isModal, onOpen, initialFocusRef]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    // Always cancel the native close: React state is the source of truth.
    const handleCancel = (e: Event) => {
      e.preventDefault();
      if (keyboard) onClose();
    };
    // Catches closes we did not start (command="close", form method="dialog",
    // programmatic dialog.close()), so `open` never gets stuck at `true`.
    const handleClose = () => {
      if (closingRef.current) {
        closingRef.current = false;
        return;
      }
      onClose();
    };
    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
    };
  }, [keyboard, onClose]);

  const handleClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    onClick?.(e);
    if (backdropMode !== true) return;
    // Only the <dialog> itself is a backdrop hit: inner elements bubble with a
    // different target, and the panel covers its own rect (padding included).
    if (e.target !== e.currentTarget) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const isOutside =
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom;
    if (isOutside) onClose();
  };

  if (!hasOpened.current && !forceRender) return null;

  const resolvedPosition: DrawerPosition = variant === 'sheet' ? 'bottom' : position;
  const classes = [
    'q-drawer',
    `q-drawer-${resolvedPosition}`,
    variant === 'default' ? '' : `q-drawer-${variant}`,
    lockPage ? 'q-lock-scroll' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
    .trim();

  const panelWidth = width ?? (size ? SIZE_WIDTH[size] : undefined);
  const styleVars = {
    ...(panelWidth ? { '--q-drawer-width': panelWidth } : {}),
    ...(height ? { '--q-drawer-height': height } : {}),
  } as React.CSSProperties;
  const mergedStyle =
    Object.keys(styleVars).length > 0 ? { ...styleVars, ...style } : style;

  const hasAriaLabel = Boolean(rest['aria-label']);
  const labelledBy =
    rest['aria-labelledby'] ?? (title && !hasAriaLabel ? titleId : undefined);

  return (
    <dialog
      {...rest}
      ref={dialogRef}
      className={classes}
      style={mergedStyle}
      aria-labelledby={labelledBy}
      onClick={handleClick}
    >
      {header !== undefined ? (
        header
      ) : (
        <div className="q-drawer-header">
          {title && (
            <h2 className="q-drawer-title" id={titleId}>
              {title}
            </h2>
          )}
          <button
            type="button"
            className="q-close"
            aria-label="Close"
            onClick={onClose}
          />
        </div>
      )}
      <div className="q-drawer-body">{children}</div>
      {footer && <div className="q-drawer-footer">{footer}</div>}
    </dialog>
  );
};
