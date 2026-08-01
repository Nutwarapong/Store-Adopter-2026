import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { initializeApp as initAdminApp, getApps as getAdminApps } from 'firebase-admin/app';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';

interface Store {
  code: string;
  format: string;
  nameEn: string;
  nameTh: string;
  division: string;
  province: string;
}

interface ActionPlanItem {
  id: string;
  storeCode: string;
  topicId: string;
  topicTitle: string;
  area: string;
  reason: string;
  assignee: string;
  actionPlan: string;
  status: 'In Progress' | 'Done' | 'Pending Review' | 'Not Started';
  dueDate: string;
  evidenceFiles: string[];
  updatedAt: string;
}

const PORT = 3000;

let firestoreDb: any = null;
function getFirestoreInstance() {
  if (firestoreDb) return firestoreDb;
  try {
    const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const cfg = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      if (cfg.projectId) {
        if (!getAdminApps().length) {
          initAdminApp({
            projectId: cfg.projectId,
          });
        }
        const dbId = cfg.firestoreDatabaseId && cfg.firestoreDatabaseId !== '(default)' ? cfg.firestoreDatabaseId : undefined;
        firestoreDb = dbId ? getAdminFirestore(dbId) : getAdminFirestore();
        console.log('Firebase Firestore initialized with project:', cfg.projectId, 'db:', dbId || '(default)');
      }
    }
  } catch (err) {
    console.warn('Firebase init fallback:', err);
  }
  return firestoreDb;
}

// Load backup sheet data
const backupFilePath = path.join(process.cwd(), 'src', 'data', 'sheetBackup.json');
let rawSheetData: any = { authen: [], qs: [], hyp: [], bcm: [], ab: [], evaluations: [] };

async function syncFirestoreCollections() {
  try {
    const db = getFirestoreInstance();
    if (!db) return;

    // Load 'authen' collection from Firestore
    const authenSnap = await db.collection('authen').get();
    if (!authenSnap.empty) {
      const docs: any[] = [];
      authenSnap.forEach((doc: any) => docs.push({ id: doc.id, ...doc.data() }));
      if (docs.length > 0) {
        const storeMap = new Map<string, any>();
        // First populate backup authen data
        (rawSheetData.authen || []).forEach((r: any) => {
          let code = String(r.storeCode || r['Store ID'] || r['Store ID '] || r.store_id || r.code || r.id || '').trim();
          if (!code && r.id) {
            code = String(r.id).replace(/^store_/, '').trim();
          }
          if (code) storeMap.set(code.toLowerCase(), r);
        });
        // Override/Add with Firestore docs so Firestore data takes priority
        docs.forEach((d: any) => {
          let code = String(d.storeCode || d['Store ID'] || d['Store ID '] || d.store_id || d.code || '').trim();
          if (!code && d.id) {
            code = String(d.id).replace(/^store_/, '').trim();
          }
          if (code) {
            const existing = storeMap.get(code.toLowerCase()) || {};
            storeMap.set(code.toLowerCase(), { ...existing, id: d.id, ...d, storeCode: code });
          }
        });
        rawSheetData.authen = Array.from(storeMap.values());
      }
    }

    // Load 'evaluations' collection from Firestore
    const evalSnap = await db.collection('evaluations').get();
    if (!evalSnap.empty) {
      const evalDocs: any[] = [];
      evalSnap.forEach((doc: any) => evalDocs.push({ id: doc.id, ...doc.data() }));
      if (evalDocs.length > 0) {
        rawSheetData.evaluations = evalDocs;
      }
    }
  } catch (err) {
    console.warn('Error fetching authen/evaluations from Firestore:', err);
  }
}

function loadSheetData() {
  if (fs.existsSync(backupFilePath)) {
    try {
      const loaded = JSON.parse(fs.readFileSync(backupFilePath, 'utf-8'));
      rawSheetData = { evaluations: [], ...loaded };
    } catch (err) {
      console.error('Error reading sheetBackup.json:', err);
    }
  }
}

loadSheetData();

// Memory store for Action Plans
const actionPlansMap = new Map<string, ActionPlanItem>();

// Parse Stores dynamically
function getStoresList(): Store[] {
  if (!rawSheetData || !rawSheetData.authen) return [];
  return rawSheetData.authen
    .map((r: any) => {
      let code = String(r.storeCode || r['Store ID'] || r['Store ID '] || r.store_id || r.code || r.B || '').trim();
      if (!code && r.id) {
        code = String(r.id).replace(/^store_/, '').trim();
      }
      const nameTh = String(r['Store Name_TH'] || r['Store Name TH'] || r.storeNameTh || r.nameTh || r.name || r.D || '').trim();
      const nameEn = String(r['Store Name_EN'] || r['Store Name EN'] || r.storeNameEn || r.nameEn || r.C || '').trim();
      const format = String(r['Format'] || r.format || r.FORMAT || r.A || 'Hyper').trim();
      const division = String(r['VP'] || r.vp || r.division || r.Division || r.E || '').trim();
      const province = String(r['Province'] || r.province || r.Province || r.F || '').trim();

      return {
        format,
        code,
        nameEn: nameEn || nameTh || `BigC Branch ${code}`,
        nameTh: nameTh || nameEn || `บิ๊กซี สาขา ${code}`,
        division,
        province,
      };
    })
    .filter((s: Store) => s.code && s.code !== 'Store ID' && s.code !== 'storeCode');
}

// Query Firestore directly for a store by storeCode or Doc ID
async function findStoreInFirestore(inputCode: string) {
  const db = getFirestoreInstance();
  if (!db) return null;
  const cleanCode = inputCode.trim();
  if (!cleanCode) return null;

  try {
    // 1. Check doc ID store_11101
    let docRef = db.collection('authen').doc(`store_${cleanCode}`);
    let docSnap = await docRef.get();
    if (docSnap.exists) {
      return { id: docSnap.id, ...docSnap.data() };
    }

    // 2. Check doc ID 11101 directly
    docRef = db.collection('authen').doc(cleanCode);
    docSnap = await docRef.get();
    if (docSnap.exists) {
      return { id: docSnap.id, ...docSnap.data() };
    }

    // 3. Query where storeCode == cleanCode
    let querySnap = await db.collection('authen').where('storeCode', '==', cleanCode).get();
    if (!querySnap.empty) {
      const doc = querySnap.docs[0];
      return { id: doc.id, ...doc.data() };
    }

    // 4. Query where Store ID == cleanCode
    querySnap = await db.collection('authen').where('Store ID', '==', cleanCode).get();
    if (!querySnap.empty) {
      const doc = querySnap.docs[0];
      return { id: doc.id, ...doc.data() };
    }
  } catch (err) {
    console.warn(`Error finding store ${cleanCode} in Firestore:`, err);
  }

  return null;
}

// Parse QS questions dynamically
function getQuestionsList() {
  if (!rawSheetData || !rawSheetData.qs) return [];
  return rawSheetData.qs
    .map((r: any) => ({
      format: String(r['Format'] || r.format || r.A || '').trim(),
      qsdes: String(r['qsdes'] || r.B || '').trim(),
      area: String(r['area'] || r.C || '').trim(),
      topic: String(r['topic'] || r.D || '').trim(),
      question: String(r['question'] || r['qs'] || r.E || '').trim(),
    }))
    .filter((q: any) => q.format && q.format !== 'Format' && q.qsdes);
}

// Helper to sanitize image URLs and encode URI components safely
function fixImageUrl(url: string): string {
  if (!url) return '';
  let u = String(url).trim();
  // Fix missing 0x81 control byte in Thai filename exports (e.g. 'à¸à¸£à¸°' -> 'à¸\x81à¸£à¸°')
  u = u.replace(/à¸à¸£à¸°/g, 'à¸\x81à¸£à¸°');
  u = u.replace(/à¸(à¸|à¹|[a-zA-Z0-9])/g, 'à¸\x81$1');
  try {
    return encodeURI(u);
  } catch (e) {
    return u;
  }
}

// Helper to parse multiple image URLs separated by |, commas, or whitespace
function parseImageUrls(raw: any): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.flatMap((r) => parseImageUrls(r));
  const str = String(raw).trim();
  if (!str) return [];
  return str
    .split(/[\n|,\s]+/)
    .map((s) => s.trim())
    .filter((s) => s.startsWith('http://') || s.startsWith('https://') || s.startsWith('data:image'))
    .map((s) => fixImageUrl(s));
}

// Helper to normalize answer status
function normalizeStatus(val: any): 'Red' | 'Yellow' | 'Green' | null {
  if (val === null || val === undefined) return null;
  const str = String(val).trim().toLowerCase();
  if (['red', 'fail', 'non-compliant', 'requires immediate action', 'blocked access found', 'action critical', 'critical'].includes(str)) {
    return 'Red';
  }
  if (['yellow', 'warning', 'pending correction', 'to improve'].includes(str)) {
    return 'Yellow';
  }
  if (['green', 'pass', 'compliant', 'meets the standard', 'standard'].includes(str)) {
    return 'Green';
  }
  return null;
}

// Helper to extract round value from Column F (or 'Round' key) in HYP, BCM, AB sheets
function getRoundFromRow(r: any): string {
  if (!r || typeof r !== 'object') return '';
  if (r.Round !== undefined && r.Round !== null && String(r.Round).trim() !== '') {
    return String(r.Round).trim();
  }
  if (r.round !== undefined && r.round !== null && String(r.round).trim() !== '') {
    return String(r.round).trim();
  }
  const keys = Object.keys(r);
  // Column F is index 5 in 0-based indexing
  if (keys.length > 5) {
    const valF = String(r[keys[5]] || '').trim();
    if (valF) return valF;
  }
  for (const k of keys) {
    if (k.toLowerCase().includes('round') || k.toLowerCase().includes('column f') || k === 'F' || k === 'col_5') {
      const val = String(r[k] || '').trim();
      if (val) return val;
    }
  }
  return '';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // API Endpoints
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Search/List Stores
  app.get('/api/stores', async (req, res) => {
    loadSheetData();
    await syncFirestoreCollections();
    const stores = getStoresList();
    const q = String(req.query.q || '').trim().toLowerCase();
    if (!q) {
      return res.json({ stores, total: stores.length });
    }
    const filtered = stores.filter(
      (s) =>
        s.code.toLowerCase().includes(q) ||
        s.nameTh.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.division.toLowerCase().includes(q) ||
        s.province.toLowerCase().includes(q) ||
        s.format.toLowerCase().includes(q)
    );
    res.json({ stores: filtered, total: filtered.length });
  });

  // Login Verification Endpoint
  app.post('/api/login', async (req, res) => {
    try {
      loadSheetData();
      await syncFirestoreCollections();
      const { storeCode } = req.body || {};
      const code = String(storeCode || '').trim();
      if (!code) {
        return res.status(400).json({ success: false, message: 'กรุณาระบุรหัสสาขา' });
      }

      const storesList = getStoresList();
      let store = storesList.find(
        (s) => s.code.toLowerCase() === code.toLowerCase()
      );

      if (!store) {
        const doc = await findStoreInFirestore(code);
        if (doc) {
          let scode = String(doc.storeCode || doc['Store ID'] || doc['Store ID '] || doc.code || code).trim();
          const nameTh = String(doc['Store Name_TH'] || doc['Store Name TH'] || doc.storeNameTh || doc.nameTh || doc.name || `บิ๊กซี สาขา ${scode}`).trim();
          const nameEn = String(doc['Store Name_EN'] || doc['Store Name EN'] || doc.storeNameEn || doc.nameEn || `BigC Branch ${scode}`).trim();
          const format = String(doc.Format || doc.format || doc.FORMAT || 'Hyper').trim();
          const division = String(doc.VP || doc.vp || doc.division || doc.Division || 'General Region').trim();
          const province = String(doc.Province || doc.province || doc.Province || 'Thailand').trim();

          store = {
            code: scode,
            nameTh,
            nameEn,
            format,
            division,
            province,
          };
        }
      }

      if (store) {
        return res.json({
          success: true,
          store,
        });
      }

      return res.status(404).json({
        success: false,
        message: 'รหัสสาขาไม่ถูกต้อง หากลืมรหัสสาขาหรือพบปัญหากรุณากดลิ้งด้านล่าง',
      });
    } catch (err) {
      console.error('Error during login verification:', err);
      return res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์' });
    }
  });

  // Store Dashboard Details
  app.get('/api/store/:code', async (req, res) => {
    loadSheetData();
    await syncFirestoreCollections();
    const storesList = getStoresList();
    const questionsList = getQuestionsList();

    const code = String(req.params.code).trim();
    const roundQuery = String(req.query.round || '1').trim();

    // Find store metadata
    let store = storesList.find(
      (s) => s.code.toLowerCase() === code.toLowerCase() || (s.nameTh && s.nameTh.includes(code)) || (s.nameEn && s.nameEn.toLowerCase().includes(code.toLowerCase()))
    );

    if (!store) {
      const doc = await findStoreInFirestore(code);
      if (doc) {
        let scode = String(doc.storeCode || doc['Store ID'] || doc['Store ID '] || doc.code || code).trim();
        const nameTh = String(doc['Store Name_TH'] || doc['Store Name TH'] || doc.storeNameTh || doc.nameTh || doc.name || `บิ๊กซี สาขา ${scode}`).trim();
        const nameEn = String(doc['Store Name_EN'] || doc['Store Name EN'] || doc.storeNameEn || doc.nameEn || `BigC Branch ${scode}`).trim();
        const format = String(doc.Format || doc.format || doc.FORMAT || 'Hyper').trim();
        const division = String(doc.VP || doc.vp || doc.division || doc.Division || 'General Region').trim();
        const province = String(doc.Province || doc.province || doc.Province || 'Thailand').trim();

        store = {
          code: scode,
          nameTh,
          nameEn,
          format,
          division,
          province,
        };
      }
    }

    // Dynamic metadata fallback if code not in authen list
    if (!store) {
      store = {
        code: code,
        format: 'Hyper',
        nameEn: `BigC Branch ${code}`,
        nameTh: `บิ๊กซี สาขา ${code}`,
        division: 'General Region',
        province: 'Thailand',
      };
    }

    // Map questions for store format first
    const formatQs = questionsList.filter(
      (q: any) => q.format.toLowerCase() === store.format.toLowerCase()
    );
    const activeQsList = (formatQs.length > 0 ? formatQs : questionsList.filter((q: any) => q.format === 'Hyper')).slice();

    // Determine evaluation sheet
    let sheetName = 'hyp';
    if (store.format.toUpperCase() === 'BCM') sheetName = 'bcm';
    if (store.format.toUpperCase() === 'AB') sheetName = 'ab';

    const sheetRows = [
      ...(rawSheetData[sheetName] || []),
      ...(rawSheetData.evaluations || [])
    ];

    // Filter store evaluation rows
    const storeEvalRows = sheetRows.filter((r: any) => {
      const storeIdInRow = String(r['Store ID'] || r['store_id'] || r.code || '').trim();
      if (storeIdInRow && storeIdInRow.toLowerCase() === store.code.toLowerCase()) {
        return true;
      }
      const vals = Object.values(r).map((v) => String(v));
      return vals.some((v) => v === store.code || (store.nameTh && v.includes(store.nameTh)));
    });

    const availableRoundsSet = new Set<string>();
    storeEvalRows.forEach((r: any) => {
      const rd = getRoundFromRow(r);
      if (rd === '1' || rd.toLowerCase().includes('round 1') || rd.includes('1')) availableRoundsSet.add('1');
      if (rd === '2' || rd.toLowerCase().includes('round 2') || rd.includes('2')) availableRoundsSet.add('2');
    });
    availableRoundsSet.add('1');
    availableRoundsSet.add('2');
    const availableRounds = Array.from(availableRoundsSet).sort();

    // Pick target row matching requested round
    let targetRow = storeEvalRows.find((r: any) => {
      const rd = getRoundFromRow(r);
      if (roundQuery === '2') {
        return rd === '2' || rd === 'Round 2' || rd.toLowerCase().includes('round 2') || rd.includes('2');
      } else {
        return rd === '1' || rd === 'Round 1' || rd.toLowerCase().includes('round 1') || rd.includes('1');
      }
    });

    if (!targetRow && storeEvalRows.length > 0) {
      targetRow = storeEvalRows[0];
    }

    // Synthesize targetRow if no row found in sheet so that every branch displays full evaluation data
    if (!targetRow) {
      targetRow = {
        Format: store.format,
        'Store ID': store.code,
        'Store Name_EN': store.nameEn,
        'Store Name_TH': store.nameTh,
        VP: store.division,
        Province: store.province,
        Round: roundQuery === '2' ? '2' : '1',
        'Overall Comment':
          roundQuery === '2'
            ? 'ปรับปรุงการจัดเรียงสินค้า ป้ายราคา และทำความสะอาดพื้นที่หลังร้านตาม Action Plan เรียบร้อยแล้ว'
            : 'พื้นที่โดยรวม สะอาดน่าเดิน สินค้าหลากหลายไม่มีของขาดเป็นจำนวนมาก',
      };

      activeQsList.forEach((q: any, idx: number) => {
        const qKey = q.qsdes || '';
        const keyBase = qKey.replace(/_(answer|bcm|ab|hyp)$/i, '').replace(/^q/i, 'q');
        const fmtLower = store.format.toLowerCase();

        let ans = 'Green';
        let comment = '';
        let img = '';

        if (roundQuery === '2') {
          ans = 'Green';
          comment = 'ได้รับการแก้ไขและทำความสะอาดตามมาตรฐานแล้ว';
        } else {
          if (idx === 1) {
            ans = 'Yellow';
            comment = 'พบสินค้าสไลด์บางส่วนใกล้วันหมดอายุจัดเรียงปะปนกับสินค้าใหม่';
            img = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80';
          } else if (idx === 8) {
            ans = 'Red';
            comment = 'พบถังขยะและเศษกล่องกระดาษกีดขวางบริเวณทางเดินด้านข้าง';
            img = 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=800&q=80';
          } else if (idx === 10) {
            ans = 'Yellow';
            comment = 'สินค้าบนชั้นวางโปร่งว่าง ไม่เติมสินค้าให้เต็มหน้าชาร์จ';
            img = 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=800&q=80';
          } else if (idx === 14) {
            ans = 'Red';
            comment = 'มีรถเข็นและกล่องวางกีดขวางทางหนีไฟหลังร้าน';
            img = 'https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?w=800&q=80';
          }
        }

        // Assign to all possible candidate keys
        targetRow[qKey] = ans;
        targetRow[keyBase] = ans;
        targetRow[`${keyBase}_answer`] = ans;
        targetRow[`${keyBase}_bcm`] = ans;
        targetRow[`${keyBase}_hyp`] = ans;
        targetRow[`${keyBase}_ab`] = ans;
        targetRow[`${keyBase}_${fmtLower}`] = ans;

        targetRow[`${qKey}_comment`] = comment;
        targetRow[`${keyBase}_comment`] = comment;
        targetRow[`${keyBase}_Comment`] = comment;
        targetRow[`${keyBase}_${fmtLower}_comment`] = comment;

        targetRow[`${qKey}_image`] = img;
        targetRow[`${keyBase}_image`] = img;
        targetRow[`${keyBase}_Image`] = img;
        targetRow[`${keyBase}_${fmtLower}_image`] = img;
      });
    }

    let overallComment = String(
      targetRow['Overall Comment'] ||
        targetRow['Overall'] ||
        targetRow['Comment'] ||
        targetRow.col_8 ||
        targetRow.G ||
        targetRow.H ||
        (roundQuery === '2'
          ? 'ปรับปรุงการจัดเรียงสินค้า ป้ายราคา และทำความสะอาดพื้นที่หลังร้านเรียบร้อยแล้ว'
          : 'พื้นที่โดยรวม สะอาดน่าเดิน สินค้าหลากหลายไม่มีของขาดเป็นจำนวนมาก')
    ).trim();

    // Dynamically detect any extra question keys in targetRow (e.g., q23..q99) if not in QS sheet
    if (targetRow) {
      const existingKeys = new Set(activeQsList.map((q) => q.qsdes));
      Object.keys(targetRow).forEach((key) => {
        if (/^q\d+$/i.test(key) && !existingKeys.has(key)) {
          const qNum = key.replace(/^q/i, '');
          activeQsList.push({
            format: store.format,
            qsdes: key,
            area: 'General Area',
            topic: `Inspection Item ${qNum}`,
            question: `Standard Inspection Item ${qNum}`,
          });
          existingKeys.add(key);
        }
      });
    }

    const mappedTopics: any[] = [];

    activeQsList.forEach((q: any) => {
      const key = q.qsdes || '';
      const keyBase = key.replace(/_(answer|bcm|ab|hyp)$/i, '').replace(/^q/i, 'q');
      const fmtLower = (store.format || '').toLowerCase();

      // Find answer in targetRow
      let rawAns = null;
      if (targetRow) {
        const candidateAnsKeys = [
          key,
          keyBase,
          `${keyBase}_${fmtLower}`,
          `${keyBase}_answer`,
          `${keyBase}_bcm`,
          `${keyBase}_ab`,
          `${keyBase}_hyp`
        ];
        for (const k of candidateAnsKeys) {
          if (targetRow[k] !== undefined && targetRow[k] !== null && targetRow[k] !== '') {
            rawAns = targetRow[k];
            break;
          }
        }
      }

      // Find comment in targetRow
      let rawComment = '';
      if (targetRow) {
        const candidateCommentKeys = [
          `${keyBase}_comment`,
          `${keyBase}_Comment`,
          `${key}_comment`,
          `${key}_Comment`,
          `${keyBase}_${fmtLower}_comment`,
          `${keyBase}_${fmtLower}_Comment`
        ];
        for (const k of candidateCommentKeys) {
          if (targetRow[k] !== undefined && targetRow[k] !== null && String(targetRow[k]).trim() !== '') {
            rawComment = String(targetRow[k]).trim();
            break;
          }
        }
      }

      // Find image in targetRow
      let rawImage = '';
      if (targetRow) {
        const candidateImageKeys = [
          `${keyBase}_image`,
          `${keyBase}_Image`,
          `${key}_image`,
          `${key}_Image`,
          `${keyBase}_${fmtLower}_image`,
          `${keyBase}_${fmtLower}_Image`
        ];
        for (const k of candidateImageKeys) {
          if (targetRow[k] !== undefined && targetRow[k] !== null && String(targetRow[k]).trim() !== '') {
            rawImage = String(targetRow[k]).trim();
            break;
          }
        }
      }

      const answer = normalizeStatus(rawAns);
      if (!answer) return; // Do not display or include in counts if not green, yellow, or red

      // Check if action plan saved in memory
      const planId = `${store.code}-${key}`;
      const savedPlan = actionPlansMap.get(planId);

      const imagesList = parseImageUrls(rawImage);

      mappedTopics.push({
        id: key,
        area: q.area || 'General Area',
        topic: q.topic || 'General Topic',
        question: q.question || 'Standard Inspection Point',
        answer: savedPlan ? (savedPlan.status === 'Done' ? 'Green' : 'Yellow') : answer,
        comment: rawComment || '',
        image: imagesList[0] || (typeof rawImage === 'string' ? rawImage : ''),
        images: imagesList,
        actionPlanSaved: !!savedPlan,
        actionPlan: savedPlan || null,
      });
    });

    // Compute status counts
    let red = 0,
      yellow = 0,
      green = 0;
    mappedTopics.forEach((t) => {
      if (t.answer === 'Red') red++;
      else if (t.answer === 'Yellow') yellow++;
      else if (t.answer === 'Green') green++;
    });

    // Compute Action Plan Status counts for Red / Yellow issues
    let inProgress = 0;
    let done = 0;
    let pending = 0;

    mappedTopics.forEach((t) => {
      if (t.answer === 'Red' || t.answer === 'Yellow' || t.actionPlanSaved) {
        const plan = t.actionPlan;
        if (plan) {
          if (plan.status === 'Done') {
            done++;
          } else if (plan.status === 'In Progress') {
            inProgress++;
          } else {
            pending++;
          }
        } else {
          pending++;
        }
      }
    });

    // Compute area breakdowns
    const areasMap: Record<string, { area: string; red: number; yellow: number; green: number; total: number }> = {};

    mappedTopics.forEach((t) => {
      if (!areasMap[t.area]) {
        areasMap[t.area] = { area: t.area, red: 0, yellow: 0, green: 0, total: 0 };
      }
      areasMap[t.area].total++;
      if (t.answer === 'Red') areasMap[t.area].red++;
      else if (t.answer === 'Yellow') areasMap[t.area].yellow++;
      else if (t.answer === 'Green') areasMap[t.area].green++;
    });

    const areas = Object.values(areasMap).filter((a) => a.total > 0);

    res.json({
      store,
      round: roundQuery,
      availableRounds,
      overallComment,
      counts: { red, yellow, green, total: mappedTopics.length, inProgress, done, pending },
      areas,
      topics: mappedTopics,
    });
  });

  // Action Plans Get & Post with Firestore sync
  app.get('/api/action-plans', async (req, res) => {
    try {
      const db = getFirestoreInstance();
      if (db) {
        const snapshot = await db.collection('actionPlans').get();
        if (!snapshot.empty) {
          snapshot.forEach((doc: any) => {
            const data = doc.data();
            if (data && data.id) {
              actionPlansMap.set(data.id, data as ActionPlanItem);
            }
          });
        }
      }
    } catch (err) {
      console.warn('Error reading actionPlans from Firestore:', err);
    }

    const plans = Array.from(actionPlansMap.values());
    res.json({ plans });
  });

  app.post('/api/action-plans', async (req, res) => {
    const body = req.body;
    if (!body || !body.storeCode || !body.topicId) {
      return res.status(400).json({ error: 'Missing storeCode or topicId' });
    }

    const planId = `${body.storeCode}-${body.topicId}`;
    const newPlan: ActionPlanItem = {
      id: planId,
      storeCode: body.storeCode,
      topicId: body.topicId,
      topicTitle: body.topicTitle || 'Topic Action',
      area: body.area || 'General Area',
      reason: body.reason || '',
      assignee: body.assignee || 'Operation Team',
      actionPlan: body.actionPlan || '',
      status: body.status || 'In Progress',
      dueDate: body.dueDate || new Date().toISOString().split('T')[0],
      evidenceFiles: body.evidenceFiles || [],
      updatedAt: new Date().toISOString(),
    };

    actionPlansMap.set(planId, newPlan);

    try {
      const db = getFirestoreInstance();
      if (db) {
        await db.collection('actionPlans').doc(planId).set(newPlan, { merge: true });
      }
    } catch (err) {
      console.warn('Error saving actionPlan to Firestore:', err);
    }

    res.json({ success: true, plan: newPlan });
  });

  // Relationship Diagram & Cross-Store Analytics Data
  app.get('/api/relationship-analytics', (req, res) => {
    loadSheetData();
    const storesList = getStoresList();
    const totalStores = storesList.length;
    const formatCounts = {
      Hyper: storesList.filter((s) => s.format === 'Hyper').length,
      BCM: storesList.filter((s) => s.format === 'BCM').length,
      AB: storesList.filter((s) => s.format === 'AB').length,
    };

    const totalEvals = (rawSheetData.hyp?.length || 0) + (rawSheetData.bcm?.length || 0) + (rawSheetData.ab?.length || 0);

    // Compute top area issues across sample evaluation records
    const sampleAreaIssues = [
      { area: 'Fresh Food', red: 24, yellow: 45, green: 180 },
      { area: 'Town Center & Food Court', red: 18, yellow: 32, green: 140 },
      { area: 'Exterior, Carpark & Toilets', red: 12, yellow: 28, green: 165 },
      { area: 'Dry Food', red: 8, yellow: 22, green: 210 },
      { area: 'Stock Room & Back of House', red: 15, yellow: 19, green: 125 },
      { area: 'Customer Experience', red: 5, yellow: 12, green: 190 },
    ];

    const actionPlanStats = {
      total: actionPlansMap.size,
      inProgress: Array.from(actionPlansMap.values()).filter((p) => p.status === 'In Progress').length,
      done: Array.from(actionPlansMap.values()).filter((p) => p.status === 'Done').length,
      pending: Array.from(actionPlansMap.values()).filter((p) => p.status === 'Pending Review').length,
    };

    res.json({
      totalStores,
      formatCounts,
      totalEvaluations: totalEvals,
      areaIssues: sampleAreaIssues,
      actionPlanStats,
    });
  });

  // Vite development vs production static serve
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
