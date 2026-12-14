//===================================================================================================
//  ---LIVING HERO CONSTANTS AND FUNCTIONS---
/*===================================================================================================
    Brings the home page's throne art to life, drawn at the art's own pixel size and scaled up crisp:
    the hall and the frog move as separate depth layers with the mouse (or the phone's tilt), the
    brazier fires palette-cycle, firelight flickers across the hall in dithered steps, embers rise,
    Smoulder's nostrils smoke and his eye glows and blinks, gold glints, and the frog's sword catches
    the light. The page's plain <img> stays as the fallback without JavaScript, and visitors who ask
    for reduced motion get one still, lit frame.
    NOTES
    - The layers come from the wide key art (Marketing/KeyArt/throne_key_art_wide.png): hall.png has
      the frog painted out, frog.png is the frog cut out at FROG_X, FROG_Y.
    - Every position below is in the art's own pixels (769 x 236).
===================================================================================================*/

(function () {
  "use strict";

  //===================================================================================================
  //  #region -Constants-
  /*===================================================================================================
      Sizes, positions in the art, and tuning.
  ===================================================================================================*/
  const ART_W = 769;                  // The art's width in its own pixels.
  const ART_H = 236;                  // The art's height in its own pixels.
  const VIEW_MARGIN_X = 4;            // Pixels kept spare at each side so the hall can slide.
  const VIEW_MARGIN_Y = 2;            // Pixels kept spare at the top and bottom so the hall can slide.
  const VIEW_W = ART_W - VIEW_MARGIN_X * 2; // The width shown.
  const VIEW_H = ART_H - VIEW_MARGIN_Y * 2; // The height shown.
  const FROG_X = 262;                 // Where frog.png sits in the art, left edge.
  const FROG_Y = 148;                 // Where frog.png sits in the art, top edge.
  const FROG_EXTRA_SHIFT = 1.5;       // How much further the frog moves than the hall, as he is nearer.
  const FRAME_MS = 1000 / 30;         // The art updates 30 times a second, like the game's effects.
  const PARALLAX_EASE = 0.08;         // How quickly the layers follow the mouse, per frame.
  const AMBIENT = 0.86;               // How lit the hall is away from any light.
  const LIGHT_STEPS = 10;             // Light is rounded to this many steps per unit for a pixel-art look.
  const TORCH_RADIUS = 64;            // The size of the warm light that follows the mouse.
  const TORCH_STRENGTH = 0.32;        // How bright that light is at its centre.
  const EMBERS_MAX = 70;              // The most embers in the air at once.
  const SMOKE_MAX = 26;               // The most smoke puffs in the air at once.

  const BRAZIERS = [                  // The two fires: centre, light radius, and the box their flames fill.
    { x: 229, y: 150, r: 150, box: [204, 100, 255, 172] },
    { x: 540, y: 150, r: 150, box: [510, 100, 571, 172] },
  ];
  const EYE = { x: 418, y: 48, r: 16 };     // Smoulder's eye, and the size of its glow.
  const EYE_BOX = [413, 44, 429, 56];       // The box that holds both of Smoulder's eyes.
  const NOSTRILS = [[411, 58], [437, 50]];  // Where Smoulder's smoke comes from.
  const BLADE = [[334, 172], [347, 148]];   // The frog's sword, from the hilt to the tip.

  const FIRE_RAMP = ["#c64524", "#ff5000", "#ed7614", "#ffa214", "#ffc825", "#f6ca9f"]; // Fire colours, dark to bright.
  const EMBER_RAMP = ["#ffc825", "#ffa214", "#ff5000", "#c64524", "#891e2b"];          // An ember's colours as it cools.
  const SMOKE_RAMP = ["#92a1b9", "#657392", "#424c6e", "#2a2f4e"];                     // A smoke puff's colours as it fades.
  const LID_COLOUR = "#891e2b";       // Smoulder's eyelid, shown while he blinks.
  const GOLD_COLOUR = "#ffc825";      // The brightest gold, where glints can appear.
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // The 4 x 4 dither pattern for light steps.
  //===================================================================================================
  //  #endregion
  //===================================================================================================

  //===================================================================================================
  //  #region -Colour Helpers-
  /*===================================================================================================
      Packing colours into one number per pixel, the way the canvas stores them.
  ===================================================================================================*/

  //===================================================================================================
  //  #region -Header-
  /// @description Turns "#rrggbb" into the canvas's packed pixel number (alpha, blue, green, red).
  /// @param {String} _hex The colour.
  /// @returns {Number}
  //  #endregion
  //===================================================================================================
  function Colour_Pack(_hex) {
    const _value = parseInt(_hex.slice(1), 16);
    return (0xff000000 | ((_value & 0xff) << 16) | (_value & 0xff00) | (_value >> 16)) >>> 0;
  }

  //===================================================================================================
  //  #region -Header-
  /// @description Lists a colour ramp as packed pixel numbers.
  /// @param {Array} _ramp The "#rrggbb" colours.
  /// @returns {Array}
  //  #endregion
  //===================================================================================================
  function Colour_PackRamp(_ramp) {
    return _ramp.map(Colour_Pack);
  }
  //===================================================================================================
  //  #endregion
  //===================================================================================================

  //===================================================================================================
  //  #region -Start-
  /*===================================================================================================
      Finds the hero, loads both layers and starts drawing.
  ===================================================================================================*/

  //===================================================================================================
  //  #region -Header-
  /// @description Sets up the living hero, if the page has one and the browser can draw it.
  /// @returns {undefined}
  //  #endregion
  //===================================================================================================
  function Hero_Start() {
    //===================================================================================================
    //  #region -Exceptions-
    const _img = document.querySelector(".hero .art");
    if (!_img) { return; }
    const _canvas = document.createElement("canvas");
    const _ctx = _canvas.getContext && _canvas.getContext("2d");
    if (!_ctx || typeof Uint32Array === "undefined") { return; }
    //  #endregion
    //===================================================================================================

    // Load Both Layers, Then Swap The Picture For The Canvas
    const _base = (_img.getAttribute("data-layers") || "/img/hero/");
    Promise.all([Hero_LoadImage(_base + "hall.png"), Hero_LoadImage(_base + "frog.png")])
      .then(function (_layers) {
        const _hero = Hero_Create(_canvas, _ctx, _layers[0], _layers[1]);
        _canvas.className = _img.className + " art-live";
        _canvas.setAttribute("role", "img");
        _canvas.setAttribute("aria-label", _img.alt);
        _img.replaceWith(_canvas);
        Hero_Run(_hero);
      })
      .catch(function (_error) {
        console.warn("WARNING - Hero_Start kept the still picture: " + _error);
      });
  }

  //===================================================================================================
  //  #region -Header-
  /// @description Loads one picture.
  /// @param {String} _src Its address.
  /// @returns {Promise} Resolves with the loaded image.
  //  #endregion
  //===================================================================================================
  function Hero_LoadImage(_src) {
    return new Promise(function (_resolve, _reject) {
      const _image = new Image();
      _image.onload = function () { _resolve(_image); };
      _image.onerror = function () { _reject("could not load " + _src); };
      _image.src = _src;
    });
  }
  //===================================================================================================
  //  #endregion
  //===================================================================================================

  //===================================================================================================
  //  #region -Setup-
  /*===================================================================================================
      Reads the layers' pixels once and works out everything that never changes: which pixels are
      fire, eye or gold, and how far each pixel sits from each fire.
  ===================================================================================================*/

  //===================================================================================================
  //  #region -Header-
  /// @description Builds the hero's state from its two layers.
  /// @param {HTMLCanvasElement} _canvas The canvas shown on the page.
  /// @param {CanvasRenderingContext2D} _ctx Its drawing context.
  /// @param {HTMLImageElement} _hall The hall layer, the full art with the frog painted out.
  /// @param {HTMLImageElement} _frog The frog layer.
  /// @returns {Object}
  //  #endregion
  //===================================================================================================
  function Hero_Create(_canvas, _ctx, _hall, _frog) {
    // Read The Layers' Pixels
    const _hallPixels = Hero_ReadPixels(_hall, ART_W, ART_H);
    const _frogPixels = Hero_ReadPixels(_frog, _frog.width, _frog.height);

    // Size The Canvas To The Shown Part Of The Art
    _canvas.width = VIEW_W;
    _canvas.height = VIEW_H;
    const _out = _ctx.createImageData(VIEW_W, VIEW_H);

    // Find The Fire Pixels And Where Each Sits On The Fire Ramp
    const _fireRamp = Colour_PackRamp(FIRE_RAMP);
    const _fire = new Int8Array(ART_W * ART_H).fill(-1); // Each pixel's place on the fire ramp, or -1.
    BRAZIERS.forEach(function (_brazier) {
      const _b = _brazier.box;
      for (let _y = _b[1]; _y < _b[3]; _y++) {
        for (let _x = _b[0]; _x < _b[2]; _x++) {
          const _step = _fireRamp.indexOf(_hallPixels[_y * ART_W + _x]);
          if (_step >= 0) { _fire[_y * ART_W + _x] = _step; }
        }
      }
    });

    // Find Smoulder's Eye Pixels
    const _eyeColours = Colour_PackRamp(["#ed7614", "#edab50", "#ffa214", "#e07438", "#ffc825"]);
    const _eyes = []; // Indexes of the eye pixels in the art.
    for (let _y = EYE_BOX[1]; _y < EYE_BOX[3]; _y++) {
      for (let _x = EYE_BOX[0]; _x < EYE_BOX[2]; _x++) {
        if (_eyeColours.indexOf(_hallPixels[_y * ART_W + _x]) >= 0) { _eyes.push(_y * ART_W + _x); }
      }
    }

    // Find The Gold Where Glints Can Appear
    const _gold = Colour_Pack(GOLD_COLOUR);
    const _glintSpots = []; // [x, y] of bright gold pixels in the lower half, away from the fires.
    for (let _y = 130; _y < ART_H; _y++) {
      for (let _x = 0; _x < ART_W; _x++) {
        if (_hallPixels[_y * ART_W + _x] === _gold && _fire[_y * ART_W + _x] < 0) { _glintSpots.push([_x, _y]); }
      }
    }

    // Work Out Each Fire's Light Once
    const _fireLight = BRAZIERS.map(function (_brazier) { return Hero_MakeLightMap(_brazier.x, _brazier.y, _brazier.r); });
    const _eyeLight = Hero_MakeLightMap(EYE.x, EYE.y, EYE.r);

    return {
      canvas: _canvas, ctx: _ctx, out: _out, view: new Uint32Array(_out.data.buffer),
      hall: _hallPixels, frog: _frogPixels, frogW: _frog.width, frogH: _frog.height,
      fire: _fire, fireRamp: _fireRamp, eyes: _eyes, glintSpots: _glintSpots,
      fireLight: _fireLight, eyeLight: _eyeLight,
      emberRamp: Colour_PackRamp(EMBER_RAMP), smokeRamp: Colour_PackRamp(SMOKE_RAMP),
      lid: Colour_Pack(LID_COLOUR), white: Colour_Pack("#ffffff"), pale: Colour_Pack("#f6ca9f"),
      embers: [], smoke: [], glints: [],
      tick: 0, flicker: [1, 1], blinkAt: 90, swordAt: 60,
      parallax: { x: 0, y: 0, targetX: 0, targetY: 0 },
      torch: { x: -999, y: -999, on: false },
      still: window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    };
  }

  //===================================================================================================
  //  #region -Header-
  /// @description Reads a picture's pixels as packed numbers.
  /// @param {HTMLImageElement} _image The picture.
  /// @param {Number} _w Its width.
  /// @param {Number} _h Its height.
  /// @returns {Uint32Array}
  //  #endregion
  //===================================================================================================
  function Hero_ReadPixels(_image, _w, _h) {
    const _scratch = document.createElement("canvas");
    _scratch.width = _w;
    _scratch.height = _h;
    const _ctx = _scratch.getContext("2d");
    _ctx.drawImage(_image, 0, 0);
    return new Uint32Array(_ctx.getImageData(0, 0, _w, _h).data.buffer.slice(0));
  }

  //===================================================================================================
  //  #region -Header-
  /// @description Works out a soft round light over the whole art, 1 at its centre and 0 at its edge.
  /// @param {Number} _cx The light's centre, across.
  /// @param {Number} _cy The light's centre, down.
  /// @param {Number} _radius How far it reaches.
  /// @returns {Float32Array}
  //  #endregion
  //===================================================================================================
  function Hero_MakeLightMap(_cx, _cy, _radius) {
    const _map = new Float32Array(ART_W * ART_H);
    for (let _y = 0; _y < ART_H; _y++) {
      for (let _x = 0; _x < ART_W; _x++) {
        const _d = Math.hypot(_x - _cx, (_y - _cy) * 1.3) / _radius;
        _map[_y * ART_W + _x] = _d < 1 ? (1 - _d) * (1 - _d) : 0;
      }
    }
    return _map;
  }
  //===================================================================================================
  //  #endregion
  //===================================================================================================

  //===================================================================================================
  //  #region -Running-
  /*===================================================================================================
      The frame loop, the mouse and tilt, and pausing while the hero is off screen.
  ===================================================================================================*/

  //===================================================================================================
  //  #region -Header-
  /// @description Starts the frame loop and the listeners that steer it.
  /// @param {Object} _hero The hero's state.
  /// @returns {undefined}
  //  #endregion
  //===================================================================================================
  function Hero_Run(_hero) {
    // Visitors Who Asked For Less Motion Get One Lit Frame
    if (_hero.still) { Hero_Draw(_hero); return; }

    // Follow The Mouse Across The Hero
    window.addEventListener("pointermove", function (_event) {
      const _rect = _hero.canvas.getBoundingClientRect();
      _hero.parallax.targetX = Math.max(-1, Math.min(1, (_event.clientX - (_rect.left + _rect.width / 2)) / (_rect.width / 2)));
      _hero.parallax.targetY = Math.max(-1, Math.min(1, (_event.clientY - (_rect.top + _rect.height / 2)) / (window.innerHeight / 2)));
      Hero_MoveTorch(_hero, _event.clientX, _event.clientY, _rect);
    }, { passive: true });
    _hero.canvas.addEventListener("pointerleave", function () { _hero.torch.on = false; });

    // Lean With The Phone's Tilt
    window.addEventListener("deviceorientation", function (_event) {
      if (_event.gamma === null) { return; }
      _hero.parallax.targetX = Math.max(-1, Math.min(1, _event.gamma / 25));
      _hero.parallax.targetY = Math.max(-1, Math.min(1, ((_event.beta || 45) - 45) / 25));
    }, { passive: true });

    // Only Draw While The Hero Is On Screen And The Tab Is Open
    let _visible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (_entries) { _visible = _entries[0].isIntersecting; }).observe(_hero.canvas);
    }

    // Step At A Steady 30 Frames A Second
    let _last = 0;
    function Frame(_now) {
      requestAnimationFrame(Frame);
      if (!_visible || document.hidden || _now - _last < FRAME_MS) { return; }
      _last = _now - ((_now - _last) % FRAME_MS);
      Hero_Step(_hero);
      Hero_Draw(_hero);
    }
    requestAnimationFrame(Frame);
  }

  //===================================================================================================
  //  #region -Header-
  /// @description Places the mouse's warm light in the art's own pixels.
  /// @param {Object} _hero The hero's state.
  /// @param {Number} _clientX The mouse, across the window.
  /// @param {Number} _clientY The mouse, down the window.
  /// @param {DOMRect} _rect Where the canvas is on screen.
  /// @returns {undefined}
  /// NOTES
  /// - The canvas is shown with object-fit: cover, so the scale is the larger of the two fits.
  //  #endregion
  //===================================================================================================
  function Hero_MoveTorch(_hero, _clientX, _clientY, _rect) {
    // Undo The Cover Scaling
    const _scale = Math.max(_rect.width / VIEW_W, _rect.height / VIEW_H);
    const _cropX = (VIEW_W * _scale - _rect.width) / 2;
    const _cropY = (VIEW_H * _scale - _rect.height);
    const _x = (_clientX - _rect.left + _cropX) / _scale + VIEW_MARGIN_X;
    const _y = (_clientY - _rect.top + _cropY) / _scale + VIEW_MARGIN_Y;

    // Only Light While The Mouse Is Over The Art
    _hero.torch.on = _x >= 0 && _x < ART_W && _y >= 0 && _y < ART_H;
    _hero.torch.x = _x;
    _hero.torch.y = _y;
  }
  //===================================================================================================
  //  #endregion
  //===================================================================================================

  //===================================================================================================
  //  #region -Stepping-
  /*===================================================================================================
      Moves everything on by one frame: the layers, the fire's flicker, the embers, smoke and glints,
      Smoulder's blink and the sword's shine.
  ===================================================================================================*/

  //===================================================================================================
  //  #region -Header-
  /// @description Moves the hero on by one frame.
  /// @param {Object} _hero The hero's state.
  /// @returns {undefined}
  //  #endregion
  //===================================================================================================
  function Hero_Step(_hero) {
    _hero.tick++;
    const _t = _hero.tick;

    // Ease The Layers Toward The Mouse
    const _p = _hero.parallax;
    _p.x += (_p.targetX - _p.x) * PARALLAX_EASE;
    _p.y += (_p.targetY - _p.y) * PARALLAX_EASE;

    // Flicker Each Fire On Its Own Rhythm
    _hero.flicker = BRAZIERS.map(function (_brazier, _i) {
      return 0.82 + 0.1 * Math.sin(_t * 0.31 + _i * 2.1) + 0.06 * Math.sin(_t * 0.87 + _i) + 0.05 * Math.random();
    });

    // Send Up Embers From Both Fires
    if (_hero.embers.length < EMBERS_MAX && Math.random() < 0.55) {
      const _brazier = BRAZIERS[Math.random() < 0.5 ? 0 : 1];
      _hero.embers.push({
        x: _brazier.x + (Math.random() - 0.5) * 34, y: _brazier.y - 18 - Math.random() * 14,
        vx: (Math.random() - 0.5) * 0.3, vy: -0.35 - Math.random() * 0.55,
        age: 0, life: 50 + Math.random() * 90, wobble: Math.random() * 6.28,
      });
    }
    _hero.embers = _hero.embers.filter(function (_e) {
      _e.age++;
      _e.x += _e.vx + Math.sin(_e.wobble + _e.age * 0.12) * 0.25;
      _e.y += _e.vy;
      _e.vy *= 0.995;
      return _e.age < _e.life && _e.y > 0;
    });

    // Let Smoulder's Nostrils Smoke
    if (_hero.smoke.length < SMOKE_MAX && Math.random() < 0.18) {
      const _n = NOSTRILS[Math.random() < 0.6 ? 0 : 1];
      _hero.smoke.push({ x: _n[0], y: _n[1], age: 0, life: 40 + Math.random() * 40, wobble: Math.random() * 6.28, side: _n === NOSTRILS[0] ? -1 : 1 });
    }
    _hero.smoke = _hero.smoke.filter(function (_s) {
      _s.age++;
      _s.x += _s.side * 0.12 + Math.sin(_s.wobble + _s.age * 0.15) * 0.22;
      _s.y -= 0.28;
      return _s.age < _s.life;
    });

    // Catch The Light On The Gold Now And Then
    if (_hero.glintSpots.length && Math.random() < 0.09) {
      const _spot = _hero.glintSpots[(Math.random() * _hero.glintSpots.length) | 0];
      _hero.glints.push({ x: _spot[0], y: _spot[1], age: 0 });
    }
    _hero.glints = _hero.glints.filter(function (_g) { return ++_g.age < 9; });

    // Smoulder Blinks, Bored, Every Few Seconds
    if (_t >= _hero.blinkAt + 5) { _hero.blinkAt = _t + 90 + ((Math.random() * 120) | 0); }

    // The Sword Shines Every Few Seconds
    if (_t >= _hero.swordAt + 14) { _hero.swordAt = _t + 100 + ((Math.random() * 60) | 0); }
  }
  //===================================================================================================
  //  #endregion
  //===================================================================================================

  //===================================================================================================
  //  #region -Drawing-
  /*===================================================================================================
      Builds each frame pixel by pixel: the hall with its cycling fire, the frog over it, the
      dithered light, then the embers, smoke and glints on top.
  ===================================================================================================*/

  //===================================================================================================
  //  #region -Header-
  /// @description Draws one frame of the hero.
  /// @param {Object} _hero The hero's state.
  /// @returns {undefined}
  //  #endregion
  //===================================================================================================
  function Hero_Draw(_hero) {
    const _t = _hero.tick;
    const _view = _hero.view;

    // Where Each Layer Sits This Frame
    const _hallX = VIEW_MARGIN_X + Math.round(_hero.parallax.x * VIEW_MARGIN_X);
    const _hallY = VIEW_MARGIN_Y + Math.round(_hero.parallax.y * VIEW_MARGIN_Y);
    const _frogShift = Math.round(-_hero.parallax.x * FROG_EXTRA_SHIFT);
    const _frogLeft = FROG_X - _hallX + _frogShift; // The frog's left edge on the canvas.
    const _frogTop = FROG_Y - _hallY + (Math.sin(_t * 0.09) > 0.6 ? 1 : 0); // He breathes.

    // What Lights The Hall This Frame
    const _flickerA = _hero.flicker[0] * 0.42;
    const _flickerB = _hero.flicker[1] * 0.42;
    const _eyeGlow = 0.25 + 0.2 * Math.sin(_t * 0.07);
    const _lightA = _hero.fireLight[0];
    const _lightB = _hero.fireLight[1];
    const _lightE = _hero.eyeLight;
    const _torch = _hero.torch;
    const _fireRamp = _hero.fireRamp;
    const _fire = _hero.fire;
    const _hall = _hero.hall;
    const _frog = _hero.frog;
    const _frogW = _hero.frogW;
    const _frogH = _hero.frogH;

    for (let _y = 0; _y < VIEW_H; _y++) {
      const _artY = _y + _hallY;
      const _row = _artY * ART_W;
      const _frogRow = _y - _frogTop;
      for (let _x = 0; _x < VIEW_W; _x++) {
        const _artX = _x + _hallX;
        const _i = _row + _artX;

        // The Hall, With Its Fire Cycling Up The Ramp
        let _colour = _hall[_i];
        const _step = _fire[_i];
        if (_step >= 0) {
          const _wave = Math.sin(_artX * 0.9 + _artY * 0.55 + _t * 0.5) + Math.sin(_artX * 0.37 - _artY * 0.21 - _t * 0.33);
          _colour = _fireRamp[Math.max(0, Math.min(_fireRamp.length - 1, _step + Math.round(_wave * 0.75)))];
        }

        // The Frog In Front
        const _frogCol = _x - _frogLeft;
        if (_frogCol >= 0 && _frogCol < _frogW && _frogRow >= 0 && _frogRow < _frogH) {
          const _f = _frog[_frogRow * _frogW + _frogCol];
          if (_f >>> 24) { _colour = _f; }
        }

        // The Light Here, Rounded To Dithered Steps
        let _light = AMBIENT + _lightA[_i] * _flickerA + _lightB[_i] * _flickerB + _lightE[_i] * _eyeGlow;
        if (_torch.on) {
          const _d = Math.hypot(_artX - _torch.x, _artY - _torch.y) / TORCH_RADIUS;
          if (_d < 1) { _light += (1 - _d) * (1 - _d) * TORCH_STRENGTH; }
        }
        const _dither = (BAYER[(_y & 3) * 4 + (_x & 3)] + 0.5) / 16;
        _light = Math.floor(_light * LIGHT_STEPS + _dither) / LIGHT_STEPS;
        if (_step >= 0) { _light = Math.max(_light, 1); }

        // Warm The Light A Little As It Brightens
        const _warm = _light > 1 ? (_light - 1) * 0.6 : 0;
        const _r = Math.min(255, (_colour & 0xff) * (_light + _warm * 0.4));
        const _g = Math.min(255, ((_colour >> 8) & 0xff) * _light);
        const _b = Math.min(255, ((_colour >> 16) & 0xff) * (_light - _warm * 0.5));
        _view[_y * VIEW_W + _x] = (0xff000000 | (_b << 16) | (_g << 8) | _r) >>> 0;
      }
    }

    // Smoulder Blinks Or His Eye Glows
    const _blinking = _t >= _hero.blinkAt && _t < _hero.blinkAt + 5;
    _hero.eyes.forEach(function (_i) {
      const _x = (_i % ART_W) - _hallX;
      const _y = ((_i / ART_W) | 0) - _hallY;
      if (_blinking) { Hero_Plot(_view, _x, _y, _hero.lid); }
      else if (_eyeGlow > 0.38 && (_x + _y + (_t >> 2)) % 5 === 0) { Hero_Plot(_view, _x, _y, _hero.pale); }
    });

    // The Sword's Shine Runs Up The Blade
    const _shine = _t - _hero.swordAt;
    if (_shine >= 0 && _shine < 14) {
      const _k = _shine / 13;
      const _sx = Math.round(BLADE[0][0] + (BLADE[1][0] - BLADE[0][0]) * _k) - _hallX + _frogShift;
      const _sy = Math.round(BLADE[0][1] + (BLADE[1][1] - BLADE[0][1]) * _k) - _hallY;
      Hero_Plot(_view, _sx, _sy, _hero.white);
      Hero_Plot(_view, _sx + 1, _sy, _hero.white);
      if (_shine === 13) { Hero_Sparkle(_view, _sx, _sy - 1, _hero.white, 2); }
    }

    // Embers, Cooling As They Rise
    _hero.embers.forEach(function (_e) {
      const _k = _e.age / _e.life;
      const _colour = _hero.emberRamp[Math.min(_hero.emberRamp.length - 1, (_k * _hero.emberRamp.length) | 0)];
      if (_k > 0.7 && ((_e.age >> 1) & 1)) { return; }
      Hero_Plot(_view, Math.round(_e.x) - _hallX, Math.round(_e.y) - _hallY, _colour);
    });

    // Smoke, Thinning As It Rises
    _hero.smoke.forEach(function (_s) {
      const _k = _s.age / _s.life;
      const _colour = _hero.smokeRamp[Math.min(_hero.smokeRamp.length - 1, (_k * _hero.smokeRamp.length) | 0)];
      if (_k > 0.5 && ((_s.age + (_s.x | 0)) % 3 === 0)) { return; }
      Hero_Plot(_view, Math.round(_s.x) - _hallX, Math.round(_s.y) - _hallY, _colour);
    });

    // Glints On The Gold
    _hero.glints.forEach(function (_g) {
      const _size = _g.age < 3 ? _g.age : _g.age < 6 ? 2 : 1;
      Hero_Sparkle(_view, _g.x - _hallX, _g.y - _hallY, _hero.white, _size);
    });

    _hero.ctx.putImageData(_hero.out, 0, 0);
  }

  //===================================================================================================
  //  #region -Header-
  /// @description Sets one pixel on the canvas, if it is on the canvas.
  /// @param {Uint32Array} _view The canvas's pixels.
  /// @param {Number} _x Across.
  /// @param {Number} _y Down.
  /// @param {Number} _colour A packed colour.
  /// @returns {undefined}
  //  #endregion
  //===================================================================================================
  function Hero_Plot(_view, _x, _y, _colour) {
    if (_x < 0 || _y < 0 || _x >= VIEW_W || _y >= VIEW_H) { return; }
    _view[_y * VIEW_W + _x] = _colour;
  }

  //===================================================================================================
  //  #region -Header-
  /// @description Draws a little four-pointed sparkle.
  /// @param {Uint32Array} _view The canvas's pixels.
  /// @param {Number} _x Its centre, across.
  /// @param {Number} _y Its centre, down.
  /// @param {Number} _colour A packed colour.
  /// @param {Number} _size How far each point reaches, 0 for a single pixel.
  /// @returns {undefined}
  //  #endregion
  //===================================================================================================
  function Hero_Sparkle(_view, _x, _y, _colour, _size) {
    Hero_Plot(_view, _x, _y, _colour);
    for (let _k = 1; _k <= _size; _k++) {
      Hero_Plot(_view, _x - _k, _y, _colour);
      Hero_Plot(_view, _x + _k, _y, _colour);
      Hero_Plot(_view, _x, _y - _k, _colour);
      Hero_Plot(_view, _x, _y + _k, _colour);
    }
  }
  //===================================================================================================
  //  #endregion
  //===================================================================================================

  Hero_Start();
})();
