# The Little Glasshouse

An interactive flower garden and scrapbook built with React, Vite, and Three.js. The site moves through a password page, a welcome page, a hidden-flower hunt, a pixel bouquet, and a scrapbook. The same gentle sunset, birds, and small photo spots appear throughout.

## Run the site

Requirements: Node.js and npm.

```powershell
npm install
npm run dev
```

Open the local address Vite prints, usually `http://localhost:5173/`.

Useful commands:

```powershell
npm run build
npm run lint
npm run preview
```

## Visitor flow

1. **Password:** the first page asks for a six-digit password. The current password is `201126`. There are three tries. A different message appears after each failed attempt, and the hint panel appears after the first one.
2. **Welcome:** the visitor enters the glasshouse.
3. **Flower hunt:** six small flower buttons are tucked around the garden illustration. Clicking a bloom reveals its note, fills the progress bar, and adds its flower card to the collection panel. Finding all six unlocks the bouquet.
4. **Bouquet:** a 38-head pixel bouquet grows in a round arrangement. Peonies and hydrangeas sit deeper in the bunch; lilies and blue tulips reach outward. A smaller interleaved layer fills gaps between the larger flower heads. Each stem reaches into a green calyx beneath its bloom. A faceted gold, cream, and sage paper wrap rises closer to the flower heads and gathers under a raised gold ribbon. The platform has a winding path, a small stream and pond, tree groves, a cottage, and compass details. Visitors can rotate and zoom the bouquet, pause the orbit, tap a bloom for its note, and pause or resume each butterfly.
5. **Bouquet and scrapbook:** the bouquet page has one hidden letter beside the 3D flowers. The scrapbook has 24 star-shaped photo cards and six hidden clickable letters. The used pictures appear once: 12 as small page memories and 24 in the scrapbook cards.

Small photo placeholders are also scattered around the password, welcome, loading, flower hunt, bouquet, and scrapbook pages.

## Personalize the password and messages

Edit `src/data/personalization.js`.

- `accessSettings.password` is the six-digit password.
- `accessSettings.maximumAttempts` controls how many guesses are allowed.
- `accessSettings.failedAttemptMessages` contains the message for attempt one, two, and three.
- `accessSettings.hintMessage` is shown after the first failed attempt.

The password page locks after the third failure until the page is reloaded. The password and messages are only a playful front-door gate; this is a client-side website and does not provide secure account protection.

## Music

The site-wide music player is in `src/App.jsx`, and the settings are in `src/data/personalization.js`.

The supplied track is already set to `public/audio_song/glue_song.mp3` and loops across page changes. The site tries to start it when opened. Browsers may block sound before the first interaction; the first tap or key press retries playback, and the music control can pause or resume it.

To replace it, copy a track into `public`, then set `musicSettings.source` to its public path. For example:

   ```js
   source: '/music.mp3',
   ```

Change `musicSettings.volume` from `0` to `1` to adjust its starting volume.

## Add photos and notes

All photo paths and their accompanying notes are in `src/data/personalization.js`.

- `pagePhotos` contains the small clickable star photo spots scattered in different positions on each page.
- `scrapbookPhotos` contains the 24 larger star cards. Click a star to see its picture and description.
- `scrapbookLetters` contains the six hidden letters and their positions; `bouquetLetter` contains the extra note hidden beside the 3D bouquet.

The 36 original pictures are in `public/photos` as `memory-01.jpeg` to `memory-36.jpeg`. The added balloon-surprise photo is `balloon-surprise.jpg`. Assigned pictures appear once, and the scrapbook order is mixed. The bigger card shapes keep the star placeholders comfortable to tap. Opened pictures use `object-fit: contain` so the whole photo stays visible without cropping or stretching.

For each item, set `image` to a file path under `public` and write a caption or note. Example:

```js
{
  id: 'scrapbook-01',
  caption: 'The afternoon at the garden',
  note: 'We stayed until the sky turned gold.',
  image: '/photos/garden-afternoon.jpg',
}
```

Put that image at `public/photos/garden-afternoon.jpg`. In the browser, files in `public` are referenced from `/`, so `public/photos/garden-afternoon.jpg` becomes `/photos/garden-afternoon.jpg`. Leave `image: ''` to keep a framed placeholder. A click opens the photo and its note in a little memory card. To replace a supplied image, update its `image` path in `personalization.js`; keep each picture path on only one item if you want to avoid repeats.

For each letter, edit `title` and `note`. Its `position` controls where it is hidden; use `top`, `bottom`, `left`, and `right` values such as `'24%'`.

## Change wording and layout

| Change | File |
| --- | --- |
| Password, attempt messages, hint, music path and volume, scattered photos, scrapbook photos and letters | `src/data/personalization.js` |
| Welcome page text and flower-hunt headings, messages, progress, and found-flower cards | `src/App.jsx` |
| Flower names, short descriptions, discovery notes, and flower-card colors | `src/data/flowers.js` |
| Bouquet headline, controls, butterfly colors, and button to the scrapbook | `src/scenes/BouquetChapter.jsx` |
| Pixel flower shapes, bouquet spacing, bloom timing, gold paper wrap and ribbon, map floor, lighting, and camera | `src/components/PixelBouquetScene.jsx` |
| Bouquet reveal text and duration | `src/data/experience.js` |
| Password, garden hunt, scrapbook, photo cards, music button, and responsive styles | `src/App.css` |
| Base font, reset, and browser-wide styles | `src/index.css` |
| Browser tab title and description | `index.html` |

## Project structure

```text
src/
  App.jsx                       Password, welcome, flower hunt, scrapbook, and global music
  App.css                       Page styles, illustrations, interactions, and responsive layout
  index.css                     Base type and browser reset
  data/
    flowers.js                  Flower names, notes, and discovery colors
    experience.js               Reveal messages and duration
    personalization.js          Password, hint, failure messages, music, pictures, and letters
  components/
    PixelBouquetScene.jsx       Pixel bouquet and interactive 3D map scene
  scenes/
    BouquetLoading.jsx          Spinning four-petal transition
    BouquetChapter.jsx          Bouquet chapter controls and scrapbook link
public/
  audio_song/glue_song.mp3       Supplied looping background track
  photos/memory-01.jpeg ...      36 supplied photos, each assigned once
  photos/balloon-surprise.jpg    Balloon surprise photo in scrapbook card 6
design-concepts/                Earlier theme exploration
```

## Notes

- The flower hunt, photo frames, and hidden letters are all editable in the files above; no image model or external flower assets are required.
- The bouquet chapter is dynamically loaded after the garden quest. The production build currently reports a large 3D scene chunk, so slower devices may take a moment to load it.
