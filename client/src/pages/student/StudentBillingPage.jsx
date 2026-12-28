import { useLayoutEffect, useRef } from 'react';

const GIPHY_EMBEDS = [
  {
    id: '0i96Lsj1cdNKXaFVPD',
    title: 'Avengers Thor GIPHY embed',
    src: 'https://giphy.com/embed/0i96Lsj1cdNKXaFVPD',
  },
  {
    id: '4YXnr2zaTPig55KSa3',
    title: 'Spiderman Avengers GIPHY embed',
    src: 'https://giphy.com/embed/4YXnr2zaTPig55KSa3',
  },
];

const styles = `
  .giphy-pair-page {
    min-height: calc(100vh - 5rem);
    width: 100%;
    padding: clamp(0.75rem, 2vw, 1.75rem);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .giphy-pair-card {
    width: 100%;
    max-width: 920px;
    border-radius: 30px;
    padding: clamp(0.75rem, 2vw, 1.25rem);
  }

  .giphy-pair-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: clamp(0.75rem, 2vw, 1.25rem);
  }

  @media (max-width: 640px) {
    .giphy-pair-grid {
      grid-template-columns: 1fr;
    }
  }

  .giphy-pair-tile {
    width: 100%;
    aspect-ratio: 3 / 4;
    border-radius: 22px;
    overflow: hidden;
    position: relative;
  }

  .giphy-pair-tile iframe {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }
`;

export default function StudentBillingPage() {
  const stageRef = useRef(null);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div ref={stageRef} className="giphy-pair-page">
      <style>{styles}</style>

      <section
        aria-label="GIPHY embeds view"
        className="giphy-pair-card border border-zinc-200/90 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900"
      >
        <div className="giphy-pair-grid">
          {GIPHY_EMBEDS.map((item) => (
            <div
              key={item.id}
              className="giphy-pair-tile bg-zinc-100 dark:bg-zinc-800"
            >
              <iframe
                src={item.src}
                title={item.title}
                className="giphy-embed"
                allowFullScreen
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}