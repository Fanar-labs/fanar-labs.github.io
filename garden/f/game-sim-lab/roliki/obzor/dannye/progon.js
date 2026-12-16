// собрано dannye/sobrat-progon.mjs из progon/progon.json и kombinator/dannye.js — не править руками
window.PROGON = {
 "ideya": "A thief sneaks through a sleeping house to take back a stolen key; the guard's lamp sweeps the rooms.",
 "frazy": [
  {
   "t": "the guard's lamp sweeps the rooms",
   "br": [
    "Line of Sight"
   ]
  },
  {
   "t": "sneaks through a sleeping house",
   "br": [
    "Stealth"
   ]
  },
  {
   "t": "take back a stolen key",
   "br": [
    "MacGuffins"
   ]
  },
  {
   "t": "A thief sneaks",
   "br": [
    "Avatars"
   ]
  }
 ],
 "frazyStranica": [
  {
   "t": "sneaks through a sleeping house",
   "br": [
    "Stealth"
   ]
  },
  {
   "t": "take back a stolen key",
   "br": [
    "MacGuffins"
   ]
  },
  {
   "t": "A thief sneaks",
   "br": [
    "Avatars"
   ]
  }
 ],
 "karty": [
  {
   "n": "Avatars",
   "sloy": "mech",
   "chast": "rules",
   "ik": "<rect x='8' y='6' width='48' height='52' rx='6'/><circle cx='32' cy='27' r='9' fill='#c9a24a'/><path d='M16 52c0-10 7-15 16-15s16 5 16 15' fill='#2f6b8f'/>",
   "primer": "",
   "why": "one thief is the player's only body, and being caught ends their run.",
   "gl": "Figures in the game world through which the player acts; their fate depends on the player's success.",
   "igry": [
    "Space Wars",
    "Bomberman series",
    "Continuity"
   ],
   "fraza": "A thief sneaks"
  },
  {
   "n": "Stealth",
   "sloy": "dyn",
   "chast": "objectives",
   "ik": "<path d='M32 6c-12 0-18 10-18 22v30h36V28C50 16 44 6 32 6z' fill='#2f6b8f'/><path d='M21 30c0-7 22-7 22 0s-22 8-22 0z' fill='#2a2a2a'/><circle cx='27' cy='30' r='2' fill='#fff' stroke='none'/><circle cx='37' cy='30' r='2' fill='#fff' stroke='none'/>",
   "primer": "Metal Gear Solid: you creep behind a guard's back to reach the door unseen.",
   "why": "the goal is to cross it unseen, so waiting and slow moves must matter.",
   "gl": "A goal to move and act so that you are not detected.",
   "igry": [
    "Assassin's Creed series",
    "Metal Gear Solid series",
    "Thief series"
   ],
   "fraza": "sneaks through a sleeping house"
  },
  {
   "n": "MacGuffins",
   "sloy": "mech",
   "chast": "drama",
   "ik": "<path d='M24 24v-8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8'/><rect x='8' y='24' width='48' height='32' rx='5' fill='#c9a24a'/><path d='M8 38h48'/><rect x='27' y='33' width='10' height='10' rx='2' fill='#fff' stroke-width='3'/>",
   "primer": "",
   "why": "the key is the one object the whole trip points to, and it needs no detail.",
   "gl": "Game elements the story revolves around and that drive the narrative forward.",
   "igry": [
    "Super Mario series",
    "Mario Kart series",
    "Quake series"
   ],
   "fraza": "take back a stolen key"
  }
 ],
 "ostalis": [
  "Stealth",
  "Enemies",
  "Tension",
  "Line of Sight",
  "Avatars",
  "MacGuffins"
 ],
 "otbrosheno": [
  {
   "name": "Hiding Places",
   "why": "Your words mention no furniture or shadows. It only works if spots truly block the lamp, so add it later if you want."
  },
  {
   "name": "Game World Navigation",
   "why": "It needs several routes with no obvious best one. A small one-screen house gives little to work out."
  },
  {
   "name": "Evade",
   "why": "It repeats Stealth here: avoiding the lamp is already the stealth goal, so a second card adds nothing."
  },
  {
   "name": "Deliver",
   "why": "Your words only say to take the key back, not carry it to a place, so there is no delivery target."
  },
  {
   "name": "Gain Ownership",
   "why": "Holding the key matters only as the end of the trip, and nobody contests it, so it would be a plain pickup."
  },
  {
   "name": "Traverse",
   "why": "Crossing the house is real, but Stealth already covers it, and a bare 'reach the key' would be a label."
  },
  {
   "name": "Obstacles",
   "why": "Walls and doors are just the map here. A separate card would only matter if they forced detours or waits."
  },
  {
   "name": "Goal Achievements",
   "why": "It needs persistent records of mastery, and your idea is one escape, not a set of achievements to collect."
  }
 ],
 "kirpichi": [
  {
   "n": "Stealth",
   "sloy": "dyn",
   "ot": "goal",
   "ik": "<path d='M32 6c-12 0-18 10-18 22v30h36V28C50 16 44 6 32 6z' fill='#2f6b8f'/><path d='M21 30c0-7 22-7 22 0s-22 8-22 0z' fill='#2a2a2a'/><circle cx='27' cy='30' r='2' fill='#fff' stroke='none'/><circle cx='37' cy='30' r='2' fill='#fff' stroke='none'/>"
  },
  {
   "n": "Enemies",
   "sloy": "mech",
   "ot": "obst",
   "ik": "<path d='M12 22L8 6l14 8M52 22l4-16-14 8'/><path d='M12 20c0-4 40-4 40 0v14c0 12-8 22-20 22S12 46 12 34z' fill='#e85d4f'/><path d='M20 30l8 4M44 30l-8 4'/><path d='M24 46l4 4 4-4 4 4 4-4' stroke-width='3'/>"
  },
  {
   "n": "Tension",
   "sloy": "aes",
   "ot": "obst",
   "ik": "<ellipse cx=\"25\" cy=\"28\" rx=\"15\" ry=\"18\" fill=\"#e85d4f\"/><path d=\"M22 46h6l-3 4z\" fill=\"#e85d4f\" stroke-width=\"2\"/><path d=\"M25 50c-3 4 3 7 0 12\" stroke-width=\"3\"/><path d=\"M58 6L44 20\" stroke-width=\"3\"/><circle cx=\"57\" cy=\"7\" r=\"4\" fill=\"#c9a24a\"/>"
  },
  {
   "n": "Line of Sight",
   "sloy": "mech",
   "ot": "rul",
   "ik": "<path d='M3 30c4-6 9-9 14-9s10 3 14 9c-4 6-9 9-14 9s-10-3-14-9z'/><circle cx='17' cy='30' r='3.5' fill='#2a2a2a' stroke='none'/><path d='M36 30h14' stroke-dasharray='1 6'/><circle cx='55' cy='30' r='5' fill='#e85d4f'/><rect x='40' y='42' width='8' height='16' fill='#d5d9e0'/>"
  },
  {
   "n": "Avatars",
   "sloy": "mech",
   "ot": "rul",
   "ik": "<rect x='8' y='6' width='48' height='52' rx='6'/><circle cx='32' cy='27' r='9' fill='#c9a24a'/><path d='M16 52c0-10 7-15 16-15s16 5 16 15' fill='#2f6b8f'/>"
  },
  {
   "n": "MacGuffins",
   "sloy": "mech",
   "ot": "dra",
   "ik": "<path d='M24 24v-8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8'/><rect x='8' y='24' width='48' height='32' rx='5' fill='#c9a24a'/><path d='M8 38h48'/><rect x='27' y='33' width='10' height='10' rx='2' fill='#fff' stroke-width='3'/>"
  }
 ],
 "prizraki": [
  {
   "n": "Predetermined Story Structures",
   "sloy": "mech",
   "ot": "obst",
   "ik": "<path d=\"M6 14h14v10H6zM44 14h14v10H44zM25 40h14v10H25z\" fill=\"#c9a24a\"/><path d=\"M20 19h24M51 24v6L32 36v4\" stroke-width=\"3\"/><path d=\"M32 40l-3-5M32 40l4-4\" stroke-width=\"3\"/>"
  },
  {
   "n": "Thematic Consistency",
   "sloy": "aes",
   "ot": "obst",
   "ik": "<path d='M14 10h36v20c0 14-10 22-18 26-8-4-18-12-18-26z' fill='#2f6b8f'/><path d='M32 18v28M22 28h20' stroke='#c9a24a' stroke-width='5'/>"
  },
  {
   "n": "Capture",
   "sloy": "mech",
   "ot": "obst",
   "ik": "<g transform='translate(16 36)' fill='#2f6b8f'><circle cx='0' cy='-14' r='7'/><path d='M-5 -7L-9 14H9L5 -7z'/><path d='M-13 18H13' fill='none'/></g><g transform='translate(46 52) rotate(-80) scale(.8)' fill='#e85d4f'><circle cx='0' cy='-14' r='7'/><path d='M-5 -7L-9 14H9L5 -7z'/><path d='M-13 18H13' fill='none'/></g>"
  },
  {
   "n": "Eliminate",
   "sloy": "mech",
   "ot": "obst",
   "ik": "<circle cx='32' cy='32' r='18'/><path d='M32 4v14M32 46v14M4 32h14M46 32h14'/><circle cx='32' cy='32' r='6' fill='#e85d4f'/>"
  }
 ],
 "svyazi": [
  [
   "Stealth",
   "Tension",
   0
  ],
  [
   "Enemies",
   "Capture",
   1
  ],
  [
   "Enemies",
   "Eliminate",
   1
  ],
  [
   "Enemies",
   "Predetermined Story Structures",
   1
  ],
  [
   "Enemies",
   "Tension",
   0
  ],
  [
   "Enemies",
   "Thematic Consistency",
   1
  ],
  [
   "Avatars",
   "Capture",
   1
  ],
  [
   "Avatars",
   "Eliminate",
   1
  ],
  [
   "Avatars",
   "Enemies",
   0
  ],
  [
   "Avatars",
   "Predetermined Story Structures",
   1
  ],
  [
   "Avatars",
   "Thematic Consistency",
   1
  ],
  [
   "MacGuffins",
   "Capture",
   1
  ],
  [
   "MacGuffins",
   "Eliminate",
   1
  ],
  [
   "MacGuffins",
   "Predetermined Story Structures",
   1
  ],
  [
   "MacGuffins",
   "Thematic Consistency",
   1
  ]
 ],
 "stroki": [
  {
   "id": "act",
   "lab": "PROCEDURES",
   "part": "procedures",
   "t": "Move the thief from room to room with the keyboard, pausing or slipping past while the guard's lamp sweeps, to reach the key and get it back.",
   "svyaz": ""
  },
  {
   "id": "goal",
   "lab": "OBJECTIVES",
   "part": "objectives",
   "t": "stay unseen by the guard's lamp — so you must time every move",
   "svyaz": "to"
  },
  {
   "id": "obst",
   "lab": "CONFLICT",
   "part": "conflict",
   "t": "the guard's lamp sweeps the rooms and the guard hunts the thief",
   "svyaz": "while"
  },
  {
   "id": "rul",
   "lab": "RULES",
   "part": "rules",
   "t": "the thief is caught if the guard's lamp sees them, and failing costs the thief",
   "svyaz": "where"
  },
  {
   "id": "dra",
   "lab": "DRAMA",
   "part": "drama",
   "t": "the stolen key is the one thing the whole story revolves around",
   "svyaz": "as"
  }
 ],
 "feel": "challenge",
 "formula": "ACTION (PROCEDURES): Move the thief from room to room with the keyboard, pausing or slipping past while the guard's lamp sweeps, to reach the key and get it back.\n  OBJECTIVES: to stay unseen by the guard's lamp — so you must time every move\n  CONFLICT: while the guard's lamp sweeps the rooms and the guard hunts the thief\n  RULES: where the thief is caught if the guard's lamp sees them, and failing costs the thief\n  DRAMA: as the stolen key is the one thing the whole story revolves around\n→ gives — KIND OF FUN (MDA): challenge\n  and also: fantasy",
 "vopros": [
  "Does «Move the thief from room to room with the keyboard, pausing or slipping past while the guard's lamp sweeps, to reach the key and get it back»",
  "give challenge?",
  "I'll know it if I try another way after I fail."
 ],
 "otchet": "5 of 6 work in play · 1 a label · 0 not built",
 "cel": "Take the key from the top-right room and bring it back to the door, unseen.",
 "forma": [
  "Did it give the feeling?",
  "«Does timing moves against the lamp's sweep make me hold my breath?»",
  "yes",
  "no",
  "partly",
  "Save the note",
  "▶ another round first",
  "Unclear how to play, or it doesn't work as it should? 🔧 ask the assistant or fix it — not seeing what to do is a result too.",
  "1 round · last: ended by you after ~12 s"
 ],
 "formaDa": [
  "Did it give the feeling?",
  "«Does timing moves against the lamp's sweep make me hold my breath?»",
  "yes",
  "no",
  "partly",
  "THE MOMENT IT WORKED",
  "IMPRESSIONS — anything else, optional",
  "Save the note",
  "▶ another round first",
  "Unclear how to play, or it doesn't work as it should? 🔧 ask the assistant or fix it — not seeing what to do is a result too.",
  "1 round · last: ended by you after ~12 s"
 ],
 "kadry_igry": [
  "dannye/kadry/igra-1.png",
  "dannye/kadry/igra-2.png",
  "dannye/kadry/igra-3.png"
 ],
 "kadr_formy": "dannye/kadry/forma.png",
 "forma_ramka": [
  990,
  517,
  1211,
  735
 ],
 "forma_pole": [
  30,
  287,
  1157,
  110
 ],
 "igra_ramka": [
  532,
  198,
  2519,
  1595
 ],
 "hody": [
  {
   "hod": "Put it in a new place",
   "peremena": "Keep the same lamp-timing core but add a second, larger floor with different walls and furniture, so the thief must time moves in a new layout.",
   "potomu": "He waited in a dark corner for the lamp to pass; the moment worked.",
   "vopros": "Does waiting for the lamp to pass still make me hold my breath here?",
   "predl": true
  },
  {
   "hod": "Add the next layer",
   "peremena": "Add the missing end pressure: after grabbing the key, the guard speeds up or a second lamp starts, so the carry back to the door is tense.",
   "potomu": "Timing works; the core holds and he reached for waiting, not an end.",
   "vopros": "Do I feel more tension carrying the key back than going in?",
   "predl": true
  },
  {
   "hod": "Let someone else play",
   "peremena": "No build: export the page and watch a person who hasn't seen it play the current house while the author stays silent.",
   "potomu": "The core holds for the author alone; only he has played.",
   "vopros": "Does someone who hasn't seen it get it without a word from me?",
   "predl": false
  },
  {
   "hod": "Keep what you did that wasn't planned",
   "peremena": "Make the dark-corner wait a real move: add a few shadowed corners where the thief hides, with a short cost for staying too long.",
   "potomu": "\"I waited in a dark corner for the lamp to pass\" was his own play.",
   "vopros": "Does hiding in a dark corner feel like a choice, not a rest?",
   "predl": true
  },
  {
   "hod": "Break the order that always wins",
   "peremena": "Give waiting a price, such as a slowly rising noise meter, so sitting in one corner until the lamp passes is no longer always safe.",
   "potomu": "He won by waiting in a corner; waiting may always be safe.",
   "vopros": "Do I still hesitate before waiting, instead of always waiting?",
   "predl": true
  },
  {
   "hod": "Show why it happened",
   "peremena": "Make the lamp cone and the catch meter show clearly why the thief was seen, such as the exact tile and the wall that failed to block.",
   "potomu": "He was caught twice; it is unclear whether he saw why.",
   "vopros": "After being caught, do I know exactly which move of mine caused it?",
   "predl": true
  },
  {
   "hod": "Add one thing for what's missing",
   "peremena": "Add one small noise cue, such as a creaking floorboard tile that makes the guard turn, so the thief has a second risk besides the lamp.",
   "potomu": "His sentence names no lack; this only deepens the held-breath feeling.",
   "vopros": "Does the creaking tile make me hold my breath more than before?",
   "predl": true
  },
  {
   "hod": "Make it easier to learn",
   "peremena": "Slow the opening: start the thief in a single room with a slow lamp so the first minute teaches pausing and slipping past.",
   "potomu": "Only he played; nobody else has struggled with learning yet.",
   "vopros": "Does the first minute show me when to move and when to wait?",
   "predl": true
  },
  {
   "hod": "Turn the failure into a rule",
   "peremena": "Fix a rule that every later version keeps: the lamp always decides the catch and never a hidden random roll.",
   "potomu": "No version broke the core; caught twice came from his own timing.",
   "vopros": "Does every catch feel like the lamp's fault, never luck?",
   "predl": false
  },
  {
   "hod": "Make a smaller version",
   "peremena": "Cut the house to two rooms, one guard loop and the key, so a single play shows only the lamp timing.",
   "potomu": "Nothing says the play was too long or too busy.",
   "vopros": "Does one room of lamp timing hold my breath by itself?",
   "predl": true
  },
  {
   "hod": "Borrow from another game",
   "peremena": "Lift the vision-cone and noise idea from a stealth game like Metal Gear Solid's radar-free guard patrols to sharpen the sweep.",
   "potomu": "He is not stuck and did not ask how others do it.",
   "vopros": "Does the borrowed sweep make me time moves more carefully?",
   "predl": true
  },
  {
   "hod": "Try another core beside this one",
   "peremena": "Build a new game from the same idea where the thief throws objects to lure the guard away instead of timing movement.",
   "potomu": "He answered yes, so there is no reason to leave this core.",
   "vopros": "Does luring the guard feel tenser than timing around the lamp?",
   "predl": false
  },
  {
   "hod": "Fix what the build got wrong",
   "peremena": "Check the lamp cone and wall blocking code for places where the lamp sees through walls or misses the thief.",
   "potomu": "Nothing in his words or the brick fates shows the code blocking the game.",
   "vopros": "Does the lamp ever see or miss the thief unfairly?",
   "predl": false
  },
  {
   "hod": "Cut it for good",
   "peremena": "Remove the switch that turns the lamp off, so only timing and cover can keep the thief unseen.",
   "potomu": "Nothing was switched off; his answer shows no brick that changed nothing.",
   "vopros": "Do I still hold my breath with the lamp switch gone?",
   "predl": true
  }
 ],
 "hod_vzyat": 0,
 "kadry_v2": [
  "dannye/kadry/v2-igra-1.png",
  "dannye/kadry/v2-igra-2.png",
  "dannye/kadry/v2-igra-3.png"
 ],
 "cel_v2": "Take the key from the top-right room and bring it back to the door at bottom left, unseen.",
 "peremena_v2": {
  "iz": 1,
  "hod": "Put it in a new place",
  "tekst": "Keep the same lamp-timing core but add a second, larger floor with different walls and furniture, so the thief must time moves in a new layout.",
  "nesyot": []
 },
 "na_mashine": {
  "svet": [
   "bnd"
  ],
  "peremena": {
   "iz": 1,
   "hod": "Put it in a new place",
   "tekst": "Keep the same lamp-timing core but add a second, larger floor with different walls and furniture, so the thief must time moves in a new layout.",
   "nesyot": []
  },
  "stroki": [
   {
    "id": "act",
    "t": "Move the thief from room to room with the keyboard, pausing or slipping past while the guard's lamp sweeps, to reach the key and get it back.",
    "svyaz": ""
   },
   {
    "id": "goal",
    "t": "stay unseen by the guard's lamp — so you must time every move",
    "svyaz": "to"
   },
   {
    "id": "obst",
    "t": "the guard's lamp sweeps the rooms and the guard hunts the thief",
    "svyaz": "while"
   },
   {
    "id": "rul",
    "t": "the thief is caught if the guard's lamp sees them, and failing costs the thief",
    "svyaz": "where"
   },
   {
    "id": "bnd",
    "t": "…",
    "svyaz": "in"
   },
   {
    "id": "dra",
    "t": "the stolen key is the one thing the whole story revolves around",
    "svyaz": "as"
   }
  ]
 }
};
