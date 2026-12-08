// Landing page: the list of trainers (trainers.js) with today's points of
// each one, read from the progress it saved in this browser.
(function () {
  "use strict";

  var Progress = Core.Progress;
  var store = null;
  try { store = window.localStorage; } catch (e) { store = null; }

  var now = Date.now(), total = 0;
  var list = document.getElementById("trainer-list");

  TRAINERS.forEach(function (t) {
    var points = Progress.pointsToday(Progress.load(store, t.storageKey), now);
    total += points;

    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = t.href;
    a.className = "trainer-link";
    var title = document.createElement("span");
    title.className = "trainer-title";
    title.textContent = t.title;
    if (t.titleEn) {
      var en = document.createElement("span");
      en.className = "title-en";
      en.textContent = "(" + t.titleEn + ")";
      title.appendChild(document.createTextNode(" "));
      title.appendChild(en);
    }
    var pts = document.createElement("span");
    pts.className = "n";
    pts.textContent = "Today: " + points;
    var text = document.createElement("span");
    text.className = "trainer-text";
    text.textContent = t.text;
    a.appendChild(title);
    a.appendChild(pts);
    a.appendChild(text);
    li.appendChild(a);
    list.appendChild(li);
  });

  document.getElementById("today-points").textContent = total;
})();
