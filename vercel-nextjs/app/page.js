"use client";

import { useEffect, useMemo, useState } from "react";

export default function HomePage() {
  const [payload, setPayload] = useState({ updatedAt: "-", sourceLabel: "-", rows: [] });
  const [q, setQ] = useState("");
  const [dock, setDock] = useState("");
  const [station, setStation] = useState("");
  const [trip, setTrip] = useState("");
  const [secondary, setSecondary] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [modalQr, setModalQr] = useState(null);

  async function loadData() {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/staging", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memuat data.");
      setPayload({
        updatedAt: data.updatedAt || "-",
        sourceLabel: data.sourceLabel || "-",
        rows: Array.isArray(data.rows) ? data.rows : []
      });
    } catch (err) {
      setErrorMsg(err?.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  const rows = payload.rows || [];
  const options = useMemo(() => {
    const uniq = (fn) => [...new Set(rows.map(fn).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
    );
    return {
      docks: uniq((r) => r.dock),
      stations: uniq((r) => r.station),
      trips: uniq((r) => r.stagingTrip),
      secondaries: uniq((r) => r.secondary)
    };
  }, [rows]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (dock && r.dock !== dock) return false;
      if (station && r.station !== station) return false;
      if (trip && r.stagingTrip !== trip) return false;
      if (secondary && r.secondary !== secondary) return false;
      if (!query) return true;
      return [r.sortCode, r.namaHub, r.station, r.stagingTrip, r.dock, r.secondary, r.catatan, r.obsStaging]
        .join(" ").toLowerCase().includes(query);
    });
  }, [rows, q, dock, station, trip, secondary]);

  function resetFilters() {
    setQ(""); setDock(""); setStation(""); setTrip(""); setSecondary("");
  }

  return (
    <>
      <header className="topbar">
        <div className="brand-left">
          <div className="logo-pill">SPX EXPRESS</div>
          <div className="title-group">
            <h1>Lokasi OB LM Staging</h1>
            <p>Pencarian Sort Code, Nama Hub, Station, Staging Trip, Dock &amp; Secondary</p>
          </div>
        </div>
        <div className="top-right">
          <div className="update-pill">Update: {payload.updatedAt}</div>
          <button className="btn-refresh" onClick={loadData}>&#8635; Refresh</button>
        </div>
      </header>
      <main className="container">
        <section className="filter-card">
          <div className="search-wrap">
            <span className="search-icon">&#128269;</span>
            <input className="search-input" type="text" value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Cari Nama Hub, Sort Code (mis. F-405), Station, Staging Trip, Dock, atau Secondary..." />
          </div>
          <div className="filters">
            <div className="filter-group"><label htmlFor="fDock">Filter Dock</label><select id="fDock" value={dock} onChange={(e) => setDock(e.target.value)}><option value="">Semua Dock</option>{options.docks.map((v) => <option key={v} value={v}>{v}</option>)}</select></div>
            <div className="filter-group"><label htmlFor="fStation">Filter Station</label><select id="fStation" value={station} onChange={(e) => setStation(e.target.value)}><option value="">Semua Station</option>{options.stations.map((v) => <option key={v} value={v}>{v}</option>)}</select></div>
            <div className="filter-group"><label htmlFor="fTrip">Filter Staging Trip</label><select id="fTrip" value={trip} onChange={(e) => setTrip(e.target.value)}><option value="">Semua Staging Trip</option>{options.trips.map((v) => <option key={v} value={v}>{v}</option>)}</select></div>
            <div className="filter-group"><label htmlFor="fSecondary">Filter Secondary</label><select id="fSecondary" value={secondary} onChange={(e) => setSecondary(e.target.value)}><option value="">Semua Secondary</option>{options.secondaries.map((v) => <option key={v} value={v}>{v}</option>)}</select></div>
            <button className="btn-reset" onClick={resetFilters}>Reset Filter</button>
          </div>
        </section>
        <div className="meta-row">
          <div>{loading ? "Memuat data..." : <>Menampilkan <strong>{filtered.length}</strong> dari <strong>{rows.length}</strong> data</>}</div>
          <div>Sumber: {payload.sourceLabel}</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Sort Code</th><th>Nama Hub</th><th>Station</th><th>Staging Trip</th><th>Dock</th><th>Secondary</th><th>Catatan</th><th>OBS Staging &amp; QR</th></tr>
            </thead>
            <tbody>
              {errorMsg ? (
                <tr><td colSpan={8}>Error: {errorMsg}</td></tr>
              ) : loading ? (
                <tr><td colSpan={8}>Memuat data dari Google Sheets...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8}>Tidak ada data yang sesuai dengan filter.</td></tr>
              ) : (
                filtered.map((r, idx) => (
                  <tr key={`${r.sortCode}-${r.obsStaging}-${idx}`}>
                    <td><span className="chip-code">{r.sortCode || "-"}</span></td>
                    <td><b>{r.namaHub || "-"}</b></td>
                    <td>{r.station ? <span className="chip-station">{r.station}</span> : "-"}</td>
                    <td><b>{r.stagingTrip || "-"}</b></td>
                    <td>{r.dock ? <span className="chip-dock">{r.dock}</span> : "-"}</td>
                    <td>{r.secondary ? <span className="chip-sec">{r.secondary}</span> : "-"}</td>
                    <td>{r.catatan || "-"}</td>
                    <td><div className="qr-cell">{r.qrUrl ? <img className="qr-thumb" src={r.qrUrl} alt={`QR ${r.obsStaging}`} onClick={() => setModalQr(r)} /> : <span>-</span>}<span className="obs-text">{r.obsStaging || "-"}</span></div></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
      {modalQr && (
        <div className="modal" onClick={() => setModalQr(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{modalQr.sortCode} — {modalQr.namaHub}</div>
            <img src={modalQr.qrUrl} alt={`QR ${modalQr.obsStaging}`} />
            <div style={{ fontSize: 12, color: "#4b5563" }}>OBS STAGING: {modalQr.obsStaging}</div>
            <button className="modal-close" onClick={() => setModalQr(null)}>Tutup</button>
          </div>
        </div>
      )}
    </>
  );
}
