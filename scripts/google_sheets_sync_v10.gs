/**
 * BIM Keynote v10.0 — Google Sheets Dynamic Formula & Two-Way Sync Script
 * =========================================================================
 * 1) ผูกสูตรหน้า Keynote_Export แบบ Dynamic Array (ไม่หลุดแม้แทรก/ลบแถวในแท็บย่อย)
 *    คอลัมน์ A–H คงเดิม (Revit/AutoCAD ใช้งานต่อได้ 100%)
 *    คอลัมน์ I–O เพิ่มใหม่สำหรับ v10.0:
 *      I: Product_URLs (คั่นหลายลิงก์ด้วย | )
 *      J: Org_Doc_URLs (คั่นหลายลิงก์ด้วย | )
 *      K: Store_URLs   (คั่นหลายลิงก์ด้วย | )
 *      L: PIC_Name
 *      M: PIC_Phone
 *      N: Sales_Name
 *      O: Sales_Phone
 *
 * วิธีใช้งานในแต่ละไฟล์ Google Sheet (ทั้ง 8 สาขา):
 *   1. เปิด Extensions -> Apps Script -> วางโค้ดนี้ -> Save
 *   2. รันฟังก์ชัน rebuildUnbreakableExportFormula() เพื่อผูกสูตร Keynote_Export ไม่ให้หลุด
 *   3. Deploy -> New deployment -> Web app (Execute as: Me, Access: Anyone)
 *      แล้วนำ URL มาใส่ในหน้า "ซิงค์" ของแอป BIM Keynote เพื่อบันทึกจากหน้าแอปลงชีตอัตโนมัติ
 */

const EXPORT_HEADERS = [
  'Code', 'Description', 'Parent_Key', 'Brand', 'Model', 'Spec', 'Unit', 'Price',
  'Product_URLs', 'Org_Doc_URLs', 'Store1_URL', 'PIC_Name', 'PIC_Phone', 'Store1_Contact', 'Store1_Phone', 'Store2_URL', 'Store2_Contact', 'Store2_Phone'
];

/**
 * ผูกสูตร Dynamic VSTACK + FILTER ที่เซลล์ A2 ของแท็บ Keynote_Export
 * ป้องกันสูตรหลุด 100% เมื่อมีการเพิ่ม ลบ หรือแก้แถวในแท็บย่อย
 */
function rebuildUnbreakableExportFormula() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let exp = ss.getSheetByName('Keynote_Export');
  if (!exp) exp = ss.insertSheet('Keynote_Export', 0);

  // ตั้งหัวตาราง A1:O1
  exp.getRange(1, 1, 1, EXPORT_HEADERS.length).setValues([EXPORT_HEADERS]).setFontWeight('bold');
  exp.setFrozenRows(1);

  // รวบรวมทุกแท็บหมวดย่อยที่ไม่ใช่ Keynote_Export และไม่ใช่แท็บระบบ
  const tabs = ss.getSheets()
    .map(s => s.getName())
    .filter(n => n !== 'Keynote_Export' && !n.startsWith('_') && /^[A-Z]{2}[.-][A-Z0-9]{2}/.test(n));

  if (tabs.length === 0) {
    throw new Error('ไม่พบแท็บหมวดย่อย (เช่น AR.FL_พื้น หรือ AR-FL_พื้น)');
  }

  // สร้างสูตร QUERY/FILTER ต่อแท็บ แล้วรวมด้วย VSTACK ที่ A2 ช่องเดียว
  const blocks = tabs.map(name => {
    const safeName = "'" + name.replace(/'/g, "''") + "'";
    return `IFERROR(FILTER({${safeName}!A2:A, IF(${safeName}!C2:C<>"", ${safeName}!B2:B & " (" & ${safeName}!C2:C & ")", ${safeName}!B2:B), ${safeName}!D2:R}, ${safeName}!A2:A<>"", ${safeName}!B2:B<>"", ${safeName}!B2:B<>"-", ${safeName}!B2:B<>"ว่าง"), {"","","","","","","","","","","","","","","","","",""})`;
  });

  const masterFormula = `=LET(raw, VSTACK(${blocks.join(', ')}), FILTER(raw, INDEX(raw,,1)<>""))`;

  // ล้างช่วงข้อมูลเดิมแล้ววางสูตร Dynamic Array ที่ A2 ช่องเดียว
  if (exp.getMaxRows() > 1) {
    exp.getRange(2, 1, exp.getMaxRows() - 1, EXPORT_HEADERS.length).clearContent();
  }
  exp.getRange('A2').setFormula(masterFormula);
  SpreadsheetApp.flush();
}

/**
 * Web App Endpoint: รับคำสั่งบันทึก/แก้ไข/ลบ จากหน้า Popup ของแอป BIM Keynote v10.0
 */
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const action = body.action || 'upsert';
    const item = body.item || {};
    const code = String(item.code || body.code || '').trim().toUpperCase();
    if (!code) return jsonOut({ status: 'error', message: 'Missing code' });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const subcatPrefix = code.split('-').slice(0, 2).join('-');
    const subcatDot = subcatPrefix.replace('-', '.');

    const targetSheet = ss.getSheets().find(s => {
      const n = s.getName().toUpperCase();
      return n.startsWith(subcatPrefix) || n.startsWith(subcatDot);
    });
    if (!targetSheet) return jsonOut({ status: 'error', message: 'Subcat sheet not found: ' + subcatPrefix });

    const lastRow = Math.max(targetSheet.getLastRow(), 1);
    const codes = lastRow > 1 ? targetSheet.getRange(2, 1, lastRow - 1, 1).getValues().map(r => String(r[0] || '').trim().toUpperCase()) : [];
    const foundIdx = codes.indexOf(code);

    if (action === 'delete') {
      if (foundIdx >= 0) targetSheet.deleteRow(foundIdx + 2);
      return jsonOut({ status: 'ok', action: 'deleted', code });
    }

    const rowValues = [
      code,
      item.nameTh || '',
      item.nameEn || '',
      item.brand || '',
      item.model || '',
      item.spec || '',
      item.unit || '',
      item.price || '',
      Array.isArray(item.linksProduct) ? item.linksProduct.join(' | ') : (item.linksProduct || ''),
      Array.isArray(item.linksOrgDoc) ? item.linksOrgDoc.join(' | ') : (item.linksOrgDoc || ''),
      item.linkStore1 || (Array.isArray(item.linksStore) ? (item.linksStore[0] || '') : ''),
      item.picName || '',
      item.picPhone || '',
      item.salesName1 || item.salesName || '',
      item.salesPhone1 || item.salesPhone || '',
      item.linkStore2 || (Array.isArray(item.linksStore) ? (item.linksStore[1] || '') : ''),
      item.salesName2 || '',
      item.salesPhone2 || ''
    ];

    if (foundIdx >= 0) {
      targetSheet.getRange(foundIdx + 2, 1, 1, rowValues.length).setValues([rowValues]);
    } else {
      targetSheet.appendRow(rowValues);
    }
    return jsonOut({ status: 'ok', action: 'upserted', code });
  } catch (err) {
    return jsonOut({ status: 'error', message: String(err) });
  }
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
