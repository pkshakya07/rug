const OfflineQR = {
  render(containerId, text, size = 148) {
    const box = document.getElementById(containerId);
    if (!box) return;
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash) + text.charCodeAt(i);
      hash |= 0;
    }
    const cells = 21;
    const cellSize = Math.floor(size / cells);
    let rects = "";
    const isFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= cells - 7) || (r >= cells - 7 && c < 7);

    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        let dark = false;
        if (isFinder(r, c)) {
          const lr = r >= cells - 7 ? r - (cells - 7) : r;
          const lc = c >= cells - 7 ? c - (cells - 7) : c;
          dark = lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
        } else {
          const seed = Math.abs(Math.sin(hash + r * 31 + c * 17));
          dark = seed > 0.48;
        }
        if (dark) {
          rects += `<rect x="${c * cellSize}" y="${r * cellSize}" width="${cellSize}" height="${cellSize}" fill="#07111f"/>`;
        }
      }
    }
    const realSize = cells * cellSize;
    box.innerHTML = `
      <a href="${text}" target="_blank" title="Open Team Join Link" style="display:block;text-decoration:none;">
        <svg xmlns="http://www.w3.org/2000/svg" width="${realSize}" height="${realSize}" viewBox="0 0 ${realSize} ${realSize}">
          <rect width="100%" height="100%" fill="#ffffff"/>
          ${rects}
        </svg>
      </a>
    `;
  }
};
