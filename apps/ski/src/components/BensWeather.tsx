import { useState } from 'react';

const BENS_WEATHER_URL = 'https://www.bensweather.com/';
const PANEL_ID = 'ski-bens-panel';

export default function BensWeather() {
  const [open, setOpen] = useState(false);

  return (
    <section className="ski-bens" aria-label="Ben's Weather">
      <div className="ski-bens__bar">
        <div className="ski-bens__title">
          <h2>
            <button
              type="button"
              className="ski-bens__head"
              aria-expanded={open}
              aria-controls={PANEL_ID}
              onClick={() => setOpen((v) => !v)}
            >
              <span className={`ski-bens__chev${open ? ' is-open' : ''}`} aria-hidden="true">
                ▸
              </span>
              <span>Ben&apos;s Weather</span>
            </button>
          </h2>
          <p>Big Bear station, shown as published. The local desk for Bear Mountain, Snow Summit, and Snow Valley.</p>
        </div>
        <div className="ski-bens__actions">
          <button
            type="button"
            className="ski-bens__toggle"
            aria-expanded={open}
            aria-controls={PANEL_ID}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? 'Hide forecast' : 'Show forecast'}
          </button>
          <a href={BENS_WEATHER_URL} target="_blank" rel="noreferrer">
            Open bensweather.com
          </a>
        </div>
      </div>
      {open ? (
        <div id={PANEL_ID} className="ski-bens__body">
          <iframe
            className="ski-bens__frame"
            title="Ben's Weather — Big Bear"
            src={BENS_WEATHER_URL}
            loading="lazy"
          />
        </div>
      ) : null}
    </section>
  );
}
