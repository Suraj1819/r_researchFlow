import { useEffect, useState } from 'react';
import { Toaster } from 'sonner';

const BUBBLE_QUERY =
  '(min-width: 1024px) and (prefers-reduced-motion: no-preference)';

const TOAST_SELECTOR = '[data-sonner-toast].rf-toast';
const BUBBLE_SIZE = 48;

const RISE_MS = 110;
const HOLD_MS = 0;
const EXPAND_MS = 180;

const TOTAL_MS = RISE_MS + HOLD_MS + EXPAND_MS;




const clamp = (value) => Math.max(0, Math.min(1, value));
const easeOut = (value) => 1 - Math.pow(1 - value, 3);

function clearBubble(node) {
  node.removeAttribute('data-rf-bubble');
  for (const property of [
    '--rf-bubble-width',
    '--rf-bubble-height',
    '--rf-bubble-y',
    '--rf-bubble-content-opacity',
  ]) {
    node.style.removeProperty(property);
  }
}

/**
 * Animate the real Sonner element without replacing existing toast calls.
 * Sonner continues to manage its own positioning, stacking and dismissal.
 */
function useDesktopBubble() {
  useEffect(() => {
    const media = window.matchMedia(BUBBLE_QUERY);
    const started = new WeakSet();
    const running = new Map();

    function finish(node) {
      const frame = running.get(node);
      if (frame !== undefined) cancelAnimationFrame(frame);
      running.delete(node);
      clearBubble(node);
    }

    function start(node) {
      if (!media.matches || started.has(node)) return;
      if (node.getAttribute('data-mounted') === 'false') return;
      if (node.getAttribute('data-removed') === 'true') return;

      // Read the final natural dimensions before constraining the element.
      const targetWidth = Math.max(BUBBLE_SIZE, node.offsetWidth);
      const targetHeight = Math.max(BUBBLE_SIZE, node.offsetHeight);
      if (!node.offsetWidth || !node.offsetHeight) return;
      started.add(node);

      node.setAttribute('data-rf-bubble', 'running');

      function paint(width, height, y, reveal) {
        node.style.setProperty('--rf-bubble-width', width + 'px');
        node.style.setProperty('--rf-bubble-height', height + 'px');
        node.style.setProperty('--rf-bubble-y', y + 'px');
        node.style.setProperty('--rf-bubble-content-opacity', String(reveal));
      }

      // First visible frame is a genuinely circular 48 × 48px element.
      paint(BUBBLE_SIZE, BUBBLE_SIZE, 25, 0);
      const began = performance.now();

      function animate(now) {
        if (!node.isConnected || !media.matches ||
          node.getAttribute('data-removed') === 'true' ||
          node.getAttribute('data-swiping') === 'true') {
          finish(node);
          return;
        }

        const elapsed = now - began;

        if (elapsed < RISE_MS) {
          const progress = easeOut(clamp(elapsed / RISE_MS));
          paint(BUBBLE_SIZE, BUBBLE_SIZE, 25 * (1 - progress), 0);
        } else if (elapsed < RISE_MS + HOLD_MS) {
          paint(BUBBLE_SIZE, BUBBLE_SIZE, 0, 0);
        } else if (elapsed < TOTAL_MS) {
          const progress = clamp((elapsed - RISE_MS - HOLD_MS) / EXPAND_MS);
          const expansion = easeOut(progress);
          const width = BUBBLE_SIZE + (targetWidth - BUBBLE_SIZE) * expansion;
          const height = BUBBLE_SIZE + (targetHeight - BUBBLE_SIZE) * expansion;

          // Content begins appearing DURING the expansion, not after it.
          paint(width, height, 0, clamp(progress * 3));
        } else {
          finish(node);
          return;
        }

        running.set(node, requestAnimationFrame(animate));
      }

      running.set(node, requestAnimationFrame(animate));
    }

    function scan() {
      if (!media.matches) return;
      document.querySelectorAll(TOAST_SELECTOR).forEach(start);
    }

    const observer = new MutationObserver((records) => {
      // Sonner mounts asynchronously; wait for its data-mounted state.
      for (const record of records) {
        if (record.type === 'attributes' &&
          record.target.matches(TOAST_SELECTOR)) {
          start(record.target);
        } else if (record.type === 'childList') {
          for (const node of record.addedNodes) {
            if (node.nodeType !== 1) continue;
            if (node.matches(TOAST_SELECTOR)) start(node);
            node.querySelectorAll(TOAST_SELECTOR).forEach(start);
          }
        }
      }
    });

    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-mounted'],
    });

    // Handle notifications already mounted before the observer starts.
    scan();

    return () => {
      observer.disconnect();
      for (const node of running.keys()) finish(node);
    };
  }, []);
}

export default function ToastProvider() {
  const [theme, setTheme] = useState(() =>
    typeof document !== 'undefined' &&
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );

  useEffect(() => {
    const root = document.documentElement;
    const updateTheme = () => setTheme(root.classList.contains('dark') ? 'dark' : 'light');
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useDesktopBubble();

  return (
    <Toaster
      position="bottom-center"
      theme={theme}
      richColors={false}
      closeButton={false}
      expand={false}
      visibleToasts={3}
      duration={3500}
      gap={8}
      offset={24}
      toastOptions={{
        className: 'rf-toast',
        duration: 3500,
        classNames: {
          title: 'rf-toast-title',
          description: 'rf-toast-description',
        },
      }}
    />
  );
}
