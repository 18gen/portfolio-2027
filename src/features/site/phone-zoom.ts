/**
 * On a phone the whole page is shown 8% larger: words, icons, buttons and margins alike, as if the browser
 * were zoomed in. It is done with the viewport, not CSS zoom: laying the page out for a window 8% narrower
 * (361px on a 390px iPhone) makes the phone scale it up to fill the screen. Every length then stays a plain
 * CSS pixel, so the code that measures the page (the pill under the tabs, swiping, writing with ⊕) needs
 * nothing new, where CSS zoom would have each browser report positions its own way.
 */
export const PHONE_ZOOM = 1.08;

/** Screens narrower than this are phones: the same 640px (sm) below which a tab shows only its icon. */
export const PHONE_MAX = 640;

const NATURAL = "width=device-width, initial-scale=1";

/** The viewport for a screen this wide, in CSS pixels, in the way it is being held. */
export function phoneViewport(screenWidth: number): string {
  return screenWidth < PHONE_MAX ? `width=${Math.round(screenWidth / PHONE_ZOOM)}` : NATURAL;
}

/**
 * Runs as the page starts, before anything is laid out: adds a viewport tag of its own, and sets it again
 * when the phone is turned. iOS keeps screen.width for the phone held upright, so the width across is the
 * smaller side when upright and the larger one when turned.
 * A browser follows the viewport tag it read last, and Next puts its own (device-width) into the head
 * again as the page hydrates, after this one, so iPhone Safari stayed at 100%. Whenever another viewport
 * tag is added or changed, this one is put back at the end, which has it read again.
 */
export const PHONE_ZOOM_SCRIPT = `(function () {
  var tag = document.createElement("meta");
  tag.name = "viewport";
  document.head.appendChild(tag);
  function fit() {
    var upright = window.matchMedia("(orientation: portrait)").matches;
    var across = upright ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height);
    tag.content = across < ${PHONE_MAX} ? "width=" + Math.round(across / ${PHONE_ZOOM}) : "${NATURAL}";
  }
  function isOther(node) {
    return node !== tag && node.nodeName === "META" && node.getAttribute("name") === "viewport";
  }
  fit();
  new MutationObserver(function (records) {
    var other = records.some(function (record) {
      return record.type === "attributes" ? isOther(record.target) : Array.prototype.some.call(record.addedNodes, isOther);
    });
    if (other) document.head.appendChild(tag);
  }).observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["name", "content"] });
  window.addEventListener("orientationchange", fit);
  if (screen.orientation) screen.orientation.addEventListener("change", fit);
})();`;
