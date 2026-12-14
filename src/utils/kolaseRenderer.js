import { jsPDF } from 'jspdf';

export const PAPER_FORMATS = {
  a4: { label: 'A4 (210x297 mm)', w: 210, h: 297 },
  a3: { label: 'A3 (297x420 mm)', w: 297, h: 420 },
  letter: { label: 'Letter (216x279 mm)', w: 215.9, h: 279.4 },
  square: { label: 'Persegi (200x200 mm)', w: 200, h: 200 },
};

export const KOLASE_THEMES = [
  {
    id: 'putih',
    name: 'Putih Bersih',
    bg: '#ffffff',
    titleColor: '#0f172a',
    subColor: '#475569',
    accent: '#0a4ea0',
    cardBg: '#ffffff',
    borderColor: '#cbd5e1',
    defaultFrame: 'tanpa',
    swatch: '#ffffff',
  },
  {
    id: 'sekolah',
    name: 'Resmi Sekolah',
    bg: '#f8fafc',
    titleColor: '#0a4ea0',
    subColor: '#334155',
    accent: '#f5c542',
    cardBg: '#ffffff',
    borderColor: '#0a4ea0',
    defaultFrame: 'ganda',
    headerBand: '#0a4ea0',
    swatch: '#0a4ea0',
  },
  {
    id: 'minimalis',
    name: 'Minimalis',
    bg: '#f8fafc',
    titleColor: '#1e293b',
    subColor: '#64748b',
    accent: '#098fd1',
    cardBg: '#ffffff',
    borderColor: '#e2e8f0',
    defaultFrame: 'tanpa',
    swatch: '#e2e8f0',
  },
  {
    id: 'polaroid',
    name: 'Polaroid',
    bg: '#faf7f2',
    titleColor: '#292524',
    subColor: '#57534e',
    accent: '#0a4ea0',
    cardBg: '#ffffff',
    borderColor: '#e7e5e4',
    defaultFrame: 'polaroid',
    swatch: '#faf7f2',
  },
  {
    id: 'majalah',
    name: 'Majalah',
    bg: '#ffffff',
    titleColor: '#111827',
    subColor: '#4b5563',
    accent: '#111827',
    cardBg: '#ffffff',
    borderColor: '#111827',
    defaultFrame: 'ganda',
    swatch: '#111827',
  },
  {
    id: 'gelap',
    name: 'Gelap Elegan',
    bg: '#0f172a',
    titleColor: '#f8fafc',
    subColor: '#cbd5e1',
    accent: '#f5c542',
    cardBg: '#1e293b',
    borderColor: '#475569',
    defaultFrame: 'ganda',
    swatch: '#0f172a',
  },
  {
    id: 'vintage',
    name: 'Vintage',
    bg: '#f5efe6',
    titleColor: '#4a3728',
    subColor: '#7c624c',
    accent: '#a88b67',
    cardBg: '#fdfaf5',
    borderColor: '#c4a988',
    defaultFrame: 'dashed',
    swatch: '#f5efe6',
  },
  {
    id: 'monokrom',
    name: 'Monokrom',
    bg: '#ffffff',
    titleColor: '#000000',
    subColor: '#3f3f46',
    accent: '#000000',
    cardBg: '#ffffff',
    borderColor: '#18181b',
    defaultFrame: 'ganda',
    swatch: '#3f3f46',
  },
];

export const KOLASE_FRAMES = [
  { id: 'auto', name: 'Ikuti Tema' },
  { id: 'tanpa', name: 'Tanpa Bingkai' },
  { id: 'polaroid', name: 'Polaroid Klasik' },
  { id: 'ganda', name: 'Bingkai Ganda' },
  { id: 'dashed', name: 'Jahitan / Dashed' },
  { id: 'arch', name: 'Lengkungan Arch' },
  { id: 'oval', name: 'Oval / Lingkaran' },
  { id: 'sudut', name: 'Sudut Terpotong' },
];

export const KOLASE_FILTERS = [
  { id: 'normal', name: 'Normal (Asli)', css: 'none' },
  { id: 'warm', name: 'Hangat (Warm)', css: 'sepia(0.22) saturate(1.18) brightness(1.03)' },
  { id: 'cool', name: 'Sejuk (Cool Blue)', css: 'saturate(0.95) hue-rotate(8deg) brightness(1.02)' },
  { id: 'sepia', name: 'Vintage / Sepia', css: 'sepia(0.72) contrast(1.05)' },
  { id: 'bw', name: 'Hitam Putih (B&W)', css: 'grayscale(1) contrast(1.08)' },
  { id: 'contrast', name: 'Kontras Tinggi', css: 'contrast(1.22) saturate(1.12)' },
];

export const KOLASE_EFFECTS = [
  { id: 'vignette', name: 'Vignette Halus' },
  { id: 'paper', name: 'Tekstur Kertas' },
  { id: 'corners', name: 'Garis Sudut' },
  { id: 'divider', name: 'Garis Pemisah Kop' },
];

export const DPI_OPTIONS = [
  { value: 127, label: 'Standar (~127 dpi - file terkecil)' },
  { value: 152, label: 'Hemat (~152 dpi)' },
  { value: 178, label: 'Sedang (~178 dpi - disarankan)' },
  { value: 229, label: 'Tinggi (~229 dpi)' },
  { value: 305, label: 'Ultra (~305 dpi - siap cetak)' },
];

const NAMA_BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function formatTanggalKolase(isoDate) {
  if (!isoDate) return '';
  const trimmed = String(isoDate).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split('-');
    return `${parseInt(d, 10)} ${NAMA_BULAN[parseInt(m, 10) - 1] || m} ${y}`;
  }
  if (/^\d{4}-\d{2}$/.test(trimmed)) {
    const [y, m] = trimmed.split('-');
    return `${NAMA_BULAN[parseInt(m, 10) - 1] || m} ${y}`;
  }
  if (/^\d{2}$/.test(trimmed)) {
    return NAMA_BULAN[parseInt(trimmed, 10) - 1] || trimmed;
  }
  return trimmed;
}

export function getPaperDimensionsMm(formatId, orientation) {
  const fmt = PAPER_FORMATS[formatId] || PAPER_FORMATS.a4;
  if (formatId === 'square') return { w: fmt.w, h: fmt.h };
  return orientation === 'landscape'
    ? { w: Math.max(fmt.w, fmt.h), h: Math.min(fmt.w, fmt.h) }
    : { w: Math.min(fmt.w, fmt.h), h: Math.max(fmt.w, fmt.h) };
}

export function paginatePhotos(photos, perPage) {
  if (!Array.isArray(photos) || photos.length === 0) return [[]];
  if (perPage === 'auto') return [photos];
  const size = Math.max(1, Number(perPage) || 4);
  const pages = [];
  for (let i = 0; i < photos.length; i += size) {
    pages.push(photos.slice(i, i + size));
  }
  return pages;
}

function computeGridDimensions(count, areaW, areaH) {
  if (count <= 0) return { cols: 1, rows: 1 };
  if (count === 1) return { cols: 1, rows: 1 };
  const targetRatio = areaW / Math.max(1, areaH);
  let best = { cols: 1, rows: count, score: Infinity };

  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols);
    const cellRatio = (areaW / cols) / (areaH / rows);
    // Prefer cell ratios close to 4:3 or 1:1 and minimal empty slots
    const emptySlots = cols * rows - count;
    const ratioPenalty = Math.abs(Math.log(Math.max(0.2, cellRatio / Math.min(1.4, Math.max(0.75, targetRatio)))));
    const score = ratioPenalty + emptySlots * 0.45;
    if (score < best.score) {
      best = { cols, rows, score };
    }
  }
  return { cols: best.cols, rows: best.rows };
}

export function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    if (!src) {
      reject(new Error('Sumber gambar kosong'));
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat gambar'));
    img.src = src;
  });
}

function buildFramePath(ctx, x, y, w, h, frameId) {
  ctx.beginPath();
  if (frameId === 'oval') {
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  } else if (frameId === 'arch') {
    const r = Math.min(w / 2, h * 0.45);
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.arc(x + w / 2, y + r, w / 2, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  } else if (frameId === 'sudut') {
    const cut = Math.min(w, h) * 0.1;
    ctx.moveTo(x + cut, y);
    ctx.lineTo(x + w - cut, y);
    ctx.lineTo(x + w, y + cut);
    ctx.lineTo(x + w, y + h - cut);
    ctx.lineTo(x + w - cut, y + h);
    ctx.lineTo(x + cut, y + h);
    ctx.lineTo(x, y + h - cut);
    ctx.lineTo(x, y + cut);
    ctx.closePath();
  } else {
    ctx.rect(x, y, w, h);
  }
}

function measureLogoBox(img, maxW, logoH, pad) {
  const innerMaxW = Math.max(4, maxW - pad * 2);
  const innerMaxH = Math.max(4, logoH - pad * 2);
  const ratio = Math.min(
    innerMaxW / Math.max(1, img.width),
    innerMaxH / Math.max(1, img.height)
  );
  const dw = img.width * ratio;
  const dh = img.height * ratio;
  return {
    img,
    dw,
    dh,
    boxW: dw + pad * 2,
    boxH: logoH,
  };
}

function drawLogoBox(ctx, box, x, y, needsWhiteBadge, unit) {
  ctx.save();
  if (needsWhiteBadge) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, box.boxW, box.boxH, 2.5 * unit);
    } else {
      ctx.rect(x, y, box.boxW, box.boxH);
    }
    ctx.fill();
  }
  ctx.drawImage(
    box.img,
    x + (box.boxW - box.dw) / 2,
    y + (box.boxH - box.dh) / 2,
    box.dw,
    box.dh
  );
  ctx.restore();
}

/**
 * Menggambar satu halaman kolase ke elemen <canvas> yang diberikan.
 */
export function renderKolasePageToCanvas(canvas, {
  pagePhotos = [],
  loadedImages = {},
  logoImages = [],
  title = '',
  subtitle = '',
  date = '',
  themeId = 'putih',
  frameId = 'auto',
  filterId = 'normal',
  effects = [],
  format = 'a4',
  orientation = 'portrait',
  fit = 'crop',
  gap = 1,
  margin = 1,
  pageIndex = 0,
  totalPages = 1,
  pixelScale = 4, // px per mm (e.g. 4 for preview, dpi/25.4 for export)
}) {
  const { w: mmW, h: mmH } = getPaperDimensionsMm(format, orientation);
  const cw = Math.round(mmW * pixelScale);
  const ch = Math.round(mmH * pixelScale);
  canvas.width = cw;
  canvas.height = ch;

  const ctx = canvas.getContext('2d');
  const theme = KOLASE_THEMES.find((t) => t.id === themeId) || KOLASE_THEMES[0];
  const resolvedFrame = frameId === 'auto' ? theme.defaultFrame : frameId;
  const filterDef = KOLASE_FILTERS.find((f) => f.id === filterId) || KOLASE_FILTERS[0];
  const unit = cw / 210; // Base scaling relative to A4 width

  // 1. Background
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, cw, ch);

  // Efek Tekstur Kertas (garis halus organik)
  if (effects.includes('paper')) {
    ctx.save();
    ctx.strokeStyle = themeId === 'gelap' ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.025)';
    ctx.lineWidth = Math.max(1, unit * 0.25);
    const step = unit * 6;
    for (let y = 0; y < ch; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(cw, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  const marginPx = Math.max(8, 12 * margin * unit);
  const hasHeaderText = Boolean(title.trim() || subtitle.trim() || date);
  const hasLogos = logoImages.length > 0;
  const hasHeader = hasHeaderText || hasLogos;

  let contentTop = marginPx;

  // 2. Header / Kop Kegiatan (1–2 logo: kiri-kanan; 3–6 logo: baris rata tengah di atas judul)
  if (hasHeader) {
    const headerStartY = marginPx;
    const needsWhiteBadge = Boolean(theme.headerBand || themeId === 'gelap');
    const pad = needsWhiteBadge ? 1.5 * unit : 0;
    const hasTitle = Boolean(title.trim());
    const hasSub = Boolean(subtitle.trim() || date);
    const textBlockH = (hasTitle ? 8.2 * unit : 0) + (hasSub ? 5.5 * unit : 0);

    let headerHeight = 0;

    if (logoImages.length >= 3) {
      const activeLogos = logoImages.slice(0, 6);
      let logoH = 12.5 * unit;
      let maxLogoW = 28 * unit;
      let logoGap = 3.5 * unit;
      let logoPad = pad;
      let boxes = activeLogos.map((img) => measureLogoBox(img, maxLogoW, logoH, logoPad));
      let totalRowW =
        boxes.reduce((sum, b) => sum + b.boxW, 0) + logoGap * Math.max(0, boxes.length - 1);
      const availW = Math.max(40, cw - marginPx * 2);

      if (totalRowW > availW) {
        const shrink = availW / totalRowW;
        logoH *= shrink;
        maxLogoW *= shrink;
        logoGap *= shrink;
        logoPad *= shrink;
        boxes = activeLogos.map((img) => measureLogoBox(img, maxLogoW, logoH, logoPad));
        totalRowW =
          boxes.reduce((sum, b) => sum + b.boxW, 0) + logoGap * Math.max(0, boxes.length - 1);
      }

      const rowH = boxes[0]?.boxH || 0;
      const textTopOffset = rowH + (hasHeaderText ? 3.5 * unit : 0);
      headerHeight = textTopOffset + textBlockH + 2 * unit;

      if (theme.headerBand) {
        const bandBottom = headerStartY + headerHeight + 1.5 * unit;
        ctx.fillStyle = theme.headerBand;
        ctx.fillRect(0, 0, cw, bandBottom);
        ctx.fillStyle = theme.accent;
        ctx.fillRect(0, bandBottom, cw, Math.max(2, 1.5 * unit));
      }

      let lx = (cw - totalRowW) / 2;
      boxes.forEach((box) => {
        drawLogoBox(ctx, box, lx, headerStartY - 1 * unit, needsWhiteBadge, unit);
        lx += box.boxW + logoGap;
      });

      let cursorY = headerStartY + textTopOffset;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const maxTextW = Math.max(40, cw - marginPx * 2);

      if (hasTitle) {
        ctx.fillStyle = theme.headerBand ? '#ffffff' : theme.titleColor;
        ctx.font = `800 ${Math.round(6.5 * unit)}px "Plus Jakarta Sans", Arial, sans-serif`;
        ctx.fillText(title.trim(), cw / 2, cursorY, maxTextW);
        cursorY += 8.2 * unit;
      }

      if (hasSub) {
        const subParts = [];
        if (subtitle.trim()) subParts.push(subtitle.trim());
        if (date) subParts.push(formatTanggalKolase(date));
        ctx.fillStyle = theme.headerBand ? '#e2e8f0' : theme.subColor;
        ctx.font = `600 ${Math.round(3.7 * unit)}px "Plus Jakarta Sans", Arial, sans-serif`;
        ctx.fillText(subParts.join('  |  '), cw / 2, cursorY, maxTextW);
      }
    } else {
      const logoH = 16 * unit;
      const maxLogoW = 30 * unit;
      const leftBox = logoImages[0] ? measureLogoBox(logoImages[0], maxLogoW, logoH, pad) : null;
      const rightBox = logoImages[1] ? measureLogoBox(logoImages[1], maxLogoW, logoH, pad) : null;

      const textLeft = marginPx + (leftBox ? leftBox.boxW + 5 * unit : 0);
      const textRight = cw - marginPx - (rightBox ? rightBox.boxW + 5 * unit : 0);
      const textCenterX = (textLeft + textRight) / 2;
      const maxTextW = Math.max(40, textRight - textLeft);

      headerHeight = Math.max(
        hasLogos ? logoH + 2 * unit : 0,
        textBlockH + 6 * unit
      );

      if (theme.headerBand) {
        const bandBottom = headerStartY + headerHeight + 1.5 * unit;
        ctx.fillStyle = theme.headerBand;
        ctx.fillRect(0, 0, cw, bandBottom);
        ctx.fillStyle = theme.accent;
        ctx.fillRect(0, bandBottom, cw, Math.max(2, 1.5 * unit));
      }

      if (leftBox) {
        drawLogoBox(ctx, leftBox, marginPx, headerStartY - 1 * unit, needsWhiteBadge, unit);
      }

      if (rightBox) {
        drawLogoBox(
          ctx,
          rightBox,
          cw - marginPx - rightBox.boxW,
          headerStartY - 1 * unit,
          needsWhiteBadge,
          unit
        );
      }

      let cursorY = headerStartY + (hasLogos ? Math.max(2 * unit, (logoH - textBlockH) / 2) : 2 * unit);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';

      if (hasTitle) {
        ctx.fillStyle = theme.headerBand ? '#ffffff' : theme.titleColor;
        ctx.font = `800 ${Math.round(6.8 * unit)}px "Plus Jakarta Sans", Arial, sans-serif`;
        ctx.fillText(title.trim(), textCenterX, cursorY, maxTextW);
        cursorY += 8.2 * unit;
      }

      if (hasSub) {
        const subParts = [];
        if (subtitle.trim()) subParts.push(subtitle.trim());
        if (date) subParts.push(formatTanggalKolase(date));
        ctx.fillStyle = theme.headerBand ? '#e2e8f0' : theme.subColor;
        ctx.font = `600 ${Math.round(3.8 * unit)}px "Plus Jakarta Sans", Arial, sans-serif`;
        ctx.fillText(subParts.join('  |  '), textCenterX, cursorY, maxTextW);
      }
    }

    contentTop = headerStartY + headerHeight + 5 * unit;

    if (effects.includes('divider') && !theme.headerBand) {
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = Math.max(1, 0.7 * unit);
      ctx.beginPath();
      ctx.moveTo(marginPx, contentTop - 2.5 * unit);
      ctx.lineTo(cw - marginPx, contentTop - 2.5 * unit);
      ctx.stroke();
    }
  }

  // 3. Area Grid Foto
  const footerReserve = totalPages > 1 ? 8 * unit : 0;
  const areaX = marginPx;
  const areaY = contentTop;
  const areaW = cw - marginPx * 2;
  const areaH = Math.max(40, ch - contentTop - marginPx - footerReserve);
  const gapPx = Math.max(0, 5.5 * gap * unit);

  if (pagePhotos.length === 0) {
    ctx.save();
    ctx.strokeStyle = theme.borderColor;
    ctx.setLineDash([4 * unit, 3 * unit]);
    ctx.lineWidth = Math.max(1, 0.5 * unit);
    ctx.strokeRect(areaX, areaY, areaW, areaH);
    ctx.fillStyle = theme.subColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(5 * unit)}px "Plus Jakarta Sans", Arial, sans-serif`;
    ctx.fillText('Belum ada foto', cw / 2, areaY + areaH / 2 - 4 * unit);
    ctx.font = `500 ${Math.round(3.5 * unit)}px "Plus Jakarta Sans", Arial, sans-serif`;
    ctx.fillText(
      'Tambahkan foto kegiatan pada panel pengaturan untuk melihat preview',
      cw / 2,
      areaY + areaH / 2 + 4 * unit
    );
    ctx.restore();
  } else {
    const { cols, rows } = computeGridDimensions(pagePhotos.length, areaW, areaH);
    const cellW = (areaW - gapPx * (cols - 1)) / cols;
    const cellH = (areaH - gapPx * (rows - 1)) / rows;

    pagePhotos.forEach((photo, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cellX = areaX + col * (cellW + gapPx);
      const cellY = areaY + row * (cellH + gapPx);
      const img = loadedImages[photo.id];

      ctx.save();

      // Bingkai Polaroid Klasik
      let imgX = cellX;
      let imgY = cellY;
      let imgW = cellW;
      let imgH = cellH;

      if (resolvedFrame === 'polaroid') {
        ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
        ctx.shadowBlur = 4 * unit;
        ctx.shadowOffsetY = 1.5 * unit;
        ctx.fillStyle = theme.cardBg;
        ctx.fillRect(cellX, cellY, cellW, cellH);
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = theme.borderColor;
        ctx.lineWidth = Math.max(1, 0.4 * unit);
        ctx.strokeRect(cellX, cellY, cellW, cellH);

        const padSide = Math.min(cellW, cellH) * 0.06;
        const padBottom = Math.min(cellW, cellH) * 0.16;
        imgX = cellX + padSide;
        imgY = cellY + padSide;
        imgW = Math.max(10, cellW - padSide * 2);
        imgH = Math.max(10, cellH - padSide - padBottom);
      }

      if (img) {
        ctx.save();
        buildFramePath(ctx, imgX, imgY, imgW, imgH, resolvedFrame);
        ctx.clip();

        if (fit === 'letterbox') {
          ctx.fillStyle = theme.cardBg;
          ctx.fillRect(imgX, imgY, imgW, imgH);
        }

        if (filterDef.css !== 'none' && 'filter' in ctx) {
          ctx.filter = filterDef.css;
        }

        const scale =
          fit === 'letterbox'
            ? Math.min(imgW / img.width, imgH / img.height)
            : Math.max(imgW / img.width, imgH / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        const dx = imgX + (imgW - dw) / 2;
        const dy = imgY + (imgH - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.restore();
      }

      // Garis Bingkai sesuai gaya
      if (resolvedFrame === 'ganda') {
        ctx.strokeStyle = theme.borderColor;
        ctx.lineWidth = Math.max(1, 0.7 * unit);
        ctx.strokeRect(imgX, imgY, imgW, imgH);
        const inset = Math.max(2, 1.8 * unit);
        ctx.lineWidth = Math.max(1, 0.35 * unit);
        ctx.strokeRect(imgX + inset, imgY + inset, imgW - inset * 2, imgH - inset * 2);
      } else if (resolvedFrame === 'dashed') {
        ctx.strokeStyle = theme.borderColor;
        ctx.lineWidth = Math.max(1, 0.7 * unit);
        ctx.setLineDash([3 * unit, 2 * unit]);
        ctx.strokeRect(imgX, imgY, imgW, imgH);
      } else if (
        resolvedFrame === 'arch' ||
        resolvedFrame === 'oval' ||
        resolvedFrame === 'sudut'
      ) {
        ctx.strokeStyle = theme.borderColor;
        ctx.lineWidth = Math.max(1, 0.7 * unit);
        buildFramePath(ctx, imgX, imgY, imgW, imgH, resolvedFrame);
        ctx.stroke();
      }

      ctx.restore();
    });
  }

  // 4. Efek Vignette Halus & Garis Sudut Halaman
  if (effects.includes('vignette')) {
    const grad = ctx.createRadialGradient(
      cw / 2,
      ch / 2,
      Math.min(cw, ch) * 0.3,
      cw / 2,
      ch / 2,
      Math.max(cw, ch) * 0.72
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(15,23,42,0.16)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);
  }

  if (effects.includes('corners')) {
    const cLen = 10 * unit;
    const cPad = Math.max(4, marginPx * 0.45);
    ctx.save();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = Math.max(1, 0.8 * unit);
    // Kiri atas
    ctx.beginPath();
    ctx.moveTo(cPad, cPad + cLen);
    ctx.lineTo(cPad, cPad);
    ctx.lineTo(cPad + cLen, cPad);
    // Kanan atas
    ctx.moveTo(cw - cPad - cLen, cPad);
    ctx.lineTo(cw - cPad, cPad);
    ctx.lineTo(cw - cPad, cPad + cLen);
    // Kiri bawah
    ctx.moveTo(cPad, ch - cPad - cLen);
    ctx.lineTo(cPad, ch - cPad);
    ctx.lineTo(cPad + cLen, ch - cPad);
    // Kanan bawah
    ctx.moveTo(cw - cPad - cLen, ch - cPad);
    ctx.lineTo(cw - cPad, ch - cPad);
    ctx.lineTo(cw - cPad, ch - cPad - cLen);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Footer Nomor Halaman bila > 1 halaman
  if (totalPages > 1) {
    ctx.save();
    ctx.fillStyle = theme.subColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.font = `600 ${Math.round(3 * unit)}px "Plus Jakarta Sans", Arial, sans-serif`;
    ctx.fillText(`Halaman ${pageIndex + 1} dari ${totalPages}`, cw / 2, ch - Math.max(4, marginPx * 0.35));
    ctx.restore();
  }
}

async function loadExportAssets(photos, logoSrcs) {
  const loadedImages = {};
  await Promise.all(
    photos.map(async (p) => {
      loadedImages[p.id] = await loadImageElement(p.dataUrl);
    })
  );

  const logoImages = [];
  for (const src of logoSrcs) {
    if (src) {
      try {
        logoImages.push(await loadImageElement(src));
      } catch {
        // Lewati logo jika gagal dimuat
      }
    }
  }
  return { loadedImages, logoImages };
}

function sanitizeKolaseFilename(title) {
  const safeTitle = (title || 'Dokumentasi_SDN_Ragunan_14_Pagi')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 50);
  return safeTitle || 'Kolase_Kegiatan';
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Gagal mengonversi kanvas menjadi file gambar.'));
      },
      mimeType,
      quality
    );
  });
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Mengekspor seluruh halaman kolase menjadi file PDF dengan resolusi DPI & kompresi pilihan.
 */
export async function exportKolaseToPdf(options) {
  const {
    photos = [],
    perPage = 'auto',
    format = 'a4',
    orientation = 'portrait',
    quality = 0.75,
    dpi = 178,
    title = '',
    logoSrcs = [],
  } = options;

  if (photos.length === 0) {
    throw new Error('Tambahkan minimal 1 foto sebelum mengunduh PDF.');
  }

  const { loadedImages, logoImages } = await loadExportAssets(photos, logoSrcs);
  const pages = paginatePhotos(photos, perPage);
  const { w: mmW, h: mmH } = getPaperDimensionsMm(format, orientation);
  const pdfOrientation = mmW > mmH ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation: pdfOrientation,
    unit: 'mm',
    format: [mmW, mmH],
    compress: true,
  });

  const pixelScale = dpi / 25.4;
  const offscreen = document.createElement('canvas');

  pages.forEach((pagePhotos, idx) => {
    if (idx > 0) pdf.addPage([mmW, mmH], pdfOrientation);
    renderKolasePageToCanvas(offscreen, {
      ...options,
      pagePhotos,
      loadedImages,
      logoImages,
      pageIndex: idx,
      totalPages: pages.length,
      pixelScale,
    });
    const imgData = offscreen.toDataURL('image/jpeg', quality);
    pdf.addImage(imgData, 'JPEG', 0, 0, mmW, mmH, undefined, 'FAST');
  });

  const filename = `${sanitizeKolaseFilename(title)}.pdf`;
  pdf.save(filename);
  return filename;
}

/**
 * Mengekspor halaman kolase menjadi file gambar PNG atau JPG/JPEG (1 file per halaman).
 */
export async function exportKolaseToImages(options) {
  const {
    photos = [],
    perPage = 'auto',
    quality = 0.85,
    dpi = 178,
    title = '',
    logoSrcs = [],
    imageFormat = 'png', // 'png' | 'jpg'
  } = options;

  if (photos.length === 0) {
    throw new Error('Tambahkan minimal 1 foto sebelum mengunduh gambar.');
  }

  const normalizedFmt = imageFormat === 'jpg' || imageFormat === 'jpeg' ? 'jpg' : 'png';
  const mimeType = normalizedFmt === 'jpg' ? 'image/jpeg' : 'image/png';
  const baseName = sanitizeKolaseFilename(title);

  const { loadedImages, logoImages } = await loadExportAssets(photos, logoSrcs);
  const pages = paginatePhotos(photos, perPage);
  const pixelScale = dpi / 25.4;
  const offscreen = document.createElement('canvas');
  const filenames = [];

  for (let idx = 0; idx < pages.length; idx++) {
    renderKolasePageToCanvas(offscreen, {
      ...options,
      pagePhotos: pages[idx],
      loadedImages,
      logoImages,
      pageIndex: idx,
      totalPages: pages.length,
      pixelScale,
    });
    const blob = await canvasToBlob(
      offscreen,
      mimeType,
      normalizedFmt === 'jpg' ? quality : undefined
    );
    const suffix = pages.length > 1 ? `_Halaman_${idx + 1}` : '';
    const filename = `${baseName}${suffix}.${normalizedFmt}`;
    triggerBlobDownload(blob, filename);
    filenames.push(filename);

    if (pages.length > 1 && idx < pages.length - 1) {
      await new Promise((r) => setTimeout(r, 150));
    }
  }

  return { filenames, format: normalizedFmt.toUpperCase() };
}
