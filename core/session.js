// A training run (no DOM): choosing the items of a run and bringing back
// wrongly answered ones. Needs core/text.js.
(function (root) {
  "use strict";

  var Text = root.Core.Text;

  var MAX_ITEMS = 50;
  var DEFAULT_ITEMS = 7;

  function clampCount(count, fallback) {
    var n = Math.floor(count);
    if (!isFinite(n)) n = fallback || DEFAULT_ITEMS;
    return Math.max(1, Math.min(MAX_ITEMS, n));
  }

  // Pick `count` items from `pool`. Urgent items (e.g. due for a repeat)
  // come first. Within each group the order is random, preferring distinct
  // `item.group` values (items made from the same source sentence share a
  // group) so a short run does not repeat the same sentence.
  function selectItems(pool, count, rnd, isUrgent) {
    rnd = rnd || Math.random;
    count = clampCount(count);

    function spread(list) {
      var seen = {}, first = [], rest = [];
      Text.shuffle(list, rnd).forEach(function (p) {
        var g = p.group || p.id;
        if (!seen[g]) { seen[g] = true; first.push(p); } else { rest.push(p); }
      });
      return first.concat(rest);
    }

    var urgent = [], other = [];
    pool.forEach(function (p) { (isUrgent && isUrgent(p) ? urgent : other).push(p); });
    return spread(urgent).concat(spread(other)).slice(0, count);
  }

  // An item answered wrongly comes back during the same run: after the next
  // item (2 places later), then 2 more times, each 4 places after the
  // previous one. Positions are clamped to the end of the queue. The repeats
  // are copies flagged `repeat: true`; the queue grows by REPEAT_OFFSETS.length.
  var REPEAT_OFFSETS = [2, 6, 10];

  function scheduleRepeats(queue, index) {
    var p = queue[index];
    REPEAT_OFFSETS.forEach(function (offset) {
      queue.splice(Math.min(index + offset, queue.length), 0, Object.assign({}, p, { repeat: true }));
    });
  }

  // The item was marked "Learned": cancel its remaining repeats.
  function dropRepeats(queue, index, id) {
    for (var i = queue.length - 1; i > index; i--) {
      if (queue[i].id === id) queue.splice(i, 1);
    }
  }

  function percentage(correct, total) {
    return total === 0 ? 0 : Math.round((correct / total) * 100);
  }

  var Session = {
    MAX_ITEMS: MAX_ITEMS,
    DEFAULT_ITEMS: DEFAULT_ITEMS,
    REPEAT_OFFSETS: REPEAT_OFFSETS,
    clampCount: clampCount,
    selectItems: selectItems,
    scheduleRepeats: scheduleRepeats,
    dropRepeats: dropRepeats,
    percentage: percentage
  };

  root.Core.Session = Session;
  if (typeof module !== "undefined" && module.exports) module.exports = Session;
})(typeof globalThis !== "undefined" ? globalThis : window);
