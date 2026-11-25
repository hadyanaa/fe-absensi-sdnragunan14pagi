import React, { useEffect, useMemo, useRef, useState } from 'react';
import logoSekolah from '../../assets/logo-sekolah.jpg';
import logoDisdikDki from '../../assets/logo-disdik-dki.png';
import logoPemprovDki from '../../assets/logo-pemprov-dki.png';
import logoLimaAbad from '../../assets/logo-5-abad-jakarta.png';
import logoSudinJs2 from '../../assets/logo-sudin-js2.jpg';
import { useToast } from '../../context/ToastContext';

const MAX_LOGOS = 6;

const PRESET_LOGOS = [
  { id: 'sekolah', name: 'SDN Ragunan 14 Pagi', src: logoSekolah },
  { id: 'disdik_dki', name: 'Dinas Pendidikan DKI Jakarta', src: logoDisdikDki },
  { id: 'pemprov_dki', name: 'Pemerintah DKI Jakarta', src: logoPemprovDki },
  { id: 'lima_abad', name: '5 Abad Jakarta', src: logoLimaAbad },
  { id: 'sudin_js2', name: 'Sudin Pendidikan JS 2', src: logoSudinJs2 },
];

const PRESET_LOGO_MAP = Object.fromEntries(PRESET_LOGOS.map((item) => [item.id, item]));

const resolveLogoSrc = (logo) => {
  if (!logo) return '';
  if (logo.kind === 'preset') return PRESET_LOGO_MAP[logo.presetId]?.src || '';
  return logo.dataUrl || '';
};

const DEFAULT_SELECTED_LOGOS = [
  { id: 'preset_sekolah', kind: 'preset', presetId: 'sekolah', name: 'SDN Ragunan 14 Pagi' },
];
import {
  listKolaseHistory,
  saveKolaseProject,
  deleteKolaseProject,
} from '../../utils/kolaseDb';
import {
  DPI_OPTIONS,
  KOLASE_EFFECTS,
  KOLASE_FILTERS,
  KOLASE_FRAMES,
  KOLASE_THEMES,
  PAPER_FORMATS,
  exportKolaseToPdf,
  loadImageElement,
  paginatePhotos,
  renderKolasePageToCanvas,
} from '../../utils/kolaseRenderer';
import { btnPrimary, btnSecondary, inputBase, Spinner } from '../Modal';

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Gagal membaca file ${file.name}`));
    reader.readAsDataURL(file);
  });

const formatHistoryTime = (iso) => {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

export default function KolaseTab() {
  const notify = useToast();
  const canvasRef = useRef(null);

  // State proyek kolase aktif
  const [projectId, setProjectId] = useState(null);
  const [photos, setPhotos] = useState([]); // [{ id, name, dataUrl }]
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('SDN Ragunan 14 Pagi');
  const [date, setDate] = useState('');
  const [selectedLogos, setSelectedLogos] = useState(DEFAULT_SELECTED_LOGOS);

  const [themeId, setThemeId] = useState('sekolah');
  const [frameId, setFrameId] = useState('auto');
  const [filterId, setFilterId] = useState('normal');
  const [effects, setEffects] = useState(['divider']);

  const [format, setFormat] = useState('a4');
  const [orientation, setOrientation] = useState('portrait');
  const [perPage, setPerPage] = useState('auto');
  const [fit, setFit] = useState('crop');
  const [gap, setGap] = useState(1);
  const [margin, setMargin] = useState(1);

  const [quality, setQuality] = useState(0.75);
  const [dpi, setDpi] = useState(178);

  // UI & Preview state
  const [mobileSection, setMobileSection] = useState('atur'); // 'atur' | 'preview' | 'riwayat'
  const [pageIndex, setPageIndex] = useState(0);
  const [loadedImages, setLoadedImages] = useState({});
  const [logoImages, setLogoImages] = useState([]);
  const [exporting, setExporting] = useState(false);
  const [savingHistory, setSavingHistory] = useState(false);

  // Riwayat IndexedDB
  const [historyList, setHistoryList] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const pages = useMemo(() => paginatePhotos(photos, perPage), [photos, perPage]);
  const safePageIndex = Math.min(pageIndex, Math.max(0, pages.length - 1));

  // Muat riwayat lokal dari IndexedDB saat tab dibuka
  const refreshHistory = async () => {
    setLoadingHistory(true);
    try {
      const items = await listKolaseHistory();
      setHistoryList(items);
    } catch {
      setHistoryList([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    let active = true;
    listKolaseHistory()
      .then((items) => {
        if (active) setHistoryList(items);
      })
      .catch(() => {
        if (active) setHistoryList([]);
      })
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Muat objek Image untuk setiap foto yang belum ter-cache
  useEffect(() => {
    let active = true;
    const missing = photos.filter((p) => !loadedImages[p.id]);
    if (missing.length === 0) return undefined;

    Promise.all(
      missing.map(async (p) => {
        try {
          const img = await loadImageElement(p.dataUrl);
          return [p.id, img];
        } catch {
          return [p.id, null];
        }
      })
    ).then((entries) => {
      if (!active) return;
      setLoadedImages((prev) => {
        const next = { ...prev };
        entries.forEach(([id, img]) => {
          if (img) next[id] = img;
        });
        return next;
      });
    });

    return () => {
      active = false;
    };
  }, [photos, loadedImages]);

  // Muat seluruh logo aktif (maks. 6) sesuai urutan
  useEffect(() => {
    let active = true;
    const srcs = selectedLogos.map(resolveLogoSrc).filter(Boolean).slice(0, MAX_LOGOS);

    Promise.all(
      srcs.map((src) =>
        loadImageElement(src).catch(() => null)
      )
    ).then((imgs) => {
      if (active) setLogoImages(imgs.filter(Boolean));
    });

    return () => {
      active = false;
    };
  }, [selectedLogos]);

  // Gambar ulang Live Preview pada <canvas>
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderKolasePageToCanvas(canvas, {
      pagePhotos: pages[safePageIndex] || [],
      loadedImages,
      logoImages,
      title,
      subtitle,
      date,
      themeId,
      frameId,
      filterId,
      effects,
      format,
      orientation,
      fit,
      gap,
      margin,
      pageIndex: safePageIndex,
      totalPages: pages.length,
      pixelScale: 4,
    });
  }, [
    pages,
    safePageIndex,
    loadedImages,
    logoImages,
    title,
    subtitle,
    date,
    themeId,
    frameId,
    filterId,
    effects,
    format,
    orientation,
    fit,
    gap,
    margin,
    mobileSection,
  ]);

  const handleAddPhotos = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      notify('error', 'Pilih file gambar (JPG, PNG, atau WEBP).');
      return;
    }

    try {
      const added = await Promise.all(
        files.map(async (f, idx) => ({
          id: `foto_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
          name: f.name,
          dataUrl: await fileToDataUrl(f),
        }))
      );
      setPhotos((prev) => [...prev, ...added]);
      notify('success', `${added.length} foto ditambahkan ke kolase.`);
    } catch (err) {
      notify('error', err.message || 'Sebagian foto gagal dibaca.');
    }
  };

  const togglePresetLogo = (preset) => {
    const exists = selectedLogos.some(
      (item) => item.kind === 'preset' && item.presetId === preset.id
    );
    if (exists) {
      setSelectedLogos((prev) =>
        prev.filter((item) => !(item.kind === 'preset' && item.presetId === preset.id))
      );
      return;
    }
    if (selectedLogos.length >= MAX_LOGOS) {
      notify('error', `Maksimal ${MAX_LOGOS} logo dapat ditampilkan bersamaan.`);
      return;
    }
    setSelectedLogos((prev) => [
      ...prev,
      {
        id: `preset_${preset.id}`,
        kind: 'preset',
        presetId: preset.id,
        name: preset.name,
      },
    ]);
  };

  const handleUploadCustomLogos = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      notify('error', 'Pilih file logo berformat gambar (PNG / JPG / WEBP).');
      return;
    }
    const remainingSlots = MAX_LOGOS - selectedLogos.length;
    if (remainingSlots <= 0) {
      notify('error', `Batas maksimal ${MAX_LOGOS} logo sudah penuh. Hapus salah satu logo terlebih dahulu.`);
      return;
    }

    try {
      const filesToAdd = files.slice(0, remainingSlots);
      const added = await Promise.all(
        filesToAdd.map(async (file, idx) => ({
          id: `custom_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
          kind: 'custom',
          name: file.name.replace(/\.[^.]+$/, ''),
          dataUrl: await fileToDataUrl(file),
        }))
      );
      setSelectedLogos((prev) => [...prev, ...added]);
      if (files.length > remainingSlots) {
        notify('success', `${added.length} logo ditambahkan (maksimal ${MAX_LOGOS} logo).`);
      } else {
        notify('success', `${added.length} logo custom ditambahkan.`);
      }
    } catch {
      notify('error', 'Gagal membaca file logo.');
    }
  };

  const moveLogo = (index, direction) => {
    setSelectedLogos((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const removeLogo = (logoId) => {
    setSelectedLogos((prev) => prev.filter((item) => item.id !== logoId));
  };

  const toggleEffect = (effectId) => {
    setEffects((prev) =>
      prev.includes(effectId) ? prev.filter((e) => e !== effectId) : [...prev, effectId]
    );
  };

  const buildCurrentConfig = () => ({
    id: projectId,
    title,
    subtitle,
    date,
    selectedLogos,
    themeId,
    frameId,
    filterId,
    effects,
    format,
    orientation,
    perPage,
    fit,
    gap,
    margin,
    quality,
    dpi,
    photos,
  });

  const handleSaveToHistory = async (silent = false) => {
    if (photos.length === 0 && !title.trim()) {
      if (!silent) notify('error', 'Tambahkan minimal 1 foto atau judul sebelum menyimpan ke riwayat.');
      return null;
    }
    setSavingHistory(true);
    try {
      const saved = await saveKolaseProject(buildCurrentConfig());
      setProjectId(saved.id);
      await refreshHistory();
      if (!silent) notify('success', 'Proyek kolase disimpan ke riwayat lokal perangkat.');
      return saved;
    } catch (err) {
      if (!silent) notify('error', err.message || 'Gagal menyimpan ke riwayat lokal.');
      return null;
    } finally {
      setSavingHistory(false);
    }
  };

  const handleExportPdf = async () => {
    if (photos.length === 0) {
      notify('error', 'Tambahkan minimal 1 foto sebelum mengunduh PDF.');
      return;
    }
    setExporting(true);
    try {
      const logoSrcs = selectedLogos
        .map(resolveLogoSrc)
        .filter(Boolean)
        .slice(0, MAX_LOGOS);

      const filename = await exportKolaseToPdf({
        ...buildCurrentConfig(),
        logoSrcs,
      });

      // Simpan otomatis ke riwayat lokal saat ekspor PDF berhasil
      await handleSaveToHistory(true);
      notify('success', `PDF berhasil diunduh: ${filename}`);
    } catch (err) {
      notify('error', err.message || 'Gagal membuat file PDF.');
    } finally {
      setExporting(false);
    }
  };

  const handleLoadFromHistory = (item) => {
    setProjectId(item.id);
    setPhotos(item.photos || []);
    setTitle(item.title || '');
    setSubtitle(item.subtitle || '');
    setDate(item.date || '');

    if (Array.isArray(item.selectedLogos)) {
      setSelectedLogos(item.selectedLogos.slice(0, MAX_LOGOS));
    } else {
      // Kompatibilitas proyek riwayat versi 2-logo sebelumnya
      const legacyLogos = [];
      if (item.useSchoolLogo ?? true) {
        legacyLogos.push({
          id: 'preset_sekolah',
          kind: 'preset',
          presetId: 'sekolah',
          name: 'SDN Ragunan 14 Pagi',
        });
      }
      if (item.extraLogoDataUrl) {
        legacyLogos.push({
          id: 'custom_legacy',
          kind: 'custom',
          name: 'Logo Tambahan',
          dataUrl: item.extraLogoDataUrl,
        });
      }
      setSelectedLogos(legacyLogos);
    }

    setThemeId(item.themeId || 'sekolah');
    setFrameId(item.frameId || 'auto');
    setFilterId(item.filterId || 'normal');
    setEffects(Array.isArray(item.effects) ? item.effects : []);
    setFormat(item.format || 'a4');
    setOrientation(item.orientation || 'portrait');
    setPerPage(item.perPage || 'auto');
    setFit(item.fit || 'crop');
    setGap(item.gap ?? 1);
    setMargin(item.margin ?? 1);
    setQuality(item.quality ?? 0.75);
    setDpi(item.dpi ?? 178);
    setPageIndex(0);
    setMobileSection('preview');
    notify('success', `Proyek "${item.title || 'Tanpa Judul'}" dimuat ke editor.`);
  };

  const handleDeleteHistory = async (id) => {
    try {
      await deleteKolaseProject(id);
      if (projectId === id) setProjectId(null);
      await refreshHistory();
      notify('success', 'Riwayat lokal dihapus.');
    } catch {
      notify('error', 'Gagal menghapus riwayat lokal.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Switch Bagian Khusus Mobile / Tablet (< lg) */}
      <div
        role="tablist"
        aria-label="Navigasi editor kolase mobile"
        className="flex rounded-xl border border-blue-900/10 bg-white p-1 shadow-xs lg:hidden"
      >
        {[
          { id: 'atur', label: '1. Atur Kolase' },
          { id: 'preview', label: `2. Preview (${pages.length})` },
          { id: 'riwayat', label: `3. Riwayat (${historyList.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={mobileSection === tab.id}
            onClick={() => setMobileSection(tab.id)}
            className={`min-h-11 flex-1 rounded-lg px-2 text-xs font-bold transition-colors cursor-pointer ${
              mobileSection === tab.id
                ? 'bg-[#0a4ea0] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[410px_1fr] lg:items-start">
        {/* ============================================================
            PANEL KIRI: PENGATURAN KOLASE (6 Bagian Terstruktur)
           ============================================================ */}
        <aside
          className={`space-y-5 rounded-xl border border-blue-900/10 bg-white p-4 shadow-[0_16px_42px_rgba(8,57,115,0.08)] sm:p-5 ${
            mobileSection === 'atur' ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* 1. Foto Kegiatan */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0a4ea0]">
                1. Foto Kegiatan ({photos.length})
              </h2>
              {photos.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setPhotos([]);
                    setPageIndex(0);
                  }}
                  className="min-h-11 rounded-lg px-2.5 text-xs font-bold text-rose-700 hover:bg-rose-50 cursor-pointer"
                >
                  Hapus Semua
                </button>
              )}
            </div>

            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleAddPhotos(e.dataTransfer.files);
              }}
              className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center transition-colors hover:border-[#098fd1] hover:bg-blue-50/40"
            >
              <svg className="mb-1.5 h-6 w-6 text-[#0a4ea0]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-xs font-bold text-slate-800">
                Klik atau tarik foto ke sini
              </span>
              <span className="mt-0.5 text-[11px] text-slate-500">
                Bisa banyak foto sekaligus (JPG, PNG, WEBP)
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  handleAddPhotos(e.target.files);
                  e.target.value = '';
                }}
                className="sr-only"
              />
            </label>

            {photos.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {photos.map((p, idx) => (
                  <div
                    key={p.id}
                    className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                  >
                    <img
                      src={p.dataUrl}
                      alt={p.name || `Foto ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotos((prev) => prev.filter((item) => item.id !== p.id))}
                      aria-label={`Hapus foto ${p.name || idx + 1}`}
                      title="Hapus foto ini"
                      className="absolute top-1 right-1 flex h-7 w-7 items-center justify-center rounded-md bg-slate-900/75 text-xs font-bold text-white hover:bg-rose-600 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <hr className="border-slate-100" />

          {/* 2. Judul & Keterangan */}
          <section className="space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0a4ea0]">
              2. Judul & Keterangan
            </h2>
            <div>
              <label htmlFor="kol-title" className="mb-1 block text-xs font-semibold text-slate-700">
                Judul Kegiatan
              </label>
              <input
                id="kol-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Kegiatan Upacara & Lomba Kemerdekaan"
                className={inputBase}
              />
            </div>
            <div>
              <label htmlFor="kol-subtitle" className="mb-1 block text-xs font-semibold text-slate-700">
                Subjudul / Lokasi
              </label>
              <input
                id="kol-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Contoh: SDN Ragunan 14 Pagi, Jakarta Selatan"
                className={inputBase}
              />
            </div>
            <div>
              <label htmlFor="kol-date" className="mb-1 block text-xs font-semibold text-slate-700">
                Tanggal Kegiatan{' '}
                <span className="font-normal text-slate-500">(kosongkan jika tidak tampil)</span>
              </label>
              <input
                id="kol-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputBase}
              />
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* 3. Logo Kop Halaman (Maks. 6) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0a4ea0]">
                3. Logo Kop Halaman ({selectedLogos.length}/{MAX_LOGOS})
              </h2>
              {selectedLogos.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedLogos([])}
                  className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                >
                  Kosongkan
                </button>
              )}
            </div>

            <p className="text-xs text-slate-600">
              1–2 logo tampil di kiri &amp; kanan judul; 3–6 logo otomatis berjajar rapi di atas judul.
            </p>

            {/* Pilihan Cepat Logo Resmi */}
            <div className="space-y-1.5">
              {PRESET_LOGOS.map((preset) => {
                const active = selectedLogos.some(
                  (item) => item.kind === 'preset' && item.presetId === preset.id
                );
                const disabled = !active && selectedLogos.length >= MAX_LOGOS;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    disabled={disabled}
                    onClick={() => togglePresetLogo(preset)}
                    className={`flex min-h-11 w-full items-center gap-2.5 rounded-lg border px-3 py-1.5 text-left text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                      active
                        ? 'border-[#0a4ea0] bg-blue-50 text-[#0a4ea0] ring-1 ring-[#098fd1]'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-blue-50/40'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-black ${
                        active
                          ? 'border-[#0a4ea0] bg-[#0a4ea0] text-white'
                          : 'border-slate-300 bg-white text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                    <img
                      src={preset.src}
                      alt=""
                      className="h-7 w-9 shrink-0 rounded bg-white object-contain p-0.5 border border-slate-200"
                    />
                    <span className="min-w-0 flex-1 truncate">{preset.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Upload Logo Custom Lainnya */}
            <label
              className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-dashed px-3 text-xs font-bold transition-colors ${
                selectedLogos.length >= MAX_LOGOS
                  ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                  : 'cursor-pointer border-slate-300 bg-white text-slate-700 hover:border-[#098fd1] hover:text-[#0a4ea0]'
              }`}
            >
              <span>
                {selectedLogos.length >= MAX_LOGOS
                  ? `Batas Maksimal ${MAX_LOGOS} Logo Tercapai`
                  : '+ Upload Logo Custom (Opsional)'}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={selectedLogos.length >= MAX_LOGOS}
                onChange={(e) => {
                  const files = e.target.files;
                  e.target.value = '';
                  if (files?.length) handleUploadCustomLogos(files);
                }}
                className="sr-only"
              />
            </label>

            {/* Urutan Logo Terpilih */}
            {selectedLogos.length > 0 && (
              <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50/80 p-2.5">
                <p className="text-[11px] font-bold text-slate-700">
                  Urutan Tampil di Kop (Kiri ke Kanan):
                </p>
                <div className="space-y-1.5">
                  {selectedLogos.map((logo, idx) => (
                    <div
                      key={logo.id}
                      className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2 py-1"
                    >
                      <span className="w-4 text-center text-[11px] font-extrabold text-slate-500">
                        {idx + 1}.
                      </span>
                      <img
                        src={resolveLogoSrc(logo)}
                        alt=""
                        className="h-6 w-8 shrink-0 rounded border border-slate-200 bg-white object-contain p-0.5"
                      />
                      <span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-800">
                        {logo.name}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveLogo(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Geser ${logo.name} ke kiri`}
                          className="flex h-8 w-8 items-center justify-center rounded border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveLogo(idx, 1)}
                          disabled={idx === selectedLogos.length - 1}
                          aria-label={`Geser ${logo.name} ke kanan`}
                          className="flex h-8 w-8 items-center justify-center rounded border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => removeLogo(logo.id)}
                          aria-label={`Hapus ${logo.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded border border-rose-200 text-xs font-bold text-rose-700 hover:bg-rose-50 cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <hr className="border-slate-100" />

          {/* 4. Tema & Bingkai (8 Pilihan) */}
          <section className="space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0a4ea0]">
              4. Tema ({KOLASE_THEMES.length}) & Bingkai ({KOLASE_FRAMES.length})
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {KOLASE_THEMES.map((t) => {
                const active = themeId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    className={`flex min-h-11 items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0a4ea0] bg-blue-50 text-[#0a4ea0] ring-1 ring-[#098fd1]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded border border-slate-300"
                      style={{ backgroundColor: t.swatch }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{t.name}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <label htmlFor="kol-frame" className="mb-1 block text-xs font-semibold text-slate-700">
                Gaya Bingkai Foto
              </label>
              <select
                id="kol-frame"
                value={frameId}
                onChange={(e) => setFrameId(e.target.value)}
                className={inputBase}
              >
                {KOLASE_FRAMES.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* 5. Efek & Pengaturan Halaman */}
          <section className="space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0a4ea0]">
              5. Efek & Pengaturan Halaman
            </h2>

            <div>
              <label htmlFor="kol-filter" className="mb-1 block text-xs font-semibold text-slate-700">
                Filter Warna Foto
              </label>
              <select
                id="kol-filter"
                value={filterId}
                onChange={(e) => setFilterId(e.target.value)}
                className={inputBase}
              >
                {KOLASE_FILTERS.map((fl) => (
                  <option key={fl.id} value={fl.id}>
                    {fl.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {KOLASE_EFFECTS.map((ef) => {
                const active = effects.includes(ef.id);
                return (
                  <button
                    key={ef.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleEffect(ef.id)}
                    className={`min-h-11 rounded-lg border px-2.5 text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0a4ea0] bg-blue-50 text-[#0a4ea0]'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {ef.name}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="kol-format" className="mb-1 block text-xs font-semibold text-slate-700">
                  Ukuran Kertas
                </label>
                <select
                  id="kol-format"
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  className={inputBase}
                >
                  {Object.entries(PAPER_FORMATS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="kol-orient" className="mb-1 block text-xs font-semibold text-slate-700">
                  Orientasi
                </label>
                <select
                  id="kol-orient"
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value)}
                  disabled={format === 'square'}
                  className={inputBase}
                >
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>
              <div>
                <label htmlFor="kol-perpage" className="mb-1 block text-xs font-semibold text-slate-700">
                  Foto per Halaman
                </label>
                <select
                  id="kol-perpage"
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(e.target.value);
                    setPageIndex(0);
                  }}
                  className={inputBase}
                >
                  <option value="auto">Auto (1 halaman)</option>
                  <option value="2">2 foto / halaman</option>
                  <option value="4">4 foto / halaman</option>
                  <option value="6">6 foto / halaman</option>
                  <option value="9">9 foto / halaman</option>
                  <option value="12">12 foto / halaman</option>
                  <option value="16">16 foto / halaman</option>
                </select>
              </div>
              <div>
                <label htmlFor="kol-fit" className="mb-1 block text-xs font-semibold text-slate-700">
                  Mode Foto
                </label>
                <select
                  id="kol-fit"
                  value={fit}
                  onChange={(e) => setFit(e.target.value)}
                  className={inputBase}
                >
                  <option value="crop">Penuhi bingkai (Crop)</option>
                  <option value="letterbox">Utuh (Letterbox)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="kol-gap" className="mb-1 flex justify-between text-xs font-semibold text-slate-700">
                  <span>Jarak Foto</span>
                  <span className="font-mono">{gap.toFixed(1)}x</span>
                </label>
                <input
                  id="kol-gap"
                  type="range"
                  min="0"
                  max="2.5"
                  step="0.1"
                  value={gap}
                  onChange={(e) => setGap(Number(e.target.value))}
                  className="w-full accent-[#0a4ea0]"
                />
              </div>
              <div>
                <label htmlFor="kol-margin" className="mb-1 flex justify-between text-xs font-semibold text-slate-700">
                  <span>Margin</span>
                  <span className="font-mono">{margin.toFixed(1)}x</span>
                </label>
                <input
                  id="kol-margin"
                  type="range"
                  min="0.3"
                  max="2"
                  step="0.1"
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value))}
                  className="w-full accent-[#0a4ea0]"
                />
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* 6. Kompresi & Ekspor PDF */}
          <section className="space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0a4ea0]">
              6. Kompresi & Ekspor PDF
            </h2>

            <div>
              <label htmlFor="kol-quality" className="mb-1 flex justify-between text-xs font-semibold text-slate-700">
                <span>Kualitas Gambar</span>
                <span className="font-mono font-bold">{Math.round(quality * 100)}%</span>
              </label>
              <input
                id="kol-quality"
                type="range"
                min="0.4"
                max="0.95"
                step="0.05"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-[#0a4ea0]"
              />
            </div>

            <div>
              <label htmlFor="kol-dpi" className="mb-1 block text-xs font-semibold text-slate-700">
                Resolusi Render PDF
              </label>
              <select
                id="kol-dpi"
                value={dpi}
                onChange={(e) => setDpi(Number(e.target.value))}
                className={inputBase}
              >
                {DPI_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={handleExportPdf}
                disabled={exporting || photos.length === 0}
                className={`${btnPrimary} w-full py-3`}
              >
                {exporting && <Spinner />}
                <span>{exporting ? 'Membuat PDF...' : 'Unduh PDF'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSaveToHistory(false)}
                disabled={savingHistory || (photos.length === 0 && !title.trim())}
                className={`${btnSecondary} w-full`}
              >
                {savingHistory ? 'Menyimpan...' : 'Simpan ke Riwayat Lokal'}
              </button>
            </div>
          </section>
        </aside>

        {/* ============================================================
            PANEL KANAN: LIVE PREVIEW & RIWAYAT LOKAL (IndexedDB)
           ============================================================ */}
        <div className="space-y-5">
          {/* Live Preview Canvas */}
          <section
            aria-label="Preview Dokumen Kolase"
            className={`rounded-xl border border-blue-900/10 bg-white p-4 shadow-[0_16px_42px_rgba(8,57,115,0.08)] sm:p-6 ${
              mobileSection === 'preview' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                  Live Preview Dokumen
                </h2>
                <p className="text-xs text-slate-600">
                  Tampilan di bawah sama persis dengan hasil PDF yang diunduh.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                  disabled={safePageIndex <= 0}
                  aria-label="Halaman sebelumnya"
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  ‹
                </button>
                <span className="min-w-14 text-center text-xs font-bold tabular-nums text-slate-800">
                  {safePageIndex + 1} / {pages.length}
                </span>
                <button
                  type="button"
                  onClick={() => setPageIndex((p) => Math.min(pages.length - 1, p + 1))}
                  disabled={safePageIndex >= pages.length - 1}
                  aria-label="Halaman berikutnya"
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  ›
                </button>
              </div>
            </div>

            <div className="flex justify-center overflow-auto rounded-xl border border-slate-200 bg-slate-100 p-4 sm:p-6">
              <canvas
                ref={canvasRef}
                className="max-h-[72vh] w-auto max-w-full rounded bg-white shadow-md"
              />
            </div>
          </section>

          {/* Riwayat Lokal (IndexedDB) */}
          <section
            aria-labelledby="judul-riwayat-kolase"
            className={`rounded-xl border border-blue-900/10 bg-white p-4 shadow-[0_16px_42px_rgba(8,57,115,0.08)] sm:p-6 ${
              mobileSection === 'riwayat' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 id="judul-riwayat-kolase" className="text-sm font-bold text-slate-900 sm:text-base">
                  Riwayat Kolase Lokal (Perangkat Ini)
                </h2>
                <p className="text-xs text-slate-600">
                  Tersimpan di browser perangkat Anda (IndexedDB), tidak memakan penyimpanan server sekolah.
                </p>
              </div>
              <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#0a4ea0]">
                {historyList.length} tersimpan
              </span>
            </div>

            {loadingHistory ? (
              <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-600">
                <Spinner className="h-4 w-4 text-[#0a4ea0]" />
                <span>Memuat riwayat lokal...</span>
              </div>
            ) : historyList.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-8 text-center">
                <p className="text-sm font-bold text-slate-800">Belum ada riwayat tersimpan</p>
                <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">
                  Saat Anda menekan Unduh PDF atau Simpan ke Riwayat Lokal, proyek kolase otomatis tersimpan di perangkat ini agar mudah diedit atau diunduh ulang.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {historyList.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 hover:border-slate-300"
                  >
                    <div className="flex items-start gap-3">
                      {item.photos?.[0]?.dataUrl ? (
                        <img
                          src={item.photos[0].dataUrl}
                          alt=""
                          className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-xs font-bold text-slate-500">
                          PDF
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-900">
                          {item.title || 'Kolase Tanpa Judul'}
                        </h3>
                        <p className="truncate text-xs text-slate-600">
                          {(item.photos || []).length} foto · {formatHistoryTime(item.updatedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-2.5">
                      <button
                        type="button"
                        onClick={() => handleLoadFromHistory(item)}
                        className="inline-flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50 px-3 text-xs font-bold text-[#0a4ea0] hover:bg-blue-100 cursor-pointer"
                      >
                        Muat ke Editor
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteHistory(item.id)}
                        className="inline-flex min-h-11 items-center rounded-lg px-3 text-xs font-bold text-rose-700 hover:bg-rose-50 cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
