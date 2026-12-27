# App Store listing

Everything that gets typed or pasted into App Store Connect. On github.com each gray box has a copy button. The number in a heading is Apple's limit. **What the owner has to do** is the numbered list at the end.

Two things decide whether this text is true, so look at them first:

- **Is iCloud in the build?** The pipeline can make a build without iCloud (`KBCloudAvailable` = false in `Info.plist`, see `docs/APP.md`). In that case leave out every line marked **[iCloud]** below, and take iCloud out of `privacy.html` and `help.html`.
- **Is the recorded title song gone?** `docs/APP.md` says the app must not ship any recorded sound. The RIGHTS lines in the review notes are only true once it is gone.

## App Information

Limits: [app information](https://developer.apple.com/help/app-store-connect/reference/app-information/app-information/), [version information](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information/).

### Name (30 characters)

```
King of the Bugs
```

If App Store Connect says the name is taken, use one of these:

```
King of the Bugs: The Hum
```

```
King of the Bugs: Mosswick
```

A name can only be checked for real by creating the app record. There is already a "King of Bugs: Tower Defense" from another developer. It is a different name and a different kind of game, but it is close.

### Subtitle (30 characters)

```
A bug-catching pixel adventure
```

### Other fields

| Field | Value |
|---|---|
| Primary language | English (U.S.) |
| Bundle ID | `com.kingofthebugs.game` |
| SKU | `kingofthebugs-1` (only you see it; it can't be changed later) |
| Primary category | Games, with the subcategories Role Playing and Adventure |
| Secondary category | none |
| Content rights | No, it does not contain, show or access third-party content. (The three fonts are open source; their license is in `licenses.txt` and inside the app.) |
| License agreement | Apple's standard one |
| Price | Free |

### Support URL

```
https://thomasragosta1.github.io/king-of-the-bugs/help.html
```

Apple says this page "must lead to actual contact information". The help page leads to the game's public Issues page, which needs a free GitHub account. If App Review finds that too little, add an email address made just for the game.

### Privacy Policy URL (typed in on the App Privacy page)

```
https://thomasragosta1.github.io/king-of-the-bugs/privacy.html
```

### Marketing URL

Leave empty.

### Copyright

Apple adds the © sign. Put your own name in place of the brackets, only in App Store Connect, not in this file.

```
2026 [your name as on your Apple Developer account]
```

## Version page

### Promotional text (170 characters)

Can be changed at any time without a review.

```
You wake from a ten-year nap with somebody else's bug. Catch 120 kinds, win eight Crests, and find out who has yours. No ads, no purchases, no internet needed.
```

### Description (4000 characters)

Leave out the lines between the two [iCloud] marks if the build has no iCloud, and always leave out the marks themselves.

```
You wake from a ten-year nap with somebody else's bug.

Yours is out there somewhere. So is the reason you slept so long. King of the Bugs is a bug-catching adventure in bright pixel art: walk through towns and tall grass, wade into ponds, meet very odd people, and raise a team of bugs, with one of them walking right behind you.

It starts as a sunny walk. Then it goes somewhere else entirely.

CATCH THEM
• 120 kinds of bugs, from ladybug larvae to things that glow in the deep. Most are real, and so are the facts about them.
• Wear a wild bug out a little, then throw the net.
• Fish for water bugs with a stick, a string and a cookie crumb.

RAISE A TEAM
• Turn-based battles that move fast. Press at the right moment to hit harder.
• Bugs grow, learn new moves and change shape, the way real ones do.
• Win eight Crests, each in a place of its own.

GET LOST
• A complete story in fourteen chapters, funny first and warm all the way.
• Towns, woods, a desert, a city, an ant colony from the inside, and places that are harder to explain.
• More than a hundred odd things that have nothing to do with the story. Nobody will tell you where they are.
• Minigames, bug safaris, clothes to wear, and a hotel for all the bugs you can't carry.

PLAY IT YOUR WAY
• Tap where you want to go, or use the buttons on the screen.
• Play with one thumb, left-handed, upright or sideways.
• Turn the guide on for an arrow and a goal, or off to find your own way.
• Slower text, easier timing, no flashing and no screen shake are all in Options.

YOURS TO KEEP
• The whole game is on your phone. It works on a plane, in a tent and under a blanket.
• It saves by itself, and there is room for three adventures.
[iCloud]
• Your adventures can follow you to your other iPhone through your own iCloud.
[iCloud]
• No account, no ads, no purchases, no tracking. We collect nothing.

Long live the King.
```

### Keywords (100 bytes)

Separated by commas, no spaces after them. The words in the name and the subtitle already count, so they are not repeated.

```
insect,beetle,moth,butterfly,catch,creature,collect,rpg,retro,battle,fishing,story,offline,monster
```

### What's New in This Version (4000 characters)

App Store Connect does not show this field for a first version. For the first update, start from this and write what really changed:

```
Thank you for playing. This update fixes the things you told us about. Your adventures are safe and pick up right where you left them.
```

### Screenshots

- An iPhone-only app needs one set. Apple requires at least one picture for the **iPhone with Dynamic Island (medium display)**: 1206 × 2622 or 1179 × 2556. Pictures for the **large display** (1320 × 2868, 1290 × 2796 or 1260 × 2736) are worth adding, because they are what people with a big phone see. Make both sets.
- 1 to 10 pictures a size, .png or .jpg, with no transparency. No iPad pictures. ([Apple's list](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/))
- They must show the game being played, not just the title screen (guideline 2.3.3), and be fine for everybody to look at, whatever the app's own rating is (2.3.8).
- From April 2027, apps built with the iOS 27.1 SDK or later also need iPhone Duo pictures.

Six moments, in this order. The first three are what people see before they scroll.

| | Moment | Caption |
|---|---|---|
| 1 | A battle in tall grass, with the FIGHT, NET, BAG, BUGS and RUN buttons showing | Catch 120 kinds of bugs |
| 2 | Mosswick in the morning, with your bug walking behind you | Somebody has your bug |
| 3 | A talk with one of the odd people, with a choice on the screen | Meet very odd people |
| 4 | The Bugdex, open at a good-looking bug | Get to know every one |
| 5 | Fishing, with a dark shape in front of the crumb | A stick, a string, a cookie crumb |
| 6 | Mushi City at night | It goes somewhere else entirely |

Don't use anything after chapter 8: those pictures give the story away.

## App Privacy

- "Do you or your third-party partners collect data from this app?" → **No, we do not collect data from this app.** Then **Save**, then **Publish**.
- The store shows **Data Not Collected**. It matches `ios/App/Resources/PrivacyInfo.xcprivacy`.

Why that is right: Apple counts data as collected when it is sent off the device in a way that lets the developer or a partner read it ([definition](https://developer.apple.com/app-store/app-privacy-details/)). The game sends nothing to anyone.
Saves in iCloud use Apple's key-value storage: they go from the player's iPhone to the player's own iCloud account, and the developer has no way to read them. Apple's page does not name key-value storage, so this follows from the definition; it is not something Apple says word for word.
Download numbers, and crash reports and usage from people who [agreed to share them](https://developer.apple.com/app-store-connect/analytics/), come from Apple. Apple says a developer does not have to declare what Apple itself collects. The privacy policy mentions them anyway.

## Age rating

App Information → Age Ratings → Set Up. The questions are [Apple's current list](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/). **Result: 13+** (Apple shows 12+ on iPhones older than iOS 26, and some countries have their own number).

Two answers each lead to 13+ on their own: frequent cartoon violence, because the game is built on bug battles, and infrequent drug references, because of the dream truffle and the mad honey. Answer honestly even if a lower number looks nicer: guideline 2.3.6 asks for it, and a wrong rating can hold the app up.

| Question | Answer | Why |
|---|---|---|
| Parental controls | No | |
| Age assurance | No | |
| Unrestricted web access | No | The app can only open its own two pages, privacy and help, in Safari |
| User-generated content | No | A name you type stays on the phone |
| Social media, and social media disabled under 13 | No | |
| Messaging and chat | No | |
| Shared location | No | |
| Advertising | No | |
| Profanity or crude humor | **Infrequent** | No swearing. Jokes about dung and burps, and a few insults: "First lesson: it's dung. Get over it." (`js/chapters/ch10.js:1158`), "Will he, um, poop it out?" (`js/chapters/ch07.js:1196`), "He won't shut up." (`js/chapters/ch01.js:498`), "You had to act stupid" (`js/chapters/ch05.js:379`) |
| Horror or fear themes | **Infrequent** | A gray silence that swallows places, and a ten-year coma: "You've been in a coma. For ten years." (`js/chapters/ch13.js:462`), "A skeleton, with a ticket." (`js/chapters/ch12.js:742`), "A skull. The Old Antlion keeps the ones he liked." (`js/chapters/ch07.js:1163`), "I was abducted" (`js/chapters/ch06.js:706`) |
| Alcohol, tobacco, or drug use or references | **Infrequent** | You eat a truffle that makes you dream: "You eat it where you fell, and it shows you the end of the dream." (`js/chapters/ch03.js:924`), in a place called "HIGH, HIGH, HIGH" (`js/chapters/ch04.js:586`). You taste mad honey: "Then smoke. Then Tuesday. Then a color." (`js/chapters/ch05.js:569`) A mushroom makes you small: "One side makes you smaller." (`js/chapters/ch10.js:792`) Someone sold pills: "I used to sell the pills." (`js/chapters/ch08.js:1389`) Nobody drinks or smokes: the tiny bar has "One drop of lemonade" (`js/chapters/finds_city.js:158`), and the ants' inn has "a thimble of honeydew" (`js/chapters/ch10.js:1536`) |
| Dating and relationships | No | |
| Medical or treatment information | None | Only story and jokes, no advice: "I've been putting allergy medicine in your tea since the wedding." (`js/chapters/ch05.js:348`) |
| Health or wellness topics | No | |
| Mature or suggestive themes | **Infrequent** | Nothing sexual. Apple also lists "psychological trauma" here, and the story is about losing ten years and a friend who feels guilty: "Leave it alone for ten years, and it makes things up." (`js/chapters/ch13.js:476`) |
| Sexual content or nudity | None | |
| Graphic sexual content and nudity | None | |
| Cartoon or fantasy violence | **Frequent** | Bugs battle bugs through the whole game, with moves like "Death Ray (Mild)" (`js/data/moves.js:143`). No blood. A beaten bug is "worn out" and is fine again after a rest |
| Realistic violence | None | |
| Prolonged graphic or sadistic realistic violence | None | |
| Guns or other weapons | **Infrequent** | A joke item, "A VERY BAD SWORD. The owner lost." (`js/chapters/ch10.js:1027`), and a gate of lasers: "Red laser beams block the way east." (`js/chapters/ch09.js:670`) |
| Gambling | No | No real money anywhere |
| Simulated gambling | None | No betting. The closest things: a machine that takes 500 game coins and always gives the same bug, "It costs 500 coins." (`js/chapters/ch08.js:1020`); an arcade that is free, "You win tickets, I give you things." (`js/chapters/ch08b.js:853`); and a figure of speech, "She bet a cookie on it." (`js/chapters/ch14.js:300`) |
| Contests | **Infrequent** | Bug contests, safaris and a fishing contest, only against people in the game |
| Loot boxes | No | Nothing can be bought |

Made for Kids: **No**. The rating is too high for it, and nothing in this listing may say that the game is for kids (guideline 2.3.8).

## Export compliance

Already answered in the build: `ITSAppUsesNonExemptEncryption` is `false` in `ios/project.yml`, so App Store Connect does not ask. If it ever does: the app has no encryption of its own. ([Apple](https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance/))

## App Review information

- Sign-in required: **No**.
- Contact: your own name, phone number (starting with +) and email. Only Apple sees them. Don't write them in this file.

### Notes (4000 bytes)

Say only what the build really does. Before you paste this, try numbers 4 and 5 on your own iPhone and make sure the privacy link is where the text says. Take out anything that isn't true. Leave out the lines between the [iCloud] marks if the build has no iCloud, and always leave out the marks.

```
King of the Bugs is a complete single-player adventure game. There is no account, no sign-in, no purchase, no ad and no demo mode: everything is open from the start.

HOW TO PLAY
Tap New Game, choose to play with the guide, and type a name. Then follow the arrow. Tap where you want to walk, tap people to talk, or use the buttons on the screen. Your first bug, battle and catch all come in the first chapter.

WHAT MAKES IT AN APP
1. It is fully offline. All of the game is inside the app. It makes no network requests at all. To check: turn on Airplane Mode, open the app and play.
2. Saves are files in the app's own folder and are part of the iPhone's backup. The game saves by itself about once a minute and when you leave the app. To check: play, swipe the app away, open it again, tap Continue.
[iCloud]
3. Adventures sync through the player's own iCloud (key-value storage). To check: play on one iPhone, save with MENU, then SAVE, then open the app on a second iPhone with the same Apple Account. The adventure is under Load. The switch is MENU, then OPTIONS, then iCloud.
[iCloud]
4. Vibration: hits, catches and buttons can be felt. The switch is MENU, then OPTIONS, then Vibration.
5. Game controllers: connect one and walk with the stick. A talks and confirms, B goes back.
6. Save codes: MENU, then SAVE, then Get a save code turns an adventure into text that the player can keep in Notes or share with the iOS share sheet.

PRIVACY POLICY
In the app: on the title screen, tap Options, then About (the last line), then Privacy. It opens our page in Safari. The app collects no data.

AGE RATING
We answered frequent cartoon violence (turn-based battles between bugs, no blood) and infrequent drug references (a truffle and a honey that cause a dream, played as a joke).

RIGHTS
The story, pictures, music and code were made for this game. The three fonts are under the SIL Open Font License, which is included in the app.
```

## What the owner has to do

All of it works on a phone. For App Store Connect use **appstoreconnect.apple.com** in Safari: Apple's App Store Connect app can show the status and handle TestFlight and submissions, but Apple's page about it does not mention creating an app. If a page is cut off, tap the page menu in the address bar and choose Request Desktop Website.

**Get the build going**

1. **Check the agreement.** Open App Store Connect → **Business**. If Apple shows a new agreement, sign it. Only the Account Holder can. A free app does not need the paid agreement, bank details or tax forms.
2. **Say whether you are a trader.** Same place: **Agreements** → **Compliance** → **Digital Services Act**. Apple wants an answer even if you don't sell anything in Europe. For a free game made as a hobby, Apple says you "may not be considered a trader", but it is your decision. A trader's address, phone number and email are shown on the store. ([Apple](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/))
3. **Get the API key.** If you still have the one from another app of yours (the .p8 file, its Key ID and the Issuer ID), use the same one: a team key works for all your apps. If not: **Users and Access** → **Integrations** → **App Store Connect API** → **Team Keys** → **+**, any name, access **Admin**. Tap **Download** and save the .p8 file in Files. It can be downloaded only once. Note the **Key ID** and, above the list, the **Issuer ID**. Never send the file to anyone and never put it in the repository.
   - It has to be a team key: Apple's individual keys can't register apps. Admin is what developers report is needed for signing without a Mac; Apple's own page does not say it.
4. **Add five secrets.** On github.com open the king-of-the-bugs repository → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**. The names must be exactly these:

   | Name | What goes in it |
   |---|---|
   | `ASC_KEY_ID` | The Key ID |
   | `ASC_ISSUER_ID` | The Issuer ID |
   | `ASC_KEY_P8` | Everything in the .p8 file, with the BEGIN and END lines |
   | `APPLE_TEAM_ID` | Ten letters and digits: developer.apple.com/account → Membership details → Team ID |
   | `BUNDLE_ID` | `com.kingofthebugs.game` |

   Secrets can't be copied from the other repository. GitHub never shows a saved secret again.
5. **Run the pipeline once.** Repository → **Actions** → the app workflow → **Run workflow**. This first run registers the bundle ID with Apple. It may stop at the upload with a message that there is no app record yet. That is fine: the next step makes it.
6. **Create the app.** App Store Connect → **Apps** → **+** → **New App**: iOS, the name from above, English (U.S.), bundle ID `com.kingofthebugs.game`, the SKU from above, Full Access → **Create**. If the name is taken, use a fallback name. ([Apple](https://developer.apple.com/help/app-store-connect/create-an-app-record/add-a-new-app/))
7. **Run the pipeline again.** When it is green, the build shows up under **TestFlight** after Apple has processed it, often within half an hour.

**Try it on your own iPhone**

8. **Install TestFlight** from the App Store.
9. In App Store Connect: your app → **TestFlight** → **+** next to Internal Testing, name the group, invite yourself, and add the build. Open the email on your iPhone → **View in TestFlight** → **Accept** → **Install**. No review is needed for this. ([Apple](https://developer.apple.com/help/app-store-connect/test-a-beta-version/add-internal-testers/))
10. **Play it.** Try these, because nobody can try them without a real iPhone: sound with the silent switch on and off, vibration, a phone call in the middle of a battle, Airplane Mode, a controller if you have one, and swiping the app away and coming back. **[iCloud]** Two iPhones with your Apple Account: does the adventure arrive?

**Fill in the store page**

11. **App Information:** name, subtitle, categories, content rights, then the age rating with the table above. Check that it says **13+** at the end.
12. **App Privacy:** the privacy policy address, "No, we do not collect data", **Save**, **Publish**.
13. **Pricing and Availability:** price 0. For availability choose **Specific Countries or Regions**, select all, then take out **China mainland** and **Vietnam**. Both want a government license for games. ([Apple](https://developer.apple.com/help/app-store-connect/reference/app-information/app-information/))
14. **The version page:** promotional text, description, keywords, support address, copyright, screenshots, and the App Review information. Copy each gray box, and watch the **[iCloud]** marks.
15. **Accessibility:** optional for now. Skip it, or claim only what you have tried. Don't claim VoiceOver: the game is one big picture and VoiceOver can't read it.

**Send it**

16. On the version page tap **+** next to **Build** and choose the one you tested. Choose **Manually release this version** if you want to pick the day yourself.
17. Tap **Add for Review**, then **Submit for Review**. ([Apple](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app/))
18. If Apple says no, the reason is in App Store Connect under App Review. It is normal the first time. Bring the exact words back here and answer from there.

The name on your Apple Developer account is shown on the store as the seller. For a personal account that is your legal name. ([Apple](https://developer.apple.com/programs/enroll/))
