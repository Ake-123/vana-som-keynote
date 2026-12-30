# BIM Keynote v10.2 — Material & Specification Manager (Portable Folder Edition)

แอปพลิเคชันจัดการรหัสวัสดุก่อสร้างและสเปกมาตรฐาน **VANA SOM BIM Keynote** ทั้ง 8 สาขา (`GN`, `AR`, `ST`, `EE`, `PL`, `ME`, `LA`, `ID`) รองรับการทำงานแบบออนไลน์ซิงก์สดกับ Google Sheets และแบบออฟไลน์ (PWA)

- **Live Web App:** https://ake-123.github.io/vana-som-keynote/
- **คู่มือสำหรับ AI Agent (Handoff Spec):** อ่านรายละเอียดทั้งหมดใน [`AGENTS.md`](./AGENTS.md) และ [`00_GEMINI_AGENT_PROMPT_AND_SPEC.md`](./00_GEMINI_AGENT_PROMPT_AND_SPEC.md)

## จุดเด่นเวอร์ชัน 10.2
- **Portable Folder Architecture:** แยกข้อมูลออกเป็น `./data/GN.json` – `./data/ID.json` + `./data/manifest.json` และ `./config/` ก๊อปปี้ทั้งโฟลเดอร์ย้ายเซิร์ฟเวอร์หรือย้ายค่ายได้ทันที
- **Unified 3-Mode Bilingual UI (`ไทย+EN` / `English` / `ภาษาไทย`):** แปลครบทุกเมนูและทุกป๊อปอัปเป็นแนวเดียวกัน พร้อมแสดงชื่อวัสดุไทย-อังกฤษเด่นเท่ากัน
- **Compact Mobile UI:** ย่อปุ่มตัวเลือกสาขา (`AR`, `ST`, `PL`, `ME`...) บนมือถือให้กะทัดรัด ไม่รกตา
- **In-Popup Editor + 2 Store Choices & Quick Contacts:** แก้ไขข้อมูลในป๊อปอัปได้ทันที แยกลิงก์ร้านค้าเปรียบเทียบเป็น **ช้อยส์ 1** และ **ช้อยส์ 2** พร้อมใส่ชื่อและเบอร์โทรผู้ติดต่อได้ทั้ง 2 ช่อง (กดก๊อปเบอร์หรือกดโทรออกได้ทันที)
- **Flexible Category Guard:** เปลี่ยนรหัสหมวดย่อย จัดลำดับหมวด หรือเปลี่ยนเลขกลุ่ม Series (`01–99`) ได้โดยรายการวัสดุลูกย้ายตามอัตโนมัติไม่หลุด
