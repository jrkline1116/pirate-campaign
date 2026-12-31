// All game content lives in this file. Change a line here and the page updates.
const GAME = {
  tide: { hp: [1, 2, 3, 4], dmg: [0, 4, 8, 12], hit: [0, 1, 3, 4], ac: [0, 1, 2, 3] },
  // One row per card value, weakest first.
  ranks: [
    { v: '10 J Q K', hp: 6,  ac: 11, hit: 3, dmg: '1d6',    xp: 1 },
    { v: '9',        hp: 8,  ac: 11, hit: 3, dmg: '1d6',    xp: 2 },
    { v: '8',        hp: 10, ac: 12, hit: 3, dmg: '1d6+1',    xp: 3 },
    { v: '7',        hp: 12, ac: 12, hit: 4, dmg: '1d6+1',    xp: 4 },
    { v: '6',        hp: 14, ac: 13, hit: 4, dmg: '1d6+2',  xp: 5 },
    { v: '5',        hp: 16, ac: 13, hit: 4, dmg: '1d10+1',  xp: 6 },
    { v: '4',        hp: 19, ac: 13, hit: 5, dmg: '1d10+2',   xp: 7 },
    { v: '3',        hp: 22, ac: 14, hit: 5, dmg: '1d12+2', xp: 8 },
    { v: '2',        hp: 26, ac: 14, hit: 5, dmg: '1d12+3', xp: 9 },
    { v: 'A',        hp: 36, ac: 15, hit: 6, dmg: '2d10+2',   xp: 15 },
  ],
  xpPerLevel: 50,
  // Per scenario: lowest and highest level allowed, and which column of 'tide' its enemies use.
  floor: [1, 2, 3, 5, 7, 8], cap: [3, 4, 6, 8, 9, 10], tideOf: [0, 0, 1, 2, 3, 3],
  // cards: attacks per turn. plus: added to each card's number. minions: cards you may draw to fight beside the boss.
  bosses: [
    { s: 1, name: 'Sergeant Hal Brock', hp: 45, ac: 13, cards: 2, plus: 0, xp: 20, minions: [1, 2, 3, 5], where: 'The harbor steps', ace: 'Blows a whistle. Draw 1 card and add it to the fight.' },
    { s: 2, name: 'Red Corrigan', hp: 72, ac: 14, cards: 2, plus: 0, xp: 20, minions: [1, 2, 4, 6], where: 'Your own deck', ace: 'Swings away on the rigging. Only abilities can hit Corrigan until the next boss turn.' },
    { s: 3, name: 'The Drowned Bosun', hp: 95, ac: 14, cards: 2, plus: 2, xp: 20, minions: [1, 2, 4, 6], where: 'The wreck of the Patience', ace: 'Rings the ship’s bell. Each hero rolls D20 plus Constitution. Under 13 loses a turn.' },
    { s: 4, name: 'Commodore Vane', hp: 135, ac: 16, cards: 2, plus: 6, xp: 20, minions: [2, 3, 5, 8], where: 'The counting house', ace: 'Orders a volley. Every hero takes 8 damage.' },
    { s: 5, name: 'Captain Isolde Marrow', hp: 155, ac: 17, cards: 3, plus: 3, xp: 20, minions: [2, 3, 5, 8], where: 'The table', ace: 'Cheats. She heals 30 HP and takes back the last card she played.' },
    { s: 6, name: 'The Grey Widow', hp: 185, ac: 18, cards: 3, plus: 5, xp: 0, minions: [2, 4, 6, 10], where: 'The heart of the Kettle', ace: 'Breathes fire. Every hero takes 8 damage and the bridge burns behind you.' },
  ],
};

GAME.suits = {
  H: { sym: '♥', name: 'Hearts', who: 'The Blood Fleet', what: 'Rival pirates who want the chest.', rule: 'Press the attack', text: '+1 to hit for each other Heart still standing, up to +2.' },
  S: { sym: '♠', name: 'Spades', who: 'The Drowned', what: 'Dead sailors who still owe the sea.', rule: 'Won’t stay down', text: 'The first time each Spade drops to 0, roll a D6. On a 5 or 6 it gets back up with a quarter of its HP.' },
  D: { sym: '♦', name: 'Diamonds', who: 'The Crown Company', what: 'Soldiers and hired guns who tax the ash road.', rule: 'Shield wall', text: '+1 armor for each other Diamond still standing, up to +2.' },
  C: { sym: '♣', name: 'Clubs', who: 'The Wild', what: 'Beasts driven down from the volcano.', rule: 'Savage', text: 'Critical hit on a 19 or a 20.' },
};
// name, trick. Order runs weakest to strongest: 10/J/Q/K, 9, 8, 7, 6, 5, 4, 3, 2, Ace.
GAME.foes = {
  H: [['Cabin Boy', 'Runs away if it is the last enemy left.'], ['Knife Thrower', 'Throws at whoever has the lowest HP.'], ['Rum Bruiser', 'Drinks when first hurt: +2 damage, −2 armor.'], ['Powder Monkey', 'Explodes on death. Whoever killed it takes 1D6.'], ['Boarding Hook', 'A hit pins you: skip your next basic attack, but not abilities.'], ['Gunner', 'First shot of the fight has advantage.'], ['Cutlass Twins', 'Attacks twice. The second hit does half damage.'], ['Quartermaster', 'Other Hearts deal +2 damage while this one stands.'], ['Fleet Champion', 'Hits back once a round when an attack misses.'], ['The Red Admiral', 'At half HP, calls in one Cabin Boy every round.']],
  S: [['Bilge Corpse', 'Slow. It does nothing in round one.'], ['Barnacle Hand', 'A hit holds you: you act last next round.'], ['Weeping Lookout', 'Attacks before anyone else in round one.'], ['Anchor Dragger', 'A hit knocks you to last in the turn order.'], ['Lantern Ghoul', 'Heroes at half HP or less attack it with disadvantage.'], ['Drowned Gunner', 'Fires every other round for double damage.'], ['Siren’s Husk', 'Once per fight, one hero loses a turn. A D20 roll of 13 plus Wisdom resists.'], ['Hull Wraith', 'Weapon attacks do half damage. Abilities do full.'], ['Locker Warden', 'Healing does half while it stands.'], ['The Pale Captain', 'When it falls, every other fallen Spade gets one more roll to rise.']],
  D: [['Press-Ganged Guard', 'Surrenders if no other Diamond is left.'], ['Toll Clerk', 'A hit also steals 3 coins. Get them back by winning.'], ['Pikeman', 'The first hero to attack it each round takes 1D4.'], ['Musketeer', 'Hits for double damage, then spends a round reloading.'], ['Shield Sergeant', 'Takes hits meant for one Diamond beside it.'], ['Bounty Hunter', 'Marks one hero: +2 damage to them all fight.'], ['Grenadier', 'Every third round, 1D6 to every hero.'], ['Fencing Master', 'Attacks that miss it let it strike back.'], ['Iron Provost', 'Critical hits against it count as normal hits.'], ['The Gilded Marshal', 'Each round, one other Diamond attacks a second time.']],
  C: [['Ash Crab', 'Pinches gear: −1 to hit until the fight ends.'], ['Dock Rat Swarm', 'Area abilities do double damage to it.'], ['Cinder Gull', 'Weapon attacks against it have disadvantage in round one.'], ['Reef Snake', 'Poison: 1D4 at the start of your next turn.'], ['Tusked Boar', 'Double damage on its first attack.'], ['Jungle Stalker', 'Hidden in round one. It can’t be targeted until it attacks.'], ['Silverback', 'Attacks twice when below half HP.'], ['Lava Lizard', 'Hitting it with a weapon burns you for 1D4.'], ['Reef Crocodile', 'A critical hit also makes you lose a turn.'], ['The Kraken’s Young', 'Hits two heroes every turn.']],
};
GAME.classes = {
  Tank:         { sub: 'Bulwark', hd: 12, ac: 17, w: 'D6', stat: 'STR', a: [['From the Heart', 'Taunt one enemy, then flip 2 cards. If either is a Heart, taunt every enemy. For 2 rounds, taunted enemies skip the D4 and attack you, for half damage.', 'Lasts 3 rounds.'], ['Anchor Slam', '3D10 + level to one enemy. It loses its next turn, or one attack if it is a boss.', '5D10 + level.'], ['Unsinkable', 'For 3 rounds you can’t drop below 1 HP.']] },
  Fighter:      { sub: 'Swashbuckler', hd: 10, ac: 16, w: 'D10', stat: 'STR', a: [['Flurry', 'Attack three times this turn.', 'Attack four times.'], ['Second Wind', 'Heal 2D10 + level, then attack as normal.', 'Heal 4D10 + level.'], ['Clear the Deck', 'Attack every enemy twice.']] },
  Rogue:        { sub: 'Cutpurse', hd: 10, ac: 15, w: 'D6', stat: 'DEX', a: [['Backstab', 'One attack with +3D6 + level damage.', '+6D6 + level.'], ['Vanish', 'Strike for double your weapon dice. Enemies can’t target you for 2 rounds.', 'Hidden for 3 rounds.'], ['Cut the Strings', 'Drop any enemy at half HP or less that isn’t a boss.']] },
  Healer:       { sub: 'Sawbones', hd: 10, ac: 14, w: 'D6', stat: 'WIS', a: [['Patch Up', 'Heal one ally 2D10 + Wisdom + level. Works on a fallen ally.', 'Heal 4D10.'], ['Round of Grog', 'Heal every ally 2D6 + level.', 'Heal 4D6 + level.'], ['Not Today', 'Every fallen ally stands up with half HP.']] },
  Sharpshooter: { sub: 'Ranged damage', hd: 10, ac: 14, w: 'D10', stat: 'DEX', a: [['Dead Eye', 'A shot that can’t miss: 2D10 + Dexterity + level.', '4D10.'], ['Volley', 'Shoot up to three different enemies.', 'Shoot every enemy.'], ['One Good Shot', '8D10 + level to one enemy. It can’t miss.']] },
  Summoner:     { sub: 'Sea witch', hd: 6, ac: 13, w: 'D6', stat: 'CHA', a: [['Call the Crew', 'A ghost sailor fights beside you for this fight: 6 HP + 4 per level, D6 attack.', 'Call two sailors.'], ['Kraken’s Arm', '2D10 + level to two enemies. They lose their next turn, unless they are bosses.', 'Hits four enemies.'], ['Ghost Ship', 'Call four ghost sailors at once.']] },
  Mage:         { sub: 'Stormcaller', hd: 6, ac: 13, w: 'D10', stat: 'INT', a: [['Powder Flash', '2D6 + level to every enemy. Each one that saves takes half.', '4D6 + level.'], ['Chain Lightning', '3D6 + level to up to three enemies.', '5D6 + level.'], ['Maelstrom', '8D6 + level to every enemy.']] },
  Bard:         { sub: 'Shanty singer', hd: 6, ac: 14, w: 'D6', stat: 'CHA', a: [['Battle Shanty', 'All allies add 1D4 to hit and to damage for the whole fight.', 'Also heals everyone your level + Charisma.'], ['Lullaby', 'Two enemies lose their next 2 turns. A boss loses one attack.', 'Four enemies.'], ['Encore', 'Every ally gets their first ability back.']] },
};
GAME.levels = [
  [1, 'First ability'], [2, 'More HP'], [3, 'Second ability'], [4, '+2 to one stat'],
  [5, 'The fork. Master your class and upgrade ability one, or take a second class and gain its first ability. Weapon dice double.'],
  [6, 'More HP'], [7, 'Master: upgrade ability two. Dual class: gain the second class’s second ability.'],
  [8, '+2 to one stat'], [9, '+1 to hit and +1 armor'], [10, 'Master: your ultimate, once per scenario. Dual class: upgrade both first abilities.'],
];
GAME.gear = [
  ['H', 'Ace', 'Sword of Hearts', 'Weapon', 'Every time you attack, draw 2 cards. If either is a Heart, add 1D6 damage.'],
  ['H', '', 'Boarding Axe', 'Weapon', 'Critical hit on a 19 or a 20.'],
  ['H', '', 'Red Bandana', 'Charm', '+3 damage while you are below half HP.'],
  ['S', 'Ace', 'Shroud of Spades', 'Armor', 'When you would fall, draw 2 cards. If either is a Spade, stay up with 1 HP.'],
  ['S', '', 'Drowned Man’s Hook', 'Weapon', 'Heal 1D4 when you finish off an enemy.'],
  ['S', '', 'Dead Lantern', 'Charm', 'Reroll one failed story check per scenario.'],
  ['D', 'Ace', 'Coat of Diamonds', 'Armor', 'When you are hit, draw 2 cards. If either is a Diamond, take half damage.'],
  ['D', '', 'Company Breastplate', 'Armor', '+1 armor.'],
  ['D', '', 'Marshal’s Signet', 'Charm', '+2 to turn order rolls.'],
  ['C', 'Ace', 'Idol of Clubs', 'Charm', 'When you use an ability, draw 2 cards. If either is a Club, it recharges right away.'],
  ['C', '', 'Crocodile Hide', 'Armor', '+10 HP.'],
  ['C', '', 'Stalker’s Fang', 'Weapon', 'Your first attack each fight has advantage.'],
  // Card-game weapons. The last item is the chance of it going off on one hit.
  ['X', 'Boss 1', 'Sword of Blackjack', 'Weapon', 'After you roll damage, deal yourself 2 cards. If they make 21, the hit is a critical.', '5%'],
  ['X', 'Boss 2', 'Straight Sword', 'Weapon', 'Draw 5 cards. If any 3 of them make a straight, the hit is a critical.', '24%'],
  ['X', 'Boss 3', 'Wand of Flushes', 'Weapon', 'Draw 5 cards. If any 3 of them share a suit, deal double damage.', '37%'],
  ['X', 'Boss 4', 'Sword of Cribbage', 'Weapon', 'Draw 5 cards and count every combination that adds up to 15. Multiply your damage by that number. None or one means normal damage.', '45%'],
];
// One-use items. name, price in coins, who drops it, effect.
GAME.supplies = [
  ['Potion of Diamonds', 10, 'Dropped by 3s', 'Heal 6, then flip a card. If it is a Diamond, heal 3 more.'],
  ['Bottle of rum', 15, 'Dropped by 2s', 'Heal 2D10.'],
  ['Powder keg', 15, 'Dropped by 2s', 'Deal 3D6 to every enemy.'],
];
GAME.heroes = [
  { name: 'Bob', cls: 'Tank', role: 'Opens the door', bio: 'A dockhand who has never walked past a closed door or a person in trouble. Carries the chest.' },
  { name: 'John', cls: 'Fighter', role: 'Goes in first', bio: 'Left the Crown Company after one bad order. Still wakes at dawn, still stands closest to the danger.' },
  { name: 'Nick', cls: 'Rogue', role: 'Reads the map', bio: 'A card cheat and a very good liar. The only one of the four who remembers sitting at Captain Marrow’s table.' },
  { name: 'Tyler', cls: 'Healer', role: 'Orders the beer', bio: 'Grew up in Port Lantern and left two winters ago, owing half of it money. Tyler’s mother mends nets there, or did.' },
];
// Each beat: [kind, title, what happens, cards you may draw]. Kinds: check, fight, choice, event, boss
GAME.scenarios = [
  { name: 'Ash over Port Lantern', place: 'The port town', hook: 'Four strangers, four keys, one chest, and twenty years nobody can account for.',
    beats: [['check', 'Find the tavern', 'It is dusk, ash is falling and every shutter is closed. The house where Tyler’s mother lives has been empty for years. Bob knocks next door for directions. A bad roll sends you the long way round.'],
      ['fight', 'The mugger in the alley', 'Someone followed the sound of the chest. It clicks open, and the deck deals for the first time. Every enemy says a person’s name as it falls, except the Kings.', [1, 2, 3, 4]],
      ['check', 'The Second Anchor', 'John goes in first. Nick mentions playing cards with Captain Marrow last month. The barkeep says she has been dead for twenty years. Tyler orders the beer, then turns around straight into the wrong person.'],
      ['fight', 'Bar fight', 'Tables, bottles, and whatever the deck adds to them. On a 19 or 20 the sailor laughs, drinks with you, and tells you what is buried under the pier.', [2, 3, 5, 7]],
      ['choice', 'The Watch arrives', 'Run across the rooftops and act first in the next fight, or give up quietly and break out with a stolen purse.'],
      ['fight', 'Rooftops or cells', 'The Watch is not letting four keys leave town.', [2, 4, 6, 8]],
      ['event', 'The last street', 'Draw one event card on the way to the harbor.'],
      ['fight', 'The harbor gate', 'Between you and every boat in town.', [2, 4, 6, 8]],
      ['boss', 'Sergeant Hal Brock', 'The Watch sells newcomers to the Crown Company, and Brock already has a buyer.']],
    end: 'Odalys Finch, who has waited twenty years for someone to open that chest, takes you aboard the Magpie. Fifty-two cards, and four of them are cold: the Kings.' },
  { name: 'The Crossing', place: 'Open sea', hook: 'Two days to the island. The sea has other plans.',
    beats: [['check', 'Learn the ropes', 'Each hero takes a job on the Magpie. Good rolls help in the storm.'],
      ['fight', 'Stowaways', 'The food is going missing, and it isn’t rats. On a 19 or 20 they join the crew instead.', [1, 2, 4, 6]],
      ['choice', 'Black sails', 'Outrun the Blood Fleet through the reef, or let them come alongside.'],
      ['fight', 'Boarding party', 'Reef: they arrive in two halves. Alongside: all at once, with better loot.', [2, 4, 6, 8]],
      ['event', 'Night watch', 'Draw one event card while the others sleep.'],
      ['check', 'The storm', 'Four rolls, one for each hero, to keep the Magpie upright.'],
      ['fight', 'Things in the water', 'The storm brings up what was sleeping.', [2, 3, 5, 7]],
      ['fight', 'Second wave', 'The pirates come back with the lightning.', [3, 5, 7, 10]],
      ['boss', 'Red Corrigan', 'Corrigan sailed with Captain Marrow, and is trying to sink the chest, not steal it. “Sink it and you go down with it. You don’t know, do you?”']],
    end: 'You win the fight and lose the ship. With a last breath Corrigan says the captain is still playing.' },
  { name: 'The Bone Shallows', place: 'Shipwreck coast', hook: 'A beach made of a hundred ships, and the crews never left.',
    beats: [['event', 'What the tide left', 'Draw one event card for each pair of heroes searching the wreckage.'],
      ['fight', 'They come up at dusk', 'Whatever the deck deals, it walks out of the surf.', [2, 3, 5, 7]],
      ['choice', 'Odalys is missing', 'Follow the lantern on the water, or the footprints in the sand.'],
      ['fight', 'The abandoned camp', 'Someone left in a hurry, and left the fire burning.', [2, 3, 5, 7]],
      ['fight', 'Below decks', 'Into the flooded hold of the Patience, Marrow’s old ship.', [2, 4, 6, 8]],
      ['check', 'The captain’s log', 'Nick reads the water-stained pages. Fifty-two lines, each beside a card. The Queen of Hearts is Tyler’s mother. Four lines, one in each suit, are scratched out.'],
      ['fight', 'The hold floods', 'Get out with the log.', [2, 4, 6, 8]],
      ['boss', 'The Drowned Bosun', 'He is still guarding a captain who never came back. He bows to the four of you before he attacks.']],
    end: 'The names in the log are the people of Port Lantern. The deck is a list of debts, and four of the names are missing.' },
  { name: 'The Toll Fort', place: 'Crown Company fort', hook: 'Someone is getting rich from the ash.',
    beats: [['choice', 'Get inside', 'Walk in wearing Company coats, or climb the sea wall at night.'],
      ['fight', 'Coats or wall', 'The plan goes wrong a little earlier or a little later.', [2, 4, 6, 8]],
      ['check', 'The prisoners', 'Bob opens the cells. A natural 20 starts a riot that wins the next fight for you.'],
      ['fight', 'The yard', 'Alarm bells and everything behind them.', [3, 5, 7, 10]],
      ['event', 'The powder store', 'Draw one event card. Red means something catches fire.'],
      ['fight', 'Among the barrels', 'Fight carefully. Everything here burns.', [2, 3, 5, 7]],
      ['check', 'The tribute book', 'The Company takes a person from Port Lantern every month and calls it tribute. The dragon never asked for them. The Company sells them.'],
      ['fight', 'Counting house stairs', 'Vane’s personal guard.', [2, 4, 6, 8]],
      ['boss', 'Commodore Vane', 'John’s old commander, and the source of that one bad order.']],
    end: 'The Company kept its own copy of Marrow’s list, with nothing scratched out. Beside the four Kings are your names, and the ink is twenty years old.' },
  { name: 'Marrow’s Table', place: 'Jungle and ghost ship', hook: 'Captain Marrow is dead, polite, and dealing.',
    beats: [['fight', 'The stampede', 'Every beast on the island is running away from the volcano. You are walking toward it.', [2, 4, 6, 8]],
      ['check', 'The table in the trees', 'A ship sits in the jungle, a mile from any water. Inside is a table set for five, and four chairs carry your names.'],
      ['fight', 'First hand', 'She deals. You fight what lands.', [2, 4, 6, 8]],
      ['choice', 'Raise or fold', 'Raise: add 2 cards to the next fight and take a second reward. Fold: a safer hand, and Marrow keeps one supply.'],
      ['fight', 'Second hand', 'The room becomes the Port Lantern of twenty years ago.', [2, 4, 6, 8]],
      ['check', 'The truth', 'You are the four Kings. Nick’s losing hand put you in the deck the night Marrow bet the town, and she spent twenty years getting four people back out. Take the Kings out of the deck and give one to each hero.'],
      ['event', 'A card up the sleeve', 'Nick sees how she cheats. Draw three event cards and keep one.'],
      ['fight', 'Last hand', 'She deals with both hands now. You fight what lands.', [3, 5, 7, 10]],
      ['boss', 'Captain Isolde Marrow', 'She can’t give up the deck. Someone has to win it.']],
    end: 'She laughs, pays up, and tells you the one bet the dragon can’t refuse: her four missing Kings.' },
  { name: 'The Grey Widow', place: 'The volcano', hook: 'A day’s climb, with the sky on fire, for one last game.',
    beats: [['check', 'The ash road', 'Constitution, over and over. Rope yourselves together.'],
      ['choice', 'Who holds the pass', 'Odalys and the townsfolk offer to help. Bring them for one free redraw, or send them home and take a full rest.'],
      ['fight', 'The burning stair', 'No way back down.', [3, 5, 7, 10]],
      ['event', 'The four statues', 'Draw one card for each hero. Each statue asks for the thing that hero is most afraid to lose.'],
      ['fight', 'Two Aces', 'Shuffle the four Aces and draw two. They fight together, and nobody gets to choose. It is half of the hand that beat Nick.', []],
      ['fight', 'The hoard wakes', 'The gold stands up.', [2, 4, 6, 8]],
      ['choice', 'The bet', 'Stake your best gear for a weaker dragon, or keep it and fight her whole.'],
      ['fight', 'The unpaid', 'The last names in the deck stand between you and her.', [3, 5, 7, 10]],
      ['boss', 'The Grey Widow', 'Bob says hello. Tyler cuts the deck. Nick palms a card. John steps forward.']],
    end: 'The ash stops, and fifty-two people walk down the volcano into clean air. Tyler’s mother has not aged a day. Neither has Tyler. On the tide line there is a second chest, with a different back on its cards.' },
];
// Drawn when the storybook says "draw an event card". Suit decides the kind, value decides how strong.
GAME.events = [
  ['H', 'A stranger', 'Low cards want something. High cards offer something. An Ace joins you for the next fight.'],
  ['S', 'Something dead', 'A warning, a curse or a body with full pockets. Roll Wisdom to find out before you touch it.'],
  ['D', 'Something valuable', 'Take coins equal to the card’s number. Face cards are a supply. The Ace is a map to buried gear.'],
  ['C', 'The island itself', 'Weather, beasts or bad ground. Everyone rolls Dexterity, 10 or more, or loses 1D6 HP per scenario number.'],
];
GAME.questions = [
  ['Should every class use the deck like the tank does?', 'From the Heart is the first ability that flips cards. The other seven classes could each get one of their own.'],
  ['Is the Sword of Blackjack strong enough?', 'Two cards make 21 only about 1 time in 20. It could let you hit for more cards, with half damage if you go over.'],
  ['Is the Sword of Cribbage too strong?', 'It doubles damage or better on 45% of hits, and does about 1.6 times normal damage on average. That makes it the best weapon in the game, so it drops from the fourth boss.'],
  ['Does combat feel right to a D&D player?', 'It keeps the 5E attack roll and armor, but enemies share one turn, targets are picked by a D4, and bosses always hit.'],
  ['What do Jokers do?', 'Nothing yet. A travelling merchant, or a sudden change in the story, would both fit.'],
  ['Is losing harsh enough?', 'Each hero loses one piece of gear. A hero with none costs the crew 10 XP.'],
  ['Which class should each hero start as?', 'Tank, Fighter, Rogue and Healer. Any hero can be any class, and two heroes can share one.'],
  ['Is a dragon the right ending?', 'The Grey Widow is the final fight for now, with Captain Marrow’s bad bet as the mystery behind her.'],
  ['What is the game called?', '“The Ember Tide” is a placeholder for this first campaign.'],
];
if (typeof module !== 'undefined') module.exports = GAME;
