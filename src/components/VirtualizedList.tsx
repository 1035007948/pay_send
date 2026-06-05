import { createSignal, onMount, onCleanup } from 'solid-js';

interface VirtualizedListProps<T> {
  items: T[];
  itemHeight: number;
  renderItem: (item: T, index: number) => JSX.Element;
}

export function VirtualizedList<T>(props: VirtualizedListProps<T>) {
  const [scrollTop, setScrollTop] = createSignal(0);
  const [containerHeight, setContainerHeight] = createSignal(400);
  
  const containerRef = (el: HTMLElement) => {
    if (el) {
      setContainerHeight(el.offsetHeight);
    }
  };

  const handleScroll = (e: Event) => {
    const target = e.target as HTMLElement;
    setScrollTop(target.scrollTop);
  };

  const visibleStart = () => Math.floor(scrollTop() / props.itemHeight);
  const visibleEnd = () => Math.min(
    visibleStart() + Math.ceil(containerHeight() / props.itemHeight) + 1,
    props.items.length
  );

  const visibleItems = () => props.items.slice(visibleStart(), visibleEnd());

  onMount(() => {
    const container = document.querySelector('[data-virtualized-list]') as HTMLElement;
    if (container) {
      setContainerHeight(container.offsetHeight);
    }
  });

  return (
    <div
      ref={containerRef}
      data-virtualized-list
      class="relative overflow-y-auto"
      style={{ height: `${containerHeight()}px` }}
      onScroll={handleScroll}
    >
      <div
        class="absolute inset-0"
        style={{ height: `${props.items.length * props.itemHeight}px` }}
      >
        <div
          style={{
            transform: `translateY(${visibleStart() * props.itemHeight}px)`,
          }}
        >
          {visibleItems().map((item, index) => 
            props.renderItem(item, visibleStart() + index)
          )}
        </div>
      </div>
    </div>
  );
}
