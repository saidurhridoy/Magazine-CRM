import { useState, useEffect, useRef, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

/* ─── IDs ─────────────────────────────────────────────── */
let _i = 1;
const nid = () => `id${_i++}_${Math.random().toString(36).slice(2,6)}`;

/* ─── CONFIG ──────────────────────────────────────────── */
const DEPTS = ['Management','Brand/Marketing','Supply Chain/Procurement','Accounts','Sales','Technical','Other'];
const NOTE_TYPES = ['visit','call','email','whatsapp','meeting','other'];
const STATUSES = ['Active','Prospect','Follow-up','Cold','Inactive','Lost'];
const SC = {
  'Active':    {bg:'#dcfce7',tx:'#166534',dot:'#16a34a'},
  'Prospect':  {bg:'#dbeafe',tx:'#1e3a8a',dot:'#2563eb'},
  'Follow-up': {bg:'#fef9c3',tx:'#713f12',dot:'#ca8a04'},
  'Cold':      {bg:'#f3f4f6',tx:'#374151',dot:'#9ca3af'},
  'Inactive':  {bg:'#fee2e2',tx:'#991b1b',dot:'#ef4444'},
  'Lost':      {bg:'#f3e8ff',tx:'#6b21a8',dot:'#9333ea'},
};
const PC = {
  A:{bg:'#fee2e2',tx:'#991b1b',label:'A — High'},
  B:{bg:'#fef9c3',tx:'#713f12',label:'B — Med'},
  C:{bg:'#dcfce7',tx:'#166534',label:'C — Low'},
};
const NOTE_COLORS = {visit:'#16a34a',call:'#7c3aed',email:'#d97706',whatsapp:'#15803d',meeting:'#0284c7',other:'#9ca3af'};
const DEFAULT_CATS = [
  {id:'c1',name:'Architect',color:'#6366f1'},
  {id:'c2',name:'Real Estate',color:'#0d9488'},
  {id:'c3',name:'Interior',color:'#d97706'},
  {id:'c4',name:'Ceramics',color:'#dc2626'},
  {id:'c5',name:'Agency',color:'#7c3aed'},
  {id:'c6',name:'Electronics',color:'#0284c7'},
  {id:'c7',name:'Building Materials',color:'#ea580c'},
];

/* ─── DATA FACTORIES ──────────────────────────────────── */
const mk=(cat,type,co,addr,lat,lng,ph,em,web,st,pr,pot,dues,dueD,lv,lc,nf,vi,notes,contacts,tags)=>
  ({id:nid(),cat,type,company:co,address:addr,lat,lng,phone:ph,email:em,website:web,
    status:st,priority:pr,potential:pot,dues,dueDate:dueD,lastVisit:lv,lastComm:lc,
    nextFollowUp:nf,visits:vi,notes:notes||[],contacts:contacts||[],tags:tags||[],
    created:'2026-01-01'});
const ct=(name,desig,dept,ph,em,primary)=>({id:nid(),name,desig,dept,phone:ph,email:em,primary:!!primary});
const nt=(text,type,date)=>({id:nid(),text,type,date});

/* ─── DEFAULT CLIENTS ─────────────────────────────────── */
const DEFAULT_CLIENTS = [
// ── ARCHITECTS ──
mk('Architect','Architecture Firm','Sthapotik Nirman',
  'Flat-D4, House-37, Road-27, Block-A, Banani, Dhaka-1213',23.7942,90.4068,'','','',
  'Prospect','B','High',0,'','','','2026-06-25',0,[],[
  ct('Md Sazedur Rahman Liton','Principal Architect','Management','','',true),
  ct('Md Nahid Hasan Tuhin','Sr. Architect','Supply Chain/Procurement','','',false),
  ct('Ar. Ferdaous Howlader','Architect','Brand/Marketing','','',false),
],['Architecture Firm']),

mk('Architect','Architecture Firm','Volume Zero Ltd.',
  'House-135, Road-4, Block-A, Banani, Dhaka-1213',23.7935,90.4062,'','','',
  'Active','A','High',15000,'2026-07-31','2026-05-15','2026-05-20','2026-06-15',3,
  [nt('Met Ar. Foyez Ullah. Premium tile interest for Baridhara project. Sending samples next week.','visit','2026-05-15')],[
  ct('Ar. Mohammad Foyez Ullah','Principal Architect','Management','01711-XXXXXX','',true),
  ct('Ar. Kazi Bashir Ahmed','Sr. Architect','Supply Chain/Procurement','','',false),
  ct('Ar. H M Fozla Rabby','Architect','Brand/Marketing','','',false),
  ct('Md Ismail Moonna','Admin','Accounts','','',false),
],['Key Account']),

mk('Architect','Architecture Firm','R.E.D Consultant & Zero D JV',
  'House-91, Road 9-A, Dhanmondi, Dhaka-1209',23.7468,90.3748,'','','',
  'Active','A','High',0,'','2026-04-10','2026-05-01','2026-06-10',2,[],[
  ct('Ar. Mohammad Amimul Ehsan','Lead Architect','Management','','',true),
  ct('Ar. Nazmul Ahmed Roni','Architect','Supply Chain/Procurement','','',false),
  ct('Ar. Shahriar Mannan','Architect','Brand/Marketing','','',false),
],[]),

mk('Architect','Architecture Firm','Cube Inside Design Ltd',
  'House 5, Road 5, Block I, Banani, Dhaka-1213',23.7931,90.4059,'','','',
  'Follow-up','B','Medium',8500,'2026-06-30','2026-03-20','2026-04-15','2026-06-20',2,[],[
  ct('Md Shakhawat Hossain','CEO','Management','','',true),
  ct('Mr. Ahmed Firoz Ul Hoque','Manager','Accounts','','',false),
  ct('Ar. Khandaker Ashifuzzaman','Sr. Architect','Supply Chain/Procurement','','',false),
],[]),

mk('Architect','Architecture Firm','Maverick Eye Architects',
  '152/2a, Green Road, Panthapath, Dhaka',23.7510,90.3882,'','','',
  'Prospect','B','High',0,'','','','2026-06-25',0,[],[
  ct('Ar. Md. Musfaqul Ahsan','Principal','Management','','',true),
  ct('Ar. Md Mokarrom Hossain','Sr. Architect','Supply Chain/Procurement','','',false),
],[]),

mk('Architect','Architecture Firm','TKNRK – Tanya Karim NR Khan',
  'House 24, Road 9A, Dhanmondi, Dhaka-1209',23.7464,90.3742,'','','',
  'Active','A','High',25000,'2026-07-15','2026-05-28','2026-06-01','2026-06-28',5,
  [nt('Excellent meeting. Ar. Tanya confirmed specification for luxury Gulshan project. Follow up on BDT 25,000 payment.','visit','2026-05-28')],[
  ct('Ar. Tanya Karim','Principal Architect','Management','01XXXXXXXXX','tanya@tknrk.com',true),
  ct('Ar. N R Khan','Partner','Management','','',false),
  ct('Ar. Farheen Islam','Architect','Supply Chain/Procurement','','',false),
  ct('Ar. Moushumi','Architect','Brand/Marketing','','',false),
  ct('Ms. Nadia Afreen','Architect','Supply Chain/Procurement','','',false),
],['Key Account','VIP']),

mk('Architect','Architecture Firm','Shatotto Architect',
  'Road 9A, Dhanmondi, Dhaka-1209',23.7460,90.3745,'','','',
  'Prospect','A','High',0,'','2026-04-05','2026-04-20','2026-06-05',1,[],[
  ct('Ar. Rafiq Azam','Principal Architect','Management','','',true),
],['Top Architect']),

mk('Architect','Architecture Firm','Mattra Architectures Ltd',
  'House 259, Road 19, Mohakhali DOHS, Dhaka',23.7939,90.4073,'','','',
  'Active','B','Medium',0,'','2026-05-10','2026-05-10','2026-07-01',2,[],[
  ct('Ar. S M Shakiruzzaman','Principal','Management','','',true),
  ct('Ar. Rummana Jannat','Architect','Supply Chain/Procurement','','',false),
],[]),

mk('Architect','Architecture Firm','Studio Morphogenesis Limited',
  'Suite-2D, House-11, Road-14, Gulshan-1, Dhaka-1212',23.7803,90.4147,'','','',
  'Follow-up','B','High',12000,'2026-07-31','2026-04-22','2026-05-05','2026-06-22',2,[],[
  ct('Ar. Shahla K Kabir','Founder','Management','','',true),
  ct('Ar. Shahadat Shakil','Associate','Supply Chain/Procurement','','',false),
  ct('Ar. Minhaz Bin Gaffar','Architect','Brand/Marketing','','',false),
],[]),

mk('Architect','Architecture Firm','EKAR – Ehsan Khan Architects',
  '25 Gulshan Avenue, TajCasalina 5F, Gulshan-1',23.7805,90.4150,'','','',
  'Active','A','High',0,'','2026-06-01','2026-06-04','2026-07-01',4,[],[
  ct('Ar. Ehsan Khan','Principal Architect','Management','','',true),
  ct('Ar. Rifat','Architect','Supply Chain/Procurement','','',false),
  ct('Ar. Safa Binte Saifullah','Architect','Brand/Marketing','','',false),
],['Key Account']),

mk('Architect','Architecture Firm','Vistaara Architects (Pvt.) Ltd',
  'House No. 6, Road 137, Gulshan, Dhaka-1212',23.7950,90.4148,'','','',
  'Active','A','High',32000,'2026-08-15','2026-05-25','2026-06-02','2026-06-25',6,
  [nt('Long meeting with Ar. Mustafa Khalid Palash. 3 projects upcoming. Samples sent for review. Premium order expected.','visit','2026-05-25')],[
  ct('Ar. Mustafa Khalid Palash','Principal','Management','','',true),
  ct('Ar. Rezaur Rahman','Partner','Management','','',false),
  ct('Ar. Sifat Shahreen','Architect','Supply Chain/Procurement','','',false),
  ct('Mr. Sayed Saikat','Admin','Accounts','','',false),
],['Key Account','VIP']),

mk('Architect','Developer/Architect','Bay Developments Ltd.',
  "Bay's Edgewater, NE(N)12 North Avenue, Gulshan-2, Dhaka-1212",23.7948,90.4160,
  '88-02-55051803','bay@baydevelopments.com','https://www.baydevelopments.com',
  'Active','A','High',0,'','2026-05-30','2026-06-03','2026-07-01',5,[],[
  ct('Ar. Md. Mustafa Hasan Shamim','Lead Architect','Management','','',true),
  ct('Ar. Tarana Ferdous Karim','Architect','Supply Chain/Procurement','','',false),
  ct('Ar. Mahmud Islam','Architect','Brand/Marketing','','',false),
],['Key Account','Developer']),

mk('Architect','Developer/Architect','Shanta Properties Ltd.',
  'Shanta Western Tower, Level 10, 186 Bir Uttam Mir Shawkat Sarak, Dhaka-1208',23.7578,90.3919,'','','',
  'Prospect','A','High',0,'','','2026-05-15','2026-06-20',0,[],[
  ct('Ar. Sihaam Shaheed','Architect','Management','','',true),
],['Developer']),

// ── REAL ESTATE ──
mk('Real Estate','Developer','Eastern Housing Ltd.',
  'Plot-59, Block-B, Kemal Ataturk Avenue, Banani, Dhaka-1213',23.7940,90.4064,
  '55033669','info@easternhousing.com','https://www.easternhousing.com',
  'Active','A','High',45000,'2026-06-30','2026-05-28','2026-06-01','2026-06-28',7,
  [nt('Order confirmed — 2000 sqft ceramic tiles for Gulshan project. Advance payment pending, follow up urgently.','visit','2026-05-28')],[
  ct('Ar. Faisal Ahmed','Lead Architect','Management','','',true),
  ct('Ar. Niaj Muhammad Miajee','Architect','Management','','',false),
  ct('Mr. Hassan','Procurement Manager','Supply Chain/Procurement','01XXXXXXXXX','',false),
  ct('Ms. Akter','Finance Officer','Accounts','','',false),
  ct('Ms. Rahman','Brand Manager','Brand/Marketing','','',false),
],['Key Account','Priority Buyer']),

mk('Real Estate','Developer','Building Technology & Ideas (BTI)',
  'Celebration Point, Plot 3&5, Road 113/A, Gulshan-2, Dhaka-1212',23.7946,90.4154,
  '880-2-58816191','info@btibd.org','https://www.btibd.com',
  'Active','A','High',75000,'2026-07-15','2026-06-02','2026-06-05','2026-07-02',9,[],[
  ct('Ar. Mahadi Hassan','Lead Architect','Management','','',true),
  ct('Mr. Karim','Procurement Head','Supply Chain/Procurement','','',false),
  ct('Ms. Begum','Marketing Manager','Brand/Marketing','','',false),
  ct('Mr. Islam','Finance Manager','Accounts','','',false),
],['Key Account','Top Developer']),

mk('Real Estate','Developer','Rupayan Housing Estate Limited',
  'Rupayan Centre, 72 Mohakhali C/A, Dhaka-1212',23.7815,90.4001,
  '880-2-8822526','','https://www.rupayan.com',
  'Active','B','High',28000,'2026-08-01','2026-05-15','2026-05-20','2026-06-20',4,[],[
  ct('Mr. Hassan','Procurement Manager','Supply Chain/Procurement','','',true),
  ct('Ms. Begum','Marketing Executive','Brand/Marketing','','',false),
  ct('Mr. Alam','Accounts Manager','Accounts','','',false),
],['Active Buyer']),

mk('Real Estate','Developer','Navana Real Estate Ltd.',
  'Plot 3/A, Road 90, Gulshan-2, Dhaka',23.7948,90.4150,
  '88-02-58815305','shoubro@navana.com','https://www.navana-realstate.com',
  'Active','A','High',0,'','2026-05-25','2026-06-01','2026-07-01',6,[],[
  ct('Ar. Limon Ahmed','Architect','Management','','',true),
  ct('Mr. Chowdhury','Procurement Manager','Supply Chain/Procurement','','',false),
  ct('Ms. Ahmed','Finance Officer','Accounts','','',false),
],['Key Account']),

mk('Real Estate','Developer','Assurance Developments Ltd.',
  'Assurance Tower, 65/B Kemal Ataturk Avenue, Banani, Dhaka-1213',23.7935,90.4067,
  '09-606-222-444','info@assurance.com.bd','https://www.assurance.com.bd',
  'Follow-up','A','High',55000,'2026-06-15','2026-04-30','2026-05-10','2026-06-10',3,[],[
  ct('Architect Kashfia Ashraf','Architect','Management','','',true),
  ct('Ar. Sumayia Mahjabeen','Architect','Supply Chain/Procurement','','',false),
  ct('Mr. Rahman','Finance Manager','Accounts','','',false),
],['Payment Pending']),

mk('Real Estate','Developer','Sheltech (Pvt.) Ltd.',
  'Sheltech Tower, 60 Sheikh Russel Square, Kalabagan, Dhaka-1205',23.7505,90.3875,
  '09606445500','info@sheltech-bd.com','https://www.sheltech-bd.com',
  'Active','A','High',0,'','2026-06-03','2026-06-03','2026-07-05',8,[],[
  ct('Mr. Hossain','Procurement Director','Supply Chain/Procurement','','',true),
  ct('Ms. Islam','Marketing Manager','Brand/Marketing','','',false),
  ct('Mr. Khan','CFO','Accounts','','',false),
],['Key Account','Premium']),

mk('Real Estate','Developer','Shanta Holdings Limited',
  'Shanta Forum, East Tower, 187-188 Tejgaon I/A, Dhaka-1208',23.7578,90.3921,
  '8809638222777','marketing@shantaholdings.com','https://www.shantaholdings.com',
  'Active','A','High',125000,'2026-07-31','2026-05-20','2026-06-01','2026-06-20',5,
  [nt('Procurement team meeting. Order 5000+ sqft upcoming. Must collect BDT 1,25,000 outstanding before next order.','visit','2026-05-20')],[
  ct('Mr. Hossain','Head of Procurement','Supply Chain/Procurement','','',true),
  ct('Ms. Chowdhury','Brand Manager','Brand/Marketing','','',false),
  ct('Mr. Ali','Finance Controller','Accounts','','',false),
],['Key Account','Large Dues']),

mk('Real Estate','Developer','Concord Real Estate & Development Ltd.',
  'Concord Centre, 43 North C/A, Gulshan-2, Dhaka-1212',23.7946,90.4155,
  '8802222264127','shahriar@concordgroupbd.com','https://www.concordgroupbd.com',
  'Active','A','High',65000,'2026-08-15','2026-05-22','2026-06-02','2026-06-22',6,[],[
  ct('Mr. Shahriar','Procurement Director','Supply Chain/Procurement','','',true),
  ct('Ms. Ahmed','Marketing Head','Brand/Marketing','','',false),
  ct('Mr. Hossain','Finance Manager','Accounts','','',false),
],['Key Account','Large Group']),

mk('Real Estate','Developer','Bashundhara City Development Ltd.',
  'ABG Tower, Plot 440-442, Road-18, Bashundhara R/A, Dhaka-1229',23.8211,90.4295,
  '09611800005','','https://www.bashundhara-city.com',
  'Active','A','High',0,'','2026-05-18','2026-05-25','2026-07-01',4,[],[
  ct('Mr. Islam','Head of Procurement','Supply Chain/Procurement','','',true),
  ct('Ms. Begum','Brand Manager','Brand/Marketing','','',false),
],['Key Account']),

mk('Real Estate','Developer','Rangs Properties Ltd.',
  'Rangs Babylonia 11F, 246 Bir Uttam Mir Shawkat Sarak, Tejgaon I/A, Dhaka-1208',23.7575,90.3917,
  '','info@rangsproperties.com','https://www.rangsproperties.com',
  'Prospect','B','High',0,'','2026-03-15','2026-04-01','2026-06-15',1,[],[
  ct('Mr. Rasidul','Manager','Management','','',true),
],[]),

mk('Real Estate','Developer','Asset Developments & Holdings Ltd.',
  'Corporate HQ, 91 Gulshan Avenue, Dhaka-1212',23.7919,90.4143,
  '88-02-55068001','asset_corporate@asset.com.bd','https://www.asset.com.bd',
  'Prospect','B','Medium',0,'','','2026-03-20','2026-06-20',0,[],[
  ct('Mr. Karim','Purchase Manager','Supply Chain/Procurement','','',true),
],[]),

// ── INTERIOR ──
mk('Interior','Interior Design','Zero Inch Interiors Ltd',
  'House 14 Road-6/A, Sector 5, Uttara, Dhaka-1230',23.8755,90.3989,'','','',
  'Prospect','C','Medium',0,'','','','2026-07-10',0,[],[
  ct('Ar. Ariful Islam','Principal Designer','Management','','',true),
],[]),

mk('Interior','Interior Design','Circle Interior LTD.',
  'Dhaka',23.7700,90.4050,'','','',
  'Cold','C','Low',0,'','','','',0,[],[
  ct('MD. Kamruzzaman Ronnie','Director','Management','','',true),
],[]),

// ── CERAMICS ──
mk('Ceramics','Ceramics Supplier','RAK Ceramics Bangladesh Ltd.',
  'Dhaka Corporate Office, Gulshan, Dhaka',23.7810,90.4100,
  '','','https://www.rakceramics.com',
  'Active','A','High',0,'','2026-05-01','2026-05-10','2026-07-01',3,[],[
  ct('Mr. Ahmed','Sales Manager','Sales','','',true),
],[]),

// ── ELECTRONICS ──
mk('Electronics','Electronics','Transcom Electronics Ltd.',
  'Transcom Bhaban, Gulshan, Dhaka',23.7903,90.4130,'','','',
  'Prospect','C','Medium',0,'','','','',0,[],[],[]),

// ── BUILDING MATERIALS ──
mk('Building Materials','Steel & Materials','BSRM Steels Limited',
  'BSRM Corporate Office, Chattogram, Bangladesh',22.3569,91.7832,
  '','','https://www.bsrm.com',
  'Active','B','High',0,'','2026-04-20','2026-05-01','2026-07-01',2,[],[
  ct('Mr. Chowdhury','Sales Manager','Sales','','',true),
],[]),
];

/* ─── UTILITIES ──────────────────────────────────────── */
const fmt = d => d ? new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : '—';
const fmtBDT = n => n ? '৳'+Number(n).toLocaleString() : '৳0';
const getCatColor = (name,cats) => (cats.find(c=>c.name===name)||{}).color||'#6b7280';
const today = () => new Date().toISOString().split('T')[0];

/* ─── SMALL COMPONENTS ───────────────────────────────── */
const StatusBadge = ({status}) => {
  const s = SC[status]||SC['Cold'];
  return <span style={{display:'inline-flex',alignItems:'center',gap:4,padding:'3px 9px',borderRadius:20,fontSize:11,fontWeight:600,background:s.bg,color:s.tx}}>
    <span style={{width:6,height:6,borderRadius:'50%',background:s.dot,flexShrink:0}}/>
    {status}
  </span>;
};
const PriBadge = ({priority}) => {
  const p = PC[priority]||PC['B'];
  return <span style={{padding:'2px 7px',borderRadius:5,fontSize:11,fontWeight:700,background:p.bg,color:p.tx}}>{p.label}</span>;
};
const Btn = ({children,onClick,variant='outline',sm,style={}}) => {
  const base = {display:'inline-flex',alignItems:'center',gap:5,padding:sm?'5px 11px':'8px 15px',borderRadius:8,fontSize:sm?12:13,fontWeight:500,cursor:'pointer',border:'none',transition:'all .15s',...style};
  const variants = {
    primary: {background:'#1d4ed8',color:'#fff'},
    outline: {background:'#fff',color:'#374151',border:'1px solid #e2e8f0'},
    danger:  {background:'#fee2e2',color:'#991b1b'},
    ghost:   {background:'none',color:'#94a3b8',padding:'4px 6px'},
  };
  return <button onClick={onClick} style={{...base,...variants[variant]}}>{children}</button>;
};

/* ─── MAP VIEW ───────────────────────────────────────── */
function MapView({clients}){
  const mapEl = useRef(null);
  const mapRef = useRef(null);
  const mks = useRef([]);

  const addMarkers = () => {
    const map = mapRef.current; if(!map||!window.L) return;
    const L = window.L;
    mks.current.forEach(m=>map.removeLayer(m)); mks.current=[];
    clients.forEach(c=>{
      if(!c.lat||!c.lng) return;
      const dot=(SC[c.status]||SC['Cold']).dot;
      const icon=L.divIcon({className:'',html:`<div style="width:14px;height:14px;border-radius:50%;background:${dot};border:2.5px solid white;box-shadow:0 2px 8px rgba(0,0,0,.35)"></div>`,iconSize:[14,14],iconAnchor:[7,7],popupAnchor:[0,-12]});
      const m=L.marker([c.lat,c.lng],{icon}).addTo(map).bindPopup(
        `<div style="font-family:system-ui;min-width:200px">
          <b style="font-size:13px;display:block;margin-bottom:3px">${c.company}</b>
          <span style="font-size:11px;color:#6b7280">${c.cat} · </span><b style="font-size:11px;color:${dot}">${c.status}</b>
          <p style="font-size:11px;color:#374151;margin:5px 0 0">${c.address}</p>
          ${c.phone?`<p style="font-size:11px;color:#6b7280;margin:3px 0">📞 ${c.phone}</p>`:''}
          ${c.dues>0?`<div style="margin-top:6px;padding:4px 8px;background:#fee2e2;border-radius:4px;font-size:12px;color:#991b1b;font-weight:700">Dues: ${fmtBDT(c.dues)}</div>`:''}
        </div>`
      );
      mks.current.push(m);
    });
  };

  useEffect(()=>{
    if(!document.getElementById('lf-css')){
      const l=document.createElement('link'); l.id='lf-css'; l.rel='stylesheet';
      l.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
      document.head.appendChild(l);
    }
    const init=()=>{
      if(!mapEl.current||mapRef.current) return;
      const L=window.L;
      const map=L.map(mapEl.current,{center:[23.7808,90.4042],zoom:12});
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(map);
      mapRef.current=map; addMarkers();
    };
    if(window.L){setTimeout(init,60);}
    else{
      const s=document.createElement('script');
      s.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
      s.onload=()=>setTimeout(init,60); document.head.appendChild(s);
    }
    return ()=>{ if(mapRef.current){mapRef.current.remove();mapRef.current=null;} };
  },[]);
  useEffect(()=>{ addMarkers(); },[clients]);

  return <div>
    <div style={{display:'flex',gap:12,flexWrap:'wrap',marginBottom:14}}>
      {Object.entries(SC).map(([s,v])=>(
        <div key={s} style={{display:'flex',alignItems:'center',gap:5,fontSize:12,color:'#374151'}}>
          <div style={{width:10,height:10,borderRadius:'50%',background:v.dot}}/>{s}
        </div>
      ))}
    </div>
    <div style={{borderRadius:14,overflow:'hidden',border:'1px solid #e2e8f0',boxShadow:'0 2px 12px rgba(0,0,0,.06)'}}>
      <div ref={mapEl} style={{height:580,width:'100%',background:'#f1f5f9'}}/>
    </div>
  </div>;
}

/* ─── DASHBOARD ──────────────────────────────────────── */
function Dashboard({clients,categories}){
  const active = clients.filter(c=>c.status==='Active').length;
  const followUp = clients.filter(c=>c.status==='Follow-up').length;
  const totalDues = clients.reduce((a,c)=>a+(Number(c.dues)||0),0);
  const catData = categories.map(cat=>({name:cat.name.length>11?cat.name.slice(0,11)+'…':cat.name,full:cat.name,count:clients.filter(c=>c.cat===cat.name).length,color:cat.color})).filter(d=>d.count>0);
  const statusData = Object.entries(clients.reduce((a,c)=>{a[c.status]=(a[c.status]||0)+1;return a;},{}));
  const recentVisits = clients.filter(c=>c.lastVisit).sort((a,b)=>new Date(b.lastVisit)-new Date(a.lastVisit)).slice(0,7);
  const topDues = clients.filter(c=>c.dues>0).sort((a,b)=>b.dues-a.dues).slice(0,6);
  const KPI = ({label,val,sub,color='#0f172a'}) => (
    <div style={{background:'#fff',borderRadius:14,border:'1px solid #e8edf2',padding:'18px 20px'}}>
      <div style={{fontSize:10,color:'#94a3b8',fontWeight:700,textTransform:'uppercase',letterSpacing:'1px',marginBottom:8}}>{label}</div>
      <div style={{fontSize:26,fontWeight:800,color,lineHeight:1}}>{val}</div>
      <div style={{fontSize:12,color:'#94a3b8',marginTop:5}}>{sub}</div>
    </div>
  );
  return <div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:14,marginBottom:20}}>
      <KPI label="Total Clients" val={clients.length} sub={`${categories.length} categories`}/>
      <KPI label="Active" val={active} sub={`${clients.filter(c=>c.status==='Prospect').length} prospects`} color="#16a34a"/>
      <KPI label="Follow-up" val={followUp} sub="Needs attention" color="#d97706"/>
      <KPI label="Total Dues" val={fmtBDT(totalDues)} sub={`${clients.filter(c=>c.dues>0).length} clients`} color="#dc2626"/>
    </div>
    <div style={{display:'grid',gridTemplateColumns:'3fr 2fr',gap:14,marginBottom:20}}>
      <div style={{background:'#fff',borderRadius:14,border:'1px solid #e8edf2',padding:18}}>
        <div style={{fontSize:12,fontWeight:700,color:'#374151',marginBottom:14,textTransform:'uppercase',letterSpacing:'.5px'}}>Clients by Category</div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={catData} margin={{top:0,right:8,left:-22,bottom:0}}>
            <XAxis dataKey="name" tick={{fontSize:10,fill:'#94a3b8'}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fontSize:10,fill:'#94a3b8'}} axisLine={false} tickLine={false}/>
            <Tooltip contentStyle={{borderRadius:8,border:'1px solid #e2e8f0',fontSize:12}} formatter={(v,n,p)=>[v,p.payload.full]}/>
            <Bar dataKey="count" radius={[5,5,0,0]}>
              {catData.map((e,i)=><Cell key={i} fill={e.color}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div style={{background:'#fff',borderRadius:14,border:'1px solid #e8edf2',padding:18}}>
        <div style={{fontSize:12,fontWeight:700,color:'#374151',marginBottom:14,textTransform:'uppercase',letterSpacing:'.5px'}}>Business Status</div>
        {statusData.map(([s,n])=>{const st=SC[s]||SC['Cold'];return(
          <div key={s} style={{marginBottom:9}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
              <span style={{fontSize:12,color:'#374151'}}>{s}</span>
              <span style={{fontSize:12,fontWeight:700,color:'#0f172a'}}>{n}</span>
            </div>
            <div style={{height:5,background:'#f1f5f9',borderRadius:3,overflow:'hidden'}}>
              <div style={{height:'100%',width:`${Math.round(n/clients.length*100)}%`,background:st.dot,borderRadius:3,transition:'width .5s'}}/>
            </div>
          </div>
        );})}
      </div>
    </div>
    <div style={{display:'grid',gridTemplateColumns:'1fr 300px',gap:14}}>
      <div style={{background:'#fff',borderRadius:14,border:'1px solid #e8edf2',padding:18,overflowX:'auto'}}>
        <div style={{fontSize:12,fontWeight:700,color:'#374151',marginBottom:14,textTransform:'uppercase',letterSpacing:'.5px'}}>Recent Field Visits</div>
        {recentVisits.length ? <table style={{width:'100%',borderCollapse:'collapse',minWidth:500}}>
          <thead><tr>{['Client','Category','Status','Last Visit','Next Follow-up','Dues'].map(h=>(
            <th key={h} style={{fontSize:10,fontWeight:700,color:'#94a3b8',textTransform:'uppercase',letterSpacing:'.5px',padding:'6px 10px',borderBottom:'1px solid #f1f5f9',textAlign:'left',whiteSpace:'nowrap'}}>{h}</th>
          ))}</tr></thead>
          <tbody>{recentVisits.map(c=>(
            <tr key={c.id}>
              <td style={{padding:'9px 10px',borderBottom:'1px solid #f8fafc'}}><div style={{fontSize:12,fontWeight:600,color:'#0f172a'}}>{c.company}</div></td>
              <td style={{padding:'9px 10px',borderBottom:'1px solid #f8fafc'}}><span style={{fontSize:11,padding:'2px 7px',borderRadius:4,background:getCatColor(c.cat,categories)+'20',color:getCatColor(c.cat,categories),fontWeight:600}}>{c.cat}</span></td>
              <td style={{padding:'9px 10px',borderBottom:'1px solid #f8fafc'}}><StatusBadge status={c.status}/></td>
              <td style={{padding:'9px 10px',borderBottom:'1px solid #f8fafc',fontSize:12,color:'#374151',whiteSpace:'nowrap'}}>{fmt(c.lastVisit)}</td>
              <td style={{padding:'9px 10px',borderBottom:'1px solid #f8fafc',fontSize:12,color:'#d97706',fontWeight:c.nextFollowUp?500:400,whiteSpace:'nowrap'}}>{fmt(c.nextFollowUp)}</td>
              <td style={{padding:'9px 10px',borderBottom:'1px solid #f8fafc',fontSize:12,fontWeight:600,color:c.dues>0?'#dc2626':'#94a3b8',whiteSpace:'nowrap'}}>{fmtBDT(c.dues)}</td>
            </tr>
          ))}</tbody>
        </table> : <div style={{textAlign:'center',padding:'24px',color:'#94a3b8',fontSize:13}}>No visits recorded yet</div>}
      </div>
      <div style={{background:'#fff',borderRadius:14,border:'1px solid #e8edf2',padding:18}}>
        <div style={{fontSize:12,fontWeight:700,color:'#374151',marginBottom:14,textTransform:'uppercase',letterSpacing:'.5px'}}>⚠ Outstanding Dues</div>
        {topDues.length ? topDues.map(c=>(
          <div key={c.id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'9px 0',borderBottom:'1px solid #f8fafc'}}>
            <div style={{flex:1,minWidth:0,paddingRight:8}}>
              <div style={{fontSize:12,fontWeight:600,color:'#0f172a',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{c.company}</div>
              <div style={{fontSize:11,color:'#94a3b8',marginTop:1}}>Due {fmt(c.dueDate)}</div>
            </div>
            <span style={{fontSize:13,fontWeight:800,color:'#dc2626',flexShrink:0}}>{fmtBDT(c.dues)}</span>
          </div>
        )) : <div style={{textAlign:'center',padding:'20px',color:'#94a3b8',fontSize:12}}>No outstanding dues 🎉</div>}
      </div>
    </div>
  </div>;
}

/* ─── CLIENT LIST ────────────────────────────────────── */
function ClientList({clients,categories,selectedId,onSelect,onAdd,filter,setFilter}){
  const filtered = useMemo(()=>clients.filter(c=>{
    const s=filter.search.toLowerCase();
    const matchS=!s||c.company.toLowerCase().includes(s)||c.address.toLowerCase().includes(s)||(c.phone||'').includes(s);
    const matchC=filter.cat==='all'||c.cat===filter.cat;
    const matchSt=filter.status==='all'||c.status===filter.status;
    return matchS&&matchC&&matchSt;
  }),[clients,filter]);
  const IS={padding:'7px 11px',border:'1px solid #e2e8f0',borderRadius:8,fontSize:13,color:'#374151',outline:'none',background:'#fff'};
  return <div>
    <div style={{display:'flex',gap:8,marginBottom:16,alignItems:'center',flexWrap:'wrap'}}>
      <input value={filter.search} onChange={e=>setFilter(p=>({...p,search:e.target.value}))}
        placeholder="🔍 Search clients…" style={{...IS,width:200}}/>
      <select value={filter.cat} onChange={e=>setFilter(p=>({...p,cat:e.target.value}))} style={IS}>
        <option value="all">All Categories</option>
        {categories.map(c=><option key={c.id} value={c.name}>{c.name}</option>)}
      </select>
      <select value={filter.status} onChange={e=>setFilter(p=>({...p,status:e.target.value}))} style={IS}>
        <option value="all">All Status</option>
        {STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
      </select>
      <span style={{fontSize:12,color:'#94a3b8'}}>{filtered.length} clients</span>
      <div style={{flex:1}}/>
      <Btn variant="primary" onClick={onAdd}>＋ Add Client</Btn>
    </div>
    {filtered.length
      ? <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(255px,1fr))',gap:12}}>
          {filtered.map(c=>{
            const cc=getCatColor(c.cat,categories);
            const ss=SC[c.status]||SC['Cold'];
            const ps=PC[c.priority]||PC['B'];
            const selected=selectedId===c.id;
            return <div key={c.id} onClick={()=>onSelect(c.id)}
              style={{background:'#fff',borderRadius:12,border:`1.5px solid ${selected?'#2563eb':'#e8edf2'}`,padding:14,cursor:'pointer',transition:'all .15s',boxShadow:selected?'0 0 0 3px rgba(37,99,235,.15)':'none'}}>
              <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:8}}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:10,color:cc,fontWeight:700,textTransform:'uppercase',letterSpacing:'.5px',marginBottom:4}}>{c.cat}</div>
                  <div style={{fontSize:13,fontWeight:700,color:'#0f172a',lineHeight:1.35,marginBottom:1}}>{c.company}</div>
                </div>
                <span style={{padding:'2px 6px',borderRadius:5,fontSize:11,fontWeight:700,background:ps.bg,color:ps.tx,flexShrink:0}}>{c.priority}</span>
              </div>
              <div style={{display:'flex',gap:5,flexWrap:'wrap',margin:'8px 0'}}>
                <span style={{display:'inline-flex',alignItems:'center',gap:3,padding:'2px 8px',borderRadius:20,fontSize:11,fontWeight:600,background:ss.bg,color:ss.tx}}>
                  <span style={{width:5,height:5,borderRadius:'50%',background:ss.dot}}/>{c.status}
                </span>
                {c.dues>0&&<span style={{display:'inline-flex',alignItems:'center',gap:3,padding:'2px 8px',borderRadius:20,fontSize:11,fontWeight:600,background:'#fee2e2',color:'#991b1b'}}>⚠ {fmtBDT(c.dues)}</span>}
              </div>
              <div style={{fontSize:11,color:'#94a3b8',lineHeight:1.4,marginBottom:10}}>📍 {c.address.length>65?c.address.slice(0,65)+'…':c.address}</div>
              <div style={{display:'flex',justifyContent:'space-between',paddingTop:10,borderTop:'1px solid #f1f5f9'}}>
                <span style={{fontSize:11,color:'#94a3b8'}}>👁 {c.visits} visits</span>
                <span style={{fontSize:11,color:c.nextFollowUp?'#d97706':'#94a3b8'}}>{c.nextFollowUp?'📅 '+fmt(c.nextFollowUp):'—'}</span>
              </div>
            </div>;
          })}
        </div>
      : <div style={{textAlign:'center',padding:'60px 20px',color:'#94a3b8'}}>
          <div style={{fontSize:48,marginBottom:12}}>🔍</div>
          <p style={{fontSize:14}}>No clients match your filters</p>
        </div>}
  </div>;
}

/* ─── CLIENT DETAIL ──────────────────────────────────── */
function ClientDetail({client,categories,detailTab,setDetailTab,onEdit,onDelete,onClose,onSaveNote,onAddContact,onRemoveContact}){
  const [noteText,setNoteText]=useState('');
  const [noteType,setNoteType]=useState('visit');
  const [noteDate,setNoteDate]=useState(today());
  const cc=getCatColor(client.cat,categories);
  const ss=SC[client.status]||SC['Cold'];
  const ps=PC[client.priority]||PC['B'];
  const sorted=[...(client.notes||[])].sort((a,b)=>new Date(b.date)-new Date(a.date));
  const deptGroups=DEPTS.reduce((a,d)=>{const dc=client.contacts.filter(c=>c.dept===d);if(dc.length)a[d]=dc;return a;},{});
  const handleNote=()=>{
    if(!noteText.trim())return;
    onSaveNote(client.id,{id:nid(),text:noteText.trim(),type:noteType,date:noteDate});
    setNoteText('');setNoteType('visit');setNoteDate(today());
  };
  const IS={padding:'6px 9px',border:'1px solid #e2e8f0',borderRadius:7,fontSize:12,color:'#374151',outline:'none',background:'#fff'};
  return <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
    {/* Header */}
    <div style={{padding:'14px 16px',borderBottom:'1px solid #f1f5f9',flexShrink:0}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:10,color:cc,fontWeight:700,textTransform:'uppercase',letterSpacing:'.6px',marginBottom:4}}>{client.cat}</div>
          <div style={{fontSize:14,fontWeight:800,color:'#0f172a',lineHeight:1.3}}>{client.company}</div>
        </div>
        <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',color:'#94a3b8',fontSize:18,flexShrink:0,padding:'0 2px'}}>✕</button>
      </div>
      <div style={{display:'flex',gap:5,flexWrap:'wrap',marginBottom:8}}>
        <StatusBadge status={client.status}/>
        <PriBadge priority={client.priority}/>
        {client.potential&&<span style={{display:'inline-flex',padding:'3px 9px',borderRadius:20,fontSize:11,fontWeight:600,background:'#f0fdf4',color:'#16a34a'}}>{client.potential} Potential</span>}
      </div>
      <div style={{display:'flex',gap:14,fontSize:11,color:'#94a3b8'}}>
        <span>👁 {client.visits||0} visits</span>
        <span>👥 {client.contacts.length} contacts</span>
        <span>📝 {client.notes.length} notes</span>
        {client.dues>0&&<span style={{color:'#dc2626',fontWeight:700}}>⚠ {fmtBDT(client.dues)}</span>}
      </div>
    </div>
    {/* Tabs */}
    <div style={{display:'flex',borderBottom:'1px solid #f1f5f9',padding:'0 16px',flexShrink:0}}>
      {['overview','contacts','notes'].map(t=>(
        <div key={t} onClick={()=>setDetailTab(t)}
          style={{padding:'9px 12px',fontSize:12,cursor:'pointer',fontWeight:600,borderBottom:`2px solid ${detailTab===t?'#2563eb':'transparent'}`,color:detailTab===t?'#2563eb':'#64748b',transition:'all .15s',userSelect:'none'}}>
          {t.charAt(0).toUpperCase()+t.slice(1)}
        </div>
      ))}
    </div>
    {/* Body */}
    <div style={{flex:1,overflowY:'auto',padding:'14px 16px'}}>
      {/* ── OVERVIEW ── */}
      {detailTab==='overview'&&<div>
        {[{l:'Phone',v:client.phone,ic:'📞'},{l:'Email',v:client.email,ic:'✉️'},{l:'Website',v:client.website,ic:'🌐',link:true},{l:'Address',v:client.address,ic:'📍'},{l:'Type',v:client.type,ic:'🏢'},{l:'Potential',v:client.potential,ic:'📈'}].filter(r=>r.v).map(r=>(
          <div key={r.l} style={{display:'flex',gap:8,marginBottom:9,alignItems:'flex-start'}}>
            <span style={{fontSize:11,color:'#94a3b8',fontWeight:500,width:78,flexShrink:0,paddingTop:1}}>{r.ic} {r.l}</span>
            <span onClick={r.link?()=>window.open(r.v):undefined} style={{fontSize:12,color:r.link?'#2563eb':'#374151',flex:1,wordBreak:'break-word',cursor:r.link?'pointer':'default'}}>{r.v}</span>
          </div>
        ))}
        <div style={{background:'#f8fafc',borderRadius:10,padding:12,margin:'12px 0',border:'1px solid #f1f5f9'}}>
          <div style={{fontSize:10,fontWeight:700,color:'#64748b',textTransform:'uppercase',letterSpacing:'.6px',marginBottom:10}}>Visit & Communication</div>
          {[{l:'Last Visit',v:fmt(client.lastVisit),c:'#16a34a'},{l:'Last Comm.',v:fmt(client.lastComm)},{l:'Next Follow-up',v:fmt(client.nextFollowUp),c:'#d97706'},{l:'Total Visits',v:client.visits||0}].map(r=>(
            <div key={r.l} style={{display:'flex',gap:8,marginBottom:6}}>
              <span style={{fontSize:11,color:'#94a3b8',width:100,flexShrink:0}}>{r.l}</span>
              <span style={{fontSize:12,fontWeight:r.c?600:400,color:r.c||'#374151'}}>{r.v}</span>
            </div>
          ))}
        </div>
        {client.dues>0&&<div style={{background:'#fef2f2',borderRadius:10,padding:12,marginBottom:12,border:'1px solid #fecaca'}}>
          <div style={{fontSize:10,fontWeight:700,color:'#991b1b',textTransform:'uppercase',letterSpacing:'.6px',marginBottom:6}}>⚠️ Outstanding Dues</div>
          <div style={{fontSize:24,fontWeight:800,color:'#dc2626'}}>{fmtBDT(client.dues)}</div>
          {client.dueDate&&<div style={{fontSize:11,color:'#991b1b',marginTop:4}}>Due by {fmt(client.dueDate)}</div>}
        </div>}
        {client.tags&&client.tags.length>0&&<div style={{marginBottom:12}}>
          {client.tags.map(t=><span key={t} style={{display:'inline-block',padding:'2px 8px',background:'#eff6ff',color:'#1d4ed8',borderRadius:4,fontSize:10,fontWeight:700,margin:'2px',textTransform:'uppercase',letterSpacing:'.4px'}}>{t}</span>)}
        </div>}
        <div style={{display:'flex',gap:8,marginTop:14,paddingTop:12,borderTop:'1px solid #f1f5f9'}}>
          <Btn sm variant="outline" onClick={()=>onEdit(client.id)}>✏️ Edit</Btn>
          <Btn sm variant="danger" onClick={()=>onDelete(client.id)}>🗑 Delete</Btn>
        </div>
      </div>}
      {/* ── CONTACTS ── */}
      {detailTab==='contacts'&&<div>
        {Object.keys(deptGroups).length
          ? Object.entries(deptGroups).map(([dept,cts])=>(
              <div key={dept} style={{marginBottom:16}}>
                <div style={{fontSize:10,fontWeight:700,color:'#94a3b8',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:8,paddingBottom:5,borderBottom:'1px solid #f1f5f9'}}>{dept}</div>
                {cts.map(c=>(
                  <div key={c.id} style={{background:'#f8fafc',borderRadius:9,padding:'10px 12px',marginBottom:6,border:'1px solid #f1f5f9'}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                      <div>
                        <div style={{fontSize:13,fontWeight:700,color:'#0f172a',display:'flex',alignItems:'center',gap:5}}>
                          {c.name}
                          {c.primary&&<span style={{fontSize:10,background:'#dbeafe',color:'#1e40af',padding:'1px 6px',borderRadius:3,fontWeight:700}}>PRIMARY</span>}
                        </div>
                        <div style={{fontSize:11,color:'#64748b',marginTop:2}}>{c.desig}</div>
                        <div style={{display:'flex',gap:10,marginTop:5,flexWrap:'wrap'}}>
                          {c.phone&&<span style={{fontSize:11,color:'#94a3b8'}}>📞 {c.phone}</span>}
                          {c.email&&<span style={{fontSize:11,color:'#94a3b8'}}>✉ {c.email}</span>}
                        </div>
                      </div>
                      <button onClick={()=>onRemoveContact(client.id,c.id)} style={{background:'none',border:'none',cursor:'pointer',color:'#cbd5e1',fontSize:16,padding:'0 2px'}}>×</button>
                    </div>
                  </div>
                ))}
              </div>
            ))
          : <div style={{textAlign:'center',padding:'30px',color:'#94a3b8',fontSize:13}}>No contacts added yet</div>}
        <Btn sm variant="outline" onClick={()=>onAddContact(client.id)}>＋ Add Contact</Btn>
      </div>}
      {/* ── NOTES ── */}
      {detailTab==='notes'&&<div>
        {sorted.length
          ? sorted.map(note=>(
              <div key={note.id} style={{borderRadius:8,padding:'10px 12px',marginBottom:8,background:'#f8fafc',borderLeft:`3px solid ${NOTE_COLORS[note.type]||'#94a3b8'}`}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:5}}>
                  <span style={{fontSize:11,color:'#94a3b8',fontWeight:500}}>{fmt(note.date)}</span>
                  <span style={{fontSize:10,padding:'1px 7px',borderRadius:4,fontWeight:700,background:`${NOTE_COLORS[note.type]||'#94a3b8'}20`,color:NOTE_COLORS[note.type]||'#94a3b8',textTransform:'uppercase',letterSpacing:'.3px'}}>{note.type}</span>
                </div>
                <div style={{fontSize:12,color:'#374151',lineHeight:1.6}}>{note.text}</div>
              </div>
            ))
          : <div style={{textAlign:'center',padding:'20px',color:'#94a3b8',fontSize:13,marginBottom:12}}>No notes yet. Add your first entry below.</div>}
        <div style={{background:'#f8fafc',borderRadius:10,padding:12,border:'1px solid #e2e8f0',marginTop:10}}>
          <div style={{fontSize:10,fontWeight:700,color:'#64748b',textTransform:'uppercase',letterSpacing:'.6px',marginBottom:8}}>Add Note / Log</div>
          <textarea value={noteText} onChange={e=>setNoteText(e.target.value)} placeholder="Enter visit summary, call notes, or communication details…"
            style={{width:'100%',border:'1px solid #e2e8f0',borderRadius:7,padding:'8px 10px',fontSize:12,fontFamily:'inherit',resize:'vertical',minHeight:72,outline:'none',color:'#374151',background:'#fff',boxSizing:'border-box'}}/>
          <div style={{display:'flex',gap:7,marginTop:8,alignItems:'center'}}>
            <select value={noteType} onChange={e=>setNoteType(e.target.value)} style={{flex:1,...{padding:'6px 8px',border:'1px solid #e2e8f0',borderRadius:7,fontSize:12,color:'#374151',outline:'none',background:'#fff'}}}>
              {NOTE_TYPES.map(t=><option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
            </select>
            <input type="date" value={noteDate} onChange={e=>setNoteDate(e.target.value)}
              style={{padding:'6px 8px',border:'1px solid #e2e8f0',borderRadius:7,fontSize:12,outline:'none'}}/>
            <Btn sm variant="primary" onClick={handleNote}>Add</Btn>
          </div>
        </div>
      </div>}
    </div>
  </div>;
}

/* ─── CLIENT FORM ────────────────────────────────────── */
function ClientForm({client,categories,onSave,onClose}){
  const [form,setForm]=useState(()=>({
    company:'',cat:categories[0]?.name||'Architect',type:'',address:'',
    phone:'',email:'',website:'',status:'Prospect',priority:'B',potential:'Medium',
    dues:0,dueDate:'',lastVisit:'',lastComm:'',nextFollowUp:'',visits:0,lat:'',lng:'',tags:'',
    ...(client||{}),
    dues:client?.dues||0, lat:client?.lat||'', lng:client?.lng||'',
    tags:client?.tags?client.tags.join(', '):'',
  }));
  const set=(k,v)=>setForm(p=>({...p,[k]:v}));
  const handleSave=()=>{
    if(!form.company.trim()){alert('Company name is required');return;}
    onSave({...form,dues:Number(form.dues)||0,visits:Number(form.visits)||0,
      lat:parseFloat(form.lat)||null,lng:parseFloat(form.lng)||null,
      tags:form.tags?form.tags.split(',').map(t=>t.trim()).filter(Boolean):[]});
  };
  const FG=({label,full,children})=>(
    <div style={{display:'flex',flexDirection:'column',gap:5,gridColumn:full?'1/-1':'auto'}}>
      <label style={{fontSize:10,fontWeight:700,color:'#64748b',textTransform:'uppercase',letterSpacing:'.5px'}}>{label}</label>
      {children}
    </div>
  );
  const IS={padding:'8px 10px',border:'1px solid #e2e8f0',borderRadius:8,fontSize:13,color:'#0f172a',outline:'none',fontFamily:'inherit',background:'#fff'};
  const SEC=({title,children})=><div style={{marginBottom:20}}>
    <div style={{fontSize:11,fontWeight:700,color:'#374151',textTransform:'uppercase',letterSpacing:'.6px',marginBottom:12,paddingBottom:8,borderBottom:'1px solid #f1f5f9'}}>{title}</div>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>{children}</div>
  </div>;
  return <div>
    <div style={{padding:'16px 20px',borderBottom:'1px solid #f1f5f9',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
      <h3 style={{fontSize:15,fontWeight:800,color:'#0f172a'}}>{client?'Edit Client':'Add New Client'}</h3>
      <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',color:'#94a3b8',fontSize:20}}>✕</button>
    </div>
    <div style={{padding:20,maxHeight:'62vh',overflowY:'auto'}}>
      <SEC title="Basic Information">
        <FG label="Company / Firm Name *" full><input style={IS} value={form.company} onChange={e=>set('company',e.target.value)} placeholder="Company or firm name"/></FG>
        <FG label="Category *"><select style={IS} value={form.cat} onChange={e=>set('cat',e.target.value)}>{categories.map(c=><option key={c.id} value={c.name}>{c.name}</option>)}</select></FG>
        <FG label="Type / Sub-type"><input style={IS} value={form.type} onChange={e=>set('type',e.target.value)} placeholder="e.g. Architecture Firm"/></FG>
        <FG label="Address" full><input style={IS} value={form.address} onChange={e=>set('address',e.target.value)} placeholder="Full address"/></FG>
        <FG label="Phone"><input style={IS} value={form.phone} onChange={e=>set('phone',e.target.value)} placeholder="01XXXXXXXXX"/></FG>
        <FG label="Email"><input style={IS} type="email" value={form.email} onChange={e=>set('email',e.target.value)} placeholder="email@company.com"/></FG>
        <FG label="Website" full><input style={IS} value={form.website} onChange={e=>set('website',e.target.value)} placeholder="https://"/></FG>
      </SEC>
      <SEC title="Business Profile">
        <FG label="Status"><select style={IS} value={form.status} onChange={e=>set('status',e.target.value)}>{STATUSES.map(s=><option key={s} value={s}>{s}</option>)}</select></FG>
        <FG label="Priority"><select style={IS} value={form.priority} onChange={e=>set('priority',e.target.value)}>{Object.entries(PC).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</select></FG>
        <FG label="Business Potential"><select style={IS} value={form.potential} onChange={e=>set('potential',e.target.value)}>{['High','Medium','Low'].map(p=><option key={p} value={p}>{p}</option>)}</select></FG>
        <FG label="Tags (comma separated)"><input style={IS} value={form.tags} onChange={e=>set('tags',e.target.value)} placeholder="Key Account, VIP"/></FG>
      </SEC>
      <SEC title="Financial & Communication">
        <FG label="Dues (BDT)"><input style={IS} type="number" value={form.dues} onChange={e=>set('dues',e.target.value)} placeholder="0"/></FG>
        <FG label="Due Date"><input style={IS} type="date" value={form.dueDate} onChange={e=>set('dueDate',e.target.value)}/></FG>
        <FG label="Last Visit Date"><input style={IS} type="date" value={form.lastVisit} onChange={e=>set('lastVisit',e.target.value)}/></FG>
        <FG label="Last Communication"><input style={IS} type="date" value={form.lastComm} onChange={e=>set('lastComm',e.target.value)}/></FG>
        <FG label="Next Follow-up"><input style={IS} type="date" value={form.nextFollowUp} onChange={e=>set('nextFollowUp',e.target.value)}/></FG>
        <FG label="Visit Count"><input style={IS} type="number" value={form.visits} onChange={e=>set('visits',e.target.value)} placeholder="0"/></FG>
      </SEC>
      <SEC title="Map Coordinates (optional)">
        <FG label="Latitude"><input style={IS} type="number" step="any" value={form.lat} onChange={e=>set('lat',e.target.value)} placeholder="e.g. 23.7940"/></FG>
        <FG label="Longitude"><input style={IS} type="number" step="any" value={form.lng} onChange={e=>set('lng',e.target.value)} placeholder="e.g. 90.4060"/></FG>
      </SEC>
    </div>
    <div style={{padding:'14px 20px',borderTop:'1px solid #f1f5f9',display:'flex',justifyContent:'flex-end',gap:8}}>
      <Btn variant="outline" onClick={onClose}>Cancel</Btn>
      <Btn variant="primary" onClick={handleSave}>{client?'Save Changes':'Add Client'}</Btn>
    </div>
  </div>;
}

/* ─── CONTACT FORM ───────────────────────────────────── */
function ContactForm({onSave,onClose}){
  const [form,setForm]=useState({name:'',desig:'',dept:'Management',phone:'',email:'',primary:false});
  const set=(k,v)=>setForm(p=>({...p,[k]:v}));
  const IS={padding:'8px 10px',border:'1px solid #e2e8f0',borderRadius:8,fontSize:13,color:'#0f172a',outline:'none',background:'#fff',fontFamily:'inherit'};
  const FG=({label,children})=><div style={{display:'flex',flexDirection:'column',gap:5}}><label style={{fontSize:10,fontWeight:700,color:'#64748b',textTransform:'uppercase',letterSpacing:'.5px'}}>{label}</label>{children}</div>;
  return <div>
    <div style={{padding:'16px 20px',borderBottom:'1px solid #f1f5f9',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
      <h3 style={{fontSize:15,fontWeight:800,color:'#0f172a'}}>Add Contact Person</h3>
      <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',color:'#94a3b8',fontSize:20}}>✕</button>
    </div>
    <div style={{padding:20}}>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
        <div style={{gridColumn:'1/-1'}}><FG label="Full Name *"><input style={IS} value={form.name} onChange={e=>set('name',e.target.value)} placeholder="Contact person full name"/></FG></div>
        <FG label="Designation"><input style={IS} value={form.desig} onChange={e=>set('desig',e.target.value)} placeholder="e.g. Procurement Manager"/></FG>
        <FG label="Department *"><select style={IS} value={form.dept} onChange={e=>set('dept',e.target.value)}>{DEPTS.map(d=><option key={d} value={d}>{d}</option>)}</select></FG>
        <FG label="Phone"><input style={IS} value={form.phone} onChange={e=>set('phone',e.target.value)} placeholder="01XXXXXXXXX"/></FG>
        <FG label="Email"><input style={IS} type="email" value={form.email} onChange={e=>set('email',e.target.value)} placeholder="email@company.com"/></FG>
        <FG label="Primary Contact?"><select style={IS} value={form.primary?'yes':'no'} onChange={e=>set('primary',e.target.value==='yes')}><option value="no">No</option><option value="yes">Yes (Primary)</option></select></FG>
      </div>
    </div>
    <div style={{padding:'14px 20px',borderTop:'1px solid #f1f5f9',display:'flex',justifyContent:'flex-end',gap:8}}>
      <Btn variant="outline" onClick={onClose}>Cancel</Btn>
      <Btn variant="primary" onClick={()=>{if(!form.name.trim()){alert('Name required');return;}onSave(form);}}>Add Contact</Btn>
    </div>
  </div>;
}

/* ─── CATEGORY FORM ──────────────────────────────────── */
function CategoryForm({onSave,onClose}){
  const [name,setName]=useState('');
  const [color,setColor]=useState('#6366f1');
  return <div>
    <div style={{padding:'16px 20px',borderBottom:'1px solid #f1f5f9',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
      <h3 style={{fontSize:15,fontWeight:800,color:'#0f172a'}}>Add Category</h3>
      <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',color:'#94a3b8',fontSize:20}}>✕</button>
    </div>
    <div style={{padding:20}}>
      <div style={{marginBottom:14}}>
        <label style={{fontSize:10,fontWeight:700,color:'#64748b',textTransform:'uppercase',letterSpacing:'.5px',display:'block',marginBottom:6}}>Category Name *</label>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Furniture" style={{width:'100%',padding:'8px 10px',border:'1px solid #e2e8f0',borderRadius:8,fontSize:13,color:'#0f172a',outline:'none',boxSizing:'border-box'}}/>
      </div>
      <div>
        <label style={{fontSize:10,fontWeight:700,color:'#64748b',textTransform:'uppercase',letterSpacing:'.5px',display:'block',marginBottom:6}}>Color</label>
        <div style={{display:'flex',gap:10,alignItems:'center'}}>
          <input type="color" value={color} onChange={e=>setColor(e.target.value)} style={{width:50,height:36,border:'1px solid #e2e8f0',borderRadius:8,cursor:'pointer',padding:2}}/>
          <span style={{fontSize:12,color:'#94a3b8'}}>{color}</span>
        </div>
      </div>
    </div>
    <div style={{padding:'14px 20px',borderTop:'1px solid #f1f5f9',display:'flex',justifyContent:'flex-end',gap:8}}>
      <Btn variant="outline" onClick={onClose}>Cancel</Btn>
      <Btn variant="primary" onClick={()=>{if(!name.trim()){alert('Name required');return;}onSave({id:nid(),name:name.trim(),color});}}>Add Category</Btn>
    </div>
  </div>;
}

/* ─── CATEGORIES VIEW ────────────────────────────────── */
function CategoriesView({categories,clients,onDelete}){
  return <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(210px,1fr))',gap:14}}>
    {categories.map(cat=>{
      const count=clients.filter(c=>c.cat===cat.name).length;
      return <div key={cat.id} style={{background:'#fff',borderRadius:12,border:'1px solid #e8edf2',padding:18,display:'flex',alignItems:'center',gap:14}}>
        <div style={{width:44,height:44,borderRadius:12,background:cat.color+'20',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
          <div style={{width:18,height:18,borderRadius:'50%',background:cat.color}}/>
        </div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:14,fontWeight:700,color:'#0f172a'}}>{cat.name}</div>
          <div style={{fontSize:12,color:'#94a3b8',marginTop:2}}>{count} client{count!==1?'s':''}</div>
        </div>
        <button onClick={()=>onDelete(cat.id)} style={{background:'none',border:'none',cursor:'pointer',color:'#e2e8f0',fontSize:18,padding:'2px 4px',transition:'color .15s'}} onMouseEnter={e=>e.target.style.color='#dc2626'} onMouseLeave={e=>e.target.style.color='#e2e8f0'}>🗑</button>
      </div>;
    })}
  </div>;
}

/* ─── MAIN APP ───────────────────────────────────────── */
export default function App(){
  const [clients,setClients]=useState([]);
  const [categories,setCategories]=useState([]);
  const [view,setView]=useState('dashboard');
  const [selId,setSelId]=useState(null);
  const [modal,setModal]=useState(null);
  const [editId,setEditId]=useState(null);
  const [addCId,setAddCId]=useState(null);
  const [detailTab,setDetailTab]=useState('overview');
  const [filter,setFilter]=useState({search:'',cat:'all',status:'all'});
  const [loaded,setLoaded]=useState(false);

  useEffect(()=>{
    const link=document.createElement('link');
    link.href='https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
    link.rel='stylesheet'; document.head.appendChild(link);
    document.body.style.cssText='margin:0;padding:0;font-family:"Plus Jakarta Sans",system-ui,sans-serif;';
    async function load(){
      try{
        const cr=JSON.parse(localStorage.getItem('sc_clients_v4'));
        const cats=JSON.parse(localStorage.getItem('sc_cats_v4'));
        if(cr)setClients(cr); else{setClients([...DEFAULT_CLIENTS]);localStorage.setItem('sc_clients_v4',JSON.stringify(DEFAULT_CLIENTS));}
        if(cats)setCategories(cats); else{setCategories([...DEFAULT_CATS]);localStorage.setItem('sc_cats_v4',JSON.stringify(DEFAULT_CATS));}
      }catch{setClients([...DEFAULT_CLIENTS]);setCategories([...DEFAULT_CATS]);}
      setLoaded(true);
    }
    load();
  },[]);

  const saveClients=async(c)=>{setClients(c);try{localStorage.setItem('sc_clients_v4',JSON.stringify(c));}catch{}};
  const saveCats=async(c)=>{setCategories(c);try{localStorage.setItem('sc_cats_v4',JSON.stringify(c));}catch{}};

  const selClient=clients.find(c=>c.id===selId);

  const PAGE_TITLES={dashboard:'Dashboard',clients:'Client Directory',map:'Map View',categories:'Category Management'};

  const handleNav=(v)=>{setView(v);if(v!=='clients'){setSelId(null);}};
  const handleSelect=(id)=>{setSelId(id);setDetailTab('overview');};
  const handleDelete=(id)=>{if(!confirm('Delete this client? This cannot be undone.'))return;saveClients(clients.filter(c=>c.id!==id));setSelId(null);};
  const handleSaveClient=(data)=>{
    if(editId){saveClients(clients.map(c=>c.id===editId?{...c,...data}:c));}
    else{saveClients([...clients,{id:nid(),notes:[],contacts:[],created:today(),...data}]);}
    setModal(null);setEditId(null);
  };
  const handleSaveNote=(clientId,note)=>{
    const updated=clients.map(c=>{
      if(c.id!==clientId)return c;
      const newNotes=[...c.notes,note];
      const updates={notes:newNotes,lastComm:note.date};
      if(note.type==='visit'||note.type==='meeting'){updates.lastVisit=note.date;updates.visits=(c.visits||0)+1;}
      return {...c,...updates};
    });
    saveClients(updated);
  };
  const handleSaveContact=(data)=>{
    saveClients(clients.map(c=>{
      if(c.id!==addCId)return c;
      const contacts=data.primary?c.contacts.map(x=>({...x,primary:false})):c.contacts;
      return {...c,contacts:[...contacts,{id:nid(),...data}]};
    }));
    setModal(null);setAddCId(null);
  };
  const handleRemoveContact=(clientId,contactId)=>{saveClients(clients.map(c=>c.id===clientId?{...c,contacts:c.contacts.filter(x=>x.id!==contactId)}:c));};
  const handleDeleteCat=(id)=>{
    const cat=categories.find(c=>c.id===id);
    if(cat&&clients.some(c=>c.cat===cat.name)){alert('Cannot delete: clients exist in this category. Reassign them first.');return;}
    if(!confirm('Delete this category?'))return;
    saveCats(categories.filter(c=>c.id!==id));
  };

  const SB={width:220,background:'#0f172a',display:'flex',flexDirection:'column',flexShrink:0};
  const navItems=[{id:'dashboard',icon:'📊',label:'Dashboard'},{id:'clients',icon:'👥',label:'Clients'},{id:'map',icon:'🗺',label:'Map View'},{id:'categories',icon:'🏷',label:'Categories'}];

  if(!loaded) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:800,background:'#f8fafc',fontSize:14,color:'#94a3b8',gap:10}}><div style={{width:20,height:20,border:'2.5px solid #e2e8f0',borderTopColor:'#2563eb',borderRadius:'50%',animation:'spin 1s linear infinite'}}/>Loading Magazine Client Management…<style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div>;

  return <div style={{display:'flex',height:820,overflow:'hidden',position:'relative',fontFamily:'"Plus Jakarta Sans",system-ui,sans-serif'}}>
    {/* Sidebar */}
    <nav style={SB}>
      <div style={{padding:'18px 16px 14px',borderBottom:'1px solid #1e293b'}}>
        <div style={{color:'#f8fafc',fontSize:15,fontWeight:800,marginBottom:3,letterSpacing:'-.3px'}}>📰 Magazine Client Management</div>
        <div style={{color:'#475569',fontSize:11}}>Business Development CRM</div>
      </div>
      <div style={{flex:1,padding:'12px 8px'}}>
        {navItems.map(item=>(
          <button key={item.id} onClick={()=>handleNav(item.id)}
            style={{display:'flex',alignItems:'center',gap:10,padding:'9px 10px',borderRadius:8,color:view===item.id?'#fff':'#94a3b8',background:view===item.id?'#1d4ed8':'transparent',fontSize:13,fontWeight:view===item.id?600:400,cursor:'pointer',width:'100%',textAlign:'left',border:'none',marginBottom:2}}>
            <span>{item.icon}</span>{item.label}
          </button>
        ))}
      </div>
      <div style={{padding:'12px 16px',borderTop:'1px solid #1e293b',color:'#475569',fontSize:11}}>
        Saidur Rahman · BDE<br/>SHOWCASE Magazine
      </div>
    </nav>

    {/* Main */}
    <div style={{flex:1,display:'flex',flexDirection:'column',overflow:'hidden',minWidth:0}}>
      {/* Topbar */}
      <div style={{background:'#fff',borderBottom:'1px solid #e8edf2',padding:'0 20px',height:52,display:'flex',alignItems:'center',gap:12,flexShrink:0}}>
        <div style={{fontSize:15,fontWeight:800,color:'#0f172a',flex:1,letterSpacing:'-.2px'}}>{PAGE_TITLES[view]}</div>
        {view==='clients'&&<input value={filter.search} onChange={e=>setFilter(p=>({...p,search:e.target.value}))} placeholder="🔍 Search…"
          style={{padding:'6px 12px',border:'1px solid #e2e8f0',borderRadius:8,fontSize:13,color:'#374151',outline:'none',width:200,background:'#f8fafc'}}/>}
        {view==='clients'&&<Btn sm variant="primary" onClick={()=>setModal('addClient')}>＋ Add Client</Btn>}
        {view==='categories'&&<Btn sm variant="primary" onClick={()=>setModal('addCat')}>＋ Add Category</Btn>}
      </div>
      {/* Content Row */}
      <div style={{display:'flex',flex:1,overflow:'hidden'}}>
        {/* Page */}
        <div style={{flex:1,overflowY:'auto',padding:20,background:'#f8fafc'}}>
          {view==='dashboard'&&<Dashboard clients={clients} categories={categories}/>}
          {view==='clients'&&<ClientList clients={clients} categories={categories} selectedId={selId} onSelect={handleSelect} onAdd={()=>setModal('addClient')} filter={filter} setFilter={setFilter}/>}
          {view==='map'&&<MapView clients={clients}/>}
          {view==='categories'&&<CategoriesView categories={categories} clients={clients} onDelete={handleDeleteCat}/>}
        </div>
        {/* Detail Panel */}
        {selClient&&view==='clients'&&(
          <div style={{width:450,borderLeft:'1px solid #e8edf2',background:'#fff',overflowY:'auto',flexShrink:0}}>
            <ClientDetail client={selClient} categories={categories} detailTab={detailTab} setDetailTab={setDetailTab}
              onEdit={(id)=>{setEditId(id);setModal('editClient');}} onDelete={handleDelete} onClose={()=>setSelId(null)}
              onSaveNote={handleSaveNote} onAddContact={(id)=>{setAddCId(id);setModal('addContact');}} onRemoveContact={handleRemoveContact}/>
          </div>
        )}
      </div>
    </div>

    {/* Modal Overlay */}
    {modal&&<div onClick={e=>{if(e.target===e.currentTarget){setModal(null);setEditId(null);setAddCId(null);} }}
      style={{position:'absolute',inset:0,background:'rgba(15,23,42,.55)',display:'flex',alignItems:'flex-start',justifyContent:'center',paddingTop:50,zIndex:100,overflowY:'auto'}}>
      <div style={{background:'#fff',borderRadius:16,width:680,maxWidth:'95%',boxShadow:'0 24px 60px rgba(0,0,0,.25)',flexShrink:0,marginBottom:40}}>
        {(modal==='addClient'||modal==='editClient')&&<ClientForm client={modal==='editClient'?clients.find(c=>c.id===editId):null} categories={categories} onSave={handleSaveClient} onClose={()=>{setModal(null);setEditId(null);}}/>}
        {modal==='addContact'&&<ContactForm onSave={handleSaveContact} onClose={()=>{setModal(null);setAddCId(null);}}/>}
        {modal==='addCat'&&<CategoryForm onSave={(cat)=>{saveCats([...categories,cat]);setModal(null);}} onClose={()=>setModal(null)}/>}
      </div>
    </div>}
  </div>;
}
