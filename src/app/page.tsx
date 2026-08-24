"use client";

import { useEffect, useState } from "react";

interface UUT {
  uut_id: string;
  customer_name: string;
  equipment_name: string;
  manufacturer: string;
  serial_number: string;
  assigned_procedure: string;
  status: string;
  created_at: string;
}

type UserRole = "ADMIN" | "TEKNISI" | "MANAJER";

export default function Home() {
  // State Autentikasi Login
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ username: string; role: UserRole } | null>(null);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // State Data Dashboard
  const [queue, setQueue] = useState<UUT[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State Registrasi Alat (Admin)
  const [showForm, setShowForm] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [equipmentName, setEquipmentName] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [serialNumber, setSerialNumber] = useState("");

  // Form State Modal Kalibrasi (Teknisi)
  const [selectedUut, setSelectedUut] = useState<UUT | null>(null);
  const [standardReading, setStandardReading] = useState("");
  const [uutReading, setUutReading] = useState("");

  const fetchQueue = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/v1/lab-queue");
      const data = await res.json();
      setQueue(data.queue || []);
    } catch (err) {
      console.error("Gagal mengambil data dari server LIMS", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchQueue();
    }
  }, [isLoggedIn]);

  // Handling Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginUsername === "admin" && loginPassword === "admin123") {
      setCurrentUser({ username: "Admin Penerimaan", role: "ADMIN" });
      setIsLoggedIn(true);
      setLoginError("");
    } else if (loginUsername === "teknisi" && loginPassword === "teknisi123") {
      setCurrentUser({ username: "Teknisi Lab Kalibrasi", role: "TEKNISI" });
      setIsLoggedIn(true);
      setLoginError("");
    } else if (loginUsername === "manajer" && loginPassword === "manajer123") {
      setCurrentUser({ username: "Manajer Teknis ISO 17025", role: "MANAJER" });
      setIsLoggedIn(true);
      setLoginError("");
    } else {
      setLoginError("Username atau password salah!");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setLoginUsername("");
    setLoginPassword("");
  };

  // Submit Registrasi Alat (Admin)
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:8000/api/v1/register-uut", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          equipment_name: equipmentName,
          manufacturer: manufacturer,
          serial_number: serialNumber,
        }),
      });

      if (res.ok) {
        setCustomerName("");
        setEquipmentName("");
        setManufacturer("");
        setSerialNumber("");
        setShowForm(false);
        fetchQueue();
      }
    } catch (err) {
      alert("Gagal mendaftarkan alat baru!");
    }
  };

  // Submit Data Kalibrasi (Teknisi)
  const handleCalibrateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUut) return;

    try {
      const res = await fetch("http://localhost:8000/api/v1/calibrate/anemometer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uut_id: selectedUut.uut_id,
          standard_reading: parseFloat(standardReading),
          uut_reading: parseFloat(uutReading),
        }),
      });

      if (res.ok) {
        setSelectedUut(null);
        setStandardReading("");
        setUutReading("");
        fetchQueue();
      }
    } catch (err) {
      alert("Gagal menyimpan data kalibrasi!");
    }
  };

  // Pengesahan Sertifikat (Manajer Teknis)
  const handleApprove = async (uutId: string) => {
    try {
      const res = await fetch(`http://localhost:8000/api/v1/approve-certificate/${uutId}`, {
        method: "POST",
      });
      if (res.ok) {
        alert("Sertifikat Kalibrasi Resmi Disahkan!");
        fetchQueue();
      }
    } catch (err) {
      alert("Gagal mengesahkan sertifikat!");
    }
  };

  if (!isLoggedIn) {
    return (
      <main className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4 font-sans">
        <div className="bg-slate-800 border border-slate-700 p-8 rounded-xl max-w-md w-full shadow-2xl">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-blue-400">LIMS PT Indo Tekhnoplus</h1>
            <p className="text-xs text-slate-400 mt-1">Sistem Otomatisasi Laboratorium Kalibrasi ISO/IEC 17025</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Username</label>
              <input
                type="text"
                placeholder="Masukkan username"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                required
                className="w-full bg-slate-900 border border-slate-700 rounded p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
              <input
                type="password"
                placeholder="Masukkan password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
                className="w-full bg-slate-900 border border-slate-700 rounded p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            {loginError && (
              <p className="text-xs text-red-400 font-semibold text-center bg-red-950/50 p-2 rounded border border-red-800">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 rounded-lg transition text-sm mt-2"
            >
              Masuk
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 text-white p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="flex justify-between items-center border-b border-slate-700 pb-5 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-blue-400">LIMS PT Indo Tekhnoplus</h1>
            <p className="text-sm text-slate-400">Sistem Informasi Manajemen Laboratorium Kalibrasi ISO/IEC 17025</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-bold text-white">{currentUser?.username}</p>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                currentUser?.role === "ADMIN" ? "bg-purple-900 text-purple-300 border border-purple-700" :
                currentUser?.role === "TEKNISI" ? "bg-blue-900 text-blue-300 border border-blue-700" :
                "bg-emerald-900 text-emerald-300 border border-emerald-700"
              }`}>
                {currentUser?.role}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-900/80 hover:bg-red-800 text-red-200 border border-red-700 text-xs px-3 py-2 rounded font-semibold transition"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Action Bar */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-semibold text-lg text-slate-200">Status Alur Antrean & Pengesahan Sertifikat</h2>
          <div className="flex gap-3">
            {currentUser?.role === "ADMIN" && (
              <button
                onClick={() => setShowForm(!showForm)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-md font-medium text-sm transition"
              >
                {showForm ? "Tutup Form" : "+ Tambah Alat Baru"}
              </button>
            )}
            <button 
              onClick={fetchQueue}
              className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-4 py-2 rounded-md font-medium text-sm transition border border-slate-600"
            >
              Refresh Data
            </button>
          </div>
        </div>

        {/* Form Registrasi Khusus ADMIN */}
        {currentUser?.role === "ADMIN" && showForm && (
          <form onSubmit={handleRegister} className="bg-slate-800 p-6 rounded-lg border border-slate-700 mb-8 space-y-4">
            <h3 className="font-semibold text-lg text-emerald-400 mb-2">Form Registrasi Alat Baru (Admin Mode)</h3>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Nama Pelanggan / Perusahaan"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                className="bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                placeholder="Nama Alat (Misal: Hot-Wire Anemometer)"
                value={equipmentName}
                onChange={(e) => setEquipmentName(e.target.value)}
                required
                className="bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                placeholder="Merk / Manufacturer"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                required
                className="bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                placeholder="Nomor Seri / Serial Number"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                required
                className="bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded text-sm font-semibold transition"
            >
              Simpan ke PostgreSQL
            </button>
          </form>
        )}

        {/* Modal Kalibrasi Khusus TEKNISI */}
        {currentUser?.role === "TEKNISI" && selectedUut && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 max-w-md w-full shadow-2xl">
              <h3 className="text-lg font-bold text-blue-400 mb-1">Input Data Pengukuran (Teknisi Mode)</h3>
              <p className="text-xs text-slate-400 mb-4">
                Alat: <span className="text-white font-semibold">{selectedUut.equipment_name}</span> ({selectedUut.uut_id})
              </p>
              
              <form onSubmit={handleCalibrateSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Nilai Standar Acuan (Standard Reading)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Contoh: 5.00"
                    value={standardReading}
                    onChange={(e) => setStandardReading(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Nilai Pembacaan Alat (UUT Reading)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Contoh: 4.95"
                    value={uutReading}
                    onChange={(e) => setUutReading(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedUut(null)}
                    className="bg-slate-700 hover:bg-slate-600 text-slate-300 px-4 py-2 rounded text-xs font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded text-xs font-semibold"
                  >
                    Proses & Simpan Kalibrasi
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Tabel Antrean Alat */}
        <div className="bg-slate-800 rounded-lg shadow-lg border border-slate-700 overflow-hidden">
          <div className="p-4 border-b border-slate-700 flex justify-between items-center">
            <span className="text-sm font-medium text-slate-300">Daftar Status Alat di Laboratorium</span>
            <span className="bg-blue-900 text-blue-300 text-xs px-3 py-1 rounded-full font-bold">
              Total: {queue.length} Alat
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400">Memuat data dari database PostgreSQL...</div>
          ) : queue.length === 0 ? (
            <div className="p-8 text-center text-slate-400">Belum ada antrean alat di laboratorium.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-700/50 text-slate-400 uppercase text-xs">
                  <tr>
                    <th className="p-4">ID Alat</th>
                    <th className="p-4">Pelanggan</th>
                    <th className="p-4">Nama Alat</th>
                    <th className="p-4">Merk / No. Seri</th>
                    <th className="p-4">Prosedur</th>
                    <th className="p-4">Status ISO</th>
                    <th className="p-4 text-center">Tindakan Sesuai Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {queue.map((item) => (
                    <tr key={item.uut_id} className="hover:bg-slate-700/30 transition">
                      <td className="p-4 font-mono font-bold text-blue-400">{item.uut_id}</td>
                      <td className="p-4">{item.customer_name}</td>
                      <td className="p-4 font-medium text-white">{item.equipment_name}</td>
                      <td className="p-4">{item.manufacturer} / {item.serial_number}</td>
                      <td className="p-4">
                        <span className="bg-slate-700 text-slate-300 text-xs px-2 py-1 rounded border border-slate-600">
                          {item.assigned_procedure}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                          item.status === "APPROVED"
                            ? "bg-blue-900/80 text-blue-300 border border-blue-700"
                            : item.status === "CALIBRATED" 
                            ? "bg-emerald-900/80 text-emerald-400 border border-emerald-700" 
                            : "bg-amber-900/80 text-amber-400 border border-amber-700"
                        }`}>
                          {item.status === "APPROVED" ? "CERTIFIED" : item.status}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        {/* Tahap 1: Diterima (RECEIVED) -> Teknisi Kalibrasi */}
                        {item.status === "RECEIVED" && (
                          currentUser?.role === "TEKNISI" ? (
                            <button
                              onClick={() => setSelectedUut(item)}
                              className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-3 py-1.5 rounded font-medium transition"
                            >
                              Input Kalibrasi
                            </button>
                          ) : (
                            <span className="text-slate-500 text-xs italic">Menunggu Teknisi</span>
                          )
                        )}

                        {/* Tahap 2: Selesai Kalibrasi (CALIBRATED) -> Manajer Teknis */}
                        {item.status === "CALIBRATED" && (
                          currentUser?.role === "MANAJER" ? (
                            <button
                              onClick={() => handleApprove(item.uut_id)}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3 py-1.5 rounded font-medium transition"
                            >
                              Sahkan Sertifikat
                            </button>
                          ) : (
                            <span className="text-amber-400/80 text-xs italic">Menunggu Pengesahan Manajer</span>
                          )
                        )}

                        {/* Tahap 3: Sertifikat Disahkan (APPROVED / CERTIFIED) */}
                        {item.status === "APPROVED" && (
                          <span className="text-blue-400 text-xs font-semibold">Sertifikat Terbit ✓</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}