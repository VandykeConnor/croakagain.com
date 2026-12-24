/*===================================================================================================
    ---ROOM CHECKER DEMO---
=====================================================================================================
    The first dev blog post's demo: a small browser version of the tool that checks every fight room.
    The reader sets the pillar's height, runs the check, and sees every place a new frog can get to
    and whatever is left out of reach.

    NOTES:
    - Needs engine.js first, for the frog's movement numbers, the scenery and Stage.
===================================================================================================*/

{
/*===================================================================================================
    #region -Constants-
=====================================================================================================
    The room's layout and what the check looks for.
===================================================================================================*/

const TILE = 64; // The size of one tile in pixels.
const FLOOR_Y = 556; // The height of the floor the frog runs on.
const ROOM_W = 1280; // The room is exactly one screen wide, so nothing scrolls.
const PILLAR_X = 520; // The left edge of the pillar.
const JUMP_EVERY = 12; // How many pixels apart the check tries its jumps.
const JUMP_HOLDS = [1, 4, 7, 10]; // How many frames each tried jump holds the button.
const REVEAL_FRAMES = 150; // How long the dots take to spread, in frames.
const BLADE_X = 112; // How far in front of the frog the blade reaches.
const BLADE_Y = 64; // How far above or below the frog the blade reaches.

// Everything The Check Must Be Able To Reach
const TARGETS = [
  { name: "the first Crawler", x: 330, y: FLOOR_Y, blade: true },
  { name: "the second Crawler", x: 860, y: FLOOR_Y, blade: true },
  { name: "the Flyer", x: 960, y: FLOOR_Y - 130, blade: true },
  { name: "the chest", x: 1050, y: FLOOR_Y, blade: false },
  { name: "the exit", x: 1190, y: FLOOR_Y, blade: false },
];

/*===================================================================================================
    #endregion
===================================================================================================*/

/*===================================================================================================
    #region -Room-
=====================================================================================================
    Builds the room at the chosen pillar height, with the moves the watching frog makes.
===================================================================================================*/

let pillar = 4; // The pillar's height in tiles.
let result = null; // The last check's findings, or null before one has run.
let reveal = 0; // How many frames the dots have been spreading.

/* Builds The Level For The Stage */
const room = () => {
  const h = pillar * TILE;
  return {
    w: ROOM_W, h: 620, start: [70, FLOOR_Y], goal: [1190, FLOOR_Y],
    solids: [[0, FLOOR_Y, ROOM_W, 100], [PILLAR_X, FLOOR_Y - h, TILE, h]],
    enemies: [
      { k: "crawler", x: 330, y: FLOOR_Y, r: 40 },
      { k: "crawler", x: 860, y: FLOOR_Y, r: 40 },
      { k: "flyer", x: 960, y: FLOOR_Y - 110, r: 40, fly: 1 },
    ],
    bot: [{ x: 215, s: 1 }, { x: 425, j: 10 }, { x: 745, s: 1 }],
  };
};

/*===================================================================================================
    #endregion
===================================================================================================*/

/*===================================================================================================
    #region -Check-
=====================================================================================================
    Walks and jumps a pretend frog everywhere it can go, then compares that with the targets.
===================================================================================================*/

/* Flies One Jump Or Fall Until It Lands, Adding Each Place To "seen". Returns The Landing Spot. */
function fly(solids, x, y, dir, hold, seen) {
  let vy = 0;
  const inside = (px, py) => solids.find(r => hit(px - HW, py - FH, px + HW, py, r));
  for (let t = 0; t < 240; t++) {
    // Rise While The Button Is Held, Then Fall
    if (hold > 0) { vy = -JUMP; hold--; } else { vy = Math.min(vy + G, FALL); }

    // Move Sideways, Stopping At Walls And The Room's Edges
    const nx = Math.max(HW, Math.min(ROOM_W - HW, x + dir * WALK));
    if (!inside(nx, y)) { x = nx; }

    // Move Up Or Down, Landing On Whatever Is Below
    const ny = y + vy, wall = inside(x, ny);
    if (wall && vy >= 0) { return [x, wall[1]]; }
    if (wall) { vy = 0; hold = 0; } else { y = ny; }
    seen.push([x, y]);
  }
  return null;
}

/* Finds Every Place A New Frog Can Get To */
function explore() {
  const level = room(), solids = level.solids, seen = [], stood = new Set(), todo = [level.start];
  let jumps = 0;
  while (todo.length) {
    const [x, y] = todo.shift(), key = Math.round(x / JUMP_EVERY) + "," + y;
    if (stood.has(key)) { continue; }
    stood.add(key);
    seen.push([x, y, true]);

    // Step Left And Right, Falling If The Ground Ends
    for (const dir of [-1, 1]) {
      const nx = x + dir * JUMP_EVERY;
      if (nx < HW || nx > ROOM_W - HW || solids.some(r => hit(nx - HW, y - FH, nx + HW, y, r))) { continue; }
      if (solids.some(r => hit(nx - HW, y, nx + HW, y + 1, r))) { todo.push([nx, y]); }
      else { const land = fly(solids, nx, y, dir, 0, seen); if (land) { todo.push(land); } }
    }

    // Try Every Jump From Here
    for (const hold of JUMP_HOLDS) {
      for (const dir of [-1, 0, 1]) {
        jumps++;
        const land = fly(solids, x, y, dir, hold, seen);
        if (land) { todo.push(land); }
      }
    }
  }
  return { seen, jumps };
}

/* Runs The Check And Lists What Is Out Of Reach */
function check() {
  const { seen, jumps } = explore();
  const reached = TARGETS.map(t => seen.some(([x, y, stand]) => t.blade
    ? Math.abs(x - t.x) < BLADE_X && Math.abs(y - t.y) < BLADE_Y
    : stand && Math.abs(x - t.x) < 24 && y === t.y));
  return { seen: seen.filter((_, i) => i % 5 === 0), jumps, reached };
}

/*===================================================================================================
    #endregion
===================================================================================================*/

/*===================================================================================================
    #region -Drawing-
=====================================================================================================
    The spreading dots and the marks over each target, drawn under the frog.
===================================================================================================*/

/* Draws The Check's Findings Over The Room */
function drawCheck(c) {
  chest(c, 1050, FLOOR_Y);
  if (!result) { return; }

  // Spread The Dots Out From The Start
  if (reveal < REVEAL_FRAMES) { reveal = REDUCE ? REVEAL_FRAMES : reveal + 1; if (reveal === REVEAL_FRAMES) { say(); } }
  const shown = result.seen.length * reveal / REVEAL_FRAMES;
  c.fillStyle = "#ffc825";
  c.globalAlpha = 0.5;
  for (let i = 0; i < shown; i++) { c.fillRect(result.seen[i][0] - 2, result.seen[i][1] - FH / 2 - 2, 4, 4); }
  c.globalAlpha = 1;
  if (reveal < REVEAL_FRAMES) { return; }

  // Mark Each Target With A Tick Or A Cross
  c.font = "700 34px \"Inter\", sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  TARGETS.forEach((t, i) => {
    const y = t.name === "the exit" ? t.y - 180 : t.y - 105;
    c.fillStyle = "#0e071b";
    c.fillRect(t.x - 25, y - 25, 50, 50);
    c.fillStyle = result.reached[i] ? "#33984b" : "#c42430";
    c.fillRect(t.x - 21, y - 21, 42, 42);
    c.fillStyle = "#fff";
    c.fillText(result.reached[i] ? "\u2713" : "\u2715", t.x, y + 2);
  });
  c.textAlign = "left";
  c.textBaseline = "alphabetic";
}

/*===================================================================================================
    #endregion
===================================================================================================*/

/*===================================================================================================
    #region -Controls-
=====================================================================================================
    The pillar slider, the check button and the written result.
===================================================================================================*/

const stage = new Stage($("checker"), room, { vh: 620, under: drawCheck });
bar(stage, "checkerbar");

/* Writes The Result Below The Room */
function say() {
  const missed = TARGETS.filter((_, i) => !result.reached[i]).map(t => t.name);
  const list = missed.length > 1 ? missed.slice(0, -1).join(", ") + " and " + missed[missed.length - 1] : missed[0];
  $("checkout").className = "verdict " + (missed.length ? "no" : "yes");
  $("checkout").innerHTML = missed.length
    ? `<b>${missed.length} out of reach.</b> ${result.jumps.toLocaleString("en")} jumps tried, and a new frog never gets to ${list}.`
    : `<b>Everything is in reach.</b> ${result.jumps.toLocaleString("en")} jumps tried. The room can be finished, and now somebody has to play it and see if it is any fun.`;
}

/* Changes The Pillar And Clears The Old Result */
function setPillar(tiles) {
  pillar = tiles;
  result = null;
  $("pillarv").textContent = tiles + (tiles === 1 ? " tile" : " tiles");
  $("checkout").className = "verdict";
  $("checkout").textContent = "Not checked yet.";
  stage.load();
}

$("pillar").oninput = e => setPillar(+e.target.value);
$("runcheck").onclick = () => { result = check(); reveal = 0; $("checkout").className = "verdict"; $("checkout").textContent = "Checking..."; };
setPillar(4);

/*===================================================================================================
    #endregion
===================================================================================================*/

requestAnimationFrame(frame);
}
