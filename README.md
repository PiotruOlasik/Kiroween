# Kiroween

An interactive 3D globe of celebrations of the dead around the world. Spin the globe, click a candle or a country name, and read about the festival. Spooky extras (spiders, bats, darkness, sounds, watching eyes) appear at random.

## Running locally

The page loads JSON files, so it has to be served over HTTP; opening `index.html` directly will not work.
Serve **this folder** (the one containing `index.html`) and open http://localhost:8000:

```bash
python -m http.server 8000
# or
npx serve -l 8000
```

No build step and no dependencies to install.

Sound starts after your first click or key press (browsers block autoplay).
If your system has "reduce motion" turned on, the globe does not auto-spin and the visual easter eggs are switched off.

## Credits and licences

- Country borders: Natural Earth, 1:110m Admin 0 Countries (public domain), https://www.naturalearthdata.com. Simplified: only `id` (ISO 3166-1 alpha-3, or Natural Earth's ADM0_A3 where no ISO code exists) and `name` are kept, and coordinates are rounded to two decimals.
- Map rendering: D3 (ISC license), loaded from cdnjs.
- Font: IM Fell English (SIL Open Font License), loaded from Google Fonts.
- Sounds: Pixabay (users dragon-studio and freesound_community), Pixabay Content License.
- Descriptions of traditions: written by the team in our own words.
