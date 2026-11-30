# Install guide

## Get it

Play it in your browser right now: **https://code-sketches-cyan.vercel.app/twenty/play/**

Or run your own copy. You need `git` and Python 3 (already on every Mac):

```sh
git clone https://github.com/ellemakesthings/twenty.git
cd twenty/browser
python3 -m http.server 8000
```

Then open **http://localhost:8000**.

Twenty is a folder of web files (`browser/`). There's nothing to install or build, and it doesn't need an internet connection once it's loaded.

## On your phone (recommended)

Speech practice, home-screen install and offline mode all need a real web address. The quickest way to get one:

1. Go to **app.netlify.com/drop** and drag the `browser` folder onto the page. You get a link in a few seconds. (Vercel or GitHub Pages work too.)
2. Open the link on your phone.
3. Add it to your home screen:
   - **iPhone (Safari):** tap Share ▸ **Add to Home Screen**.
   - **Android (Chrome):** tap ⋮ ▸ **Install app**.

It opens full screen with the "20" icon. After the first launch it works offline, including all the audio.

The first time you hold the mic to practice, the phone asks for microphone permission.

## On your computer

The app uses the browser's audio and speech features, which browsers only allow from a web address, so serve the folder instead of double-clicking it:

```sh
cd twenty/browser
python3 -m http.server 8000
```

Then open **http://localhost:8000** in Chrome. On a laptop it shows as a phone-sized column.

### Quick try on your phone over Wi-Fi

With the server above running, find your Mac's address in **System Settings ▸ Wi-Fi ▸ Details** (for example `192.168.1.20`). Open `http://192.168.1.20:8000` on your phone. Everything works except offline mode and speech recognition, which need `https`.

## Handy links

| Add to the address | Does |
| --- | --- |
| `?demo=1&city=shanghai` | Opens with sample progress (6 said, 2 stamped). Use `city=cdmx` for Mexico City |
| `?demo=20&city=cdmx#/done` | Jumps to the finished "Twenty for twenty" poster |
| `#/you` | Settings: voice, slow speed, guide, English, size, ambient, city, start over |

Demo links overwrite that city's progress on the device.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| No sound | Tap anything first (browsers block sound until you interact). On iPhone, check the silent switch. Ambient sound can be turned off in You. |
| The mic doesn't hear me | It needs `https` and permission. Speech checking runs in Chrome and Safari. Without it, Twenty records you so you can compare by ear, and "I said it out loud" always works. |
| Old version after an update | Close the app fully and open it again. The new version loads in the background on the first launch. |
| Lost progress | Progress lives in the browser and the address it was made in. Clearing site data, switching browsers or using a different link starts fresh. |

## Changing it

`browser/` is plain HTML, CSS and JavaScript with no build step. The phrases, replies and crew live in `browser/packs-business.js`, and the screens in `browser/app.js`. When you change something, also change the `CACHE` name at the top of `browser/sw.js` so installed copies pick up the update.

The Chinese font is cut down to the characters the app uses. If you add Chinese text with new characters, swap `browser/fonts/` for the full Noto Sans SC from Google Fonts.
