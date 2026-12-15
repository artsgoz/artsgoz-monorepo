import { useCallback, useEffect, useRef, useState } from 'react';

const DRAG_THRESHOLD_PX = 5;

/**
 * Enables native-feeling mouse grab-and-drag horizontal scrolling on a container
 * while suppressing accidental child click events right after a drag gesture.
 */
export function useDragToScroll<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);
  const [isDragging, setIsDragging] = useState(false);

  const isMouseDownRef = useRef(false);
  const startXRef = useRef(0);
  const startScrollLeftRef = useRef(0);
  const didDragRef = useRef(false);

  const handleMouseDown = useCallback((e: React.MouseEvent<T>) => {
    // Only respond to primary (left) mouse button
    if (e.button !== 0 || !ref.current) return;

    isMouseDownRef.current = true;
    didDragRef.current = false;
    startXRef.current = e.clientX;
    startScrollLeftRef.current = ref.current.scrollLeft;
    setIsDragging(true);
  }, []);

  useEffect(() => {
    if (!isDragging) return;

    const handleWindowMouseMove = (e: MouseEvent) => {
      if (!isMouseDownRef.current || !ref.current) return;
      const deltaX = e.clientX - startXRef.current;
      if (Math.abs(deltaX) > DRAG_THRESHOLD_PX) {
        didDragRef.current = true;
      }
      ref.current.scrollLeft = startScrollLeftRef.current - deltaX;
    };

    const handleWindowMouseUp = () => {
      isMouseDownRef.current = false;
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
    };
  }, [isDragging]);

  const handleClickCapture = useCallback((e: React.MouseEvent<T>) => {
    if (didDragRef.current) {
      e.preventDefault();
      e.stopPropagation();
      didDragRef.current = false;
    }
  }, []);

  return {
    ref,
    isDragging,
    dragHandlers: {
      onMouseDown: handleMouseDown,
      onClickCapture: handleClickCapture,
    },
  };
}
