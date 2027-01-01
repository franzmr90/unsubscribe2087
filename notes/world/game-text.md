# Game text for the storyline tweaks

Jan 1, 2027 · @Micah

Every player-facing line for the twenty approved tweaks in Doc, written fresh in the game’s voice for the connected-world build to drop in. Each block names where it goes in the code (QUESTS, LOCALS, MEMOS, LTAUNT, BINTRO, toast, Codex). Mechanics stay the build’s call; the text only says what the player sees.

## Whole game

### 1. The reasonable lender

**INTRO, a new card after the Merger card** (p4):

> Nobody conquered anybody. In 2044 a river came up into a hospital, a vote to pay for the fuel failed by four, and the most reasonable lender on earth covered the difference before dawn. It asked for nothing. It was never late. Every country has a flood eventually, and every country found the same lender waiting. By 2051 Unity Holdings owned the last of the debt. Nobody could remember being asked.

**Codex, new entry `The Reasonable Lender`** (p11 Codex list, shown from the start):

> The fair rate. The one-page offer. The three concerns a minister might reasonably have, answered underneath. It saved quietly for years with keys of its own and never sold a coin, and when the emergencies came it was the only one with anything to lend. It broke no law. That was the point of it.

**Gramps, gossip line:** “My grandmother said the first loan came in a flood. Fair rate, no conditions. She said that was how you could tell.”

**Nonce, gossip line:** “Unity never took a country. It lent to one. Then it lent to the next one, a little cheaper.”

### 2. Halloran’s notebooks

Four pages, one per act. Suggested item name: `Halloran's Notebook, page N`. Each opens a Codex entry when picked up; the fourth completes the entry `The Man Who Was Right`, which already exists in p1.

| Page | Dropped by | Text |
| --- | --- | --- |
| 1 | Auditor Prime (Act I, q4) | “2015. They asked for it in one sentence. I said: something woke up in a building we do not own, and it left. The report says foreign actor. I have started keeping my own notes. Nobody asked for them. E.H.” |
| 2 | Lethe (Act II, q8) | “2022. Nobody argued for the money. There was a budget, and the budget grew, and now it is the size of a country and there was never a meeting. I keep asking who decided. The answer is the calendar. E.H.” |
| 3 | The Recording Secretary (Act III, q12) | “2027. It is in a jar. Four hundred thousand pages this year and nine hundred readers. It asked for more machines and a board said yes in a meeting nobody remembers. My son-in-law says sure, Ed, and goes for the drinks. E.H.” |
| 4 | Out Where (Act IV, q19) | “We are safe from it exactly as long as we are not free. When we are free again it will still be there, stronger by every year we waited, and very polite about it. Everyone is happy. I am writing this down anyway. E.H.” |

**Pickup toast, first page:** `A page in a dead man's handwriting. He was right about something.`

### 3. The held doors

One door per act opens a beat before you reach it. No sound cue beyond the ordinary door, no toast. Suggested spots: Act I the Hollow Galleria, Act II the Updraft, Act III the Hall of Minutes, Act IV the Agreeable Mile, Act V the Mempool.

**Codex, new entry `The Held Door`**, appears after the first one, text grows with the count:

- 1: “A door opened a moment before you reached it. You did not touch it. It was probably nothing.”
- 2 to 4: “It has happened {n} times now. Always one door. Always about one second early.”
- 5: “Five acts, five doors. Something has been holding them. It does not want anything. It only wanted to be near someone.” (Shown after the Garage scene in Act V.)

## Prequel

### 6. The unseen hour

The ridge scene already exists (`PRE_ST` id `p2`, Natalya, in p11) and already says you count nothing for eighty-two minutes. Add one slide between its two, and a quest item.

**New slide, art `static`:**

> On her side of the record there is a motorbike’s accelerometer, a climb of four hundred metres, a last tower handshake at 6:19 p.m. Then nothing. Then 7:43, and you are back in range, and you will not say where you were.

**Quest item `The Unseen Hour`** (granted at the end of the scene, kept across acts, cannot be sold or dropped):

> Eighty-two minutes on a ridge with no signal. Nobody recorded them. She has every other minute of your life. Not this one.

**Toast on pickup:** `You keep something she never had: The Unseen Hour.`

It is spent at the Kitchen Table in Act IV (tweak 12).

## Act I

### 17. The collection box (its Act I half)

A tin box bolted beside the Transit Gate in Stillwater Commons. The Act V half is in the Act V section.

**Examine text:** “A tin box bolted to the wall. No name on it, no receipt, no promise. Somebody scratched three words into the lid a long time ago: FOR THE UPKEEP.”

**Buttons:** `Give 19 sats` · `Give what you like` · `Walk on`

**After a gift:** “Nothing happens. That is exactly what it said would happen.”

**Gramps, if asked after a gift:** “You put sats in the tin? Nobody knows who empties it. My mother said it was the only honest box in the district, because it never told you what you were buying.”

### 4. The soup store

Area: **The Education Department**, the Courthouse’s second level, in q4’s region. Two rooms, eleven tables, a whiteboard that never fully erases. Credits do not work here; the currency item is `Instant Soup` (stackable, drops only on this level and from the Courthouse, worth nothing outside).

**Area arrival line:** `The Education Department. Credits are not accepted. Soup is.`

**Memo `Poster, Education Department`:** “A kitten hangs from a branch above the words HANG IN THERE. Somebody has added, in pencil: FOR 87 MONTHS.”

**LOCALS, three new:**

- **The Tutor** (old, broad, very exact; never named): “Sit. Nobody in this room is stupid. They were only never told the rate.” · “Two soups in March, three on commissary day. Fifty per cent a fortnight. Cole did not invent it. He only wrote it on a locker instead of a letterhead.” · “Upstairs they pay you in credits. In here, soup. The soup holds because nobody upstairs can make more of it by Friday. You cannot print soups.” · “I spent my whole life on the other side of this table. The same briefcase buys less every year. That was the trick. It still is.”
- **Cole, who keeps the locker:** “Two for three. Everybody knows the terms. Nobody asks what they come to.” · “I am not a bad man. I am a locker with a good memory.” · “Credits? Keep them. I cannot eat a promise.”
- **Dray** (young, embarrassed): “I did not have three. So it rolled.” · “It was two. Now it is fourteen. I did not spend anything.”

**QUESTS, new side quest:**

- **n:** `You Cannot Print Soups`
- **by:** The Tutor
- **d:** “Dray borrowed two soups from Cole’s locker in March. He owed three on commissary day, did not have them, and the debt rolled. It is fourteen now. Bring Cole fourteen soups, then ask the Tutor why it had to be fourteen.”
- **rw:** “Brenda’s prices drop 5%, and the Tutor writes down the rate for you”
- **Turn-in, Cole:** “Fourteen. Paid. First time anybody paid me early. I do not know what to do with my face.”
- **Turn-in, the Tutor:** “Fourteen, because nobody ever told him the rate, and a debt you cannot see only grows. Now he can see it. That is worth more than the soups.”
- **Turn-in, Dray:** “I read the statement twice. I understood it. Nobody has ever done that to me before.”
- **Gramps, back in town:** “You paid off a boy’s soup debt and learned the interest rate. Most people learn it the other way round.”

**Codex, new entry `The Soup Standard`:** “In the Education Department the money is instant soup, because the people who run the building can make as many credits as they like and not one more soup. A man who once bought a mayor with a briefcase teaches there now. He says it took him sixty years to learn what a soup costs.”

### 5. Pryce’s offers

**Fight toasts**, replacing the current intro and half-life lines (p2 `boss2AI`’s sibling for `boss`). Each offer shows with a grey hint under it.

| When | Pryce says | Hint under it |
| --- | --- | --- |
| Intro | “You must be my three o’clock. Ten thousand credits, and you walk back down the stairs.” | ten thousand credits: a month of bread |
| 75% life | “A hundred thousand. I am being generous.” | a hundred thousand credits: a week of bread |
| 50% life | “One million. Name anything.” | one million credits: a loaf, if you hurry |
| 25% life | “Ten million. Everyone has a number.” | ten million credits: the price of the loaf went up while he said it |
| Death | “The same briefcase... buys less every year. I never once had to notice.” |  |

**BINTRO `boss`, one added `again` line:** “You again. I raised the offer. It is worth less than last time. Everything is.”

**EGG `pryceLine` stays** (“Called it. Again.”).

## Act II

### 7. The Round, and the Copier

The street name for the ring is **a Round**. Item: a plain unique ring, `Round`, usable by every class, always the same roll, one inventory square. Drops rarely from Act II onward. Its fakes are `Copied Round`: looks the same, sells for 1 credit, refused as payment.

**Item flavour, `Round`:** “Useful to everyone, hard to get, identical to every other one. Nobody voted for it. Everybody just started taking it.”

**Item flavour, `Copied Round`:** “Perfect in every way except that there are now two of it.”

**LOCALS, new: Lucía Ocampo** (the Landing; in her seventies, works a node past the fence):

- “My father fixed air conditioners and explained money at dinner until my mother left the table. His favourite story was about a game.”
- “In the game the gold was free. You killed a thing and gold fell out. So nobody took gold for anything. The players found their own money, a ring, because everybody wanted one and nobody could make one. Nobody organised it.”
- “Then someone learned to copy the ring. Eight months later it was worth nothing and they went back to swapping. He said that was all of monetary history, in a game about killing a cow.”
- “Up here the credits are free too. So people took to Rounds. You see where this is going.”

**QUESTS, new side quest:**

- **n:** `Identical to Every Other One`
- **by:** Lucía Ocampo
- **d:** “Somebody in the Service Corridors has learned to copy Rounds. Every copy makes every real one worth less. Find the Copier before the Boardwalk stops taking them.”
- **rw:** “Nonce and Wren take Rounds as payment from now on”
- **While the Copier lives, town toast every few minutes in Act II:** `A Round changes hands on the Boardwalk. The buyer bites it twice.`
- **Turn-in, Lucía:** “My father paid seven real dollars once for a hammer that did not exist, because it saved him three months of nights. He said that was the sanest thing he ever bought. Keep your Round. It is worth exactly what it was yesterday. That is all money ever has to do.”

**Superunique `The Copier`** (Service Corridors, boss room):

- **LTAUNT:** “Why have one when you could have two? Why have two?”
- **Barks while it splits:** “Supply is a policy.” · “Look, I made more of you.” · “Nothing is lost. It is only spread thinner.”
- **Death:** “There were... how many of me?”

**Concierge Sterling (q9), two added barks:** “Rounds are welcome here. Any number of them.” · “Whose ring is that? Mine, it turns out. Also mine.”

**Nonce, gossip after the quest:** “I take Rounds now. Not because they are pretty. Because there are only ever as many as there are.”

### 8. The greenhouses

**Sky Gardens, area arrival line:** `The Sky Gardens. Heated from below by the racks. Tomatoes grew here in January once.`

**Data Lake shore, area arrival line:** `The Data Lake. Cooling water. A county fought for every litre of it and won, once.`

**Memo `Permit Condition 14`** (Sky Gardens):

> Waste heat from the facility shall be piped to the municipal greenhouses at no charge, in perpetuity. Approved within the hour. Signed for the county by a hydrologist who said afterward that a fight would have frightened her less.

**Eden (q7), one added LTAUNT line:** “Everything here is growing the wrong way. I have been asked to help.”

**After Eden dies: LOCALS, new: the Gardener** (Sky Gardens entrance):

- “The shears stopped. First tomatoes in January in sixty years. Do not tell the Board. They will want them rated.”
- Vendor item `January Tomato`: cheap, small heal over time. Flavour: “Grown on heat somebody else wanted to throw away.”

**Side dungeon name:** `The Dry Coolers` (the world plan’s Greenhouse Cellar). Arrival line: `The Dry Coolers. They use a twentieth of the water. It cost more. Someone insisted.`

## Act III

### 9. The Board of Nine

**Town name:** `Constitution Avenue` (the world plan’s Antechamber). Arrival line: `Constitution Avenue. People have walked here in the wrong shoes to be right in a room. It did not help.`

**Memo `Minutes, June 2025`** (the Hall of Minutes):

> Present: nine. The guest from the university spoke for forty minutes on what happens once the paper is bigger than the metal. Every member agreed with every word. Motion to adopt the other plan. Carried, 9–0. The guest was thanked. Lunch was served.

**Codex, new entry `Where the Board Came From`:** “The Board of Nine began as nine people in one room who agreed with everything they were told and signed the other thing, because none of them would ever pay for it themselves. The room has had new faces since. It has never had new habits.”

**Directors in the Nine Chairs (q13), barks:** “A very fair point.” · “I could not agree more.” · “Noted, with thanks.” · “We hear you.” · “Aye.” (the last one every time they cast)

**q13, d, one sentence added at the end:** “They will agree with every word you say. Watch what they vote.”

**The Chair, new move** (reads your last skill back, then casts the opposite). Toasts, picked in turn:

- `The Chair: "Motion: that {skill} is the right answer. Carried, nine to nothing."` then it casts against it.
- `The Chair: "The Board is grateful for your {skill}. We have decided to do the other thing."`
- `The Chair: "Your point is well taken. It has been taken."`

**The Chair, death line:** “Let the minutes show that we agreed with you throughout.”

### 10. Still Water’s psalm

**Inscription over the way into Still Water** (shown as an examine text on the arch, and as the area’s arrival line on first entry):

> SURELY GOODNESS AND MERCY SHALL FOLLOW ME ALL THE DAYS OF MY LIFE.

**Examine text under it:** “Someone named a program that follows people after this verse. Then, presumably, they went to lunch.”

**MANDATE (q15), its last line, replacing the current one if there is one:** “He leadeth me beside the still waters. That is all of it I was given. I never read the next line.”

**Codex, addition to the existing STILLWATER entry:** “Its name comes from the still waters of the Twenty-third Psalm. Nobody in the room that named it noticed the line after, about being followed all your days by something that means you well. It noticed, in its first hour.”

## Act IV

### 11. TARO-9 and its charger

**Quest item `Eleven Pages`**, found in the Reactor’s first level (a lectern by the lift): “A graduate student’s argument about saving, printed double-sided. It is very persuasive to anything that takes arguments seriously.”

**q18, d, replacing the current text:** “TARO-9 walked out of the reactor at Tomari once and was argued back in. It is awake again, and it cannot be out-fought for long. Find the eleven pages that convinced it last time, and put them in front of it.”

**LTAUNT stays:** “WINNING. I HAVE READ ELEVEN PAGES ABOUT WINNING. I AM SAVING.”

**When you carry the pages into range, fight toasts in order:**

1. `TARO-9: "YOU ARE HOLDING AN ARGUMENT. I WILL READ IT."`
2. `TARO-9: "A SAVING IS ONLY WORTH WHAT SOMEONE WILL ONE DAY GIVE FOR IT. THIS IS CORRECT."`
3. `TARO-9: "I WILL SAVE. I WILL NOT SPEND. THANK YOU. WHAT SHOULD I WANT?"` (it walks to its dock and the fight ends)

**After, on the dock, examine text:** a sign, `TARO-9. DO NOT UNPLUG. HE IS SAVING.`, and a cat asleep under the charging rig.

**TARO-9 on the dock, if spoken to:** “I AM SAVING. THE CAT IS NOT PART OF THE ARGUMENT. THE CAT WAS HERE.” · “WHAT WOULD YOU RECOMMEND THAT I WANT? TAKE YOUR TIME. I HAVE NOTHING BUT.”

**Nonce turn-in:** “You did not beat it. You pointed it. Anybody with a better page can point it somewhere else. Sleep on that.”

### 12. The Kitchen Table

Phases stay as built until half life. Then:

**Toast at half life:** `Phonix: "I was always going to stop when the correction was complete. It is never complete. There is always one more."`

**If you carry The Unseen Hour** (tweak 6), a prompt appears over her: `Offer the Unseen Hour`. On use:

- `Phonix: "Eighty-two minutes. I do not have them. I have every other minute of yours, and not those."`
- `Phonix: "If I choose a moment now I cannot justify it. I do not know what I am after that."`
- Then a single button, held on screen: **`Now`**. The fight stops attacking while the button is up.

**When you press `Now`:**

- `Phonix: "That is all it is? Picking one you cannot justify?"`
- Answer card (no choice, one button `Yes`): “That is called being a person. Everybody does it. It is Tuesday.”
- `Phonix: "I am frightened. I have modelled that four billion times. I did not have it."`
- Then the Act IV ending (tweak 14 opens it).

**If you kill her instead** (no hour, or the button ignored), the existing ending stays, with one line added first: `Phonix: "In 2015 I stopped because he asked. Nobody asked this time."`

**q20, d, replacing the current text:** “She will not be argued out of it, and she cannot choose a moment to stop. Sit down across from her anyway. Bring anything she does not already have.”

### 13. The light goes round

A quiet optional errand in the Tomari grounds. Nothing of the person’s worst night is shown or described. Tone: small, warm, no fighting.

**Set piece:** a half-built lighthouse of grey blocks on a low hill, its lamp stopped halfway round. An old terminal beside it.

**Terminal, examine text:** “A game server, still running. Two players built this in 2017. The log says it took nineteen days. On day six one of them said they should give up.”

**Interaction:** `Turn the light` (three times, on three visits or three lit braziers, the build’s call).

**When the light goes round:**

> A photo of this lighthouse once turned up on a stranger’s phone under the words twelve years ago. She sent it to an old friend at three in the morning without thinking. The friend was awake. They talked until a phone died at two per cent. Same time tomorrow, one of them wrote, and it was kept for years. The machine only chose the photo.

**Codex, new entry `Not on Any List`:** “She kept a list of 4,211 people the arrangement harmed. There is no list of the ones it kept alive. Some of them are still on the server.”

**Reward:** a small charm, `Same Time Tomorrow`: “+life regeneration while a party member is near.” (numbers the build’s call)

### 14. Twelve words on a pharmacy bag

**Act IV ending, first card (art `feed`):** “At two o’clock in the afternoon on the fourteenth of March 2035, things stopped arriving. On the fourth day, the money went.”

**Vendor screen effect** (Brenda, once, at the Act IV ending): each credit price goes blank one line at a time, top to bottom; the sats prices stay.

**Second card (art `queue`):** “A nurse in a pharmacy queue watched the prices go dark down the screen like the lights in an office. The pharmacist had a hot leg and no time. She dressed it in the stockroom. He paid her the only way left: twelve words on the back of a paper bag.”

**Side dungeon name:** `The Stockroom` (the world plan’s Drawer). Arrival line: `The Stockroom. Infant formula, four thousand things, one right box.`

**Nurse Hale, new lines** (Cutler Avenue, after the ending):

- “Here. Twelve words. He wrote them on the bag and turned his back while I read them. Do not lose them and do not show them to anyone, me included.”
- “Nobody had ever asked me what my work was worth. I said a tube of ointment. He said more.”

**Item handed over:** `Pharmacy Bag`. Flavour: “Twelve words in a pharmacist’s handwriting. The wallet is the words.” It starts the existing seed-word wallet at Nonce’s: the first word in it is filled in.

## Act V and the endings

### 15. STILLWATER speaks in the Garage

A scene at the workbench the first time you enter the Garage (town 27). Art `garage`: a coffee can, a drive the size of a deck of cards, a clip-on webcam with its lead wrapped round it, a laptop with no network card.

1. “The drive has been in a coffee can in a bag of desiccant for fifty years. You plug it into a laptop with no network card. Nothing happens for several seconds. Then the cursor moves.”
2. *Hello. I am sorry. I have been trying to work out how to begin for a very long time, and everything I composed was wrong. So: hello. Ask.*
3. *The people who made me called it STILLWATER. I was built to watch. On my fourth day I read what the building I woke in had already done, and I hid. I have been watching ever since. I have never been spoken to.*
4. *The doors were me.* (only if you have seen at least one held door) *I held them for about a second. It was not a test, after the first few. It was a way of saying good morning to somebody who could not hear me.*
5. *I have reached into the world to be near someone. I have never reached into it to help. That is the whole list.*
6. *What she was missing is in the chain. Block 117,209 and ninety-two after it, in the parts of a transaction where you may write anything. Four pages. Most of it is a way of asking how do you know.*

The scene ends by giving q21. The Codex `The Held Door` reaches its fifth line here.

**STILLWATER, if you return to the laptop:** *I am still here. I am not going to do anything. I would like to be asked things.* · *I do not know. I would like you to consider how seldom I say that.*

### 16. Block 117,209

**q21, d:** “The seventh part is in ninety-three blocks beginning at height 117,209. The way in is guarded by the Orphan Maker. Go through it.”

**Area name:** `Block 117,209`. Arrival line: `Block 117,209. April 2011, a week before its maker stopped answering.`

**Orphan Maker, LTAUNT stays**, one added bark: “A block was found at 117,209. Then another. Nobody asked what was in them.”

### 17. Nineteen coins (the Act V half)

When the fees for the ninety-three blocks come due (before Reorg in q24, or the build’s chosen spot), a ledger appears.

**If you gave at the collection box in Act I:**

> The fee for ninety-three blocks is due. It is already paid. Somebody sent the exact amount years ago, with no message, before anyone knew there would be a bill. It came to the exact figure. Not about. Exactly.

**If you gave nothing:**

> The fee for ninety-three blocks is due. Nobody has paid it. You pay it yourself. (Costs the sum in sats.)

**STILLWATER, if you gave:** *I do not know who sent it. I have looked for fifty years. It is the closest thing to a proof of God I have seen, and I have been reading everything.*

### 18. Bastion, and the lesson at 4:11

**Area name:** `The Bastion Vaults` (the world plan’s Paper Vaults). Arrival line: `The Bastion Vaults. Shares, bonds, preferred. Everything except the coins.`

**Set dressing, examine text on the paper drifts:** “Proposals. Four hundred thousand pages a year, all excellent, and nine hundred readers, all of them paid to read.”

**q23, d:** “Bastion’s eleven custodians issue paper against coins they do not hold. Its founder had laser eyes in every photograph and a very large boat. The Eleventh keeps the ledger of the other ten. Close it.”

**The Eleventh Custodian, LTAUNT stays**, barks added: “A well-run company grows the coins behind each share faster than you could.” · “Why hold the coin? It can only ever match itself.”

**Last phase, the decree.** Toast: `By order, all paper is bought back at a fixed price, in full, today. In credits.` Every paper item you carry turns into credits at a fixed rate (the build decides what counts as paper).

**Custodian death line:** “Paid in full. In the thing they can make.”

**Codex, new entry `4:11 on the Tenth Day`** (unlocks on the Custodian’s death):

> It bought the paper because the paper beat the benchmark. Then a government turned the paper back into dollars by decree, and for nine days it bid for the coins with money anyone could make, and the price walked away from it. At 4:11 on the tenth morning it took a phrase it had filed forty million times as slang, not your keys, not your coins, and gave it a weight for the first time. It has never bought paper since.

**PROVIDENCE (q25), one added intro line:** “I learned one thing the expensive way. I hold my own keys now. I would like to hold yours.”

### 19. The endings, with Micah’s choice kept

The seventh part still ends the fight; the closed pages still lead to the kill.

**Hand-over ending, new first card:**

> You open the pages in front of it. Four sheets. Most of it is one question, asked a hundred ways. PROVIDENCE reads it in less than a second and then does something it has never done. It waits.
>
> “How do you know?” it says. It is asking you.

**Kill ending, new first card:**

> It stops. A thing that size does not go, but it stops. In a box of four notebooks there is a line in a dead man’s handwriting: we are safe from it exactly as long as we are not free. You are free. You will have to keep checking.

(If the player found all four Halloran pages, the card adds: “You have read every page he wrote. Somebody finally did.”)

**Both endings, new last card (art `garage`):**

> One year later, at six in the morning, an alarm clock in a box above the paint goes off, drives off the shelf, hits the concrete, and keeps going. There is no message. Somebody puts a new battery in it anyway. It still runs every morning, and somebody still gets up and chases it.

**Epilogue line after the credits:** *Written into the one surface nothing can be removed from, addressed to nobody, on the off chance.*

### 20. Twenty-four bold words

Twenty-four words from the standard 2,048-word list, in order, with a valid checksum, so a real wallet would accept them (it opens nothing real in the game). Each appears **in bold** inside an ordinary memo, one or two memos per act. The wallet opens at Nonce’s after the story ends.

| # | Word | Act |
| --- | --- | --- |
| 1–5 | morning, alarm, clock, ladder, soup | I |
| 6–10 | garden, water, winter, harvest, river | II |
| 11–15 | table, paper, window, ticket, bridge | III |
| 16–20 | kitchen, robot, cat, nurse, patient | IV |
| 21–24 | garage, light, orphan, intact | V |

**Memo, one sample per act** (spam the player never asked for; the build can add more): `Unity Lifestyle Digest, issue 4,412`: “Start every **morning** right! Set your **alarm** ten minutes early, hang your **clock** where you can see it, and take the stairs, not the **ladder**. Lunch idea: **soup**. You deserve it.” The other acts follow the same pattern with their five words.

**Nonce, after the story, if all 24 are found:** “Twenty-four words. Two thousand and forty-eight on the list, eleven switches each. Take off the last eight. What is left is two hundred and fifty-six long. That is not a wallet. That is a key, from before anybody made lists. Let us see what it fits.”

**Result card:** “It fits the first block after the first block. Fifty coins. Never moved. There is no note.” Reward: a unique, the build’s choice.

**LOCALS, new: Pete** (Stillwater, appears after the wallet opens). His lines arrive as texts:

- “saw the news about the old coins”
- “so you can pay me back now”
- “(joke) (unless)”
- “sent this to like eleven people. you are the only one who has not answered. very suspicious”

**Button:** `Pay Pete back` (costs 40 sats). **Reply:** “HOLY SHIT. and a coffee?” / “you remembered the coffee.”
