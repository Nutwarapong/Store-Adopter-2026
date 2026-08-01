const fs = require('fs');
const path = require('path');

const stores = [
  { format: 'Hyper', code: '11154', nameEn: 'BigC Hangdong', nameTh: 'บิ๊กซี-หางดง', division: 'North', province: 'CHIANGMAI' },
  { format: 'Hyper', code: '11116', nameEn: 'BigC Rama 2', nameTh: 'บิ๊กซี-พระราม 2', division: 'Bangkok Central', province: 'BANGKOK' },
  { format: 'Hyper', code: '11195', nameEn: 'BigC Bangbon', nameTh: 'บิ๊กซี-บางบอน', division: 'Bangkok Central', province: 'BANGKOK' },
  { format: 'Hyper', code: '11197', nameEn: 'BigC Rama 2 (2)', nameTh: 'บิ๊กซี-พระราม 2 (2)', division: 'Bangkok Central', province: 'BANGKOK' },
  { format: 'Hyper', code: '11122', nameEn: 'BigC Huamark', nameTh: 'บิ๊กซี-หัวหมาก', division: 'Bangkok East', province: 'BANGKOK' },
  { format: 'Hyper', code: '11131', nameEn: 'BigC Ladphrao 1', nameTh: 'บิ๊กซี-ลาดพร้าว 1', division: 'Bangkok North', province: 'BANGKOK' },
  { format: 'Hyper', code: '11144', nameEn: 'BigC Ekamai', nameTh: 'บิ๊กซี-เอกมัย', division: 'Bangkok Central', province: 'BANGKOK' },
  { format: 'Hyper', code: '11125', nameEn: 'BigC Donmuang', nameTh: 'บิ๊กซี-ดอนเมือง', division: 'Bangkok North', province: 'BANGKOK' },
  { format: 'Hyper', code: '11180', nameEn: 'BigC Extra Ramintra', nameTh: 'บิ๊กซี-Extra รามอินทรา', division: 'Bangkok North', province: 'BANGKOK' },
  { format: 'Hyper', code: '15071', nameEn: 'Food Place The JAS Ramintra', nameTh: 'Food Place เดอะแจสรามอินทรา', division: 'Bangkok North', province: 'BANGKOK' },
  { format: 'Hyper', code: '11126', nameEn: 'BigC Fashion Island', nameTh: 'บิ๊กซี-แฟชั่นไอซ์แลนด์', division: 'Bangkok East', province: 'BANGKOK' },
  { format: 'Hyper', code: '11200', nameEn: 'BigC Suwingtawong', nameTh: 'บิ๊กซี-สุวินทวงศ์', division: 'Bangkok East', province: 'BANGKOK' },
  { format: 'Hyper', code: '15017', nameEn: 'BMK Khubon', nameTh: 'BMK คู้บอน', division: 'Bangkok East', province: 'BANGKOK' },
  { format: 'Hyper', code: '11201', nameEn: 'BigC Nongchok', nameTh: 'บิ๊กซี-หนองจอก', division: 'Bangkok East', province: 'BANGKOK' },
  { format: 'AB', code: 'AB4', nameEn: 'AB:FASHION ISLAND', nameTh: 'AB:FASHION ISLAND', division: 'Bangkok East', province: 'BANGKOK' },
  { format: 'Hyper', code: '11130', nameEn: 'BigC Bangna', nameTh: 'บิ๊กซี-บางนา', division: 'Bangkok East', province: 'BANGKOK' },
  { format: 'Hyper', code: '15006', nameEn: 'Food Place Suanluang', nameTh: 'Food Place สวนหลวง', division: 'Bangkok East', province: 'BANGKOK' },
  { format: 'Hyper', code: '15073', nameEn: 'Food Place Parc Bangna', nameTh: 'Food Place ปาร์ค บางนา', division: 'Bangkok East', province: 'BANGKOK' },
  { format: 'Hyper', code: '11132', nameEn: 'BigC Daokanong', nameTh: 'บิ๊กซี-ดาวคะนอง', division: 'Bangkok Central', province: 'BANGKOK' },
  { format: 'Hyper', code: '11196', nameEn: 'BigC Bangpakok', nameTh: 'บิ๊กซี-บางปะกอก', division: 'Bangkok Central', province: 'BANGKOK' },
  { format: 'Hyper', code: '15067', nameEn: 'Food Place Asiatique', nameTh: 'Food Place เอเชียทีค', division: 'Bangkok Central', province: 'BANGKOK' },
  { format: 'Hyper', code: '11136', nameEn: 'BigC Sapankwai', nameTh: 'บิ๊กซี-สะพานควาย', division: 'Bangkok Central', province: 'BANGKOK' },
  { format: 'Hyper', code: '11174', nameEn: 'BigC Extra Ladphrao 2', nameTh: 'บิ๊กซี-Extra ลาดพร้าว 2', division: 'Bangkok North', province: 'BANGKOK' },
  { format: 'Hyper', code: '11191', nameEn: 'BigC Extra Ratchadapisek', nameTh: 'บิ๊กซี-Extra รัชดาภิเษก', division: 'Bangkok Central', province: 'BANGKOK' },
  { format: 'Hyper', code: '11142', nameEn: 'BigC Phetchakasem', nameTh: 'บิ๊กซี-เพชรเกษม', division: 'Bangkok West', province: 'BANGKOK' },
  { format: 'Hyper', code: '11179', nameEn: 'BigC Extra Phetchakasem 2', nameTh: 'บิ๊กซี-Extra เพชรเกษม 2', division: 'Bangkok West', province: 'BANGKOK' },
  { format: 'Hyper', code: '11221', nameEn: 'BigC Kallapapruek', nameTh: 'บิ๊กซี-กัลปพฤกษ์', division: 'Bangkok West', province: 'BANGKOK' },
  { format: 'Hyper', code: '11143', nameEn: 'BigC Sukaphibal 3', nameTh: 'บิ๊กซี-สุขาภิบาล 3', division: 'Bangkok East', province: 'BANGKOK' },
  { format: 'Hyper', code: '11202', nameEn: 'BigC Romklao', nameTh: 'บิ๊กซี-ร่มเกล้า', division: 'Bangkok East', province: 'BANGKOK' },
  { format: 'Hyper', code: '15008', nameEn: 'Keha Romklao', nameTh: 'Food Place เคหะร่มเกล้า', division: 'Bangkok East', province: 'BANGKOK' },
  { format: 'Hyper', code: '11172', nameEn: 'BigC Rajdamri', nameTh: 'บิ๊กซี-ราชดำริ', division: 'Bangkok Central', province: 'BANGKOK' },
  { format: 'Hyper', code: '11261', nameEn: 'BigC Phenix Pratunam', nameTh: 'บิ๊กซี-ฟีนิกซ์ ประตูน้ำ', division: 'Bangkok Central', province: 'BANGKOK' },
  { format: 'Hyper', code: '15070', nameEn: 'Food Place Mahathun', nameTh: 'Food Place มหาทุน', division: 'Bangkok Central', province: 'BANGKOK' },
  { format: 'Hyper', code: '15003', nameEn: 'Food Place Saimai', nameTh: 'Food Place สายไหม', division: 'Bangkok North', province: 'BANGKOK' },
  { format: 'Hyper', code: '15004', nameEn: 'Food Place Sukhapiban 5', nameTh: 'Food Place สุขาภิบาล 5', division: 'Bangkok North', province: 'BANGKOK' },
  { format: 'Hyper', code: '15009', nameEn: 'Food Place Hatairat', nameTh: 'Food Place หทัยราษฎร์', division: 'Bangkok East', province: 'BANGKOK' },
  { format: 'Hyper', code: '11101', nameEn: 'BigC Wongsawang', nameTh: 'บิ๊กซี-วงศ์สว่าง', division: 'Bangkok North', province: 'BANGKOK' },
  { format: 'Hyper', code: '15061', nameEn: 'Food Place Gate Way Bang Po', nameTh: 'Food Place เกตเวย์ (บางซื่อ)', division: 'Bangkok North', province: 'BANGKOK' },
  { format: 'Hyper', code: '11133', nameEn: 'BigC Tiwanon', nameTh: 'บิ๊กซี-ติวานนท์', division: 'Bangkok West', province: 'NONTHABURI' },
  { format: 'Hyper', code: '11183', nameEn: 'BigC Extra Bangyai', nameTh: 'บิ๊กซี-Extra บางใหญ่', division: 'Bangkok West', province: 'NONTHABURI' },
  { format: 'BCM', code: '15055', nameEn: 'BMK Wat Lat Pladuk', nameTh: 'BMK วัดลาดปลาดุก', division: 'Bangkok West', province: 'NONTHABURI' },
  { format: 'Hyper', code: '15063', nameEn: 'Food Place Tha It', nameTh: 'Food Place ท่าอิฐ', division: 'Bangkok West', province: 'NONTHABURI' },
  { format: 'Hyper', code: '11185', nameEn: 'BigC Extra Chaengwattana 2', nameTh: 'บิ๊กซี-Extra แจ้งวัฒนะ 2', division: 'Bangkok West', province: 'NONTHABURI' },
  { format: 'Hyper', code: '11189', nameEn: 'BigC Rattanathibeth 2', nameTh: 'บิ๊กซี-รัตนาธิเบศร์ 2', division: 'Bangkok West', province: 'NONTHABURI' },
  { format: 'Hyper', code: '15066', nameEn: 'Food Place Pantip Ngamwongwan', nameTh: 'Food Place พันธุ์ทิพย์งามวงศ์วาน', division: 'Bangkok West', province: 'NONTHABURI' },
  { format: 'Hyper', code: '11252', nameEn: 'BigC Sainoi', nameTh: 'บิ๊กซี ไทรน้อย', division: 'Bangkok West', province: 'NONTHABURI' },
  { format: 'Hyper', code: '15069', nameEn: 'Food Place The Old Siam', nameTh: 'Food Place ดิโอลด์สยาม', division: 'Bangkok Central', province: 'BANGKOK' },
  { format: 'Hyper', code: '11199', nameEn: 'BigC Issaraphap', nameTh: 'บิ๊กซี-อิสรภาพ', division: 'Bangkok Central', province: 'BANGKOK' },
  { format: 'Hyper', code: '11128', nameEn: 'BigC Suksawat', nameTh: 'บิ๊กซี-สุขสวัสดิ์', division: 'Bangkok South', province: 'SAMUTPRAKAN' },
  { format: 'Hyper', code: '15007', nameEn: 'Food Place Prachauthit 90', nameTh: 'Food Place ประชาอุทิศ 90', division: 'Bangkok South', province: 'SAMUTPRAKAN' },
  { format: 'BCM', code: '14001', nameEn: 'JBO Samrong', nameTh: 'บิ๊กซี-JBO สำโรง', division: 'Bangkok South', province: 'SAMUTPRAKAN' },
  { format: 'Hyper', code: '11138', nameEn: 'BigC Samrong 1', nameTh: 'บิ๊กซี-สำโรง', division: 'Bangkok South', province: 'SAMUTPRAKAN' },
  { format: 'Hyper', code: '11106', nameEn: 'BigC Bangphlee', nameTh: 'บิ๊กซี-บางพลี', division: 'Bangkok South', province: 'SAMUTPRAKAN' },
  { format: 'Hyper', code: '11210', nameEn: 'BigC Extra Mega Bangna', nameTh: 'บิ๊กซี-Extra เมกะ บางนา', division: 'Bangkok South', province: 'SAMUTPRAKAN' },
  { format: 'Hyper', code: '15064', nameEn: 'Food Place Nam Daeng', nameTh: 'Food Place หนามแดง', division: 'Bangkok South', province: 'SAMUTPRAKAN' },
  { format: 'Hyper', code: '11123', nameEn: 'BigC Samutprakarn', nameTh: 'บิ๊กซี-สมุทรปราการ', division: 'Bangkok South', province: 'SAMUTPRAKAN' },
  { format: 'AB', code: 'AB3', nameEn: 'AB:MEGA BANGNA', nameTh: 'AB:MEGA BANGNA', division: 'Bangkok South', province: 'SAMUTPRAKAN' },
  { format: 'Hyper', code: '11108', nameEn: 'BigC Rangsit 1', nameTh: 'บิ๊กซี-รังสิต 1', division: 'Bangkok North', province: 'PATHUMTHANI' },
  { format: 'Hyper', code: '11148', nameEn: 'BigC Lam Luk Ka', nameTh: 'บิ๊กซี-ลำลูกกา', division: 'Bangkok North', province: 'PATHUMTHANI' },
  { format: 'Hyper', code: '11161', nameEn: 'BigC Navanakorn', nameTh: 'บิ๊กซี-นวนคร', division: 'Bangkok North', province: 'PATHUMTHANI' },
  { format: 'AB', code: 'AB21', nameEn: 'AB:FUTURE PARK RANGSIT', nameTh: 'AB:FUTURE PARK RANGSIT', division: 'Bangkok North', province: 'PATHUMTHANI' },
  { format: 'Hyper', code: '11162', nameEn: 'BigC Rangsit Klong 6', nameTh: 'บิ๊กซี-รังสิตคลองหก', division: 'Bangkok North', province: 'PATHUMTHANI' },
  { format: 'Hyper', code: '11193', nameEn: 'BigC Extra Lamlukka Klong 4', nameTh: 'บิ๊กซี-Extra ลำลูกกา คลอง 4', division: 'Bangkok North', province: 'PATHUMTHANI' },
  { format: 'Hyper', code: '11198', nameEn: 'BigC Rangsit Klong 3', nameTh: 'บิ๊กซี-รังสิต คลอง 3', division: 'Bangkok North', province: 'PATHUMTHANI' },
  { format: 'Hyper', code: '11234', nameEn: 'BigC Pathumthani', nameTh: 'บิ๊กซี-ปทุมธานี', division: 'Bangkok North', province: 'PATHUMTHANI' },
  { format: 'Hyper', code: '11107', nameEn: 'BigC Nakornpathom', nameTh: 'บิ๊กซี-นครปฐม', division: 'Bangkok West', province: 'NAKHONPATHOM' },
  { format: 'Hyper', code: '11141', nameEn: 'BigC Oamyai', nameTh: 'บิ๊กซี-อ้อมใหญ่', division: 'Bangkok West', province: 'NAKHONPATHOM' },
  { format: 'BCM', code: '15050', nameEn: 'BMK Phutthamonthon Sai 5', nameTh: 'BMK พุทธมณฑลสาย 5', division: 'Bangkok West', province: 'NAKHONPATHOM' },
  { format: 'Hyper', code: '11224', nameEn: 'BigC Kanchanaburi', nameTh: 'บิ๊กซี-กาญจนบุรี', division: 'West', province: 'KANCHANABURI' },
  { format: 'BCM', code: '15016', nameEn: 'BMK Tha Rue', nameTh: 'BMK ท่าเรือ (กาญจนบุรี)', division: 'West', province: 'KANCHANABURI' },
  { format: 'Hyper', code: '11147', nameEn: 'BigC Ratchaburi', nameTh: 'บิ๊กซี-ราชบุรี', division: 'West', province: 'RATCHABURI' },
  { format: 'Hyper', code: '11157', nameEn: 'BigC Ban Pong', nameTh: 'บิ๊กซี-บ้านโป่ง', division: 'West', province: 'RATCHABURI' },
  { format: 'Hyper', code: '11218', nameEn: 'BigC Samutsongkram', nameTh: 'บิ๊กซี-สมุทรสงคราม', division: 'West', province: 'SAMUTSONGKHRAM' },
  { format: 'Hyper', code: '11168', nameEn: 'BigC Mahachai', nameTh: 'บิ๊กซี-มหาชัย', division: 'West', province: 'SAMUTSAKHON' },
  { format: 'Hyper', code: '11254', nameEn: 'BigC Mahachai 2', nameTh: 'บิ๊กซี มหาชัย 2', division: 'West', province: 'SAMUTSAKHON' },
  { format: 'BCM', code: '15053', nameEn: 'Panthai Norasing', nameTh: 'BMK พันท้ายนรสิงห์', division: 'West', province: 'SAMUTSAKHON' },
  { format: 'Hyper', code: '11260', nameEn: 'BigC Hauhin Marche', nameTh: 'บิ๊กซี-หัวหินมาร์เช่', division: 'West', province: 'PRACHUAPKHIRIKHAN' },
  { format: 'BCM', code: '15020', nameEn: 'BMK Huahin', nameTh: 'BMK หัวหิน', division: 'West', province: 'PRACHUAPKHIRIKHAN' },
  { format: 'Hyper', code: '11120', nameEn: 'BigC Petchburi', nameTh: 'บิ๊กซี-เพชรบุรี', division: 'West', province: 'PHETCHABURI' },
  { format: 'BCM', code: '15019', nameEn: 'BMK Chaam', nameTh: 'BMK ชะอำ', division: 'West', province: 'PHETCHABURI' },
  { format: 'Hyper', code: '11139', nameEn: 'BigC Pattani', nameTh: 'บิ๊กซี-ปัตตานี', division: 'South 2', province: 'PATTANI' },
  { format: 'Hyper', code: '11259', nameEn: 'BigC Yala', nameTh: 'บิ๊กซี-ยะลา', division: 'South 2', province: 'YALA' },
  { format: 'Hyper', code: '11121', nameEn: 'BigC Hadyai', nameTh: 'บิ๊กซี-หาดใหญ่', division: 'South 2', province: 'SONGKHLA' },
  { format: 'Hyper', code: '11186', nameEn: 'BigC Extra Hatyai 2', nameTh: 'บิ๊กซี-Extra หาดใหญ่ 2', division: 'South 2', province: 'SONGKHLA' },
  { format: 'Hyper', code: '11229', nameEn: 'BigC Na Thawi', nameTh: 'บิ๊กซี-นาทวี', division: 'South 2', province: 'SONGKHLA' },
  { format: 'BCM', code: '15029', nameEn: 'BMK Ranot', nameTh: 'BMK ระโนด (สงขลา)', division: 'South 2', province: 'SONGKHLA' },
  { format: 'Hyper', code: '11244', nameEn: 'BigC Sattahip', nameTh: 'บิ๊กซี-สัตหีบ', division: 'East', province: 'CHONBURI' }
];

const authenRows = stores.map((s) => ({
  Format: s.format,
  'Store ID': s.code,
  'Store Name_EN': s.nameEn,
  'Store Name_TH': s.nameTh,
  VP: s.division,
  Province: s.province
}));

const questions = [
  // Fresh Food
  { format: 'Hyper', qsdes: 'q1', area: 'Fresh Food', topic: 'การแต่งกายของพนักงานแผนกสด', question: 'การแต่งกาย สวมหมวก ผ้ากันเปื้อน และความสะอาดเรียบร้อยของพนักงานแผนกอาหารสด' },
  { format: 'Hyper', qsdes: 'q2', area: 'Fresh Food', topic: 'ความสดใหม่และการจัดเรียงสินค้าสด', question: 'สินค้าอาหารสด ผัก ผลไม้ เนื้อสัตว์ มีความสดใหม่ ไม่มีสินค้าเน่าเสียหรือหมดอายุวางขาย' },
  { format: 'Hyper', qsdes: 'q3', area: 'Fresh Food', topic: 'อุณหภูมิตู้แช่ตู้เย็นอาหารสด', question: 'ตู้แช่เย็นและตู้แช่แข็งอาหารสดรักษาอุณหภูมิตามมาตรฐาน และมีป้ายแสดงอุณหภูมิชัดเจน' },
  { format: 'Hyper', qsdes: 'q4', area: 'Fresh Food', topic: 'สุขอนามัยและความสะอาดเครื่องมือ', question: 'ความสะอาดของเครื่องมือ อุปกรณ์ เขียง มีด และพื้นที่แปรรูปอาหารสด' },

  // Town Center & Food Court
  { format: 'Hyper', qsdes: 'q5', area: 'Town Center & Food Court', topic: 'ความสะอาดโต๊ะและเก้าอี้ศูนย์อาหาร', question: 'ความสะอาดของโต๊ะ เก้าอี้ และพื้นที่บริการในศูนย์อาหาร (Food Court)' },
  { format: 'Hyper', qsdes: 'q6', area: 'Town Center & Food Court', topic: 'ป้ายแสดงราคาและเมนูอาหาร', question: 'ร้านค้าเช่ามีป้ายแสดงราคาอาหารและสินค้าชัดเจน เป็นไปตามมาตรฐาน' },
  { format: 'Hyper', qsdes: 'q7', area: 'Town Center & Food Court', topic: 'จุดบริการภาชนะและช้อนส้อม', question: 'จุดอบฆ่าเชื้อช้อนส้อมมีความสะอาด ปลอดภัย มีภาชนะพร้อมใช้งานเพียงพอ' },

  // Carpark & Toilets
  { format: 'Hyper', qsdes: 'q8', area: 'Carpark & Toilets', topic: 'ความสะอาดและความพร้อมของห้องน้ำ', question: 'ห้องน้ำสะอาด ไม่มีกลิ่นเหม็น มีน้ำมัน สบู่ กระดาษชำระพร้อมใช้งาน' },
  { format: 'Hyper', qsdes: 'q9', area: 'Carpark & Toilets', topic: 'การจัดการขยะรอบบริเวณห้าง', question: 'ถังขยะรอบอาคารและลานจอดรถไม่เต็มล้น มีการจัดเก็บและทำความสะอาดสม่ำเสมอ' },
  { format: 'Hyper', qsdes: 'q10', area: 'Carpark & Toilets', topic: 'ความปลอดภัยและไฟส่องสว่างลานจอดรถ', question: 'ไฟส่องสว่างลานจอดรถทำงานปกติ ไม่มีจุดอับสายตา และมีเจ้าหน้าที่รักษาความปลอดภัย' },

  // Dry Food
  { format: 'Hyper', qsdes: 'q11', area: 'Dry Food', topic: 'การจัดเรียงสินค้าและความพร้อมขาย', question: 'สินค้าบนชั้นวางจัดเรียงเต็มหน้าชั้น ดึงสินค้ามาหน้าชาร์จเรียบร้อย ไม่โปร่งว่าง' },
  { format: 'Hyper', qsdes: 'q12', area: 'Dry Food', topic: 'ป้ายราคาตรงกับสินค้า', question: 'ป้ายราคาตรงกับตำแหน่งสินค้า แสดงราคาโปรโมชั่นถูกต้องชัดเจน' },
  { format: 'Hyper', qsdes: 'q13', area: 'Dry Food', topic: 'การจัดการสินค้าหมดอายุ (FIFO)', question: 'สินค้าใกล้วันหมดอายุได้รับการจัดการตามหลัก FIFO และป้ายลดราคาชัดเจน' },
  { format: 'Hyper', qsdes: 'q14', area: 'Dry Food', topic: 'ความสะอาดชั้นวางและป้ายสินค้า', question: 'ชั้นวางสินค้าและป้ายหมวดหมู่สะอาด ไม่มีฝุ่นเกาะ หรือชำรุดเสียหาย' },

  // Back of House
  { format: 'Hyper', qsdes: 'q15', area: 'Back of House', topic: 'เส้นทางหนีไฟและอุปกรณ์ดับเพลิง', question: 'เส้นทางหนีไฟ ป้ายทางออกฉุกเฉิน และถังดับเพลิงไม่มีสิ่งของวางกีดขวาง' },
  { format: 'Hyper', qsdes: 'q16', area: 'Back of House', topic: 'การจัดเก็บสินค้าในคลังสินค้า', question: 'การจัดวางสินค้าในคลังหลังร้านเป็นหมวดหมู่ ปลอดภัย ไม่ซ้อนสูงเกินมาตรฐาน' },
  { format: 'Hyper', qsdes: 'q17', area: 'Back of House', topic: 'ความสะอาดและความเป็นระเบียบหลังร้าน', question: 'ความสะอาดของพื้นที่คลังสินค้า พาเลทวางสินค้า และห้องพักพนักงาน' },

  // Entrance & Service
  { format: 'Hyper', qsdes: 'q18', area: 'Entrance & Service', topic: 'ป้ายราคาและสื่อส่งเสริมการขายหน้าห้าง', question: 'ป้ายโปรโมชั่น สื่อประชาสัมพันธ์ และป้ายทางเข้าห้างสภาพดี ไม่ชำรุด' },
  { format: 'Hyper', qsdes: 'q19', area: 'Entrance & Service', topic: 'ความสะอาดและจำนวนรถเข็นตระกร้า', question: 'รถเข็นและตระกร้าสินค้ามีความสะอาด พร้อมใช้งานเพียงพอ ณ จุดทางเข้า' },
  { format: 'Hyper', qsdes: 'q20', area: 'Entrance & Service', topic: 'การบริการลูกค้าและจุดชำระเงิน', question: 'แคชเชียร์และพนักงานจุดบริการลูกค้าเปิดช่องบริการเหมาะสม พนักงานสุภาพ' },
  { format: 'Hyper', qsdes: 'q21', area: 'Entrance & Service', topic: 'ระบบความปลอดภัยและประตูอัตโนมัติ', question: 'ประตูเข้า-ออก เครื่องตรวจความปลอดภัย และระบบกั้นทางทำงานเป็นปกติ' },
  { format: 'Hyper', qsdes: 'q22', area: 'Entrance & Service', topic: 'อุปกรณ์ความปลอดภัยและป้ายเตือน', question: 'มีป้ายเตือนพื้นเปียกหรือสัญลักษณ์ความปลอดภัยในจุดที่อาจเกิดอุบัติเหตุ' }
];

// Duplicate questions for BCM and AB
const bcmQuestions = questions.map(q => ({ ...q, format: 'BCM' }));
const abQuestions = questions.map(q => ({ ...q, format: 'AB' }));

const allQsRows = [...questions, ...bcmQuestions, ...abQuestions].map(q => ({
  Format: q.format,
  qsdes: q.qsdes,
  area: q.area,
  topic: q.topic,
  question: q.question
}));

// Images for evidence/questions
const sampleImages = [
  'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80',
  'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=800&q=80',
  'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=800&q=80',
  'https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?w=800&q=80'
];

// Generate Evaluation Rows for hyp, bcm, ab
function generateEvalRows(storeList) {
  const hyp = [];
  const bcm = [];
  const ab = [];

  storeList.forEach((store) => {
    // Round 1 evaluation
    const r1Row = {
      Format: store.format,
      'Store ID': store.code,
      'Store Name_EN': store.nameEn,
      'Store Name_TH': store.nameTh,
      VP: store.division,
      Province: store.province,
      Round: '1',
      'Overall Comment': 'พื้นที่โดยรวม สะอาดน่าเดิน สินค้าหลากหลายไม่มีของขาดเป็นจำนวนมาก'
    };

    // Round 2 evaluation
    const r2Row = {
      Format: store.format,
      'Store ID': store.code,
      'Store Name_EN': store.nameEn,
      'Store Name_TH': store.nameTh,
      VP: store.division,
      Province: store.province,
      Round: '2',
      'Overall Comment': 'ปรับปรุงการจัดเรียงสินค้า ป้ายราคา และทำความสะอาดพื้นที่หลังร้านตาม Action Plan เรียบร้อยแล้ว'
    };

    questions.forEach((q, idx) => {
      const qKey = q.qsdes;
      // Assign realistic scores for Round 1
      let ansR1 = 'Green';
      let commentR1 = '';
      let imgR1 = '';

      if (idx === 1) { // q2
        ansR1 = 'Yellow';
        commentR1 = 'พบสินค้าสไลด์บางส่วนใกล้วันหมดอายุจัดเรียงปะปนกับสินค้าใหม่';
        imgR1 = sampleImages[0];
      } else if (idx === 8) { // q9
        ansR1 = 'Red';
        commentR1 = 'พบถังขยะและเศษกล่องกระดาษกีดขวางบริเวณทางเดินด้านข้าง';
        imgR1 = sampleImages[1];
      } else if (idx === 10) { // q11
        ansR1 = 'Yellow';
        commentR1 = 'สินค้าบนชั้นวางโปร่งว่าง ไม่เติมสินค้าให้เต็มหน้าชาร์จ';
        imgR1 = sampleImages[2];
      } else if (idx === 14) { // q15
        ansR1 = 'Red';
        commentR1 = 'มีรถเข็นและกล่องวางกีดขวางทางหนีไฟหลังร้าน';
        imgR1 = sampleImages[3];
      }

      r1Row[qKey] = ansR1;
      r1Row[`${qKey}_comment`] = commentR1;
      r1Row[`${qKey}_image`] = imgR1;

      // In Round 2, issues corrected
      let ansR2 = 'Green';
      let commentR2 = '';
      let imgR2 = '';

      if (ansR1 === 'Red' || ansR1 === 'Yellow') {
        ansR2 = 'Green';
        commentR2 = 'ได้รับการแก้ไขและทำความสะอาดตามมาตรฐานแล้ว';
        imgR2 = imgR1;
      }

      r2Row[qKey] = ansR2;
      r2Row[`${qKey}_comment`] = commentR2;
      r2Row[`${qKey}_image`] = imgR2;
    });

    if (store.format === 'Hyper') {
      hyp.push(r1Row, r2Row);
    } else if (store.format === 'BCM') {
      bcm.push(r1Row, r2Row);
    } else if (store.format === 'AB') {
      ab.push(r1Row, r2Row);
    }
  });

  return { hyp, bcm, ab };
}

const { hyp, bcm, ab } = generateEvalRows(stores);

const finalData = {
  fetchedAt: new Date().toISOString(),
  authen: authenRows,
  qs: allQsRows,
  hyp,
  bcm,
  ab
};

const targetPath = path.join(__dirname, 'src', 'data', 'sheetBackup.json');
fs.writeFileSync(targetPath, JSON.stringify(finalData, null, 2), 'utf8');
console.log('Successfully written clean sheetBackup.json to', targetPath);
console.log('Authen stores count:', authenRows.length);
console.log('QS questions count:', allQsRows.length);
console.log('HYP rows count:', hyp.length);
console.log('BCM rows count:', bcm.length);
console.log('AB rows count:', ab.length);
