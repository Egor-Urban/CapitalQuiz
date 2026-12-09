// ./src/components/glass_effects.tsx

import { useEffect, useId, useRef } from 'react';
import { make_glass_map } from '../utils/glass_map';

const SVG_NS = 'http://www.w3.org/2000/svg';
const GLASS_SELECTOR = '.glass-panel, .glass-pill, .glass-blue, .glass-green, .glass-gold';



function make_filter(id: string, width: number, height: number, image: string) {
  const filter = document.createElementNS(SVG_NS, 'filter');
  filter.id = id;
  filter.setAttribute('filterUnits', 'userSpaceOnUse');
  filter.setAttribute('x', '0');
  filter.setAttribute('y', '0');
  filter.setAttribute('width', String(width));
  filter.setAttribute('height', String(height));
  filter.setAttribute('color-interpolation-filters', 'sRGB');
  const map = document.createElementNS(SVG_NS, 'feImage');
  map.setAttribute('href', image);
  map.setAttribute('width', String(width));
  map.setAttribute('height', String(height));
  map.setAttribute('preserveAspectRatio', 'none');
  map.setAttribute('result', 'glass_map');
  const displacement = document.createElementNS(SVG_NS, 'feDisplacementMap');
  displacement.setAttribute('in', 'SourceGraphic');
  displacement.setAttribute('in2', 'glass_map');
  displacement.setAttribute('scale', '14');
  displacement.setAttribute('xChannelSelector', 'R');
  displacement.setAttribute('yChannelSelector', 'G');
  filter.append(map, displacement);

  return filter;
}


export function GlassEffects() {
  const defs = useRef<SVGDefsElement>(null);
  const prefix = useId().replace(/[^a-z0-9]/gi, '');


  const watch_glass = () => {
    const root = document.getElementById('root');
    const definitions = defs.current;
    if (!root || !definitions) {
      return;
    }
    const chromium =
      /Chrome|Chromium|Android/.test(navigator.userAgent) && !/Firefox/.test(navigator.userAgent);
    const watched = new Set<HTMLElement>();
    const entries = new Map<HTMLElement, { filter: SVGFilterElement; key: string }>();
    let next_id = 0;
    let frame = 0;


    function update_element(element: HTMLElement) {
      if (!chromium) {
        return;
      }
      const width = Math.round(element.clientWidth);
      const height = Math.round(element.clientHeight);
      if (width < 2 || height < 2 || width > 1000 || height > 1000) {
        return;
      }
      const style = getComputedStyle(element);
      const radius = Math.min(width / 2, height / 2, parseFloat(style.borderTopLeftRadius) || 16);
      const key = `${width}:${height}:${radius}`;
      const current = entries.get(element);
      if (current?.key === key) {
        return;
      }
      const image = make_glass_map(width, height, radius);
      if (!image) {
        return;
      }
      current?.filter.remove();
      const id = `glass-${prefix}-${next_id++}`;
      const filter = make_filter(id, width, height, image);
      definitions?.append(filter);
      element.style.setProperty('--glass-filter', `url("#${id}")`);
      entries.set(element, { filter, key });
    }


    const resize_elements = (records: ResizeObserverEntry[]) => {
      for (const record of records) {
        update_element(record.target as HTMLElement);
      }
    };


    const resize = new ResizeObserver(resize_elements);


    function scan_elements() {
      if (!root) {
        return;
      }
      for (const element of watched) {
        if (!element.isConnected) {
          resize.unobserve(element);
          entries.get(element)?.filter.remove();
          entries.delete(element);
          watched.delete(element);
        }
      }
      for (const element of root.querySelectorAll<HTMLElement>(GLASS_SELECTOR)) {
        if (!watched.has(element)) {
          watched.add(element);
          resize.observe(element);
          update_element(element);
        }
      }
    }


    const watch_nodes = (records: MutationRecord[]) => {
      if (records.every((record) => record.target instanceof SVGElement)) {
        return;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan_elements);
    };


    const mutation = new MutationObserver(watch_nodes);
    mutation.observe(root, { childList: true, subtree: true });
    scan_elements();


    return () => {
      cancelAnimationFrame(frame);
      mutation.disconnect();
      resize.disconnect();
      for (const [element, entry] of entries) {
        element.style.removeProperty('--glass-filter');
        entry.filter.remove();
      }
    };
  };


  useEffect(watch_glass, [prefix]);

  return (
    <svg className="glass-defs" aria-hidden="true">
      <defs ref={defs} />
    </svg>
  );
}
