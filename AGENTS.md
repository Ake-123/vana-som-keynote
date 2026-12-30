# VANA SOM — BIM Keynote & Material System (คู่มือสถาปัตยกรรมระบบและคำสั่งมาตรฐานสำหรับ AI Agent — v10.2)

เอกสารนี้คือ **คู่มือสถาปัตยกรรมระบบและคำสั่งส่งต่องานมาตรฐาน (AI Agent Handoff Spec & System Manual v10.2)** สำหรับให้ **AI Agent ทุกตัว (Gemini / Claude / GPT / Cursor / Antigravity)** อ่านก่อนทำงานต่อในโปรเจกต์ `BIM Keynote` เพื่อให้สามารถรันงานต่อ เพิ่ม/แก้ไขวัสดุ ปรับหมวดหมู่ หรือย้ายเซิร์ฟเวอร์ได้ทันทีโดยข้อมูลไม่เพี้ยน ไม่ทำสูตรพัง และไม่มีข้อความเมนูภาษาหลุด

---

## 1. ภาพรวมระบบและลิงก์สำคัญ (Live Production Architecture)

- **เจ้าของโครงการ:** คุณเอก (Ek) — สื่อสารภาษาไทย กระชับ แม่นยำ **ห้ามลบหรือย้ายไฟล์โดยไม่ขออนุญาตคุณเอกก่อนเด็ดขาด**
- **ลิงก์เว็บแอปใช้งานจริง (PWA + Offline Ready v10.2):** `https://ake-123.github.io/vana-som-keynote/`
- **GitHub Repository:** `https://github.com/Ake-123/vana-som-keynote` (branch `main`)
- **โฟลเดอร์ Google Drive หลัก (`BIM Keynote`):** `1926UiVt7rVO0bFfCPd7BPahl8PjfMYJA`
- **ไฟล์ศูนย์กลาง (`MASTER_BIM_Keynote_Hub`):** `1rlOF9-HIFEOsaRWLskjm0fMUJqBBPC9X_hO53sZgfd4` (แท็บ `Source_Links`, `Revit_Keynote_Export`, และทะเบียนสิทธิ์ `Users_Access`)
- **ไฟล์คู่มือหลักใน Google Drive:** `00_GEMINI_AGENT_PROMPT_AND_SPEC.md` (`15527WvuOA5IGf7PL-jB5nssSanzW1Eps`) และ Google Doc (`1gRLklsrQutinvGsh7BPvcqD2Thc9uuMCsNfG6lx-i1g`)
- **ไฟล์สำรองหน้าเว็บใน Google Drive (`index.html`):** `1cnrivAf-P-VhMF-TxHN9NEOayHrFJqYo`
- **ข้อควรระวังเรื่อง Google Advanced Protection:** บัญชีหลักเปิดใช้ Google Advanced Protection Program จึงออกแบบให้เว็บแอปโหลดข้อมูลจาก **Portable JSON Shards (`./data/*.json`)** คู่กับการดึงสดตรงจากแท็บ `Keynote_Export` ของทั้ง 8 ชีตผ่าน Google GViz CSV Endpoint (`https://docs.google.com/spreadsheets/d/<SHEET_ID>/gviz/tq?tqx=out:csv&sheet=Keynote_Export`) พร้อมรองรับการแก้ไขตรงในหน้าป๊อปอัปของแอปทันที (และมีตัวเลือกเสริม Write-Back API ใน `scripts/google_sheets_sync_v10.gs`)

---

## 2. สถาปัตยกรรมแบบ Portable Folder (ป้องกันไฟล์และชีทบวม + ย้ายเซิร์ฟเวอร์ได้ทันที)

ตั้งแต่ **v10.0+** ระบบถูกแยกออกจากไฟล์เดี่ยวขนาดใหญ่มาเป็นโครงสร้างโฟลเดอร์แบบพกพา (**Portable Folder**) สามารถก๊อปปี้ทั้งโฟลเดอร์ `vana-som-keynote/` ไปวางบนเซิร์ฟเวอร์ใดก็ได้ (GitHub Pages, Cloudflare Pages, Vercel, Netlify, NAS องค์กร หรือ Local HTTP Server) โดยไม่ต้องแก้พาธใดๆ:

```text
vana-som-keynote/
├── index.html                        # หน้าเว็บแอปหลัก (SPA + Compact Mobile UI + Unified I18N)
├── sw.js                             # Service Worker แคชออฟไลน์ครบทุก Shard (bim-keynote-v10.2)
├── AGENTS.md                         # คู่มือคำสั่งสำหรับ AI Agent (ไฟล์เดียวกันกับคู่มือนี้)
├── 00_GEMINI_AGENT_PROMPT_AND_SPEC.md# คู่มือฉบับเต็มสำหรับซิงก์เก็บใน Google Drive & GitHub
├── README.md                         # สรุปโครงสร้างโปรเจกต์และการติดตั้ง/ย้ายค่าย
├── config/
│   ├── app-config.json               # ตั้งค่าระบบ, ลิงก์ Master Sheet และข้อมูล 8 สาขาหลัก
│   └── i18n.json                     # พจนานุกรมเมนู 3 โหมดภาษา (bi = ไทย+EN, en = English, th = ไทย)
├── data/
│   ├── manifest.json                 # สารบัญไฟล์ข้อมูลทั้ง 8 สาขา + จำนวนรายการล่าสุด
│   ├── GN.json                       # สาขา 1: งานกลางและกฎหมาย (General & Regulations)
│   ├── AR.json                       # สาขา 2: งานสถาปัตยกรรม (Architectural)
│   ├── ST.json                       # สาขา 3: งานวิศวกรรมโครงสร้าง (Structural)
│   ├── EE.json                       # สาขา 4: งานระบบไฟฟ้าและสื่อสาร (Electrical)
│   ├── PL.json                       # สาขา 5: งานสุขาภิบาลและดับเพลิง (Plumbing & Fire)
│   ├── ME.json                       # สาขา 6: งานเครื่องกลและปรับอากาศ (Mechanical & HVAC)
│   ├── LA.json                       # สาขา 7: งานภูมิสถาปัตย์และสระว่ายน้ำ (Landscape & Pool)
│   └── ID.json                       # สาขา 8: งานตกแต่งภายในและเฟอร์นิเจอร์ (Interior & FF&E)
└── scripts/
    └── google_sheets_sync_v10.gs     # สคริปต์ผูกสูตร Dynamic VSTACK ไม่ให้หลุด + Write-Back Endpoint
```

> **การขยายขนาดในอนาคต (Sharding Expansion):** หากสาขาใด (เช่น `AR`) มีรายการวัสดุเพิ่มขึ้นหลายพันรายการ สามารถซอยไฟล์ย่อยเพิ่มเป็น `./data/AR_Finish.json`, `./data/AR_Opening.json` แล้วเพิ่มรายการใน `shards` ของ `./data/manifest.json` ได้ทันที แอปจะโหลดรวมให้อัตโนมัติโดยไม่ต้องรื้อโค้ด `index.html`

---

## 3. มาตรฐานโครงสร้างรหัส Keynote ระบบขีดกลาง (`DD-SS-GG-II` และ `DD-SSZ-GG-II`)

ทุกรหัสในระบบปัจจุบันเปลี่ยนจากตัวคั่นจุด (`.`) มาใช้ **ขีดกลาง (`-`)** ทั้งหมด 100% (แต่ฟังก์ชัน `parseDotCode()` ในแอปรองรับการแปลง `.` เป็น `-` อัตโนมัติเพื่อความยืดหยุ่น):

1. **หมวดที่ไม่แยกโซน (33 หมวดย่อย):** รูปแบบ **`DD-SS-GG-II`** (ไม่มีเลขโซน `0` ต่อท้ายหมวดย่อย)
   - หัวหมวดย่อย: `GN-RG`, `AR-DR`, `ST-FD`, `LA-WP`
   - หัวหมวดใหญ่ (Root): `GN-RG-00-00`
   - หัวข้อย่อย (Series Header): `GN-RG-01-00` ถึง `GN-RG-99-00`
   - รายการวัสดุ (Material Item): `GN-RG-01-01`, `AR-DR-01-02`
2. **หมวดที่แยกโซนพื้นที่ (8 หมวดย่อย):** รูปแบบ **`DD-SSZ-GG-II`**
   - ได้แก่:
     - `AR-FL` (พื้น: โซน `1, 2, 3, 4`)
     - `AR-WL` (ผนัง: โซน `1, 2, 3, 4`)
     - `AR-CL` (ฝ้าเพดาน: โซน `1, 2, 3, 4`)
     - `AR-WP` (กันซึม/ฉนวน: โซน `1, 2, 3, 4`)
     - `EE-PW` (เต้ารับ/ไฟฟ้ากำลัง: โซน `1, 2, 3, 4`)
     - `EE-LT` (แสงสว่าง: โซน `1, 2, 3, 4`)
     - `ID-BI` (บิลท์อินตกแต่งภายใน: โซน `1, 2, 3`)
     - `ID-FF` (เฟอร์นิเจอร์ลอยตัว: โซน `1, 3`)
   - ความหมายเลขโซน `Z`:
     - `1` = โซน 1: ภายในอาคาร (`Zone 1: Interior`)
     - `2` = โซน 2: ห้องน้ำ / พื้นที่เปียก (`Zone 2: Bathroom / Wet Area`)
     - `3` = โซน 3: ภายนอกตัวอาคาร (`Zone 3: Exterior / Building Envelope`)
     - `4` = โซน 4: ใต้ดิน / ใต้น้ำ / ในน้ำ (`Zone 4: Underground / Underwater / Submerged`)
   - ตัวอย่างรหัสมีโซน: `AR-FL1-00-00` (Root), `AR-FL1-01-00` (Series), `AR-FL1-01-01` (Item), `AR-CL1-46-01` (รองรับเลข Series ช่วง `01–99`)

---

## 4. รายชื่อไฟล์ Google Sheets ทั้ง 8 สาขา (Spreadsheet IDs)

| ลำดับ | สาขา | ชื่อไฟล์ Google Sheets | Spreadsheet ID | หมวดย่อยภายในไฟล์ (รวม 41 หมวด · 675 Series · 812 Items) |
| :---: | :---: | :--- | :--- | :--- |
| 1 | **GN** | `GN_General_Keynote` | `1sLXVLnTpQU_bnqM9bLT7QvalmoXxUgkJ3fzYHw5H--Y` | `GN-RG`, `GN-AD`, `GN-AN` |
| 2 | **AR** | `AR_Architectural_Keynote` | `1v_4eOAjRBiMBJM-1Nf8N64hEagPpmmyDnYvAK5uzXt8` | `AR-FL` (Z1–4), `AR-WL` (Z1–4), `AR-CL` (Z1–4), `AR-RF`, `AR-DR`, `AR-WN`, `AR-ST`, `AR-CB`, `AR-PT`, `AR-WP` (Z1–4) |
| 3 | **ST** | `ST_Structural_Keynote` | `1yPrUaFMrQ74qkgf8bk9JX-hsBUk70Wt73pY7TE8DMm0` | `ST-FD`, `ST-CO`, `ST-BM`, `ST-SL`, `ST-RB`, `ST-ST`, `ST-SW` |
| 4 | **EE** | `EE_Electrical_Keynote` | `1o6X8bnFKjlvrlzhV_V63j4ZVRSkCnQnMgsIzZ1tDSVY` | `EE-DB`, `EE-PW` (Z1–4), `EE-LT` (Z1–4), `EE-CM`, `EE-FA` |
| 5 | **PL** | `PL_Plumbing_Fire_Keynote` | `13tYHSYJReDJwAdPbxYAgHbJv23kk4KLMr60dC52lGaI` | `PL-WS`, `PL-DW`, `PL-FX`, `PL-FP` |
| 6 | **ME** | `ME_Mechanical_HVAC_Keynote` | `1qQI0ZYLJ_DMpI_DNHWRi84ZxCP1bg5HklCioIiuiSZo` | `ME-AC`, `ME-VT`, `ME-EQ` |
| 7 | **LA** | `LA_Landscape_Pool_Keynote` | `1bZWXBuCmV4XkxLHW5ohCh1RfdyMmffL_m9qOv9l2vB0` | `LA-GR`, `LA-HS`, `LA-SS`, `LA-WP` |
| 8 | **ID** | `ID_Interior_Keynote` | `16z9FyXYCDS4IBHWziO1ksFxWKu52lYZ8Pw4Ajw8oDVE` | `ID-WF`, `ID-BI` (Z1–3), `ID-FF` (Z1,3), `ID-CT`, `ID-DC` |

---

## 5. ฟีเจอร์หลักของเว็บแอป v10.2 (ที่ AI ตัวถัดไปต้องรักษาให้คงเส้นคงวา)

1. **Compact Mobile UI & ปุ่มเลือกสาขาย่อ (`AR, ST, PL, ME...`):**
   - บนมือถือ (`< 768px`) ปุ่มแท็บสาขาแสดงเฉพาะรหัสสั้นคู่กับตัวเลข (`ทั้งหมด 812`, `GN 52`, `AR 214`, `ST 152`...) ไม่ให้รกตา ส่วนจอคอมแสดงชื่อย่อกำกับ
   - แยกแถบแท็บสาขาเป็นคนละแถวกับแถบปุ่มควบคุม (`พับ/หมวด/ขยาย/ภาษา/มุมมอง`) เพื่อไม่ให้ชนหรือทับซ้อนกันเด็ดขาด
   - CSS `.line-1`, `.line-2` ใช้ `line-height: 1.55` ป้องกันสระภาษาไทยลอยหรือโดนตัด และจัด `.tree-dot` ให้อยู่กึ่งกลางแนวหัวข้อ
2. **ระบบเมนู 3 โหมดภาษาแบบไร้คำหลุด (`bi` = ไทย+EN, `en` = English, `th` = ภาษาไทย):**
   - ใช้พจนานุกรม `I18N` และ attribute `data-i18n` / `data-i18n-ph` ครอบคลุมทั้งหน้าหลัก, ตัวกรอง, ตาราง และ **ป๊อปอัปทั้ง 7 หน้า** ให้เป็นแนวเดียวกัน 100% (เมื่อเลือก `English` ต้องไม่มีป้ายเมนูภาษาไทยหลุด)
   - ชื่อวัสดุและหัวข้อ Series ในโหมด `ไทย+EN` แสดงทั้งภาษาไทยและภาษาอังกฤษด้วยขนาดและน้ำหนักฟอนต์เด่นเท่าเทียมกัน (`font-semibold` ทั้งคู่)
3. **หน้า Popup กะทัดรัด + ลิงก์ร้านค้า 2 ช้อยส์ + เบอร์โทรติดต่อทั้ง 2 ช่อง + แก้ไขในป๊อปอัปทันที:**
   - **กล่องซ้าย:** `🏷️ เว็บสินค้า/สเปก (linksProduct)`, `📄 เอกสารองค์กร/KB (linksOrgDoc)`, และ `👤 ผู้รับผิดชอบ (picName + picPhone)`
   - **กล่องขวา (2 ช้อยส์ร้านค้าเปรียบเทียบ):**
     - **🛒 ช้อยส์ที่ 1:** `linkStore1` + `salesName1` + `salesPhone1`
     - **🛒 ช้อยส์ที่ 2:** `linkStore2` + `salesName2` + `salesPhone2`
   - ทุกช่องเบอร์โทรรองรับหลายเบอร์คั่นด้วย `,` พร้อมปุ่ม **`ก๊อป / Copy`** และ **`โทร / Call` (`tel:`)**
   - กดปุ่ม **`แก้ไข / Edit`** จะสลับการ์ดในป๊อปอัปเดิมเป็นโหมดแก้ไขกะทัดรัดทันที (ซ่อน `detailViewBlock` และเปิด `detailInlineEditor`)
4. **การจัดหมวดหมู่ยืดหยุ่น & ระบบป้องกันข้อมูลหลุด (`Self-Healing & Sync Guard`):**
   - **ลำดับการบูตแอป (`initApp`):** ต้อง `await loadPortableDataShards()` ให้เสร็จก่อนเสมอ แล้วจึงโหลด cache และเรียก `pullFromGoogleSheets()` เพื่อไม่ให้เกิด race condition
   - **ป้องกันชีททับข้อมูลในแอป (`applyPulledSheetData`):** ห้ามลบ `customItems` หากมีการแก้ไขลิงก์หรือเบอร์โทรไว้ในแอป และต้องเรียก `applyCustomSubcatsAndSeries()` + `ensureCategoryIntegrity()` ซ้ำทุกครั้งหลังซิงก์
   - **ย้ายรหัสลูกอัตโนมัติ:** ผู้ดูแลระบบ (Role 1) สามารถเลื่อนลำดับหมวดย่อย (`↑` `↓`), เปลี่ยนรหัสหมวดย่อย L2, หรือเปลี่ยนเลขกลุ่ม Series L3 (`01–99`) ได้ โดยรายการวัสดุลูกจะถูก migrate รหัสตามอัตโนมัติไม่หลุดเป็นรายการกำพร้า

---

## 6. โครงสร้างคอลัมน์ใน Google Sheets & การผูกสูตรไม่ให้หลุด (`A:R`)

- คอลัมน์มาตรฐานเดิม `A:H` คงเดิม 100% เพื่อไม่ให้กระทบ Revit / AutoCAD:
  - `A`: `Code` | `B`: `Name_TH` (ใน `Keynote_Export` รวม `TH (EN)`) | `C`: `Name_EN` (หรือ `Parent_Key` ใน `Keynote_Export`) | `D`: `Brand` | `E`: `Model` | `F`: `Spec` | `G`: `Unit` | `H`: `Price`
- คอลัมน์เสริม `v10.1+` (`I:R`) สำหรับซิงก์ลิงก์และเบอร์โทร 2 ช้อยส์:
  - `I`: `Product_URLs` | `J`: `Org_Doc_URLs` | `K`: `Store1_URL` | `L`: `PIC_Name` | `M`: `PIC_Phone` | `N`: `Store1_Contact` | `O`: `Store1_Phone` | `P`: `Store2_URL` | `Q`: `Store2_Contact` | `R`: `Store2_Phone`
- **การผูกสูตร `Keynote_Export` ไม่ให้หลุด:** ใช้ฟังก์ชัน `rebuildUnbreakableExportFormula()` ใน `scripts/google_sheets_sync_v10.gs` ซึ่งวางสูตร Dynamic Array `=LET(raw, VSTACK(...), FILTER(raw, INDEX(raw,,1)<>""))` ไว้ที่เซลล์ `A2` เพียงช่องเดียว จึงไม่หลุดแม้มีการแทรกหรือลบแถวในแท็บย่อย

---

## 7. กฎเหล็กสำหรับ AI Agent ตัวถัดไป

1. **ห้ามลบหรือย้ายไฟล์ใดๆ โดยไม่ขออนุญาตคุณเอกก่อนเด็ดขาด**
2. **ห้ามเขียนทับแท็บ `Keynote_Export` ด้วยค่าคงที่** (ต้องคงสูตร Dynamic `VSTACK` ที่ `A2` ไว้เสมอ)
3. **เมื่อแก้ไข UI หรือเพิ่มฟิลด์ใหม่ใน `index.html`:**
   - ต้องเพิ่มคำแปลครบทั้ง 3 โหมด (`bi`, `en`, `th`) ใน `I18N` และ `config/i18n.json` พร้อมติด `data-i18n` ทุกจุด
   - ต้องอัปเดตเลขเวอร์ชัน `CACHE_NAME` ใน `sw.js` ทุกครั้งเพื่อให้เบราว์เซอร์และมือถือโหลดไฟล์ใหม่ทันที
   - ตรวจสอบ Syntax ด้วย `node --check` และทดสอบว่าโหมด `English` ไม่มีภาษาไทยหลุดในป้ายเมนูหรือป๊อปอัป
4. **มาตรฐาน CAD / AutoCAD (`VANASOM Drafting Style`):** หน่วยเขียนแบบ `1 Drawing Unit = 1.00 m` (ทศนิยม 2 ตำแหน่ง), เลเยอร์ `G-TXT-TTL_ชื่อแบบและชื่อห้อง` (ACI 2, สูง `0.30 m`), `G-TXT-PLN_ข้อความทั่วไป` (ACI 2, สูง `0.18 m` สเกล `1:100`), `G-DIM-LDR_เส้นชี้และหัวลูกศร` (ACI 8), `G-DIM-LIN_เส้นบอกขนาด` (ACI 9)
5. **การ Deploy:** Push ขึ้น GitHub `Ake-123/vana-som-keynote` (`main`) และซิงก์ไฟล์คู่มือ / `index.html` ในโฟลเดอร์ Google Drive `1926UiVt7rVO0bFfCPd7BPahl8PjfMYJA` ให้ตรงกันเสมอ
