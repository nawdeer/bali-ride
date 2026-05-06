"use client";

import React, { useState } from "react";

interface RedeemModalProps {
  currentPoints: number;
  onRedeem: (points: number) => void;
  onClose: () => void;
}

const RedeemModal = ({
  currentPoints,
  onRedeem,
  onClose,
}: RedeemModalProps) => {
  const [pointsToRedeem, setPointsToRedeem] = useState(0);

  // Konversi: 1 Poin = Rp100 (Bisa disesuaikan nanti)
  const exchangeRate = 100;
  const discountAmount = pointsToRedeem * exchangeRate;

  const handleConfirmRedeem = () => {
    if (pointsToRedeem > 0 && pointsToRedeem <= currentPoints) {
      onRedeem(pointsToRedeem);
    }
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-[#121212] w-full max-w-md rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-2xl animate-in zoom-in-95 duration-300">
        {/* Header Visual */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 dark:bg-orange-500/10 text-orange-500 rounded-2xl text-3xl mb-4 shadow-inner">
            🪙
          </div>
          <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tighter">
            Tukarkan Poin
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">
            Gunakan poin Anda untuk diskon langsung.
          </p>
        </div>

        {/* Status Poin Saat Ini */}
        <div className="bg-gray-50 dark:bg-white/5 rounded-3xl p-6 mb-8 border border-gray-100 dark:border-gray-800 text-center transition-colors">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
            Saldo Poin Anda
          </p>
          <p className="text-3xl font-black text-[#D9534F]">
            {currentPoints.toLocaleString()}{" "}
            <span className="text-sm font-medium text-gray-400 uppercase">
              Pts
            </span>
          </p>
        </div>

        {/* Slider Kontrol Penukaran */}
        <div className="space-y-6 mb-8 px-2">
          <div className="flex justify-between items-end">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              Jumlah Yang Ditukar
            </label>
            <p className="text-xl font-black text-gray-900 dark:text-white">
              {pointsToRedeem.toLocaleString()} Pts
            </p>
          </div>
          <input
            type="range"
            min="0"
            max={currentPoints}
            step="10"
            value={pointsToRedeem}
            onChange={(e) => setPointsToRedeem(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-[#D9534F] transition-all"
          />
          <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-tighter">
            <span>0 Pts</span>
            <span>{currentPoints.toLocaleString()} Pts</span>
          </div>
        </div>

        {/* Estimasi Potongan Harga */}
        <div className="flex items-center justify-between p-5 bg-green-50 dark:bg-green-500/10 border-2 border-green-100 dark:border-green-500/20 rounded-2xl mb-8 transition-colors">
          <span className="text-sm font-bold text-green-800 dark:text-green-400">
            Potongan Harga:
          </span>
          <span className="text-xl font-black text-green-600 dark:text-green-400">
            - Rp {discountAmount.toLocaleString()}
          </span>
        </div>

        {/* Tombol Aksi */}
        <div className="flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 py-4 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-2xl font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-all text-sm"
          >
            Batal
          </button>
          <button
            disabled={pointsToRedeem === 0}
            onClick={handleConfirmRedeem}
            className="flex-1 py-4 bg-[#D9534F] text-white rounded-2xl font-black hover:shadow-lg hover:shadow-red-950/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm uppercase tracking-tight"
          >
            Konfirmasi Tukar
          </button>
        </div>
      </div>
    </div>
  );
};

export default RedeemModal;
