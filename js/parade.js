//===================================================================================================
//  ---CHAMPIONS PARADE CONSTANTS AND FUNCTIONS---
/*===================================================================================================
    Brings Smoulder's champions on stage as the visitor scrolls to them: each card rises in a little
    after the one before, its stage flashes in the biome's colour, and Smoulder's line types itself
    out like the game's dialogue. The sprites' own animation is plain CSS (style.css, Champions).
    NOTES
    - Without JavaScript the cards are simply shown; the "js" class on <html> turns the entrance on.
===================================================================================================*/

(function () {
  "use strict";

  //===================================================================================================
  //  #region -Constants-
  /*===================================================================================================
      Timing.
  ===================================================================================================*/
  const STAGGER_MS = 110;     // The wait between one card rising and the next.
  const TYPE_MS = 22;         // The time per letter as Smoulder's line types out.
  const TYPE_DELAY_MS = 350;  // The wait after a card rises before its line starts typing.
  //===================================================================================================
  //  #endregion
  //===================================================================================================

  //===================================================================================================
  //  #region -Header-
  /// @description Watches the boss cards and brings each on stage as it scrolls into view.
  /// @returns {undefined}
  //  #endregion
  //===================================================================================================
  function Parade_Start() {
    //===================================================================================================
    //  #region -Exceptions-
    const _cards = Array.prototype.slice.call(document.querySelectorAll(".boss"));
    if (!_cards.length) { return; }
    const _still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (_still || !("IntersectionObserver" in window)) {
      _cards.forEach(function (_card) { _card.classList.add("seen"); });
      return;
    }
    //  #endregion
    //===================================================================================================

    // Hide Each Line Until Its Card Arrives
    _cards.forEach(function (_card) {
      const _quote = _card.querySelector("q");
      if (_quote) { _quote.setAttribute("data-line", _quote.textContent); _quote.textContent = " "; }
    });

    // Bring Cards On In Order As They Scroll Into View
    let _queue = 0;
    const _watcher = new IntersectionObserver(function (_entries) {
      _entries.forEach(function (_entry) {
        if (!_entry.isIntersecting) { return; }
        _watcher.unobserve(_entry.target);
        const _wait = _queue++ * STAGGER_MS;
        setTimeout(function () { _queue = Math.max(0, _queue - 1); Parade_Reveal(_entry.target); }, _wait);
      });
    }, { threshold: 0.35 });
    _cards.forEach(function (_card) { _watcher.observe(_card); });
  }

  //===================================================================================================
  //  #region -Header-
  /// @description Puts one card on stage and types out Smoulder's line.
  /// @param {HTMLElement} _card The boss's card.
  /// @returns {undefined}
  //  #endregion
  //===================================================================================================
  function Parade_Reveal(_card) {
    _card.classList.add("seen");

    // Type The Line Letter By Letter
    const _quote = _card.querySelector("q");
    if (!_quote) { return; }
    const _line = _quote.getAttribute("data-line") || "";
    let _shown = 0;
    setTimeout(function Type() {
      _shown++;
      _quote.textContent = _line.slice(0, _shown);
      if (_shown < _line.length) { setTimeout(Type, TYPE_MS); }
    }, TYPE_DELAY_MS);
  }

  Parade_Start();
})();
