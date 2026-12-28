# The iPhone app

The app is a small Swift shell around the same game that runs on the website. The game's files are copied into the app when it is built, so it works with no internet at all. There is one copy of the game: nothing in `js/` is forked for the app. Everything that is different goes through **one file, `js/core/app.js`**, and does nothing on the website.

| | Website | App |
|---|---|---|
| Address | `https://…/king-of-the-bugs/` | `kotb://game/index.html` (served from inside the app) |
| Saves | the browser's localStorage | files in the app's own folder, copied to the player's own iCloud |
| Vibration | Android only | yes |
| Sharing | the browser's share sheet | the iPhone's share sheet |
| Internet | to load the page | never |

- iPhone only (`TARGETED_DEVICE_FAMILY = 1`), iOS 17.5 and later. On an iPad it runs as an iPhone app. Nobody has tried it on a Mac or on Apple Vision Pro, where Apple offers iPhone apps by itself: that is switched off in App Store Connect, not in the project.
- Bundle ID `com.kingofthebugs.game`, name **King of the Bugs**, version from `ios/project.yml`. CI may replace the bundle ID with the `BUNDLE_ID` secret.
- No third-party code, no analytics, no accounts, no ads, no purchases, no network requests.
- There are no sound files. Every song and sound is played by the game's own synth, so the app must not ship, need or test any recorded sound.

## Files

```
ios/
  project.yml                 XcodeGen spec (the .xcodeproj is generated, never committed)
  App/                        Swift: KingApp, GameView(Controller), GameFiles (scheme handler), Vault, Cloud, Bridge, Haptics
  App/Resources/              Assets.xcassets (icon, launch colour), PrivacyInfo.xcprivacy, entitlements
  App/Probe.swift             debug builds only: tells the UI tests which scene the game is in
  Tests/                      XCTest inside the app: files, vault, cloud, bridge, and the real game in a real WKWebView
  UITests/                    taps and screenshots
  ci/                         the scripts of the pipeline
  copy-game.sh                build phase: index.html style.css js assets → App.app/game  (not docs, tools, ios)
js/core/app.js                the page's side of the bridge, plus the iCloud logic
tools/app.js                  tests of app.js in Chromium with a pretend iPhone
.github/workflows/app.yml     build, test, TestFlight
.github/workflows/older.yml   the same tests on iOS 17.5 and 18
```

## The bridge

### 1. What the page finds when it starts

`js/manifest.js` loads `app-state.js` before anything else, but only when `location.protocol === 'kotb:'`. That file does not exist on disk. The scheme handler writes it at the moment it is asked for, so a reload (or a crashed web process) always gets what is stored **now**:

```js
window.__APP__ = {
  v: 1,                    // version of this contract
  version: "1.0", build: "12",
  store: { "kotb3_slot_0": "{…}", "kotb3_opts": "{…}" },   // every local file, as strings
  cloud: { "adv_k3f9…": "{…}" },   // everything in the iCloud store, or null when the build has no iCloud
};
```

The JSON is escaped so that no string in it can end the script (`<`, U+2028 and U+2029 as `\u…`).

### 2. Page → app

`webkit.messageHandlers.app.postMessage({do: …})` returns a promise (`WKScriptMessageHandlerWithReply`). Only the main frame of `kotb://game` is listened to. An unknown or malformed message is answered with `false`, never with a crash.

| Message | Reply | What it does |
|---|---|---|
| `{do:'set', k, v}` | `true` / `false` | Writes one local file, atomically. `k` must match `^[A-Za-z0-9_]{1,64}$`, `v` is a string of at most 4 MB. `false`: it did not get onto the disk. |
| `{do:'del', k}` | `true` / `false` | Removes one local file |
| `{do:'cloudSet', k, v}` | `true` / `false` | Puts one value in the iCloud store. Same key rule, at most 400 KB. |
| `{do:'cloudDel', k}` | `true` / `false` | Removes one |
| `{do:'buzz', ms}` | `true` | One tap of vibration. ≤8 selection, ≤14 light, ≤30 medium, else heavy. |
| `{do:'share', text}` | `'done'` `'cancel'` `'fail'` | The share sheet, with the text |
| `{do:'copy', text}` | `true` | Puts text on the clipboard |
| `{do:'paste'}` | string or `''` | Reads text from the clipboard (iOS asks the player first) |
| `{do:'open', page}` | `true` / `false` | Opens `'privacy'` or `'help'` in the browser. The addresses are in Swift: the page can't name one. |
| `{do:'ready'}` | `true` | The first picture is on the screen: the launch picture may go |
| `{do:'log', text}` | `true` | One line for the system log |

### 3. App → page

`App.native(type, data)`:

| Type | When |
|---|---|
| `'cloud'` `{why, all}` | The iCloud store changed. `all` is the whole store again, `why` is `'server'`, `'first'` (first download on a new phone), `'account'` (another Apple Account) or `'full'`. |
| `'sleep'` | The app goes to the background: save now. The app holds the phone awake for a few seconds so the writes get out. |
| `'wake'` | Back in front: let go of all buttons, wake the sound |
| `'sound'` | A call ended or the headphones changed: wake the sound |

## Where saves live

`Store.getItem / setItem / removeItem` in `js/core/app.js` is what the whole game uses instead of `localStorage`. On the website it **is** localStorage. In the app it reads from memory and sends every write to a file: `Application Support/Saves/<key>.json`, written atomically, with the one before it kept as `<key>.prev`. A file that can't be read (missing, empty, not text, or no longer whole JSON while the one before it is) is replaced by its `.prev`. The folder is part of the iPhone's own backup. The web view itself keeps nothing (`WKWebsiteDataStore.nonPersistent()`), because iOS may throw a web view's storage away.

If a write comes back `false`, the player is told, once.

**Save codes** (`Save.code`, `Save.decode`) are the same on the website and in the app, so a save can move either way. A code from a newer version (`v` above `SAVE_V`) is not taken in, and the player is told to update: this version would throw away the bugs it doesn't know. `BUGS`, `MOVES` and `MAPS` have no prototype, so a made-up bug called `constructor` is simply unknown.

## iCloud

`NSUbiquitousKeyValueStore`: it belongs to the player's Apple Account, only they can read it, and there is no server of ours. It needs the iCloud capability with key-value storage and **no** container. All decisions are made in `app.js`, so they can be tested without a phone; Swift only carries strings. The page doesn't know whether anybody is signed in to iCloud (the store answers `true` either way), so what the game says about iCloud has to be true for both.

**Adventures, not slots.** Every adventure gets an ID once (`G.aid`, random) and is stored as `adv_<aid>`:

```
{"v":1, "at": savedAt, "slot": 0, "save": "<the save, as JSON text>"}      or      {"v":1, "gone": time, "trail": "…"}
```

**Clocks don't decide, trails do.** iCloud takes a write with no internet and settles it later, so two phones can both believe that iCloud agreed with them, and a time can't tell which of them went on from what. So every save made in the app carries its history: `G.trail`, a string of points like `k3f9a.12 p0qz1.5` (a random name for each sitting, and how many saves with something new in them). Has one side been through the point where the other one stands? Then it is the later one. Have both been somewhere the other hasn't? Then it was played on both. (Only walking about is no new point: it goes along with `at`, and the later one has it.) A `gone` mark carries the trail of what was erased. Apart from that `at` is only for showing and sorting.

`kotb3_sync` (local) remembers for each ID the point that this phone and iCloud last agreed on: the **base**. It only decides what a missing entry means, and it is forgotten when iCloud has news and the entry isn't in it. It also remembers the trails of the last 30 adventures erased here, so that iCloud can't bring them back.

**Trading places.** With three full slots the Load screen can swap an adventure here for one that waits in iCloud. The one that leaves gets a new ID, and `kotb3_away` (local) keeps a copy of it (the last eight, because somebody may look through all that waits before iCloud has answered once). After every start and whenever iCloud has news, a copy that iCloud doesn't have any more is sent again. It goes when the adventure is in a slot here again, when somebody has played on in it, or when it was erased. What iCloud still has under the old ID is an earlier state of it and is removed, or enough trades would fill iCloud. **Only at the moment of a trade, never at every look:** another phone may still have it in a slot under the old ID and sends it again, and then the two would erase and send it forever. The new ID also means that a `gone` mark counts for every adventure whose latest point is in its trail, whatever its ID: what was traded and then erased here goes on the other phones too.

**A new game over an old one.** From the player's yes until the new game is written (`App.hold`) nothing moves into that slot. If iCloud brings a later state of the old one meanwhile, that isn't what the player agreed to lose: it stays in iCloud and goes into a free slot afterwards.

| This phone since the base | iCloud since the base | What happens |
|---|---|---|
| same | same | nothing |
| played | same or missing | goes up |
| same | played | comes down |
| same | missing | nothing is deleted here (only a `gone` mark does that). When iCloud then reports a change (`first` or `server`) and it is still missing, it goes up again: iCloud may throw away what was written just before its news came. After a change of account it stays here until then, or until somebody plays it. |
| played | played | **both are kept**: ours stays, theirs goes in a free slot as its own adventure. No free slot: the player chooses. The question only comes in the adventure it is about, or on the title. |
| not here | there | goes into a free slot. No free slot: it waits in iCloud, and the Load screen says so. |
| same | `gone` | erased here too |
| played | `gone` | ours stays and goes up again |

- Nothing that somebody has played is ever deleted or replaced without being asked, except the exact cases above where nothing is lost.
- The adventure being played right now is never swapped under the player's thumbs. If iCloud has a later one, the game asks at the next quiet moment in the world.
- Going up is limited: at most every 20 seconds, and always when the app goes to sleep and when the player saves by hand.
- A save from a **newer** version of the game (`G.v` or the wrapper's `v`) is left alone, and the player is told to update.
- Broken or oversized values are ignored, never written over by accident.
- Switch: **Options → iCloud** (only in the app, on by default). Off: this phone neither sends nor receives. What is in iCloud stays there.

## Looks

- The picture and the red buttons fill the screen; `env(safe-area-inset-*)` keeps things out of the way of the island and the home bar. The web view never scrolls, zooms, bounces, selects text or shows link previews.
- Swipes from the bottom edge need two goes (`preferredScreenEdgesDeferringSystemGestures`), because that's where thumbs are.
- Launch screen: `#0c0d16`, then the icon in the middle until `ready`.
- iOS may end the page's process, or only the one that draws for it (then every picture the game has kept is empty and nobody tells the page). The app notices both and starts the game again. In the second case it sends `sleep` first, so the game saves.
- Words: the app never says browser, page, tab, reload or website about itself.

## Safety

- `Content-Security-Policy` on every file: nothing may be loaded or sent anywhere but `kotb:`.
- The web view may not navigate anywhere else, open windows, or see files outside `game/` (no `..`, no links out).
- `isInspectable` only in debug builds.
- What comes out of iCloud or out of a save code is treated as something a stranger wrote.

## The pipeline

`.github/workflows/app.yml` tests the app in simulators and then makes the real build. It does that on every branch, but only `main`, or somebody who starts it by hand, sends the build to TestFlight. The repository and its logs are public, so no step may print a secret, a team or a name (`ios/ci/hush.sed` takes them out of Apple's messages).

| Step | What it does |
|---|---|
| Keys | Cleans up the four secrets and writes the key where Apple's tools look for it. A secret is missing: after a push a warning, and the build is only checked; red when started by hand. |
| Archive, look into it | A build without a signature, and `check-app.sh`: is everything in it, and nothing else? |
| Rehearse | `export.sh … --rehearse` writes the entitlements into a copy and reads them back, with and without iCloud. It needs no secret, so every branch does it. |
| Is there an app? | `asc.py` registers the bundle ID, switches on iCloud for it and looks for the app in App Store Connect. If Apple says no, the last line says what to do. |
| Sign | `export.sh` lets Apple sign the archive, and looks into the file that comes out. If that fails, it tries once more after half a minute. |
| Upload | To TestFlight. A version that Apple has already approved is not sent: a warning after a push, red when started by hand. |

- **Never without iCloud by accident.** If Apple doesn't sign the app twice in a row, for whatever reason, the pipeline stops and nothing goes out. Only a run started by hand with `allow_without_icloud` ticked goes on without it. `KBCloudAvailable` in `Info.plist` is then `false`, and the game hides everything about iCloud.
- **A new version:** Apple takes no more builds for a version it has approved. Raise `MARKETING_VERSION` in `ios/project.yml` (1.0, then 1.1) before the next push to `main`. The build number is the number of the run and goes up by itself.
- **Before April 2027: move to Xcode 27** (written on December 27, 2026). Apple's words after every upload: "Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later" (90725). GitHub's `macos-26` only ever has Xcode 26; Xcode 27 is on a runner of its own, `xcode-27`. Start a run by hand with `runner` set to `xcode-27` and `upload` off, and look at its pictures. If they are right, change `macos-26` to `xcode-27` in `app.yml`: the default of the input, and `runs-on` in both jobs. With the iOS 27.1 SDK or later the store also wants pictures for the iPhone Duo from then on.
- **iOS 17.5 and 18:** `older.yml` runs the same build and the same tests on the two older iOS that the app still allows and `app.yml` doesn't have. It needs no secret and sends nothing to Apple. Start it by hand before a release that changes `ios/`, `style.css`, `js/core/app.js` or `js/audio/audio.js`; it can take an hour. The app asks for 17.5 because on 17.0 the tests stopped halfway, right after the page's process was killed, and Apple's own test runner fell over as well. Nobody is left out: every iPhone that runs iOS 17 can have 17.5, and iOS 18 too.

## What is tested, and what only a real iPhone can show

Every push runs the tests on a small and a large iPhone in the simulator: the story bot from the bed to the credits, a real battle, eight of the mini-games (not the light beam game), all the menus, saves that outlive a reload and a killed process, the share sheet, copy and paste, the way to the privacy page, both ways round, and a film of the launch that must not have a white flash in it. `tools/app.js` tries every case of the iCloud table with pretend phones. A simulator has no motor, no Apple Account and a Mac's speed, so before a release somebody has to try these by hand:

- **Vibration.** Does it feel right, and is it too much after ten minutes of walking?
- **iCloud between two iPhones** with the same Apple Account: an adventure arrives, goes on there, comes back. Both played without internet: both are kept. Erased on one: gone on the other. And an iPhone that isn't signed in to iCloud at all.
- **Sound:** the switch on the side, with Options → On silent both ways. A phone call and an alarm in the middle of a song. Headphones in and out. Music from another app: with On silent on, the game takes its place, and it must go on after the game was left, the second time and the third time too. (The simulator shows that WebKit gives the sound back every time. But there no app ever stops another one's music.)
- **An old iPhone** (XS, XR, SE): how long is the icon there when it starts, is it smooth in the city and in battles, does it get warm, does it start again by itself after an hour with other apps in between?
- **Thumbs:** walking near the bottom edge without leaving the game by accident, and in landscape with the island on either side.
- **Save codes:** Send to Notes really makes a note, and iOS asks before it lets the game read the clipboard when the code comes from Notes.
- **A game controller,** and the screen staying on while somebody plays with one.
