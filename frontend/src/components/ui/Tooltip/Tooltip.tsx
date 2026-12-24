import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { createPortal } from 'react-dom';

import styles from './Tooltip.module.css';

interface TooltipProps {
  label: string;
  children: ReactNode;
  disabled?: boolean;
  delay?: number;
  position?: 'left' | 'right' | 'top' | 'bottom';
}

interface TooltipCoordinates {
  top: number;
  left: number;
}

export function Tooltip({
  label,
  children,
  disabled = false,
  delay = 200,
  position = 'left',
}: TooltipProps) {

  const triggerRef = useRef<HTMLDivElement>(null);

  const timerRef = useRef<number | undefined>(
    undefined
  );

  const [visible, setVisible] = useState(false);

  const [coordinates, setCoordinates] =
    useState<TooltipCoordinates>({
      top: 0,
      left: 0,
    });

  function clearTimer() {
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current);
      timerRef.current = undefined;
    }
  }

  function hideTooltip() {
    clearTimer();
    setVisible(false);
  }

  function showTooltip() {
    if (disabled || !label) {
      return;
    }

    clearTimer();

    timerRef.current = window.setTimeout(() => {
      const trigger = triggerRef.current;

      if (!trigger) {
        return;
      }

      const rect = trigger.getBoundingClientRect();

      const distance = 22;

      let top = rect.top + rect.height / 2;
      let left = rect.left - distance;

      switch (position) {
        case 'right':
          left = rect.right + distance;
          break;

        case 'top':
          top = rect.top - distance;
          left = rect.left + rect.width / 2;
          break;

        case 'bottom':
          top = rect.bottom + distance;
          left = rect.left + rect.width / 2;
          break;

        case 'left':
        default:
          break;
      }

      setCoordinates({ top, left });
      setVisible(true);
    }, delay);
  }

  useEffect(() => {
    function closeTooltip() {
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current);
      }

      setVisible(false);
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeTooltip();
      }
    }

    window.addEventListener('resize', closeTooltip);

    window.addEventListener(
      'scroll',
      closeTooltip,
      true
    );

    window.addEventListener(
      'keydown',
      handleEscape
    );

    return () => {
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current);
      }

      window.removeEventListener(
        'resize',
        closeTooltip
      );

      window.removeEventListener(
        'scroll',
        closeTooltip,
        true
      );

      window.removeEventListener(
        'keydown',
        handleEscape
      );
    };
  }, [disabled]);

  return (
    <>
      <div
        ref={triggerRef}
        className={styles.trigger}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') {
            showTooltip();
          }
        }}
        onPointerLeave={hideTooltip}
        onPointerDown={hideTooltip}
        onFocus={(event) => {
          if (event.target.matches(':focus-visible')) {
            showTooltip();
          }
        }}
        onBlur={hideTooltip}
      >
        {children}
      </div>

      {visible && !disabled && createPortal(
        <div
          role="tooltip"
          dir="rtl"
          className={[
            styles.tooltip,
            styles[position],
          ].join(' ')}
          style={{
            top: coordinates.top,
            left: coordinates.left,
          }}
        >
          <div className={styles.bubble}>
            {label}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}