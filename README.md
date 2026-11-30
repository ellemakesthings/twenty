# 003 · Twenty

*Twenty phrases. Taught by the people you'll say them to.*

Twenty is a language app for a business trip. It doesn't try to make you fluent. It teaches the twenty phrases that carry a trip, from the airport to the dinner, and each one is taught by the person you'll actually say it to. You hear their reply, practice understanding it, say your line out loud, and stamp it when you use it for real.

Two cities: **Mexico City** (Spanish) and **Shanghai** (Mandarin).

![Twenty: the crowd, a phrase, practice, the crossing, in Shanghai and Mexico City](screenshots/twenty-hero.png)

**Watch the walkthrough:** [reels/Twenty walkthrough.mp4](reels/Twenty%20walkthrough.mp4) (vertical, with voiceover).

## What it does

- **The Crowd.** Home is a yellow poster of people walking past. Your six crew stand still among them, cut out and labeled: the airport driver, the hotel front desk, the office receptionist, your client (Manager Wang or Daniela), their colleague, and the server at the business dinner. Tap anyone to meet them.
- **A phrase is a conversation.** Your line is in white, and the crew member's two replies are in navy, each in their own voice, with the sound of their place underneath (the car, the lobby, the dinner). Pinyin or a Spanish pronunciation guide sits under every line, along with one culture note a textbook would skip.
- **Practice is about the answer.** First you hear the reply and pick what it meant, twice. Then you hold to speak and the browser checks you said the phrase, or you record yourself and compare by ear.
- **Punched.** Each practiced phrase gets a hole punched in the time card, and its circle on the Crossing fills with a photo of that moment.
- **Said it for real.** When you use a phrase out in the world, stamp it with where you were, who you said it to and how it went. The Log becomes a record of real moments instead of a streak.
- **Twenty for twenty.** Finish all twenty and the people you met become a poster you can save.
- **Your settings.** Your own voice (her / him), slow speed, guide show / tap / hide, English on or off, phrase size, and ambient sound.
- **Offline and private.** It installs to a phone's home screen and works offline. Progress stays on the device.

## The 20 (business trip)

To this address, please · I have a reservation · Where's the restroom? · Good morning · Nice to meet you · I'm … from … · Here's my card · I have a meeting with … · Sorry I'm late · Could you say that again? · A little slower, please · My Spanish / Chinese is basic · Sounds good · **Let me check and get back to you** · Thank you for your time · Cheers! · This is delicious · The check, please · Let's stay in touch (WhatsApp in Mexico City, WeChat in Shanghai) · Looking forward to working together

## What's in here

| | |
| --- | --- |
| `browser/` | The complete app (12 MB). Plain HTML/JS with no build step, plus all the audio, photos and fonts. Runs offline |
| `screenshots/` | Every key screen in both cities, plus both finish posters |
| `INSTALL.md` | How to open it, put it on your phone and host it |

## How it was made

- **Content:** 2 cities × 20 phrases × 2 replies, culture tips and scenes, checked by a validator for formal register (*usted*, 您), tone-marked pinyin, simplified characters only and exactly twenty phrases.
- **Voices and sound:** ElevenLabs. 240 voice clips (your line in a female and a male voice, natural and slow, plus every reply in its crew member's own voice), 12 ambience loops and 3 interface sounds. Every clip was transcribed back with Whisper and checked against the script. 干杯 kept coming out as the Japanese "kanpai" until the model got Mandarin context.
- **Photos:** 128 images from Seedream (plus a few Nano Banana Pro retakes), cut out with BiRefNet: the crew, 30 crowd extras, overhead walkers, a scene for every phrase, and props.
- **Design:** the Humans and Work direction. A crowd of cut-out people, top-down views, highlighter yellow, navy speech bubbles. Archivo, Instrument Serif and Noto Sans SC, with the Chinese font cut down to the 175 characters the app uses (17.8 MB to 106 KB).

Built November 2026. Play it at [code-sketches-cyan.vercel.app/twenty/play](https://code-sketches-cyan.vercel.app/twenty/play/), or see [INSTALL.md](INSTALL.md) to run your own copy.
