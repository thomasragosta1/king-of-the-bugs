# App Store listing

First the list of what to do, then everything that gets typed or pasted into App Store Connect. On github.com each gray box has a copy button. The number in a heading is Apple's limit.

## What the owner has to do

All of it works on a phone, from top to bottom. When something needs somebody who can change the game, bring it to the chat where the game is made. For App Store Connect use **appstoreconnect.apple.com** in Safari, not Apple's app of the same name: that one can't create an app. If a page is cut off, tap the page menu in the address bar and choose **Request Desktop Website**.

**A way to reach you**

1. **Make an email address for the game.** Not your private one, because everybody will be able to read it. Any free mail service will do. Send an email to it and see that it arrives. Apple wants a way to reach you on the support page, so the address goes on two pages. Say it in the chat and it gets put in, or do it yourself: open the file on github.com, tap the pencil, and look near the end for the line with `EMAIL`. Paste the line from here under it, write your address where it says `ADDRESS` (twice), and tap **Commit changes**.

   In `help.html`:

   ```html
   <p>The best way is an email to <a href="mailto:ADDRESS">ADDRESS</a>. Only we can read it.</p>
   ```

   In `privacy.html`. Change the date a few lines further down, too:

   ```html
   <p>Questions? Write to <a href="mailto:ADDRESS">ADDRESS</a>. We use what you send us only to answer you.</p>
   ```

   The next steps don't have to wait for this. It has to be there before you send the app in (step 18).

**Get the build going**

2. **Check the agreements.** App Store Connect → **Business** → **Agreements**. If Apple shows a new one, sign it. Only the Account Holder can. A free app does not need the paid agreement, bank details or tax forms.
3. **Say whether you are a trader.** On the same page, further down under **Compliance**: **Digital Services Act** → **Complete Compliance Requirements**. If there is nothing to complete, you have answered it before. Apple wants an answer even if you don't sell anything in Europe. For a free game made as a hobby, Apple says you "may not be considered a trader", but it is your decision. A trader's address, phone number and email are shown on the store. ([Apple](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/))
4. **Get the API key.** If you still have the one from another app of yours (the .p8 file, its Key ID and the Issuer ID), use the same one: a team key works for all your apps. If not: **Users and Access** → **Integrations** → **Team Keys** → **Generate API Key**, or **+** if there is a key already. Any name, access **Admin**. (The very first time Apple may want you to tap **Request Access** before that.) Tap **Download** and save the .p8 file in Files. It can be downloaded only once. Note the **Key ID** and, above the list, the **Issuer ID**. Never send the file to anyone and never put it in the repository.
   - It has to be a team key: Apple's individual keys can't register apps. Admin is what developers report is needed for signing without a Mac; Apple's own page does not say it. ([Apple](https://developer.apple.com/help/app-store-connect/get-started/app-store-connect-api/))
5. **Add four secrets.** On github.com open the king-of-the-bugs repository → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**. The names must be exactly these:

   | Name | What goes in it |
   |---|---|
   | `ASC_KEY_ID` | The Key ID |
   | `ASC_ISSUER_ID` | The Issuer ID |
   | `ASC_KEY_P8` | Everything in the .p8 file, with the BEGIN and END lines |
   | `APPLE_TEAM_ID` | Ten letters and digits: developer.apple.com/account → Membership details → Team ID |

   Secrets can't be copied from another repository. GitHub never shows a saved secret again.
6. **Start the pipeline.** The same repository → **Actions** → **App** → **Run workflow**. Leave the branch and the boxes as they are and tap the green button. It takes about half an hour, most of it for the tests. This first run registers the app's ID with Apple and then stops, in red, with the words **Everything is ready, but App Store Connect has no app yet**. That is right: the next step makes it.
   - To see the words, tap the run and scroll down to **Annotations**. If something else is wrong with your keys or with Apple, the words there say what to do.
   - If it stops in one of the **Tests**, it is not about you. Start it again. If it stops there twice, bring it to the chat.
   - If it shows as **cancelled**, GitHub had no Mac free. Open the run and tap **Re-run jobs**, **Re-run failed jobs**.
7. **Create the app.** App Store Connect → **Apps** → **+** → **New App**. Choose iOS, the [name](#name-30-characters), English (U.S.), the bundle ID `com.kingofthebugs.game` from the list, the SKU `kingofthebugs-1` and Full Access. Then **Create**. If the name is taken, use one of the other two. ([Apple](https://developer.apple.com/help/app-store-connect/create-an-app-record/add-a-new-app/))
8. **Start the pipeline again,** the same way. When it is green, the build is on its way to **TestFlight**. Apple often needs half an hour for it.
   - If it says **Nothing was uploaded**, Apple did not sign the app. Start it once more. If it says the same again, do what the words say.
   - There is a box **If Apple refuses iCloud: send a build without it**. Leave it empty, and no build can lose iCloud by accident.
   - From now on every change to the game on `main` sends a new build by itself.

**Try it on your own iPhone**

9. **Install TestFlight** from the App Store.
10. **Invite yourself.** App Store Connect → **Apps** → King of the Bugs → **TestFlight** → **+** next to **Internal Testing**. Give the group a name, leave **Enable automatic distribution** ticked, **Create**. Then **Invite Testers** → tick yourself → **Add**. If the group has no build, tap **Add Builds**. Open the email on your iPhone → **View in TestFlight** → **Accept** → **Install**. No review is needed for this. ([Apple](https://developer.apple.com/help/app-store-connect/test-a-beta-version/add-internal-testers/))
11. **Play it.** Try these, because nobody can try them without a real iPhone: sound with the silent switch on and off, vibration, a phone call in the middle of a battle, Airplane Mode, a controller if you have one, and swiping the app away and coming back. **[iCloud]** ([what this mark means](#is-icloud-in-the-build)) Two iPhones with your Apple Account: does the adventure arrive?
    - Your choice: the app plays its sound even when the iPhone is on silent, because players said "no sound" before, and everybody can change it with **Options, On silent**; if you would rather have it start quiet, say so in the chat before you send the app in.

**Fill in the store page**

Everything to paste is further down. Each of these steps says where.

12. **[App Information](#app-information):** subtitle, categories and content rights.
    - If the page also shows **Digital Goods and Services in Your Apps**, tap **Get Started**. The game sells nothing, so **No** fits, but read the explanation on the form first: the answer for Europe can't be changed for 12 months. If it isn't there, there is nothing to do. ([Apple](https://developer.apple.com/help/app-store-connect/manage-app-information/complete-the-digital-goods-and-services-questionnaire/))
13. **[Age rating](#age-rating),** on the same page: **Set Up Age Ratings**, then answer with the table. Under **Age Categories and Override** choose **Not Applicable**. Check that it says **13+** at the end, then **Save**.
14. **[App Privacy](#app-privacy):** **Get Started** → "No, we do not collect data from this app" → **Save**. Next to **Privacy Policy** tap **Edit** and paste the [address](#privacy-policy-url-typed-in-on-the-app-privacy-page). Then **Publish**.
15. **Pricing and Availability:**
    - **Add Pricing** → your country → the price **0.00** → **Next**, **Next**, **Confirm**.
    - **Set Up Availability** → **Specific Countries or Regions**. Select all, then take out **China mainland** and **Vietnam**: both want a government license for games. **Next** → **Confirm**. ([Apple](https://developer.apple.com/help/app-store-connect/reference/app-information/app-information/)) If App Store Connect asks about game licenses, that is on the page **App Compliance**. You don't need one, because those two are off.
    - **Take the app off the Mac and off Apple Vision Pro.** Apple offers iPhone apps there by itself, and nobody has tried the game on either. Further down on the same page, under **iPhone and iPad Apps on Apple Silicon Mac**, take away the tick at **Make this app available**. Under **iPhone and iPad Apps on Apple Vision Pro** take away the tick at **Make this app available on Apple Vision Pro**. Then **Save**. Both can be switched on later.
16. **[The version page](#version-page):** screenshots, promotional text, description, keywords, support address, copyright, and the [App Review information](#app-review-information). Copy each gray box, and watch the **[iCloud]** marks. **Save** at the top right.
    - The [screenshots](#screenshots) are in the folder `docs/store/`. Open each one on github.com, hold your finger on it and save it to Photos. On the version page, under **iPhone**, tap **Choose File** and pick them in the order of their numbers. Then **Save**.
17. **Accessibility:** optional. Skip it for now, or claim only what you have tried. Don't claim VoiceOver: the game is one big picture and VoiceOver can't read it.

**Send it**

18. Look at the [support page](https://thomasragosta1.github.io/king-of-the-bugs/help.html#contact) in Safari. Is your email address there (step 1)?
19. On the version page tap **+** next to **Build**, choose the one you tested, **Done**, **Save**. Choose **Manually release this version** if you want to pick the day yourself.
20. Tap **Add for Review**, then **Submit for Review**. ([Apple](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app/))
21. If Apple says no, the reason is in App Store Connect under **App Review**. It is normal the first time. Bring the exact words to the chat and answer from there.

The name on your Apple Developer account is shown on the store as the seller. For a personal account that is your legal name. ([Apple](https://developer.apple.com/programs/enroll/))

**After it is approved**

22. **Give the next version a new number.** Apple takes no more builds for a version it has approved. So before the next change goes to `main`, `MARKETING_VERSION` in `ios/project.yml` has to go up: 1.0 becomes 1.1. Ask for it in the chat. If everybody forgets, nothing breaks: the pipeline says **this version is already approved** and sends nothing, and the website gets the change anyway. For the update itself tap **+** next to **iOS App** in App Store Connect and type the same number.
23. **From April 2027** Apple only takes apps made with a newer Xcode, and then an update probably also needs pictures for the iPhone Duo. `docs/APP.md` says what to change.

## Is iCloud in the build?

One thing decides whether the text below is true, so look at it first. Open the app you want to send in, on your iPhone, and tap **Options** on the title screen. Is there a row called **iCloud**? Then everything is fine.

If there isn't, somebody sent a build without iCloud on purpose (the box in step 8). Then leave out every line marked **[iCloud]** below, and take iCloud out of `privacy.html` and `help.html`.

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
https://thomasragosta1.github.io/king-of-the-bugs/help.html#contact
```

It opens at the part about questions and problems. Apple says this page "must lead to actual contact information (legal address, email address, telephone number)", so the game's email address has to be there before you send the app in: step 1. If App Store Connect doesn't take the last part of the address, leave out `#contact`.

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
• Slower text, easier timing, softer flashes and no screen shake are all in Options.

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

Seven pictures, ready to use, in the folder `docs/store/`: 1206 × 2622, .png. They go in by number. The first three are what people see before they scroll.

| | Moment | Caption |
|---|---|---|
| 1 | A battle in the woods, monarch against stag beetle, with the FIGHT, NET, BAG, BUGS and RUN buttons showing | Catch 120 kinds of bugs |
| 2 | Mosswick in the morning, with your bug walking behind you | Somebody has your bug |
| 3 | Up in the clouds: an enormous beetle hides behind a small tulip | Meet some very odd characters |
| 4 | The Bugdex, open at the green darner, a dragonfly | Get to know every one |
| 5 | Fishing in Lilyport, under water: a string of bugs, each holding on to the one before it, and a diving bell spider and a whirligig that want to come, too | A stick, a string, a cookie crumb |
| 6 | A gig: you and the band on the stage, and the notes come down the road | Play a gig with a band of bugs |
| 7 | Mushi City at night, in the rain, in front of the Bug Dome | It goes somewhere else entirely |

App Store Connect has no field for a caption. If a picture has words on it, these are the words, and there is nothing to type.

- **This one size is enough today.** Apple asks for at least one picture for the **iPhone with Dynamic Island (medium display)**, 1206 × 2622 or 1179 × 2556, and makes the other sizes from it. Further down, the same page of Apple's still names a large size as required, too. If App Store Connect asks for the **large display**, the same seven are needed in 1320 × 2868. ([Apple's list](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/), read on December 27, 2026)
- 1 to 10 pictures a size, .png or .jpg, with no transparency. No iPad pictures.
- They must show the game being played, not just the title screen (guideline 2.3.3), and be fine for everybody to look at, whatever the app's own rating is (2.3.8).
- For whoever makes new ones: nothing after chapter 8, because that gives the story away. Mushi City is dark only in the last part of chapter 8, from the quest `c8_lab` on. Before that it is day.
- From April 2027, apps built with the iOS 27.1 SDK or later also need iPhone Duo pictures.

## App Privacy

- "Do you or your third-party partners collect data from this app?" → **No, we do not collect data from this app.** Then **Save**, then **Publish**.
- The store shows **Data Not Collected**. It matches `ios/App/Resources/PrivacyInfo.xcprivacy`.

Why that is right: Apple counts data as collected when it is sent off the device in a way that lets the developer or a partner read it ([definition](https://developer.apple.com/app-store/app-privacy-details/)). The game sends nothing to anyone.
Saves in iCloud use Apple's key-value storage: they go from the player's iPhone to the player's own iCloud account, and the developer has no way to read them. Apple's page does not name key-value storage, so this follows from the definition; it is not something Apple says word for word.
Download numbers, and crash reports and usage from people who [agreed to share them](https://developer.apple.com/app-store-connect/analytics/), come from Apple. Apple says a developer does not have to declare what Apple itself collects. The privacy policy mentions them anyway.

## Age rating

App Information → **Set Up Age Ratings**. The questions are [Apple's current list](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/). **Result: 13+** (Apple shows 12+ on iPhones older than iOS 26, and some countries have their own number).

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
| Profanity or crude humor | **Infrequent** | No swearing. Jokes about dung and burps, and a few insults: "First lesson: it's dung. Get over it." (`js/chapters/ch10.js:1110`), "It's dung. It's all dung." (`js/chapters/ch10.js:1138`), "He won't shut up." (`js/chapters/ch01.js:427`) |
| Horror or fear themes | **Infrequent** | A gray silence that swallows places, and a ten-year coma: "You've been in a coma. For ten years." (`js/chapters/ch13.js:455`), "A skeleton, with ticket number 8." (`js/chapters/ch12.js:702`), "A skull. The Old Antlion keeps the ones he liked." (`js/chapters/ch07.js:1061`), "I was abducted" (`js/chapters/ch06.js:798`) |
| Alcohol, tobacco, or drug use or references | **Infrequent** | You eat a truffle that makes you dream: "Eat the truffle. I'll hold your hand." (`js/chapters/ch03.js:790`), in a place called "WAY UP HIGH" (`js/chapters/ch04.js:535`). You taste mad honey: "One taste, and you see who's been here all along." (`js/chapters/ch05.js:982`) A mushroom makes you small, and big again: "You nibble the side that makes you bigger." (`js/chapters/ch10.js:899`) Someone sold pills: "I used to sell the pills." (`js/chapters/ch08.js:1250`) Nobody drinks or smokes: the tiny bar has "One drop of lemonade" (`js/chapters/finds_city.js:157`), and the ants' inn has "Honeydew. It comes out of an aphid." (`js/chapters/ch10.js:1453`) |
| Dating and relationships | No | |
| Medical or treatment information | None | Only story and jokes, no advice: "I've put allergy medicine in your tea since the wedding." (`js/chapters/ch05.js:328`) |
| Health or wellness topics | No | |
| Mature or suggestive themes | **Infrequent** | Nothing sexual. Apple also lists "psychological trauma" here, and the story is about losing ten years and a friend who feels guilty: "A mind gets bored in ten years. It makes things up." (`js/chapters/ch13.js:459`) |
| Sexual content or nudity | None | |
| Graphic sexual content and nudity | None | |
| Cartoon or fantasy violence | **Frequent** | Bugs battle bugs through the whole game, with moves like "Death Ray (Mild)" (`js/data/moves.js:143`). No blood. A beaten bug is "worn out" and is fine again after a rest |
| Realistic violence | None | |
| Prolonged graphic or sadistic realistic violence | None | |
| Guns or other weapons | **Infrequent** | A joke item, "A VERY BAD SWORD. The owner lost." (`js/chapters/ch10.js:993`), and a gate of lasers: "Red laser beams." (`js/chapters/ch09.js:638`) |
| Gambling | No | No real money anywhere |
| Simulated gambling | None | No betting. The closest things: a machine that takes 500 game coins and always gives the same bug, "It costs 500 coins." (`js/chapters/ch08.js:883`); an arcade that is free, "You win tickets, I give you things." (`js/chapters/ch08b.js:761`); and a figure of speech, "She bet a cookie on it." (`js/chapters/ch14.js:288`) |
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
King of the Bugs is a complete single-player adventure game. There is no account, no sign-in, no purchase, no ad and no demo mode: nothing is held back.

HOW TO PLAY
Tap New Game, choose the guy or the girl, choose to play with the guide, and type a name. Then follow the arrow. Tap where you want to walk, tap people to talk, or use the buttons on the screen. Your first bug, battle and catch all come in the first chapter, and so does fishing: turn the pad round and round with your thumb, like a reel, and the bugs hold on to the string. The bug safari opens in chapter 5.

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
