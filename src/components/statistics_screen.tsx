// ./src/components/statistics_screen.tsx

import { useEffect, useRef } from 'react';
import { CityMistake, StatsData } from '../utils/stats_data';



export function StatisticsScreen(props: StatisticsScreenProps) {
  const { stats, on_back } = props;
  const heading = useRef<HTMLHeadingElement>(null);
  let accuracy = 0;
  if (stats.total_guesses > 0) {
    accuracy = Math.round(stats.total_correct / stats.total_guesses * 100);
  }
  const circumference = 2 * Math.PI * 48;
  const correct_arc = stats.total_guesses > 0 ? stats.total_correct / stats.total_guesses * circumference : 0;
  const mistakes = Object.values(stats.city_mistakes).sort((first, second) => second.count - first.count);


  const focus_screen = () => {
    heading.current?.focus({ preventScroll: true });
  };


  useEffect(focus_screen, []);


  const watch_back = () => {
    const handle_key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        on_back();
      }
    };


    window.addEventListener('keydown', handle_key);

    return () => window.removeEventListener('keydown', handle_key);
  };


  useEffect(watch_back, [on_back]);


  const render_mistake = (item: CityMistake) => (
    <li key={item.city} className="stats-mistake">
      <span className="stats-flag" aria-hidden="true">{item.flag}</span>
      <div className="min-w-0 flex-1">
        <p className="stats-row-title">{item.city}</p>
        <p className="stats-row-detail">{item.country}</p>
      </div>
      <span className="stats-error-count" aria-label={`Ошибок: ${item.count}`}>{item.count}</span>
    </li>
  );

  return (
    <section className="statistics-screen page-content" aria-labelledby="statistics-title">
      <h1 id="statistics-title" ref={heading} tabIndex={-1}>Статистика</h1>

      <div className="stats-accuracy" role="img" aria-label={`Правильность ответов: ${accuracy}%`}>
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="48" fill="none" stroke={stats.total_guesses > 0 ? '#FF453A' : '#2C2C2E'} strokeWidth="8" />
          <circle cx="60" cy="60" r="48" fill="none" stroke="#30D158" strokeWidth="8" strokeDasharray={`${correct_arc} ${circumference}`} transform="rotate(-90 60 60)" />
        </svg>
        <span className="stats-accuracy-value">{accuracy}<span>%</span></span>
      </div>

      <dl className="stats-group glass-panel rounded-3xl overflow-hidden">
        <div className="stats-row"><dt>Ответов всего</dt><dd>{stats.total_guesses}</dd></div>
        <div className="stats-row"><dt>Верно</dt><dd>{stats.total_correct}</dd></div>
        <div className="stats-row"><dt>Ошибки</dt><dd>{stats.total_errors}</dd></div>
        <div className="stats-row"><dt>Точность</dt><dd>{accuracy}%</dd></div>
        <div className="stats-row"><dt>Лучшая серия</dt><dd>{stats.best_streak}</dd></div>
        <div className="stats-row"><dt>Раундов пройдено</dt><dd>{stats.total_rounds}</dd></div>
      </dl>

      <section aria-labelledby="mistakes-title">
        <h2 id="mistakes-title" className="stats-section-title">Частые ошибки</h2>
        {mistakes.length > 0 ? (
          <ul className="stats-group glass-panel rounded-3xl overflow-hidden">{mistakes.map(render_mistake)}</ul>
        ) : (
          <p className="stats-empty">Ошибок пока нет.</p>
        )}
      </section>
    </section>
  );
}



interface StatisticsScreenProps {
  stats: StatsData;
  on_back: () => void;
}
