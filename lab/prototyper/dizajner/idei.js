// 🎲 первого экрана — 56 идей, написанных заранее (слово автора 19.10: «в кубик зашить довольно много разных идей» → «Да, принимаю
// скелет первого экрана — собирай… 56 идей в кубике»; скелет ../schemas/2026-10-19-pervyj-ekran.svg). Принцип: 8 видов удовольствия
// MDA (крыша машины) × 7; у каждой идеи своя тема Ludum Dare как зерно (56 из 62 наших, без повторов; не взяты Minimalism — повтор
// Minimalist, Enemies as weapons и An unconventional weapon — про бой, Combine two incompatible genres — про жанры, Moon / anti-text и
// Random — без зацепки). Правило текста — как у ассистента: 1–2 предложения, 20–40 слов, обычный английский — кто, где, что
// происходит, настроение; помещается в одно окно браузера; без жанров и слов геймдизайна; без боя. Написаны заранее — ИИ кубик не зовёт.
// v — вид удовольствия · t — тема · ld — номер Ludum Dare · x — идея
window.IDEI = [
  // sensation — игра как удовольствие для чувств
  { v: "sensation", t: "Light and darkness", ld: "6", x: "You hold a match in a dark attic. Every strike lights a small circle for a few seconds — dust, old toys, a window. Warm, quiet, a little spooky." },
  { v: "sensation", t: "Chain reaction", ld: "10", x: "Drop one marble at the top of a tall wooden toy. It clicks down ramps, rings little bells and tips dominoes in a long, happy rattle. Move one piece and drop it again." },
  { v: "sensation", t: "Swarms", ld: "8", x: "Draw slow circles with the mouse and a cloud of fireflies follows, swirling and glowing over a dark pond. Their light ripples on the water. Nothing to win — just a lovely evening." },
  { v: "sensation", t: "Minimalist", ld: "11", x: "A white screen and one black dot. Each click plays a soft piano note and sends out a ring; when two rings touch they play a chord. Make something that sounds nice." },
  { v: "sensation", t: "Growing / two button controls", ld: "34", x: "Two keys, left and right. Press them in turn and a vine climbs up the screen, curling and putting out leaves and flowers. A steady rhythm makes it bloom; rushing makes it tangle." },
  { v: "sensation", t: "Weird / unexpected / surprise", ld: "10.5", x: "Pop bubble wrap with the mouse. Most bubbles just snap, which feels great, but now and then one lets out a tiny frog, a puff of glitter or a short song." },
  { v: "sensation", t: "Construction/destruction", ld: "2", x: "Stack wobbly wooden blocks into a tower as tall as you dare, then knock it over with one click and watch it tumble in slow motion. Build, crash, build again." },
  // fantasy — игра как вымысел: побыть кем-то другим где-то ещё
  { v: "fantasy", t: "You are the Monster", ld: "33", x: "You are the monster under a child’s bed. At night you creep out to tidy the room and mend broken toys, and freeze whenever the child stirs." },
  { v: "fantasy", t: "You are the villain", ld: "25", x: "You are the grumpy dragon of a small mountain. Knights keep coming for your gold; scare them home with roars and smoke without hurting anyone, and keep your treasure in neat piles." },
  { v: "fantasy", t: "Shapeshift", ld: "35", x: "You are a cat who can turn into anything in the room. Hide from the cleaning lady as a lamp, a cushion or a teapot — and keep very still when she looks your way." },
  { v: "fantasy", t: "Summoning", ld: "55", x: "You are a young wizard’s apprentice in a messy tower. Draw chalk circles to call up little helpers — a broom, a candle, a kettle — and get the room clean before your master gets back." },
  { v: "fantasy", t: "Guardian", ld: "1", x: "You are the old lighthouse itself. Turn your beam with the mouse to guide small boats past the rocks through fog and storm. They wave to you when they reach the harbour." },
  { v: "fantasy", t: "Ancient Technology", ld: "36", x: "You dig up a rusty robot in your grandfather’s garden. Brush off the dirt, fit its old parts back one by one, and find out what it remembers when it wakes up." },
  { v: "fantasy", t: "Tiny Creatures", ld: "56", x: "You are a scout ant on a picnic blanket. Find crumbs, mark the way home and bring the others to the food before the people pack up and leave." },
  // narrative — игра как история
  { v: "narrative", t: "Signal", ld: "59", x: "A night radio operator on a fishing boat. Voices come through the static one by one; tune the dial to hear each story and choose who to answer." },
  { v: "narrative", t: "Delivery", ld: "53", x: "You are a village postman on a bicycle. Each letter you bring opens a small window into a house — a wedding, a quarrel, a new baby. The order of your round changes the day." },
  { v: "narrative", t: "Stuck in a loop", ld: "47", x: "The same rainy evening in a small café happens again and again. Each time you notice one more thing about the strangers at the tables, until you understand why tonight matters." },
  { v: "narrative", t: "Alone", ld: "22", x: "You are the last keeper of a mountain weather station. Every day you read the instruments, write in the logbook and hear one more message on the radio from someone far below." },
  { v: "narrative", t: "Connected Worlds", ld: "30", x: "Two neighbours with a thin wall between them. Follow their days side by side: what one does — music, a dropped cup, a cough — the other hears and answers, though they never meet." },
  { v: "narrative", t: "The tower", ld: "12", x: "An old woman lives at the top of a tall tower. Climb it floor by floor; every floor is one room from her life, with one object that tells its story." },
  { v: "narrative", t: "Sacrifices must be made", ld: "43", x: "A family packs for a long journey, and the cart is too small. Choose what to leave behind — every object carries a memory, and the road remembers what you kept." },
  // challenge — игра как препятствие
  { v: "challenge", t: "10 seconds", ld: "27", x: "A street juggler with ten seconds before the crowd walks away. Toss and catch apples with the mouse; every catch adds a second — and one more apple." },
  { v: "challenge", t: "Every 10 seconds", ld: "51", x: "Every ten seconds the kitchen floor tilts the other way. Keep the plates, the cups and a nervous cat from sliding off the table for as long as you can." },
  { v: "challenge", t: "Advancing wall of doom", ld: "14", x: "A wall of fog slowly rolls across a meadow from the left. Lead a flock of sheep over stepping stones and through gates to the barn before the fog swallows the last one." },
  { v: "challenge", t: "Running out of Power", ld: "39", x: "A torch with a dying battery in a dark museum at night. Find your way to the exit with short flashes of light; every flash costs power, so remember what you saw." },
  { v: "challenge", t: "Unstable", ld: "49", x: "Carry a tray of wobbly jelly towers across a busy dining room. Steer around guests and waiters with the mouse; turn too sharply and the jellies start to sway and fall." },
  { v: "challenge", t: "Escape", ld: "21", x: "A hamster has got out of its cage in the living room. Guide it past the sleeping cat, under the sofa and along the bookshelf to the open window and the garden." },
  { v: "challenge", t: "You only get one", ld: "28", x: "You have one paper plane and one throw. Aim it out of a school window, read the wind, and see how far across the town it can glide." },
  // fellowship — игра как общество: двое за одной клавиатурой
  { v: "fellowship", t: "It’s dangerous to go alone! Take this!", ld: "20", x: "Two friends at one keyboard row a little boat across a foggy lake, one oar each. Steer around the rocks together — nobody gets home alone." },
  { v: "fellowship", t: "Indirect interaction", ld: "0", x: "Two players at one keyboard: one moves the sun, the other moves the clouds. Together they help a small garden grow — too much sun dries it out, too much rain floods it." },
  { v: "fellowship", t: "Roads", ld: "13", x: "Two friends take turns laying road tiles on one map to build a little town together. Every road must join the other player’s roads; at the end a bus drives the whole route." },
  { v: "fellowship", t: "Infection", ld: "4", x: "Two players share one garden at one keyboard. A weed spreads from bed to bed; one pulls weeds, the other plants flowers to block its way. Talk to each other, or the weeds win." },
  { v: "fellowship", t: "Islands", ld: "17", x: "Two players, two small islands, one keyboard. You can only send bottles across the sea to each other; trade wood, fruit and maps, and build one bridge together." },
  { v: "fellowship", t: "Your life is currency", ld: "44", x: "Two climbers on one rope, sharing one keyboard. Each step up costs a little strength, and you can give some of yours to your partner. Reach the top together — or not at all." },
  { v: "fellowship", t: "Keep it alive", ld: "46", x: "Two players keep one campfire going on a cold night: one brings sticks, the other blows on the flames. Agree on the rhythm — if you both rush, the fire goes out." },
  // discovery — игра как неизведанная земля
  { v: "discovery", t: "Beneath the surface", ld: "29", x: "You brush sand off a beach with the mouse. Under it: shells, bottle caps and torn pieces of an old map. Find enough pieces to see where it leads." },
  { v: "discovery", t: "Exploration", ld: "16", x: "A small boat on a map covered in clouds. Row wherever you like; the clouds clear as you go and show islands, wrecks and a lonely lighthouse. Uncover the whole map." },
  { v: "discovery", t: "Discovery", ld: "19", x: "An old desk with many drawers in a scientist’s study. Every drawer holds a note, a key or a tool that opens another drawer. What was she working on?" },
  { v: "discovery", t: "Caverns", ld: "15", x: "A miner’s lamp in a cave. Each step lights only a few metres: crystal pools, sleeping bats, old drawings on the walls. Find out where the warm air is coming from." },
  { v: "discovery", t: "Deeper and Deeper", ld: "48", x: "Lower a small diving bell into the sea, metre by metre. The light fades, the fish get stranger, and every so often something very large drifts past the window." },
  { v: "discovery", t: "Depths", ld: "57", x: "Dig a hole in your back yard with the mouse. Layer by layer you find old coins, bones, a buried box — and at the very bottom, something nobody expected." },
  { v: "discovery", t: "Entire Game on One Screen", ld: "31", x: "One busy picture of a town square, all on one screen. Click people, windows and pigeons to find out who took the baker’s cake. Everything you need is already in view." },
  // expression — игра как самовыражение
  { v: "expression", t: "Build the level you play", ld: "9", x: "You lay a tiny garden path stone by stone, then a snail crawls along it. Make it as winding or as pretty as you like — the snail does not mind." },
  { v: "expression", t: "Growth", ld: "7", x: "Grow a tree from a seed. Choose where the branches go and which way the leaves turn; in autumn take a picture of it, then plant the next seed." },
  { v: "expression", t: "Evolution", ld: "24", x: "Mix two little creatures to make a new one with the ears, tails and colours of both. Keep the ones you like, fill a small zoo and give every one a name." },
  { v: "expression", t: "Limited space", ld: "54", x: "Furnish a tiny studio flat, three metres by four. Fit a bed, a desk, plants and a corner for the cat so it feels like home — and says something about who lives there." },
  { v: "expression", t: "One Room", ld: "37", x: "One empty room and a box of old furniture. Arrange it as a bedroom, a shop or a classroom, then switch on the light and see who walks in." },
  { v: "expression", t: "Tiny world", ld: "23", x: "Shape a tiny round planet: raise hills, pour seas, plant forests. Little houses appear wherever you leave room for them. Spin it to see every side." },
  { v: "expression", t: "Preparation – Set it up, let it go", ld: "3", x: "Set up a garden of sprinklers, gutters and watering cans, then press start and watch the water run. Did every flower get a drink? Move the pipes and run it again." },
  // submission — игра как отдых, в который погружаешься
  { v: "submission", t: "Harvest", ld: "52", x: "An apple orchard late in the afternoon. Pick apples, fill the baskets, watch the light turn gold. Nothing can go wrong; stay as long as you like." },
  { v: "submission", t: "Collector", ld: "58", x: "Walk along a beach at low tide and pick up whatever catches your eye — shells, sea glass, smooth stones. Lay them out on a shelf at home in any order you like." },
  { v: "submission", t: "A Small World", ld: "38", x: "A tiny village inside a snow globe. Shake it gently and watch the snow settle; people go about their day, lights come on in the windows and night slowly falls." },
  { v: "submission", t: "Start with nothing", ld: "45", x: "An empty plot of land and a watering can. Plant one seed, water it, wait. Little by little the plot fills with flowers, bees and birds. Nothing is lost if you leave." },
  { v: "submission", t: "Delay the inevitable", ld: "50", x: "Autumn in a garden. Rake the falling leaves into soft piles while the wind keeps bringing more. You will never finish, and that is the point." },
  { v: "submission", t: "Running out of space", ld: "42", x: "Pack a suitcase for a seaside holiday. Fold, roll and tuck clothes, books and snacks until everything fits; the zip closing with a soft sound is the reward." },
  { v: "submission", t: "The more you have, the worse it is", ld: "40", x: "Clear out a cluttered attic one box at a time. Keep a few things and give the rest away; with every box the room gets lighter, brighter and quieter." },
];
