/*===================================================================================================
    ---FIRST TRIAL DEMO---
=====================================================================================================
    The introduction post's demo: one short run to a door, with Smoulder commenting on every fall. His
    lines are the ones he says in the game.

    NOTES:
    - Needs engine.js first, for the frog's movement, the scenery and Stage.
===================================================================================================*/

{
/*===================================================================================================
    #region -Constants-
=====================================================================================================
    Smoulder's faces and what he says about each way to fall.
===================================================================================================*/

const FLOOR_Y = 556; // The height of the floor.
const RETRY_SPACE = 220; // How far from an enemy the frog comes back after it wins.
const FACE_SIZE = 96; // The width of one face in the strip.
const FACE = { resting: 0, smug: 1, bored: 2, impressed: 3, shocked: 4, laugh: 5, annoyed: 6 }; // Each face's place in the strip.

// What He Says, By What Caught The Frog
const LINES = {
  crawler: [
    [FACE.bored, "Felled by a crawler. It walks in a straight line, little frog. That's its whole plan."],
    [FACE.smug, "You walked into it. Or it walked into you. Either way, embarrassing."],
    [FACE.laugh, "A crawler. The Trial's welcome mat. And you tripped on it."],
  ],
  spikes: [
    [FACE.smug, "Spikes. The pointy end hurts. I did tell you."],
    [FACE.bored, "Those spikes were there before you were a tadpole. They didn't move. You did."],
  ],
  pit: [
    [FACE.bored, "Down the hole. Classic."],
    [FACE.annoyed, "The floor stops there, frog. It's been stopping there all along."],
    [FACE.laugh, "Mind the gap. Mind any gap, really."],
  ],
  flyer: [
    [FACE.bored, "It flew at you. You stood there. Riveting."],
    [FACE.laugh, "Bested by a bug with wings. Frogs EAT those, I'm told."],
  ],
  puffcap: [
    [FACE.laugh, "A mushroom. You were bested by a mushroom."],
    [FACE.smug, "Puff, pop, frog on the floor. Classic puffcap."],
  ],
};

/*===================================================================================================
    #endregion
===================================================================================================*/

/*===================================================================================================
    #region -Level-
=====================================================================================================
    The run itself, with the moves the watching frog makes.
===================================================================================================*/

let warned = false; // Has the watching frog already walked into the first Crawler?

/* Builds The Level For The Stage */
const level = () => ({
  w: 3300, h: 620, start: [90, FLOOR_Y], goal: [3080, FLOOR_Y],
  solids: [[0, FLOOR_Y, 1180, 100], [1436, FLOOR_Y, 1864, 100], [1900, FLOOR_Y - 128, 64, 128]],
  spikes: [[880, FLOOR_Y - 32, 64]],
  enemies: [
    { k: "crawler", x: 480, y: FLOOR_Y, r: 40 },
    { k: "flyer", x: 2350, y: FLOOR_Y - 30, r: 40, fly: 1 },
    { k: "puffcap", x: 2700, y: FLOOR_Y, r: 40 },
  ],
  bot: [{ x: 340, s: warned ? 1 : 0 }, { x: 825, j: 7 }, { x: 1150, j: 10 }, { x: 1805, j: 10 }, { x: 2210, s: 1 }, { x: 2560, s: 1 }],
});

/*===================================================================================================
    #endregion
===================================================================================================*/

/*===================================================================================================
    #region -Remarks-
=====================================================================================================
    Works out what caught the frog and lets Smoulder talk about it.
===================================================================================================*/

const said = {}; // How many times he has spoken about each way to fall.

/* Finds The Enemy That Caught The Frog, If One Did */
function findFoe() {
  return stage.L.enemies.find(e => !e.dead && Math.abs(e.x - stage.x) < 60 && Math.abs(e.y - stage.y) < 90);
}

/* Shows A Line With Its Face */
function speak(face, line) {
  $("quipface").style.backgroundPosition = `${-face * FACE_SIZE}px 0`;
  $("quipline").textContent = line;
}

/* Comments On A Fall */
function onFall(count) {
  const foe = findFoe(), by = foe ? foe.k : stage.y > FLOOR_Y + 20 ? "pit" : "spikes";
  const lines = LINES[by], n = said[by] = (said[by] ?? -1) + 1;
  speak(...lines[n % lines.length]);
  $("falls").textContent = count;

  // Put The Frog Back With Room To Swing
  if (foe) { stage.safe = [foe.x0 - RETRY_SPACE, FLOOR_Y]; }

  // Teach The Watching Frog To Swing Next Time
  warned = true;
  stage.L.bot = level().bot;
}

/*===================================================================================================
    #endregion
===================================================================================================*/

const stage = new Stage($("trial"), level, { vh: 620, ondeath: onFall, onmode: () => { $("falls").textContent = 0; } });
bar(stage, "trialbar");
speak(FACE.smug, "Go on, little frog. Get to the door. I will wait.");

requestAnimationFrame(frame);
}
