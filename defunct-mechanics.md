> **Warning**: This file is an archived design conversation and not the executable rules source. Use the chapter set under `docs/mechanics/` as the canonical rules.

Here's the entire game flow I have in mind:


Each player draws from one of seven nations. Each nation has a specific combination of affinity towards one of three resources: Natural Resources, Technology, and Population, and they can draw one perk out of a set of perks. The affinity determines their initial count for each of the resources.

The win condition for all players is:
- for all remaining nations to win by reaching a specific amount of Advancement Points
- only the remaining nations are considered winners: eliminated nations are not.

A player is eliminated from play if:
- Their natural resources go to 0 (They don't have enough resources to sustain their population)
- Their population goes to 0 (The nation doesn't exist anymore)

It is possible that all players lose.

At the start of the game, a random tileset consisting of around 20(?) hexagonal tiles are rearranged, each tile representing a certain resource. Each nation chooses their starting tile/s. The player places their player character on any of their starting territory. From there, they could grow their territory.

GAME START
All players must draw up to five cards from the draw pile. They must always have five cards. The cards in the draw pile can be policies they implement, which could be for their own benefit, for the benefit of the other nations, for their own detriment, or for the detriment of other nations. 

Each turn, the player rolls a dice. They can move their player character from its current position according to the number on the dice. Now, they can take action: if they have a card to annex that as part of their territory, they can do so, they have to place a token on that so that is now their territory. They can do only one action per turn, which must involve using a card they have. Once they end their turn, they will lose natural sresources equal to their population.

Certain actions increase advancement points, such as implementing certain policies. To be able to implement a policy card, they need to spend a certain amount of resources.

Now, I think my board game is a little complicated. I don't know what to do with territory, or how the resources interplay with each other. I also am not sure how advancement points are gained specifically. Help me compose a full, comprehensive guidebook based on this. But first, ask me questions essential that i have not yet explained.

You’re right to pause here—this is already a rich system, but a few unclear parts will make or break the game. Before I write a full guidebook, I need to lock down the core logic so it doesn’t become messy or unbalanced.

Here are the essential questions (grouped so it’s easier to answer). Try to answer as many as you can—even rough answers are fine.

🧠 1. Core Identity of the Game

These define what kind of experience you want.

Is this primarily:
A competitive game with optional cooperation, OR
A cooperative survival game with potential betrayal?
How long should a full game last?
30–45 mins
60–90 mins
2+ hours
How many players are you targeting ideally?
(This affects balance heavily)
🗺️ 2. Territory System (Currently the most unclear part)

Right now, territory exists—but why it matters isn’t defined yet.

What does owning a tile actually give?
Passive resources per turn?
Strategic positioning?
Protection from others?
Can players:
Take territory from other players? (conflict)
Or only expand into neutral tiles?
Can multiple players occupy the same tile?
Is movement (dice roll) meant to be:
Central to strategy (like exploration)?
Or just a limiter for actions?

👉 Important: If movement doesn’t add meaningful decisions, it might need to be removed.

⚖️ 3. Resource System (Very important for SDG alignment)

You have:

Natural Resources 🌱
Technology ⚙️
Population 👥

Key clarifications:

What does each resource do mechanically?
Example:
Natural Resources → used for survival / upkeep
Technology → unlocks stronger policies
Population → determines income or cost
How do players gain resources?
Per turn?
From tiles?
From cards?

You mentioned:

“lose natural resources equal to population”

Does this mean:

Population is a burden unless managed?
Can players reduce population intentionally?
Can resources go negative? Or just hit 0?
🃏 4. Card System (Your main engine)

This is your strongest mechanic, but needs structure.

How many types of cards are there?
Policies only?
Events?
Actions (annex, attack, trade)?
Are cards:
Single-use (discard after play)?
Or persistent (stay active)?
Can players play cards on:
Themselves
Other players
The board (tiles)
Are there “bad” cards forced on players, or all optional?
🎯 5. Advancement Points (Win Condition — needs clarity)

This is currently too vague, and it’s critical.

What are Advancement Points meant to represent?
Development?
SDG progress?
Score?
How are they gained?
Playing certain cards?
Holding territory?
Resource thresholds?
Is there:
A fixed target (e.g., first to 50)?
Or shared threshold for global win?
Can players lose Advancement Points?
💀 6. Elimination (Very important design choice)

Right now:

Lose if Natural Resources = 0 OR Population = 0

Questions:

Do eliminated players:
Sit out completely? (this can feel bad)
Or become something else (e.g., “failed state”, AI, or minor faction)?
Do you want frequent elimination?
Or should the game try to keep players alive longer?
🤝 7. Player Interaction
Can players:
Trade resources?
Form alliances?
Attack each other directly?
Is there any punishment for being selfish?
(Important for SDG theme)
🦹 8. The “Big Bad” (Missing from current flow!)

This is crucial—you mentioned it earlier, but it’s not in your mechanics yet.

Is the Big Bad:
A player?
Or an automated system (deck/AI)?
How does it act each turn?
Spreading?
Damaging resources?
Blocking actions?
How does it win?

👉 Right now, your system works without the villain—but your concept depends on it.

🎲 9. Turn Structure Clarification

Current flow:

Roll dice → move → play 1 card → lose resources

Questions:

Why limit to 1 action per turn?
Is this for simplicity or balance?
Can players:
Save cards indefinitely?
Or is there a hand limit (you said always 5—good)?
Do players draw back to 5 at end of turn?
🔥 10. Design Intent (Most Important Question)

Answer this in one sentence:

What feeling should players have while playing?

Examples:

“Constant tension between greed and cooperation”
“Struggling to survive a collapsing world”
“Outsmarting others politically”

👉 This will guide everything else.

🚨 One Honest Observation

You’re mixing three big systems:

Territory control
Resource economy
Card engine

That can work—but only if:

One is the core
The others support it

Right now, your strongest core is clearly:
👉 Card-driven policy + resource tradeoffs

Territory + movement might be:

Simplified
Or even removed if not essential
✅ Next Step

Reply with your answers (even rough), and I’ll:

Turn this into a clean, structured rulebook
Fix complexity issues
Tighten the mechanics so it feels like a real publishable game

This has serious potential—you’re closer than you think.

The main idea is a cooperative survival game with potential betrayal.
A full game should last around 30 to 45 mins only.
I am targetting around 2 players minimum, 6 players maximum. Any would do from thar range.
 Owning a tile grants passive resources per turn, but it should have other purposes too.
Players can take territory from other players, there is a specific card for that. They will roll a dice to see who will win when one tries to claim another's territory: higher number wins.
Multiple players can occupy the same tile.
Actually, I don't know if movement is useful. Maybe we could remove this.

I want the three resources to support each other: like, natural resources limit population, population limits technology, and technology limits natural resources; they should also be spent when implementing certain policies, or a player must have a certain amount before they can implement a policy. 

PLayers gain resources from tiles they own, and from cards / policies.

Population is prereq to improving technology, so it is not just a burden. Players can reduce population, by migrating their population to another nation (using a card as well).

Resources cannot go negative; just 0.

Actions and policies go in the same deck that can be drawn. Events is a separate deck; these are like global events that affect all nations and changes their gameplay.

Some cards might be single use, some might be persistent.
Some cards are for themselves, some are for other players, and some affects the game itself.

Bard cards forced on players? I dont understand.

Advancement points are supposed to represent SDG progress. They are gained by playing certain cards, and reaching certain resource thresholds.
There is a fixed threshold for global win.

Eliminated players sit out completely.

PLayers can trade resources, which spends their turn. Allainces are informal and not part of the mechanics (but they can do so)

The punishment for being selfish must be implicit, not explicit.

The big bad is now just the world events, it is no longer a player. What I need is a mechanic on when is a world event drawn from the world event deck.

1 action per turn for balance...? What is better? You suggest.
hand limit is always 5. always draw back to 5 at end of turn. Some cards are quick play (like yugioh)

Players should feel constant tension between greed and cooperation. When they draw their perks from the start, some perks that rewards greed, some reward cooperation.

This is actually shaping up into a very tight, pitchable game. You’ve clarified the hardest parts already. Now I’ll refine your system into something cohesive, simpler, and publishable, then turn it into a clean guidebook structure.

I’ll also fix the parts that would break gameplay (complexity, pacing, unclear incentives).

🎲 FINALIZED GAME CONCEPT
“Balance of Nations” (Working Title)

A semi-cooperative survival game of growth, greed, and global collapse

🧠 CORE DESIGN (Refined)
🎯 Core Experience

Players must constantly decide:

“Do I help the world survive… or position myself to win alone?”

⚙️ KEY SYSTEM FIXES (IMPORTANT)
1. ❌ Remove Movement (Good instinct)

Dice movement adds randomness without meaningful decisions.

👉 Replace with: Action Economy + Territory Control

You act anywhere you own / influence
Territory matters for resource generation, not positioning
2. 🎯 Turn Structure (Improved)

Instead of 1 rigid action, use:

Each turn:
Draw Phase
Draw until 5 cards
Action Phase (Choose ONE):
Play a Policy Card
Play an Action Card
Trade with another player
Pass (rare, but allowed)
Quick Plays (Anytime)
Certain cards can interrupt (like Yugioh trap cards)
Upkeep Phase
Gain resources from tiles
Pay Natural Resources = Population
🌍 WORLD EVENT SYSTEM (Big Missing Piece — Now Fixed)

You need pressure. Here’s a clean system:

🔥 World Stability Meter (0–10)
Starts at 5 (unstable but manageable)
📉 When it goes down:
Selfish policies
Environmental damage
Ignoring crises
📈 When it goes up:
Cooperative/global policies
Sustainable development
🌪️ Event Trigger:

At the end of every round:

Roll 1 die:
If result > Stability → Draw World Event

👉 As stability worsens, disasters happen more often.

🌎 Event Examples:
Typhoon → destroys Natural Resources on coastal tiles
Economic Crisis → players lose Technology or Economy
Pandemic → Population loss globally
⚖️ RESOURCE SYSTEM (Tightened)

You had a great idea—just needs clarity:

🌱 Natural Resources
Required for survival (upkeep)
Enables population growth
👥 Population
Required to unlock higher-level policies
Increases upkeep cost
⚙️ Technology
Unlocks stronger cards
Can “convert” resources more efficiently
🔗 Interdependency (VERY IMPORTANT)
Resource	Depends On	Why
Population	Natural Resources	needs food/environment
Technology	Population	needs workforce
Natural Resources	Technology	for sustainability efficiency

👉 This creates SDG realism without extra rules.

🃏 CARD SYSTEM (Your Main Engine)
Card Types (Simplified to 3)
1. Policy Cards
Long-term effects (stay active)
Give Advancement Points
2. Action Cards
One-time effects
Annex territory, steal, trade, etc.
3. Quick Cards
Reaction-based (interrupts)
💡 Alignment Tag (Keep this!)

Each card is tagged:

🤝 Cooperative
🪙 Selfish
⚖️ Balanced

👉 This affects World Stability

🧮 ADVANCEMENT POINTS (Now Defined)
You gain AP by:
Playing Policy Cards
Reaching milestones (e.g., 10 Tech)
Owning diversified territories
🏆 Win Conditions
🌐 Global Win (All Remaining Players Win)
Total AP across players ≥ Threshold (e.g., 100)
AND Stability ≥ 3
🥇 Solo Win
A player reaches a high AP threshold (e.g., 40)
AND survives
💀 Global Loss
Stability hits 0
OR all players eliminated
🗺️ TERRITORY (Now Meaningful + Simple)
Each tile:
Produces 1 specific resource per turn

Examples:

Forest → Natural Resources
City → Population
Research Hub → Technology
Territory Actions:
Annex neutral tile (via card)
Attack another player’s tile (dice roll)
🎲 Combat (Keep your idea, refine it):
Both players roll 1 die
Add modifiers (cards, tech)
Higher wins
💀 ELIMINATION (Keep but reduce frustration)

Right now:

Players sit out → not ideal
Suggestion:

When eliminated:
👉 They become a “Global Pressure” entity

They draw 1 extra event per round
Or slightly worsen stability

This keeps them engaged.

🤝 INTERACTION (Keep it organic)
Trading = 1 action ✔️
Alliances = verbal ✔️
No forced mechanics ✔️

👉 Good call—this makes the game social and dynamic.

🧾 CLEAN RULEBOOK STRUCTURE (Condensed Draft)
1. Setup
Shuffle tiles into map
Each player selects a nation
Assign starting resources
Draw 5 cards
Set Stability to 5
2. Game Flow

Each round:

Players take turns clockwise
Each turn:
Draw to 5
Take 1 action
Resolve quick plays
Gain resources
Pay upkeep

After all players:

Roll for World Event
3. Actions
Play Policy
Play Action
Trade
Pass
4. Resources
Generated by tiles
Spent on cards
Natural Resources sustain Population
5. Advancement Points
Earned via policies + milestones
Track individually
6. World Events
Triggered by Stability roll
Affect all players
7. Winning
Global Win
Solo Win
Global Loss
🔥 FINAL FEEDBACK (IMPORTANT)
What makes your game stand out:
The triple win condition tension
The implicit punishment system (stability)
The SDG alignment baked into mechanics
Biggest Risk:

Too many mechanics at once.

Your Safest Version:
Keep:
Cards (core)
Resources (3 only)
Stability system
Simplify:
Territory (just resource generators)
🚀 If you want next:

I can help you:

Design actual cards (20–30 examples)
Create a printable prototype
Or write a competition-winning pitch

You’re very close to something genuinely impressive here.

Now, write it as one, comprehensive, mechanics book. Full, complete, paragraph explanations for the mechanics. Make it complete, comprehensive, long, that fully explains the entire game to the audience. Make sure to mention the types of cards, resources, the actual gameplay loop, etc.

Here is a complete, polished mechanics guidebook written as if it were the official rulebook for your game. I’ve structured it clearly, but kept it in full paragraph form with depth and clarity, as requested.

🎲 BALANCE OF NATIONS

A Semi-Cooperative Strategy Game of Survival, Power, and Global Progress

1. Game Overview

Balance of Nations is a semi-cooperative strategy board game where players take on the role of nations navigating the delicate balance between self-interest and global survival. Each nation must grow its economy, develop technology, and sustain its population while facing an increasingly unstable world shaped by global crises. While all players share a common goal of preventing global collapse and achieving sustainable development, only those who endure until the end can claim victory—and in some cases, only one nation will emerge as the dominant global power.

At its core, the game challenges players to make difficult decisions: whether to act in cooperation for the greater good or pursue aggressive, self-serving strategies that may yield short-term gains at long-term cost. Every action contributes to a shared system of global stability, meaning that reckless ambition can trigger disasters that threaten everyone.

2. Objective of the Game

The game features two possible outcomes. A global victory is achieved when the surviving nations collectively reach a required threshold of Advancement Points, representing sufficient progress toward sustainable development, while maintaining a minimum level of global stability. In this case, all remaining players win together. A global loss occurs if global stability collapses entirely or if all nations are eliminated, resulting in no winners.

Importantly, only nations that remain active at the end of the game are eligible to win. Eliminated players are removed from contention, reinforcing the survival aspect of the game.

3. Core Resources

The game revolves around three interdependent resources: Natural Resources, Population, and Technology. These form a closed system in which each resource both supports and limits the others.

Natural Resources represent environmental assets such as food, water, and raw materials. These are essential for sustaining a nation’s population, as each turn requires nations to spend Natural Resources equal to their Population. Failure to maintain sufficient resources will eventually lead to collapse.

Population represents the workforce and citizens of a nation. A larger population allows for greater development and enables access to more advanced policies, but it also increases the strain on Natural Resources. Population is therefore both an asset and a liability.

Technology represents a nation’s level of advancement and innovation. It allows players to unlock stronger policies, improve efficiency, and mitigate the limitations of other resources. However, Technology itself requires a sufficient Population to develop and sustain.

These three resources are deeply interconnected: Natural Resources support Population, Population enables Technology, and Technology enhances the efficiency and sustainability of Natural Resources. Managing this balance is central to success.

4. Game Setup

At the start of the game, a modular board is created using a randomized arrangement of hexagonal tiles, each representing a specific resource type. Some tiles generate Natural Resources, others Population, and others Technology. This ensures that each game presents a unique strategic landscape.

Each player selects a nation, which determines their starting distribution of resources based on predefined affinities. Nations may also receive a random perk, granting a unique passive ability that shapes their playstyle. Players then claim initial territory by selecting starting tiles and placing their markers on them.

Each player draws five cards from the main deck, which contains both policies and actions. A separate World Event deck is prepared, and the global Stability Meter is set to a neutral starting value.

5. Turn Structure and Gameplay Loop

Gameplay proceeds in rounds, with players taking turns in clockwise order. Each turn consists of four phases: Draw Phase, Action Phase, Resolution Phase, and Upkeep Phase.

During the Draw Phase, players draw cards until they have five cards in hand. Maintaining a full hand ensures that players always have strategic options available.

During the Action Phase, a player may perform one primary action. This action must involve playing a card or initiating a trade. Players may choose to implement a policy, execute an action, trade resources with another player, or pass their turn. While only one primary action is allowed per turn, certain cards are designated as Quick Play cards and may be used outside of a player’s turn in response to other actions or events.

During the Resolution Phase, the effects of the chosen action are carried out. This may include gaining resources, altering territory, affecting other players, or modifying global conditions.

During the Upkeep Phase, players collect resources generated by the tiles they control. Afterward, they must spend Natural Resources equal to their Population. If a player cannot meet this requirement, their Natural Resources are reduced to zero, placing them at risk of elimination.

6. Territory and Expansion

Territory plays a key role in resource generation. Each tile controlled by a player produces a specific resource at the end of their turn. Expanding territory allows players to increase their resource income and diversify their economy.

Players may gain control of new tiles by playing annexation cards. Neutral tiles can be claimed freely, while tiles controlled by other players require conflict resolution. When attempting to take another player’s tile, both players roll a die, and the higher result wins control of the tile. Modifiers from Technology or cards may influence the outcome.

Multiple players may occupy the same tile, but only one player can control it and receive its resource benefits.

7. Card System

The card system forms the core of gameplay. Cards are divided into three primary types: Policy Cards, Action Cards, and Quick Play Cards.

Policy Cards represent long-term decisions and remain in effect once played. They often provide ongoing benefits, such as increased resource production or improved efficiency, and are the primary source of Advancement Points.

Action Cards represent immediate, one-time effects. These include actions such as annexing territory, redistributing resources, sabotaging opponents, or facilitating trade.

Quick Play Cards can be used at any time, even outside a player’s turn. These cards allow players to react dynamically to events or disrupt opponents’ plans.

Each card also carries an alignment classification, such as cooperative, selfish, or balanced. These classifications influence the global Stability Meter and reflect the broader impact of a player’s decisions.

8. Advancement Points

Advancement Points represent a nation’s progress toward sustainable development and are the primary metric for victory. Players earn Advancement Points by implementing Policy Cards, achieving resource milestones, and maintaining a well-balanced economy.

These points are tracked individually, but also contribute to the possibility of a shared global victory if players collectively reach a required threshold.

9. Global Stability and World Events

The game features a shared Stability Meter, representing the overall condition of the world. This meter fluctuates based on player actions, particularly the alignment of policies they implement. Cooperative actions tend to increase stability, while selfish or exploitative actions reduce it.

At the end of each round, one World Event card is drawn and resolved. If Stability is 3 or lower, draw and resolve a second World Event card.

World Events introduce challenges that affect all players, such as natural disasters, economic downturns, or global crises. These events can disrupt resource production, reduce population, or create new constraints, forcing players to adapt.

10. Player Elimination

A player is eliminated if either their Natural Resources or Population reaches zero. This represents the collapse of their nation due to environmental failure or societal breakdown.

Eliminated players are removed from active play and can no longer win. However, their absence often makes the game more difficult for remaining players, as fewer nations are available to maintain global stability.

11. Player Interaction

Players may interact through trade, negotiation, and indirect conflict. Trading resources requires a player’s action and must be mutually agreed upon. Alliances are informal and not enforced by the game, allowing for dynamic diplomacy, shifting loyalties, and potential betrayal.

There are no explicit penalties for selfish behavior; instead, consequences emerge naturally through the Stability system and World Events, reinforcing the game’s central theme.

12. End of the Game

The game ends when one of two conditions is met: the players collectively achieve a global victory, or the world collapses entirely. The outcome reflects the collective and individual choices made throughout the game, highlighting the tension between cooperation and competition.

Final Note

Balance of Nations is a game of systems thinking, negotiation, and consequence. Every decision shapes not only a player’s own future, but the fate of all nations. Success requires not just strategy, but awareness of the fragile balance that sustains the world.

If you want next, I can:

Convert this into a submission-ready PDF
Design sample cards + board layout
Or help you optimize it specifically to win the competition (judging criteria, pitch framing, etc.)
Now, design to me first the different nations, then, the different perks, then, a list of card names and descriptions for all card types: event, policy, action, etc. There should be at least up to 75 to 100 kinds of cards for the policy and action pile, and around 30 to 50 for the event pile.

This is where your game really comes alive—content design is what will make it feel rich, replayable, and judge-worthy. I’ll structure this cleanly so you can directly use it for prototyping.

🌍 I. NATIONS (7 Total)

Each nation has a resource affinity (high/medium/low) and a playstyle identity.

1. Industria Union
🌱 Natural: Low
👥 Population: Medium
⚙️ Technology: High
Playstyle: Fast scaling, high risk
Trait: Gains +1 Technology whenever they play a selfish policy
2. Verdantia Collective
🌱 Natural: High
👥 Population: Medium
⚙️ Technology: Low
Playstyle: Sustainability & stability
Trait: Lose 1 less Natural Resource during upkeep
3. Populus Republic
🌱 Natural: Medium
👥 Population: High
⚙️ Technology: Low
Playstyle: Workforce-driven growth
Trait: Can convert Population into any resource (limited per turn)
4. Technova State
🌱 Natural: Low
👥 Population: Low
⚙️ Technology: High
Playstyle: Efficiency & control
Trait: Policies cost 1 less Technology
5. Equitaria Alliance
🌱 Natural: Medium
👥 Population: Medium
⚙️ Technology: Medium
Playstyle: Balanced, cooperative
Trait: Gains +1 Stability when playing cooperative policies
6. Mercatoria Guild
🌱 Natural: Medium
👥 Population: Low
⚙️ Technology: Medium
Playstyle: Trade & manipulation
Trait: Gains +1 extra resource when trading
7. Frontier Dominion
🌱 Natural: High
👥 Population: Low
⚙️ Technology: Medium
Playstyle: Expansionist
Trait: Gains bonus when annexing tiles
🎖️ II. PERKS (Draw 1 at Start)
Cooperative Perks
Global Diplomat – Gain +1 resource when helping another player
Humanitarian Aid – When another player loses Population, gain AP if you assist
Sustainability Advocate – +1 Stability when playing eco-friendly policies
Selfish Perks
Resource Hoarder – Gain +2 Natural Resources when taking from others
Shadow Negotiator – Trades cannot be refused once per round
Exploitative Industry – Gain bonus Economy at cost of Stability
Balanced Perks
Adaptive Governance – Once per round, reduce any cost by 1
Crisis Manager – Ignore first negative effect of each event
Strategic Planner – Draw +1 card, discard 1 each turn
🃏 III. POLICY & ACTION CARDS (90 TOTAL)
🟦 POLICY CARDS (Long-term, give AP)
🌱 Environmental Policies
Green Energy Initiative – +Tech, +Stability
Reforestation Program – +Natural, +AP
Sustainable Farming – Reduces upkeep cost
Ocean Protection Act – Protects coastal tiles
Climate Accord – Boosts global stability
Carbon Tax – Gain AP, reduce others’ economy
Clean Water Systems – +Population growth
Wildlife Conservation – +Natural, +Stability
Renewable Infrastructure – Long-term Tech gain
Anti-Pollution Law – Prevents resource loss
👥 Social Policies
Universal Education – +Tech over time
Public Healthcare – Prevents population loss
Housing Expansion – +Population
Labor Rights Reform – Stability boost
Gender Equality Act – +AP, +Stability
Social Welfare System – Reduces losses
Cultural Investment – Minor AP gain
Migration Program – Move population safely
Food Security Plan – Prevent starvation
Community Development – Balanced growth
⚙️ Economic & Tech Policies
Industrial Expansion – +Resources, -Stability
Automation Initiative – +Tech, -Population
Digital Economy – +Tech scaling
Free Trade Policy – Boost trading
Infrastructure Boom – +All resources
Startup Ecosystem – Tech growth
Tax Reform – Gain resources
Smart Cities – Efficiency boost
Data Governance – Protect resources
Research Funding – +Tech over time
⚖️ Mixed / Risky Policies
Resource Extraction Program – Big gain, -Stability
Foreign Aid – Boost others, gain AP
Military Expansion – Protect territory
Economic Sanctions – Hurt another player
Privatization – Gain resources, lose stability
Urban Expansion – +Population, -Natural
Energy Subsidies – Boost economy
Crisis Response Plan – Mitigate events
Public-Private Partnership – Balanced gains
Strategic Alliances – Bonus when trading
🟥 ACTION CARDS (One-time)
Territory & Conflict
Annex Territory – Claim neutral tile
Force Annexation – Attack player tile
Border Dispute – Contest tile
Defensive Fortification – Protect tile
Rapid Expansion – Annex 2 tiles
Sabotage Infrastructure – Reduce tile output
Land Reclamation – Restore lost tile
Strategic Withdrawal – Avoid conflict
Resource Manipulation
Resource Transfer – Move resources
Trade Agreement – Exchange resources
Resource Raid – Steal resources
Emergency Rationing – Reduce upkeep
Resource Conversion – Convert types
Black Market Trade – Risky gain
Foreign Investment – Gain Tech
Debt Relief – Recover resources
Player Interaction
Diplomatic Pressure – Force trade
Aid Package – Help another player
Economic Espionage – Peek at cards
Political Influence – Modify outcomes
Sanction Lift – Restore trade
Coalition Action – Multi-player effect
Backdoor Deal – Hidden trade
Betrayal – Reverse agreement
Utility / Tactical
Policy Acceleration – Play extra policy
Emergency Action – Ignore cost
Strategic Reserve – Save resources
Crisis Shield – Block event
Rapid Innovation – Instant Tech gain
Population Shift – Move population
Efficiency Boost – Double output
Recovery Plan – Heal losses
Quick Play Cards
Countermeasure – Cancel action
Emergency Funding – Instant resource
Rapid Response – Reduce damage
Policy Override – Cancel policy
Tactical Advantage – Win conflict
Stabilization Effort – +Stability
Sudden Collapse – Trigger penalty
Opportunistic Gain – Benefit from others
Extra (to reach 90)
Supply Chain Boost
Industrial Theft
Knowledge Sharing
Disaster Relief
Economic Boom
Population Boom
Resource Discovery
Strategic Partnership
Market Crash
Innovation Breakthrough
🌪️ IV. WORLD EVENT CARDS (40 TOTAL)
🌍 Environmental Events
Typhoon
Earthquake
Drought
Flooding
Wildfires
Rising Sea Levels
Heatwave
Resource Depletion
Ecosystem Collapse
Water Crisis
🦠 Social / Health Events
Pandemic
Migration Crisis
Civil Unrest
Labor Strike
Education Collapse
Healthcare Crisis
Population Decline
Refugee Surge
Social Inequality Spike
Public Panic
💰 Economic Events
Global Recession
Market Crash
Inflation Surge
Trade Breakdown
Supply Chain Disruption
Debt Crisis
Banking Collapse
Economic Boom (rare positive)
Resource Price Surge
Financial Instability
⚙️ Political / System Events
Policy Gridlock
Corruption Scandal
International Conflict
Sanctions Wave
Governance Breakdown
Alliance Collapse
Regulatory Overhaul
Technological Disruption
AI Breakthrough (positive/negative)
Global Summit (stability boost)
🔥 FINAL NOTE

You now have:

7 asymmetric nations
A perk system shaping player behavior
~90 policy/action cards
~40 world events

👉 This is already prototype-ready.

If you want next, I can:

Balance the numbers (costs, AP values)
Design actual card layouts (printable)
Or help you craft a winning submission pitch (this idea is VERY competitive)
What is stability, and advancement points? How does it play into the mechanics and how does it affect win conditions?

Great question—these two are the core backbone of your entire game. If you get Stability and Advancement Points (AP) right, everything else (cards, nations, decisions) will naturally feel meaningful.

Let’s define them clearly, mechanically, and in a way that ties directly to gameplay and win conditions.

🌍 1. GLOBAL STABILITY (Shared System Pressure)
🧠 What Stability Represents

Stability is the overall condition of the world system—environmental health, economic balance, and social order combined.

Think of it as:

“How close the world is to collapsing.”

⚙️ How Stability Works (Mechanically)
Represented by a track (0–10)
Starts at 5 (neutral)
Shared by all players
📉 Stability Decreases When:
Players use selfish / exploitative policies
Environmental damage occurs
Certain events trigger (e.g., disasters, crises)
Players ignore global problems
📈 Stability Increases When:
Players use cooperative policies
Invest in sustainability
Help other nations
Resolve global crises
🌪️ Stability’s DIRECT Gameplay Effects
1. Controls World Event Frequency

At the end of each round:

Roll 1 die
If result > Stability → World Event occurs

👉 This means:

High Stability = safer world
Low Stability = chaos, constant disasters
2. Acts as a Global Timer (Lose Condition)

If:

Stability reaches 0 → ALL players lose

👉 This enforces cooperation without forcing it.

3. Indirect Punishment System (Very Important)

Instead of punishing selfish players directly:

The game punishes everyone indirectly

Example:

One player exploits resources → Stability drops
More disasters happen → everyone suffers

👉 This creates:

“Your selfishness hurts me… so I need to stop you.”

🎯 Design Purpose of Stability
Forces tension between short-term gain vs long-term survival
Encourages negotiation (“stop doing that or we all die”)
Keeps game pacing dynamic (more chaos over time)
🏆 2. ADVANCEMENT POINTS (AP) (Progress System)
🧠 What Advancement Points Represent

Advancement Points = SDG Progress

They measure how much a nation has:

Developed sustainably
Improved society
Advanced economically/technologically
⚙️ How AP is Gained

Players gain AP through:

🟦 1. Policy Cards (Primary Source)
Most policies give +1 to +5 AP
Sustainable policies usually give more long-term AP
📊 2. Milestones

Examples:

Reach 10 Technology → +3 AP
Balanced resources → +2 AP
Control diverse territories → +2 AP
🤝 3. Cooperative Actions
Helping other players
Contributing to global recovery
❗ Important Rule:

AP is NOT spent
→ It is only accumulated

⚖️ 3. HOW THEY INTERACT (This is the heart of your game)
🔥 The Core Tradeoff
Action Type	AP Gain	Stability Effect
Selfish Policy	High (fast)	Decreases Stability
Cooperative Policy	Moderate	Increases Stability
Balanced Policy	Moderate	Neutral
🎯 Meaning:
You can rush AP and risk collapse
Or play safe and risk losing to someone else
🏁 4. WIN CONDITIONS (Now Fully Explained)
🌐 Global Victory (Cooperative Win)

All remaining players win if:

Total AP across players ≥ Global Threshold (e.g., 100)
AND Stability ≥ 3

👉 Why Stability ≥ 3?
Because:

You didn’t just develop—you did it sustainably
💀 Global Loss

All players lose if:

Stability = 0
OR
All players are eliminated
🧠 5. WHY THIS SYSTEM WORKS (Design Insight)

This is what makes your game actually SDG-aligned:

🌍 Stability = Collective Responsibility
🏆 AP = Individual Progress
🎯 Players constantly face this dilemma:

“Do I push my country forward…
or protect the world so we all survive?”

🔥 6. Example Scenario (To Make It Concrete)
Player A plays Industrial Expansion
Gains +4 AP
Stability -2
Stability drops from 5 → 3
End of round:
Event roll triggers → Typhoon hits everyone

Now:

Player A is ahead
But everyone is weaker

Next turn:

Other players may:
Punish Player A
Refuse to trade
Or also go selfish → spiral collapse
⚡ Final Simplified Definitions
🌍 Stability

The shared health of the world. If it collapses, everyone loses.

🏆 Advancement Points

Your nation’s progress toward victory.

🚀 Final Insight (Very Important)

Your game is not about:

Who is strongest

It’s about:

Who can grow without destroying the system

If you want next, I can:

Assign exact AP values and stability effects per card
Build a balancing spreadsheet
Or simulate gameplay to check if it actually works (this is where most games fail, and we can avoid that)
How do I track players' resources? How are advancement points tracked? What are the acutal thresholds?

Now we’re getting into the practical design layer—this is where your game either feels smooth and intuitive or clunky and confusing. I’ll give you clear, production-ready systems for tracking + recommended numbers that are balanced for a 30–45 min game.

🎯 1. HOW TO TRACK PLAYER RESOURCES

You have 3 resources:

🌱 Natural Resources
👥 Population
⚙️ Technology
✅ Best System: Player Boards + Resource Tracks

Each player gets a Nation Board with 3 tracks:

Natural Resources:  0 — 20
Population:         0 — 20
Technology:         0 — 20
Advancement Points: 0 — 50

👉 Each track has a slider/token that moves along the numbers.

🔧 Why This Works Best
No messy piles of tokens
Easy to read at a glance
Prevents miscounting
Feels like a “nation dashboard” (very thematic)
🪙 Alternative (if prototyping fast)
Use colored cubes:
Green = Natural
Blue = Tech
Yellow = Population

But:
👉 This becomes messy beyond ~10 resources
👉 I strongly recommend tracks for final version

🏆 2. HOW TO TRACK ADVANCEMENT POINTS (AP)
✅ Best System: Shared Score Track + Player Markers
One central AP board (0–100)
Each player has a marker
🔧 Why This is Better than Player Boards
Everyone sees who’s winning instantly
Creates tension (“he’s about to win”)
Encourages table talk and alliances
⚠️ Important Rule
AP only goes up (no reduction unless rare card effect)
🌍 3. STABILITY TRACK (GLOBAL)
One shared track: 0–10
Place a marker in the middle (start at 5)
Visual Tip:

Use colors:

🟢 7–10 = Stable
🟡 4–6 = Risky
🔴 0–3 = Crisis

👉 This helps players feel danger instantly

📊 4. RECOMMENDED THRESHOLDS (BALANCED)

These are tuned for:
👉 30–45 minutes
👉 2–6 players

🏁 GLOBAL WIN
Total AP (all players combined): 100
Stability: ≥ 3
🥇 SOLO WIN
Individual AP: 40
💀 GLOBAL LOSS
Stability = 0
⚖️ Why These Numbers Work
100 AP (Global)
Encourages contribution from multiple players
Hard but achievable with cooperation
40 AP (Solo)
Achievable in ~6–10 turns with aggressive play
But risky due to stability collapse
🔢 5. RESOURCE LIMITS (VERY IMPORTANT)

Set caps to prevent runaway leaders:

Max Natural Resources: 20
Max Population: 20
Max Technology: 20

👉 Keeps numbers manageable
👉 Prevents infinite scaling

⚙️ 6. RESOURCE FLOW (BALANCE GUIDE)

To make the game feel right:

Typical Turn Economy:
Gain: +2 to +5 total resources
Spend: 1–4 resources
Upkeep: Population cost
Example:
Player has:
8 Population
Must spend 8 Natural Resources

👉 Forces:

Growth control
Strategic decisions
🧮 7. SAMPLE PLAYER BOARD LAYOUT
-------------------------
| Nation: Technova      |
-------------------------
| Natural:   [ 8 ]      |
| Population:[ 5 ]      |
| Technology:[10 ]      |
-------------------------
| Perk: Efficient State|
-------------------------
| Active Policies:     |
| - Digital Economy    |
| - Smart Cities       |
-------------------------
🎲 8. HOW EVERYTHING CONNECTS (Simple View)
Each Turn:
Gain resources (tiles + policies)
Spend resources (cards)
Pay upkeep (Natural = Population)
Over Time:
Resources → enable policies
Policies → give AP
AP → leads to victory
Meanwhile:
Actions → affect Stability
Stability → triggers disasters
Disasters → destroy resources

👉 This creates a loop:

Grow → Stress system → System fights back → Adapt

⚠️ 9. COMMON DESIGN MISTAKE (Avoid This)

DO NOT:

Let players hoard unlimited resources
Let AP grow too fast
Make Stability irrelevant
🔥 10. FINAL RECOMMENDED VALUES (Clean Summary)
System	Value
Stability Start	5
Stability Range	0–10
Global Win AP	100
Solo Win AP	40
Resource Cap	20 each
Hand Size	5
Actions per Turn	1
🚀 Final Insight

You now have:

Clear tracking system
Balanced thresholds
Smooth gameplay loop

👉 This is the difference between:
“cool idea” vs playable game

If you want next, I can:

Design a printable player board + trackers
Create a turn-by-turn example game simulation
Or help you balance card costs and AP values (critical for winning the contest)