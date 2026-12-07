// 記事カードを「高さがそろわない敷き詰め（マソンリー）」で並べる軽量スクリプト。
// JS が動かない環境では CSS の grid 表示のまま見えます。
const GAP_X = 27;
const GAP_Y = 40;
const MIN_COL = 130;

function layout(grid: HTMLElement) {
  const items = Array.from(grid.querySelectorAll<HTMLElement>(".nwu-card"));
  const width = grid.clientWidth;
  const cols = Math.max(1, Math.floor((width + GAP_X) / (MIN_COL + GAP_X)));
  const colW = (width - (cols - 1) * GAP_X) / cols;
  const heights: number[] = new Array(cols).fill(0);
  for (const el of items) {
    const span = el.dataset.wide === "true" && cols >= 3 ? 2 : 1;
    el.style.width = `${span * colW + (span - 1) * GAP_X}px`;
    const h = el.offsetHeight;
    let best = 0;
    let bestTop = Infinity;
    for (let c = 0; c <= cols - span; c++) {
      const top = Math.max(...heights.slice(c, c + span));
      if (top < bestTop) { best = c; bestTop = top; }
    }
    el.style.left = `${best * (colW + GAP_X)}px`;
    el.style.top = `${bestTop}px`;
    for (let c = best; c < best + span; c++) heights[c] = bestTop + h + GAP_Y;
  }
  grid.style.height = `${Math.max(0, Math.max(...heights) - GAP_Y)}px`;
}

function init(grid: HTMLElement) {
  grid.classList.add("is-masonry");
  const run = () => layout(grid);
  run();
  new ResizeObserver(run).observe(grid.parentElement ?? grid);
  grid.querySelectorAll("img").forEach((img) => {
    if (!img.complete) img.addEventListener("load", run, { once: true });
  });
  window.addEventListener("load", run);
  document.fonts?.ready.then(run);
}

document.querySelectorAll<HTMLElement>("[data-masonry]").forEach(init);
