"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "../../../lib/supabase";
import {
  Users,
  ShieldCheck,
  Medal,
  Search,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  Phone,
} from "lucide-react";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [levelFilter, setLevelFilter] = useState("ALL");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchCustomers() {
      const { data, error } = await supabase
        .from("users_profile")
        .select("*")
        .order("total_lifetime_points", { ascending: false });

      if (data) setCustomers(data);
      setIsLoading(false);
    }
    fetchCustomers();
  }, []);

  const filteredCustomers = customers.filter((c) => {
    const matchSearch =
      (c.full_name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (c.phone_number || "").includes(searchTerm);
    const matchLevel = levelFilter === "ALL" || c.loyalty_level === levelFilter;
    return matchSearch && matchLevel;
  });

  const totalCustomers = customers.length;
  const verifiedKycCount = customers.filter((c) => c.is_kyc_verified).length;
  const legendCount = customers.filter(
    (c) => c.loyalty_level === "Legend",
  ).length;
  const totalPointsCirculating = customers.reduce(
    (sum, c) => sum + (c.loyalty_points || 0),
    0,
  );

  return (
    <div className="min-h-screen bg-[#F4F7FE] p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
              <span>Admin</span>
              <ChevronRight size={12} />
              <span className="text-[#D9534F]">Customer Intelligence</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">
              Monitoring Pelanggan
            </h1>
          </div>
        </div>

        {/* TOP STATS CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500">
                <Users size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Total User
                </p>
                <p className="text-2xl font-black text-gray-900">
                  {totalCustomers}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-green-500">
                <ShieldCheck size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                  KYC Verified
                </p>
                <p className="text-2xl font-black text-gray-900">
                  {verifiedKycCount}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-500">
                <Medal size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Legend Riders
                </p>
                <p className="text-2xl font-black text-gray-900">
                  {legendCount}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center text-[#D9534F]">
                <TrendingUp size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Poin Beredar
                </p>
                <p className="text-2xl font-black text-gray-900">
                  {totalPointsCirculating.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* MAIN DATA TABLE */}
        <div className="bg-white rounded-[30px] shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative w-full md:w-96">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Cari nama atau nomor WA..."
                className="pl-11 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-[#D9534F]/50 w-full transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <select
                className="px-4 py-3 bg-gray-50 border-none rounded-xl text-xs font-black uppercase tracking-wider outline-none cursor-pointer text-gray-700"
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
              >
                <option value="ALL">Semua Rank</option>
                <option value="Explorer">Explorer</option>
                <option value="Adventurer">Adventurer</option>
                <option value="Voyager">Voyager</option>
                <option value="Legend">Legend</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="p-12 text-center text-gray-400 animate-pulse font-bold">
                Memuat Data Pelanggan...
              </div>
            ) : (
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50/50">
                    <th className="px-8 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">
                      Customer ID / Name
                    </th>
                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">
                      Contact
                    </th>
                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">
                      Gamification Rank
                    </th>
                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">
                      Points Balance
                    </th>
                    <th className="px-8 py-4 text-center text-[10px] font-black uppercase text-gray-400 tracking-widest">
                      KYC Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredCustomers.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-gray-50/50 transition-colors group"
                    >
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-black text-gray-400 shrink-0">
                            {(c.full_name || "U")[0].toUpperCase()}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-sm text-gray-900 capitalize">
                              {c.full_name || "User Belum Melengkapi Profil"}
                            </span>
                            <span className="text-[10px] text-gray-400 font-mono tracking-widest uppercase">
                              ID: {c.id.substring(0, 8)}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                          <Phone size={14} className="text-gray-400" />
                          {c.phone_number || "-"}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 w-fit ${
                            c.loyalty_level === "Legend"
                              ? "bg-purple-50 text-purple-600"
                              : c.loyalty_level === "Voyager"
                                ? "bg-blue-50 text-blue-600"
                                : c.loyalty_level === "Adventurer"
                                  ? "bg-green-50 text-green-600"
                                  : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {c.loyalty_level === "Legend"
                            ? "👑"
                            : c.loyalty_level === "Voyager"
                              ? "⛵"
                              : c.loyalty_level === "Adventurer"
                                ? "⛺"
                                : "🧭"}
                          {c.loyalty_level || "Explorer"}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="font-black text-sm text-[#D9534F]">
                            {c.loyalty_points || 0}{" "}
                            <span className="text-[10px] text-gray-400 font-bold ml-1">
                              Pts Aktif
                            </span>
                          </span>
                          <span className="text-[10px] text-gray-400 font-medium">
                            Lifetime: {c.total_lifetime_points || 0}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-center">
                        {c.is_kyc_verified ? (
                          <div
                            className="inline-flex items-center justify-center p-2 bg-green-50 text-green-500 rounded-xl"
                            title="Terverifikasi"
                          >
                            <ShieldCheck size={18} />
                          </div>
                        ) : c.kyc_file_path ? (
                          <div
                            className="inline-flex items-center justify-center p-2 bg-yellow-50 text-yellow-500 rounded-xl"
                            title="Menunggu Review"
                          >
                            <AlertTriangle size={18} />
                          </div>
                        ) : (
                          <div
                            className="inline-flex items-center justify-center p-2 bg-gray-50 text-gray-300 rounded-xl"
                            title="Belum Upload"
                          >
                            <ShieldCheck size={18} />
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredCustomers.length === 0 && !isLoading && (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-12 text-center text-gray-400 text-sm font-bold"
                      >
                        Tidak ada data pelanggan yang cocok dengan pencarian.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
