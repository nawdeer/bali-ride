"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Save,
  ListPlus,
  Upload,
  Loader2,
} from "lucide-react";

export default function AdminPackages() {
  const [packages, setPackages] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<any>(null);
  const [featureInput, setFeatureInput] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    tag: "Nature",
    price: 0,
    description: "",
    image: "",
    features: [] as string[],
    is_available: true,
  });

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    setIsLoading(true);
    const { data } = await supabase
      .from("packages")
      .select("*")
      .order("id", { ascending: true });
    if (data) setPackages(data);
    setIsLoading(false);
  };

  // --- FUNGSI UPLOAD GAMBAR ---
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const fileExt = file.name.split(".").pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `packages/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("package-images")
      .upload(filePath, file);

    if (uploadError) {
      alert("Gagal upload gambar: " + uploadError.message);
    } else {
      const { data } = supabase.storage
        .from("package-images")
        .getPublicUrl(filePath);
      setFormData({ ...formData, image: data.publicUrl });
    }
    setIsUploading(false);
  };

  const handleOpenModal = (pkg: any = null) => {
    if (pkg) {
      setEditingPkg(pkg);
      setFormData(pkg);
    } else {
      setEditingPkg(null);
      setFormData({
        title: "",
        tag: "Eksplorasi",
        price: 0,
        description: "",
        image: "",
        features: [],
        is_available: true,
      });
    }
    setIsModalOpen(true);
  };

  const addFeature = () => {
    if (featureInput.trim()) {
      setFormData({
        ...formData,
        features: [...formData.features, featureInput.trim()],
      });
      setFeatureInput("");
    }
  };

  const removeFeature = (index: number) => {
    const newFeatures = formData.features.filter((_, i) => i !== index);
    setFormData({ ...formData, features: newFeatures });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.image) return alert("Harap unggah gambar terlebih dahulu!");

    if (editingPkg) {
      const { error } = await supabase
        .from("packages")
        .update(formData)
        .eq("id", editingPkg.id);
      if (!error) alert("Paket diperbarui!");
    } else {
      const { error } = await supabase.from("packages").insert([formData]);
      if (!error) alert("Paket ditambahkan!");
    }
    setIsModalOpen(false);
    fetchPackages();
  };

  const handleDelete = async (id: number) => {
    if (confirm("Hapus paket ini?")) {
      const { error } = await supabase.from("packages").delete().eq("id", id);
      if (!error) fetchPackages();
    }
  };

  const toggleAvailability = async (id: number, currentStatus: boolean) => {
    const { error } = await supabase
      .from("packages")
      .update({ is_available: !currentStatus })
      .eq("id", id);
    if (!error) fetchPackages();
  };

  return (
    <div className="p-8 animate-in fade-in duration-500">
      {/* HEADER TETAP SAMA */}
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-black text-gray-900">Manajemen Paket</h1>
        <button
          onClick={() => handleOpenModal()}
          className="bg-gray-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Tambah Paket
        </button>
      </div>

      {/* MODAL FORM DENGAN FITUR UPLOAD */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl p-8 my-auto shadow-2xl text-gray-900">
            <h2 className="text-2xl font-black mb-6">
              {editingPkg ? "Update Experience" : "New Experience"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* UPLOAD BOX */}
              <div className="relative h-48 w-full bg-gray-50 rounded-[2rem] border-2 border-dashed border-gray-200 overflow-hidden group">
                {formData.image ? (
                  <>
                    <img
                      src={formData.image}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                      {/* Hubungkan ke ID 'file-input-package' */}
                      <label
                        htmlFor="file-input-package"
                        className="cursor-pointer bg-white text-gray-900 px-6 py-2 rounded-xl font-black text-sm hover:scale-105 transition shadow-lg"
                      >
                        Ganti Gambar
                      </label>
                    </div>
                  </>
                ) : (
                  <label
                    htmlFor="file-input-package"
                    className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer"
                  >
                    {isUploading ? (
                      <Loader2 className="animate-spin text-red-500" />
                    ) : (
                      <Upload className="text-gray-400 mb-2" />
                    )}
                    <span className="text-xs font-bold text-gray-400">
                      Unggah Gambar Paket
                    </span>
                  </label>
                )}
              </div>

              {/* TARUH INPUT INI DI LUAR DIV DI ATAS (Tapi tetap di dalam form) */}
              <input
                id="file-input-package"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
                disabled={isUploading}
              />

              {/* INPUT LAINNYA */}
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Judul Paket"
                  required
                  className="w-full p-4 bg-gray-50 rounded-2xl outline-none"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                />
                <select
                  className="w-full p-4 bg-gray-50 rounded-2xl outline-none font-bold"
                  value={formData.tag}
                  onChange={(e) =>
                    setFormData({ ...formData, tag: e.target.value })
                  }
                >
                  <option value="Nature">Nature</option>
                  <option value="Culture">Culture</option>
                  <option value="Premium">Premium</option>
                  <option value="Relax">Relax</option>
                </select>
              </div>

              <input
                type="number"
                placeholder="Harga (Rp)"
                required
                className="w-full p-4 bg-gray-50 rounded-2xl outline-none"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: parseInt(e.target.value) })
                }
              />

              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 ml-2">
                  Fasilitas & Fitur
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="flex-1 p-4 bg-gray-50 rounded-2xl outline-none"
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    placeholder="Contoh: Helm Premium"
                  />
                  <button
                    type="button"
                    onClick={addFeature}
                    className="p-4 bg-red-50 text-red-500 rounded-2xl"
                  >
                    <ListPlus />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.features.map((f, i) => (
                    <span
                      key={i}
                      className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2"
                    >
                      {f}{" "}
                      <X
                        className="w-3 h-3 cursor-pointer text-red-500"
                        onClick={() => removeFeature(i)}
                      />
                    </span>
                  ))}
                </div>
              </div>

              <textarea
                className="w-full p-4 bg-gray-50 rounded-2xl outline-none"
                placeholder="Deskripsi..."
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="flex-1 py-4 bg-gray-900 text-white rounded-2xl font-black flex items-center justify-center gap-2"
                >
                  {isUploading ? (
                    "Uploading..."
                  ) : (
                    <>
                      <Save /> Simpan Paket
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RENDER LIST CARD TETAP SAMA */}
      <div className="grid grid-cols-1 gap-6">
        {isLoading ? (
          <div className="text-center py-20 font-bold text-gray-400">
            Loading experiences...
          </div>
        ) : (
          packages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white border border-gray-100 rounded-[2.5rem] p-6 flex flex-col md:flex-row items-center gap-6 shadow-sm"
            >
              <img
                src={pkg.image}
                className="w-40 h-40 rounded-[2rem] object-cover bg-gray-50"
              />
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="bg-[#D9534F]/10 text-[#D9534F] text-[10px] font-black uppercase px-3 py-1 rounded-full">
                    {pkg.tag}
                  </span>
                  <h3 className="font-bold text-xl text-gray-900">
                    {pkg.title}
                  </h3>
                </div>
                <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                  {pkg.description}
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {pkg.features?.map((f: string, i: number) => (
                    <span
                      key={i}
                      className="text-[10px] bg-gray-50 text-gray-500 px-2 py-1 rounded-lg border border-gray-100"
                    >
                      ✓ {f}
                    </span>
                  ))}
                </div>
                <p className="font-black text-lg text-gray-900">
                  Rp {pkg.price.toLocaleString("id-ID")}
                </p>
              </div>
              <div className="flex flex-col gap-2 shrink-0 w-full md:w-auto">
                <button
                  onClick={() => toggleAvailability(pkg.id, pkg.is_available)}
                  className={`px-6 py-3 rounded-2xl font-bold text-xs ${pkg.is_available ? "bg-green-50 text-green-600" : "bg-gray-100 text-gray-400"}`}
                >
                  {pkg.is_available ? "AKTIF" : "NON-AKTIF"}
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleOpenModal(pkg)}
                    className="flex-1 p-4 bg-gray-50 text-gray-600 rounded-2xl hover:bg-gray-100 transition flex justify-center"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(pkg.id)}
                    className="flex-1 p-4 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition flex justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
