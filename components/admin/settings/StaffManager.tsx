"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface StaffRow {
  id: number;
  name: string;
  specialty: string;
}

const inputCls =
  "border border-[#d8d3c8] rounded-sm px-3 py-2 text-sm bg-white focus:border-gold focus:outline-none";

async function send(url: string, method: string, body: unknown) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "İşlem tamamlanamadı.");
  return json;
}

function EditRow({ member }: { member: StaffRow }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(member.name);
  const [specialty, setSpecialty] = useState(member.specialty);

  function save() {
    setBusy(true);
    const p = send(`/api/admin/staff/${member.id}`, "PATCH", { name, specialty });
    toast.promise(p, {
      loading: "Kaydediliyor...",
      success: "Çalışan bilgisi güncellendi.",
      error: (e: Error) => e.message,
    });
    p.then(() => router.refresh()).catch(() => {}).finally(() => setBusy(false));
  }

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <input
        value={name} onChange={(e) => setName(e.target.value)}
        className={`${inputCls} flex-1 min-w-36`}
      />
      <input
        value={specialty} onChange={(e) => setSpecialty(e.target.value)}
        className={`${inputCls} flex-1 min-w-36`} title="Uzmanlık"
      />
      <button
        type="button" disabled={busy} onClick={save}
        className="text-sm border border-[#d8d3c8] px-4 py-2 rounded-sm hover:border-gold hover:text-gold transition-colors duration-150 disabled:opacity-50"
      >
        Kaydet
      </button>
    </div>
  );
}

// Calisan ekle/duzenle (ad, uzmanlik). Yeni calisana standart mesai otomatik
// tanimlanir; asagidaki mesai blogundan gun gun degistirilebilir.
export default function StaffManager({ staff }: { staff: StaffRow[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("");

  function add() {
    setBusy(true);
    const p = send("/api/admin/staff", "POST", { name, specialty }).then((j) => {
      setName("");
      setSpecialty("");
      return j;
    });
    toast.promise(p, {
      loading: "Ekleniyor...",
      success: "Yeni çalışan eklendi (standart mesaiyle).",
      error: (e: Error) => e.message,
    });
    p.then(() => router.refresh()).catch(() => {}).finally(() => setBusy(false));
  }

  return (
    <section className="bg-white border border-[#e5e1d8] rounded-md p-6">
      <h2 className="font-display text-xl mb-1">Çalışanlar</h2>
      <p className="text-sm text-coal/60 mb-4">Ad · uzmanlık</p>

      <div className="flex flex-col gap-2">
        {staff.map((s) => (
          <EditRow key={s.id} member={s} />
        ))}
      </div>

      <div className="border-t border-[#eee9df] mt-5 pt-5">
        <p className="text-xs uppercase tracking-widest text-coal/50 mb-3">
          Yeni Çalışan Ekle
        </p>
        <div className="flex flex-wrap gap-2 items-center">
          <input
            placeholder="Ad Soyad" value={name}
            onChange={(e) => setName(e.target.value)}
            className={`${inputCls} flex-1 min-w-36`}
          />
          <input
            placeholder="Uzmanlık" value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            className={`${inputCls} flex-1 min-w-36`}
          />
          <button
            type="button" disabled={busy} onClick={add}
            className="bg-coal text-paper text-sm font-semibold px-4 py-2 rounded-sm hover:bg-black transition-colors duration-150 disabled:opacity-50"
          >
            Ekle
          </button>
        </div>
      </div>
    </section>
  );
}
