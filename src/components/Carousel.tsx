import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CarouselProps {
  title: string;
  /** Changes when the content does, so the arrows are measured again. */
  count: number;
  action?: ReactNode;
  children: ReactNode;
}

// A titled strip that scrolls sideways, with arrow buttons beside the title.
export default function Carousel({ title, count, action, children }: CarouselProps) {
  const scrollRef = useRef<HTMLUListElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener('resize', updateArrows);
    return () => window.removeEventListener('resize', updateArrows);
  }, [updateArrows, count]);

  const scrollByPage = (direction: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  return (
    <section aria-label={title}>
      <div className="page-x flex min-h-11 items-center gap-4">
        <h2 className="section-title">{title}</h2>
        {action}
        {(canScrollLeft || canScrollRight) && (
          <div className="ml-auto hidden sm:flex">
            <button
              type="button"
              onClick={() => scrollByPage(-1)}
              disabled={!canScrollLeft}
              aria-label={`Scroll ${title} left`}
              className="icon-btn"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByPage(1)}
              disabled={!canScrollRight}
              aria-label={`Scroll ${title} right`}
              className="icon-btn"
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div className="mx-auto max-w-[1440px]">
        <ul
          ref={scrollRef}
          onScroll={updateArrows}
          className="no-scrollbar relative flex gap-4 overflow-x-auto scroll-smooth px-4 py-3 sm:px-8 lg:gap-5 lg:px-12"
        >
          {children}
        </ul>
      </div>
    </section>
  );
}
