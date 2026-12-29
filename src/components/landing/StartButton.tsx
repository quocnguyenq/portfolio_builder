"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function StartButton({ label = "Bắt đầu làm portfolio" }: { label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/portfolios", { method: "POST" });
      if (!response.ok) throw new Error("Không tạo được bản thảo.");
      const data = (await response.json()) as { id: string; editKey: string };
      router.push(`/studio?id=${data.id}&key=${data.editKey}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không tạo được bản thảo.");
      setBusy(false);
    }
  }

  return (
    <div>
      <button className="btn" type="button" onClick={start} disabled={busy}>
        {busy ? "Đang mở studio…" : label}
      </button>
      {error ? <p className="error">{error}</p> : null}
    </div>
  );
}
