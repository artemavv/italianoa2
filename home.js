// Landing page: the list of trainers (trainers.js) with today's points of
// each one, read from the progress it saved in this browser (unless points
// are turned off in config.js), and "How to use trainers" for the settings.
(function () {
  "use strict";

  var Progress = Core.Progress;
  var store = null;
  try { store = window.localStorage; } catch (e) { store = null; }

  var points = Core.Settings.on("points"), postpone = Core.Settings.on("postpone");
  var now = Date.now(), total = 0;
  var list = document.getElementById("trainer-list");

  TRAINERS.forEach(function (t) {
    var today = points ? Progress.pointsToday(Progress.load(store, t.storageKey), now) : 0;
    total += today;

    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = t.href;
    a.className = "trainer-link";
    var title = document.createElement("span");
    title.className = "trainer-title";
    title.textContent = t.title;
    var text = document.createElement("span");
    text.className = "trainer-text";
    text.textContent = t.text;
    a.appendChild(title);
    if (points) {
      var pts = document.createElement("span");
      pts.className = "n";
      pts.textContent = "Today: " + today;
      a.appendChild(pts);
    }
    a.appendChild(text);
    li.appendChild(a);
    list.appendChild(li);
  });

  document.getElementById("today-points").textContent = total;
  if (!points) document.getElementById("today-points").parentNode.hidden = true;
  // "How to use trainers": the spaced-repetition point, or "Learned" and the hotkeys.
  document.getElementById("how-postpone").hidden = !postpone;
  document.getElementById("how-learned").hidden = postpone;
  document.getElementById("how-hotkeys").hidden = postpone;   // the spaced-repetition point lists the hotkeys
})();
