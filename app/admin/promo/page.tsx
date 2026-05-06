"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "../../../lib/supabase";
import {
  Plus,
  Trash2,
  Calendar,
  Users,
  CircleDollarSign,
  Search,
  Settings2,
  ChevronRight,
  Info,
} from "lucide-react";

export default function AdminPromoPage() {
  const [promos, setPromos] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    code: "",
    discount_type: "fixed",
    discount_value: "",
    min_transaction: "",
    max_discount: "",
    quota: "100",
    is_active: true,
    expired_at: "",
  });

  const fetchPromos = async () => {
    const { data } = await supabase
      .from("promotions")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setPromos(data);
  };

  useEffect(() => {
    fetchPromos();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const submissionData = {
      code: formData.code.toUpperCase(),
      discount_type: formData.discount_type,
      discount_value: Number(formData.discount_value),
      min_transaction: Number(formData.min_transaction || 0),
      max_discount: formData.max_discount
        ? Number(formData.max_discount)
        : null,
      quota: Number(formData.quota),
      is_active: formData.is_active,
      expired_at: formData.expired_at
        ? new Date(formData.expired_at).toISOString()
        : null,
    };

    const { error } = await supabase
      .from("promotions")
      .insert([submissionData]);

    if (error) {
      alert("Error: " + error.message);
    } else {
      setFormData({
        code: "",
        discount_type: "fixed",
        discount_value: "",
        min_transaction: "",
        max_discount: "",
        quota: "100",
        is_active: true,
        expired_at: "",
      });
      fetchPromos();
    }
    setIsLoading(false);
  };

  const filteredPromos = promos.filter((p) =>
    p.code.toLowerCase().includes(searchTerm.toLowerCase()),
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
              <span className="text-[#D9534F]">Promotion Engine</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">
              Manajemen Promo
            </h1>
          </div>

          <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
            <div className="relative">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Cari kode..."
                className="pl-11 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#D9534F]/50 w-full md:w-72 transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-8">
          {/* SIDEBAR FORM */}
          <div className="col-span-12 lg:col-span-4">
            <div className="bg-white rounded-[30px] p-8 shadow-sm border border-gray-100 sticky top-10">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-[#D9534F] rounded-xl flex items-center justify-center text-white shadow-lg shadow-red-500/20">
                  <Plus size={20} strokeWidth={3} />
                </div>
                <div>
                  <h2 className="font-black text-gray-900 leading-none">
                    Buat Voucher
                  </h2>
                  <span className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">
                    Sesuai Skema DB
                  </span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase text-gray-500 tracking-wider">
                    Kode Promo
                  </label>
                  <input
                    className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl font-black uppercase focus:border-[#D9534F] outline-none transition-all"
                    placeholder="CONTOH: BALI2026"
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-gray-500">
                      Tipe
                    </label>
                    <select
                      className="w-full px-4 py-3.5 bg-gray-50 border-none rounded-2xl font-bold text-sm outline-none cursor-pointer"
                      value={formData.discount_type}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          discount_type: e.target.value,
                        })
                      }
                    >
                      <option value="fixed">Fixed (Rp)</option>
                      <option value="percentage">Persen (%)</option>
                      <option value="points">Poin Loyalitas (Pts)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-gray-500 text-right block">
                      Nilai (Rp/%/Pts)
                    </label>
                    <input
                      type="number"
                      className="w-full px-4 py-3.5 bg-gray-50 border-none rounded-2xl font-black text-right"
                      placeholder="0"
                      value={formData.discount_value}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          discount_value: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black uppercase text-gray-500">
                    Min. Transaksi
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xs">
                      Rp
                    </span>
                    <input
                      type="number"
                      className="w-full pl-10 pr-4 py-3.5 bg-gray-50 border-none rounded-2xl font-bold"
                      value={formData.min_transaction}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          min_transaction: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-gray-500">
                      Kuota
                    </label>
                    <input
                      type="number"
                      className="w-full px-4 py-3.5 bg-gray-50 border-none rounded-2xl font-bold"
                      value={formData.quota}
                      onChange={(e) =>
                        setFormData({ ...formData, quota: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-gray-500">
                      Expired
                    </label>
                    <input
                      type="date"
                      className="w-full px-4 py-3.5 bg-gray-50 border-none rounded-2xl font-bold text-xs"
                      value={formData.expired_at}
                      onChange={(e) =>
                        setFormData({ ...formData, expired_at: e.target.value })
                      }
                    />
                  </div>
                </div>

                <button
                  disabled={isLoading}
                  className="w-full bg-[#D9534F] hover:bg-[#C9302C] text-white py-5 rounded-[20px] font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-red-500/30 transition-all active:scale-[0.98] mt-4 disabled:opacity-50"
                >
                  {isLoading ? "Processing..." : "Aktifkan Voucher"}
                </button>
              </form>
            </div>
          </div>

          {/* MAIN DATA TABLE */}
          <div className="col-span-12 lg:col-span-8">
            <div className="bg-white rounded-[30px] shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                <h3 className="font-black text-gray-900 uppercase tracking-widest text-sm">
                  Database Promotions
                </h3>
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400">
                  <Info size={12} />
                  <span>{filteredPromos.length} Items Found</span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50">
                      <th className="px-8 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">
                        Code
                      </th>
                      <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">
                        Value
                      </th>
                      <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">
                        Usage
                      </th>
                      <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">
                        Status
                      </th>
                      <th className="px-8 py-4 text-center text-[10px] font-black uppercase text-gray-400 tracking-widest">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredPromos.map((promo) => (
                      <tr
                        key={promo.id}
                        className="hover:bg-gray-50/50 transition-colors group"
                      >
                        <td className="px-8 py-5">
                          <span className="font-black text-sm text-gray-900 group-hover:text-[#D9534F] transition-colors uppercase tracking-tight">
                            {promo.code}
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex flex-col">
                            <span className="font-bold text-sm text-gray-900">
                              {promo.discount_type === "percentage"
                                ? `${promo.discount_value}%`
                                : promo.discount_type === "points"
                                  ? `+ ${promo.discount_value.toLocaleString()} Pts`
                                  : `Rp ${promo.discount_value.toLocaleString()}`}
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium">
                              Min: Rp {promo.min_transaction?.toLocaleString()}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-sm font-bold text-gray-600">
                          {promo.quota}{" "}
                          <span className="text-[10px] text-gray-400 font-medium ml-1">
                            left
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <span
                            className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                              promo.quota > 0 && promo.is_active
                                ? "bg-green-100 text-green-600"
                                : "bg-red-100 text-red-600"
                            }`}
                          >
                            {promo.quota > 0 && promo.is_active
                              ? "Live"
                              : "End"}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-center">
                          <button
                            onClick={async () => {
                              if (confirm("Hapus promo ini secara permanen?")) {
                                await supabase
                                  .from("promotions")
                                  .delete()
                                  .eq("id", promo.id);
                                fetchPromos();
                              }
                            }}
                            className="p-2.5 bg-gray-50 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
