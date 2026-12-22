"use client";
/* eslint-disable @next/next/no-img-element -- Preserve original Rich Menu dimensions and send the authenticated image proxy request directly. */

import { useCallback, useEffect, useState } from "react";

type Menu = { richMenuId: string; name: string; chatBarText: string; size: { width: number; height: number } };
type Button = { label: string; type: "message" | "uri"; value: string };
const blank = (): Button => ({ label: "", type: "message", value: "" });
const endpoint = "/api/line/rich-menu";
const preset = (): Button[] => [
  { label: "โปรโมชั่น", type: "uri", value: "" },
  { label: "สมาชิก", type: "uri", value: "https://office.laemchabanginterautotire.com/tirepointplus/" },
  { label: "รีวิว Google", type: "uri", value: "" },
  { label: "แฟนเพจ Facebook", type: "uri", value: "" },
  { label: "แผนที่ร้าน", type: "uri", value: "" },
  { label: "ติดต่อเรา", type: "uri", value: "" },
];

export default function RichMenuManager({ canEdit }: { canEdit: boolean }) {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [defaultId, setDefaultId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [buttons, setButtons] = useState<Button[]>(preset());
  const [layout, setLayout] = useState<"strip" | "grid6">("grid6");
  const [useAttachedImage, setUseAttachedImage] = useState(true);
  const [activate, setActivate] = useState(true);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const load = useCallback(async () => {
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMenus(data.menus); setDefaultId(data.defaultId);
    } catch (e) { setError(e instanceof Error ? e.message : "โหลดข้อมูลไม่สำเร็จ"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget;
    if (useAttachedImage && layout !== "grid6") { setError("ภาพที่แนบต้องใช้ผัง 6 ช่อง"); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      const data = new FormData(form); data.set("buttons", JSON.stringify(buttons)); data.set("layout", layout);
      if (useAttachedImage) {
        const imageResponse = await fetch("/line-richmenu-lcb.jpg");
        if (!imageResponse.ok) throw new Error("โหลดภาพเมนูที่แนบไม่สำเร็จ");
        data.set("image", new File([await imageResponse.blob()], "line-richmenu-lcb.jpg", { type: "image/jpeg" }));
      }
      const response = await fetch(endpoint, { method: "POST", body: data });
      const result = await response.json(); if (!response.ok) throw new Error(result.error);
      const id = result.richMenuId;
      if (activate) {
        try {
          const activated = await fetch(endpoint, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
          if (!activated.ok) throw new Error();
          setNotice(`สร้าง อัปโหลด และตั้งเมนูหลักแล้ว (${id})`);
        } catch {
          setError(`สร้างและอัปโหลดแล้ว (${id}) แต่ตั้งเมนูหลักไม่สำเร็จหรือไม่ทราบผล กรุณารีเฟรชรายการและตรวจสอบก่อนลองตั้งเมนูหลักอีกครั้ง ไม่ต้องสร้างซ้ำ`);
        }
      } else setNotice(`สร้างเมนูและอัปโหลดภาพแล้ว (${id}) ยังไม่ได้ตั้งเป็นเมนูหลัก`);
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "สร้างเมนูไม่สำเร็จ"); } finally { setBusy(false); }
  }
  async function change(id: string, remove: boolean) {
    if (remove && !window.confirm("ลบเมนูนี้ออกจาก LINE อย่างถาวรหรือไม่?")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch(endpoint, { method: remove ? "DELETE" : "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error);
      setNotice(remove ? "ลบเมนูแล้ว" : "ตั้งเมนูหลักแล้ว"); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "ดำเนินการไม่สำเร็จ"); } finally { setBusy(false); }
  }
  function update(index: number, patch: Partial<Button>) { setButtons(buttons.map((b, i) => i === index ? { ...b, ...patch } : b)); }
  return <div className="mx-auto max-w-5xl space-y-5">
    <header><h1 className="text-xl font-semibold">LINE Rich Menu</h1><p className="mt-1 text-sm text-muted">จัดการเมนูจริงของ LINE Official Account ผ่าน Messaging API</p></header>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
    {!canEdit && <p className="rounded-xl bg-amber-50 p-4 text-sm">เฉพาะผู้ดูแลระบบเท่านั้นที่สร้าง เปลี่ยน หรือลบเมนูได้</p>}
    {canEdit && <form onSubmit={create} className="card space-y-4 p-5">
      <h2 className="font-semibold">สร้าง Rich Menu ใหม่</h2>
      <p className="text-sm text-muted">ใช้ภาพที่แนบมาและกำหนด URL จริงให้ตรงกับแต่ละช่อง ตรวจสอบทุกลิงก์ก่อนสร้าง เมนูหลักเดิมจะถูกแทนที่หากเลือกเปิดใช้งานอัตโนมัติ</p>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={useAttachedImage} onChange={e => setUseAttachedImage(e.target.checked)} /> ใช้ภาพ Rich Menu ที่แนบมา (ปรับขนาดสำหรับ LINE แล้ว)</label>
      {useAttachedImage && <div className="space-y-2"><p className="text-xs text-amber-700">ภาพนี้เป็น 6 ช่อง: โปรโมชั่น สมาชิก รีวิว Facebook แผนที่ และติดต่อ โดยข้อความนัดหมายอยู่ในช่องแผนที่เดียวกัน ไม่ใช่ปุ่มแยก</p><figure className="max-w-2xl overflow-hidden rounded-xl border border-line bg-surface"><img src="/line-richmenu-lcb.jpg" alt="ตัวอย่างภาพ Rich Menu 6 ช่องที่จะอัปโหลด" className="aspect-[2500/1686] w-full object-contain"/><figcaption className="px-3 py-2 text-xs text-muted">ภาพที่จะแนบไปกับเมนูนี้ · JPEG 2500 × 1686</figcaption></figure></div>}
      <label className="block text-sm">รูปแบบพื้นที่ปุ่ม<select className="input mt-1 w-full" value={layout} onChange={e => { const next = e.target.value as "strip" | "grid6"; setLayout(next); setButtons(next === "grid6" ? preset() : [blank()]); }}><option value="strip">แถบแนวตั้ง 1–6 ปุ่ม</option><option value="grid6">6 ช่อง (3 คอลัมน์ × 2 แถว)</option></select></label>
      {layout === "grid6" && <div className="space-y-2"><p className="text-sm text-muted">ตัวอย่างตำแหน่งปุ่มจากซ้ายไปขวา ภาพต้องจัดวางให้ตรงผังนี้ โปรดกรอก URL จริงของแต่ละช่อง รวมถึงลิงก์ Google Maps ของร้าน</p><div aria-label="ตัวอย่างผัง 6 ช่อง" className="grid grid-cols-3 overflow-hidden rounded-lg border border-line">{buttons.map((b, i) => <div key={i} className="grid min-h-20 place-items-center border border-line bg-surface p-2 text-center text-sm">{b.label || `ช่อง ${i + 1}`}</div>)}</div></div>}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm">ชื่อเมนู<input className="input mt-1 w-full" name="name" maxLength={300} required /></label>
        <label className="text-sm">ข้อความบนแถบแชท (ไม่เกิน 14 ตัวอักษร)<input className="input mt-1 w-full" name="chatBarText" maxLength={14} required /></label>
        <label className="text-sm">ขนาดภาพ<select className="input mt-1 w-full" name="size" key={layout}><option value="full">2500 × 1686</option>{layout === "strip" && <option value="half">2500 × 843</option>}</select></label>
        {!useAttachedImage && <label className="text-sm">ภาพ PNG หรือ JPEG (ไม่เกิน 1 MB)<input className="input mt-1 w-full" type="file" name="image" accept="image/png,image/jpeg" required /></label>}
      </div>
      <div className="space-y-3"><h3 className="text-sm font-semibold">ปุ่มบนภาพ</h3>{buttons.map((b, i) => <div key={i} className="grid gap-2 rounded-lg bg-surface p-3 md:grid-cols-[1fr_1fr_2fr_auto]">
        <input aria-label={`ชื่อปุ่ม ${i + 1}`} className="input" placeholder={`ชื่อปุ่ม ${i + 1}`} maxLength={20} required value={b.label} onChange={e => update(i, { label: e.target.value })} />
        <select aria-label={`ประเภทปุ่ม ${i + 1}`} className="input" value={b.type} onChange={e => update(i, { type: e.target.value as Button["type"] })}><option value="message">ส่งข้อความ</option><option value="uri">เปิดลิงก์</option></select>
        <input aria-label={`ค่าปุ่ม ${i + 1}`} className="input" placeholder={b.type === "uri" ? "https://..." : "ข้อความที่ส่งเมื่อกด"} required value={b.value} onChange={e => update(i, { value: e.target.value })} />
        <button type="button" className="text-sm text-red-700" disabled={layout === "grid6" || buttons.length === 1 || busy} onClick={() => setButtons(buttons.filter((_, n) => n !== i))}>ลบปุ่ม</button>
      </div>)}<button type="button" className="text-sm text-brand-700" disabled={layout === "grid6" || buttons.length >= 6 || busy} onClick={() => setButtons([...buttons, blank()])}>+ เพิ่มปุ่ม</button></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={activate} onChange={e => setActivate(e.target.checked)} /> ตั้งเป็นเมนูหลักทันทีหลังอัปโหลดสำเร็จ</label>
      <button className="btn-primary" disabled={busy}>{busy ? "กำลังดำเนินการ…" : "สร้างและอัปโหลดภาพ"}</button>
    </form>}
    <section className="card space-y-3 p-5"><div className="flex justify-between"><h2 className="font-semibold">เมนูบน LINE</h2><button className="text-sm text-brand-700" onClick={() => void load()}>รีเฟรช</button></div>
      {loading ? <p className="text-sm text-muted">กำลังโหลด…</p> : menus.length === 0 ? <p className="text-sm text-muted">ไม่มีรายการที่แสดง</p> : <div className="space-y-4">{menus.map(m => <article key={m.richMenuId} className="grid gap-4 border-t border-line pt-4 sm:grid-cols-[minmax(180px,280px)_1fr] sm:items-center"><div className="overflow-hidden rounded-lg border border-line bg-surface"><div className="aspect-[2500/1686]">{imageErrors[m.richMenuId] ? <div role="status" className="grid h-full place-items-center p-4 text-center text-xs text-amber-800">โหลดภาพจาก LINE ไม่สำเร็จ<br/>ตรวจ token และลองรีเฟรชรายการ</div> : <img src={`${endpoint}/${encodeURIComponent(m.richMenuId)}/image`} alt={`ภาพ Rich Menu ${m.name}`} loading="lazy" className="h-full w-full object-contain" onLoad={() => setImageErrors(current => ({ ...current, [m.richMenuId]: false }))} onError={() => setImageErrors(current => ({ ...current, [m.richMenuId]: true }))}/>}</div><p className="px-2 py-1.5 text-xs text-muted">ภาพจาก LINE · {m.size.width} × {m.size.height}</p></div><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-medium">{m.name} {m.richMenuId === defaultId && <span className="text-xs text-emerald-700">เมนูหลัก</span>}</p><p className="break-all text-xs text-muted">{m.richMenuId} · {m.size.width} × {m.size.height} · {m.chatBarText}</p></div>{canEdit && <div className="flex gap-3 text-sm"><button className="text-brand-700" disabled={busy || m.richMenuId === defaultId} onClick={() => void change(m.richMenuId, false)}>ตั้งเป็นเมนูหลัก</button><button className="text-red-700" disabled={busy} onClick={() => void change(m.richMenuId, true)}>ลบ</button></div>}</div></article>)}</div>}
    </section>
    <p className="text-xs text-muted">เมนูหลักใช้กับผู้ใช้ที่ไม่มีเมนูเฉพาะบุคคล และอาจใช้เวลาสักครู่จึงปรากฏใน LINE ตั้งค่า token เฉพาะบนเซิร์ฟเวอร์</p>
  </div>;
}
