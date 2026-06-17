"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    const request = fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    }).then(async (res) => {
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Giriş yapılamadı.");
      return json;
    });

    toast.promise(request, {
      loading: "Giriş yapılıyor...",
      success: "Hoş geldin! Panel açılıyor.",
      error: (err: Error) => err.message,
    });

    request
      .then(() => router.refresh())
      .catch(() => {})
      .finally(() => setSubmitting(false));
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white border border-[#e5e1d8] rounded-md p-8 flex flex-col gap-6 shadow-sm"
      >
        <div className="text-center">
          <p className="font-display text-2xl">
            RandevuPro
            <span className="text-gold text-base ml-2">Yönetim</span>
          </p>
          <p className="text-sm text-coal/60 mt-2">
            Devam etmek için salon şifresini gir.
          </p>
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-widest text-coal/60">
            Şifre
          </span>
          <input
            type="password"
            required
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-[#d8d3c8] rounded-sm px-4 py-3 focus:border-gold focus:outline-none transition-colors duration-200"
            placeholder="Salon şifresi"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="bg-coal text-paper text-sm font-semibold uppercase tracking-widest px-6 py-3.5 rounded-sm hover:bg-black transition-colors duration-200 disabled:opacity-60"
        >
          {submitting ? "Giriş yapılıyor..." : "Giriş Yap"}
        </button>
      </form>
    </div>
  );
}
