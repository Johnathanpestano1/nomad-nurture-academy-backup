import { useRef, useState, useEffect, useCallback, memo } from 'react';
import { cn } from '@/lib/utils';

interface VirtualListProps<T> {
  items: T[];
  height: number;
  itemHeight: number | ((index: number) => number);
  renderItem: (item: T, index: number) => React.ReactNode;
  overscan?: number;
  className?: string;
  onScroll?: (scrollTop: number) => void;
  getKey?: (item: T, index: number) => string | number;
}

function VirtualListComponent<T>({
  items,
  height,
  itemHeight,
  renderItem,
  overscan = 3,
  className,
  onScroll,
  getKey,
}: VirtualListProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout>();

  // Calculate item heights
  const getItemOffset = useCallback((index: number): number => {
    if (typeof itemHeight === 'number') {
      return index * itemHeight;
    }
    let offset = 0;
    for (let i = 0; i < index; i++) {
      offset += itemHeight(i);
    }
    return offset;
  }, [itemHeight]);

  const getItemHeight = useCallback((index: number): number => {
    return typeof itemHeight === 'number' ? itemHeight : itemHeight(index);
  }, [itemHeight]);

  // Calculate total height
  const totalHeight = typeof itemHeight === 'number' 
    ? items.length * itemHeight
    : items.reduce((acc, _, index) => acc + getItemHeight(index), 0);

  // Calculate visible range
  const getVisibleRange = useCallback(() => {
    if (!containerRef.current) return { start: 0, end: 0 };

    const scrollTop = containerRef.current.scrollTop;
    let start = 0;
    let accumulatedHeight = 0;

    // Find start index
    for (let i = 0; i < items.length; i++) {
      const currentHeight = getItemHeight(i);
      if (accumulatedHeight + currentHeight > scrollTop) {
        start = Math.max(0, i - overscan);
        break;
      }
      accumulatedHeight += currentHeight;
    }

    // Find end index
    let end = start;
    accumulatedHeight = getItemOffset(start);
    
    for (let i = start; i < items.length; i++) {
      if (accumulatedHeight > scrollTop + height) {
        end = Math.min(items.length - 1, i + overscan);
        break;
      }
      accumulatedHeight += getItemHeight(i);
      end = i;
    }

    return { start, end: Math.min(end + overscan, items.length - 1) };
  }, [items.length, height, overscan, getItemHeight, getItemOffset]);

  const [visibleRange, setVisibleRange] = useState(getVisibleRange);

  // Handle scroll
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    setScrollTop(scrollTop);
    setIsScrolling(true);
    setVisibleRange(getVisibleRange());
    
    if (onScroll) {
      onScroll(scrollTop);
    }

    // Reset scrolling state after scroll ends
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, 150);
  }, [getVisibleRange, onScroll]);

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  // Calculate offset for visible items
  const offsetY = getItemOffset(visibleRange.start);

  // Render visible items
  const visibleItems = items.slice(visibleRange.start, visibleRange.end + 1);

  return (
    <div
      ref={containerRef}
      className={cn(
        'overflow-auto',
        isScrolling && 'pointer-events-none',
        className
      )}
      style={{ height }}
      onScroll={handleScroll}
      data-testid="virtual-list-container"
    >
      <div 
        style={{ height: totalHeight, position: 'relative' }}
        data-testid="virtual-list-spacer"
      >
        <div
          style={{
            transform: `translateY(${offsetY}px)`,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
          }}
          data-testid="virtual-list-items"
        >
          {visibleItems.map((item, index) => {
            const actualIndex = visibleRange.start + index;
            const key = getKey ? getKey(item, actualIndex) : actualIndex;
            const itemHeight = getItemHeight(actualIndex);
            
            return (
              <div 
                key={key} 
                style={{ height: itemHeight }}
                data-testid={`virtual-list-item-${key}`}
              >
                {renderItem(item, actualIndex)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export const VirtualList = memo(VirtualListComponent) as typeof VirtualListComponent;