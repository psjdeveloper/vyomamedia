

import React, { useEffect, useState } from 'react';

/* ---------- Config: update these ---------- */
const DEFAULT_CITY = 'Delhi';
// Using FREE no-key weather API (Open-Meteo)
const OPENWEATHER_API_KEY = null; // not required
const RSS_JSON_PROXY = 'https://vyomaco.substack.com/feed'; // example
const RSS_URL = 'https://vyomaco.substack.com/feed';
const GOOGLE_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdCQay38XF-fzmaIBeOmLlgYbIDGJR7lPK4_68gFuxp9qih1A/viewform';
/* ------------------------------------------ */

function MediaCard({ title, desc, link }) {
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="block border border-gray-200 rounded-xl p-5 hover:bg-gray-50 transition"
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-sm text-gray-600 mt-1">{desc}</p>
        </div>
        <div className="text-sm text-blue-600">
          Visit →</div>
      </div>
    </a>
  );
}

function WeatherWidget({ city = DEFAULT_CITY }) {
  const [temp, setTemp] = useState(null);
  const [loading, setLoading] = useState(true);

  // Simple city → lat/lon mapping (extend later if needed)
  const cityCoords = {
    Delhi: { lat: 28.6139, lon: 77.2090 }
  };

  useEffect(() => {
    const coords = cityCoords[city];
    if (!coords) {
      setLoading(false);
      return;
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (data && data.current_weather) {
          setTemp(Math.round(data.current_weather.temperature));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [city]);

  return (
    <a
      href="https://open-meteo.com"
      target="_blank"
      rel="noopener noreferrer"
      className="text-sm text-gray-600"
    >
      🌤️ {city} · {loading ? '—' : `${temp}°C`}
    </a>
  );
}

function RssFeed({ rssUrl = RSS_URL }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!rssUrl || rssUrl.includes('REPLACE')) return setLoading(false);
    const proxy = RSS_JSON_PROXY + encodeURIComponent(rssUrl);

    fetch(proxy)
      .then(res => res.json())
      .then(data => {
        if (data && data.items) setItems(data.items.slice(0, 3));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [rssUrl]);

  if (!rssUrl || rssUrl.includes('REPLACE')) {
    return (
      <div className="p-4 border border-dashed rounded-lg text-sm text-gray-600">
        RSS feed not configured. Set <code>RSS_URL</code> in the config.
      </div>
    );
  }

  return (
    <div className="p-4 bg-white border rounded-lg">
      <h4 className="font-semibold mb-3">Latest from Vyoma</h4>
      {loading && <div className="text-sm text-gray-500">Loading…</div>}
      {!loading && items.length === 0 && (
        <div className="text-sm text-gray-500">No recent posts available.</div>
      )}
      <div className="space-y-2">
        {items.map((it, idx) => (
          <a
            key={idx}
            href={it.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm hover:underline"
          >
            <div className="font-medium">{it.title}</div>
            <div className="text-xs text-gray-500">{new Date(it.pubDate).toLocaleDateString()}</div>
          </a>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm p-6">
        {/* Header */}
        <header className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-extrabold">Vyoma Media Hub</h1>
            <p className="text-sm text-gray-600 mt-1">Vyoma — youth-powered voices. Jump to any media site below.</p>
          </div>
          <div className="pt-1">
            <WeatherWidget />
          </div>
        </header>

        <main className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Left column: RSS + Submit */}
          <div className="md:col-span-1 space-y-4">
            <RssFeed />

            <div className="p-4 border rounded-lg text-sm">
              <h4 className="font-semibold mb-2">Submit to Vyoma Creative</h4>
              <p className="text-sm text-gray-600 mb-3">We accept poems and short stories via Google Form.</p>
              <a
                href={GOOGLE_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md text-sm"
              >
                Submit your work
              </a>
            </div>
          </div>

          {/* Right column: Media cards */}
          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MediaCard
              title="Vyoma Creative"
              desc="Poems & short stories by students"
              link="https://sites.google.com/view/vyoma-creative/home"
            />

            <MediaCard
              title="Vyoma Youth Times"
              desc="Youth reports and civic opinions"
              link="https://vyomayouth.blogspot.com"
            />

            <MediaCard
              title="Vyoma Magazine"
              desc="Tech & ideas — long reads"
              link="https://vyomaco.vercel.app/"
            />

            <MediaCard
              title="LearnByte by Vyoma"
              desc="Learning tools and bots"
              link="https://psjdeveloper.github.io/Learnbyt/"
            />
          </div>
        </main>

        <footer className="mt-6 text-center text-xs text-gray-500">
          <div>Part of Vyoma Media by Vyoma.co • Clean, youth-first platform</div>
          <div className="mt-2">Made with the Vyoma team</div>
        </footer>
      </div>
    </div>
  );
}
