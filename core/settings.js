// Site settings, read from config.js (which sets SITE_CONFIG; it loads just
// before this file on every page). Every setting is on unless config.js sets
// it to false; a missing file or key means on. The settings are described
// in config.js:
//   points             count and show today's points
//   postpone           offer "Repeat in 1 / 3 / 5 days" after an answer
//   exercise_settings  offer each trainer's own filters on the start screen
(function (root) {
  "use strict";

  function on(name) {
    var c = root.SITE_CONFIG;
    return !(c && c[name] === false);
  }

  var Settings = { on: on };

  root.Core = root.Core || {};
  root.Core.Settings = Settings;
  if (typeof module !== "undefined" && module.exports) module.exports = Settings;
})(typeof globalThis !== "undefined" ? globalThis : window);
