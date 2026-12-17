// Browser storage for saved forces.
const LS_LISTS = "xcomv.lists";
export function loadLists() {
  try { return JSON.parse(localStorage.getItem(LS_LISTS)) || {}; } catch { return {}; }
}
// Returns false only when storage is full and the save failed.
export function saveLists(lists) {
  try { localStorage.setItem(LS_LISTS, JSON.stringify(lists)); return true; } catch (e) {
    return !(e instanceof DOMException && (e.name === "QuotaExceededError" || e.code === 22));
  }
}
