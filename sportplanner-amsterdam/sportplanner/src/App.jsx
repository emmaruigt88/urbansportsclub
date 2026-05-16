import { useState, useEffect, useMemo, useCallback, useRef } from "react";

const DAYS=["Zondag","Maandag","Dinsdag","Woensdag","Donderdag","Vrijdag","Zaterdag"];
const DS=["Zo","Ma","Di","Wo","Do","Vr","Za"];
const USC_MAX=10,USC_LOC=4,USC_MO=51.00,FUEL=0.15,PARK_H=1;
const TYPES={
  zwemmen:{l:"Zwemmen",i:"🏊",c:"#0891B2",bg:"#ECFEFF",on:true},
  kickboksen:{l:"Kickboksen",i:"🥊",c:"#DC2626",bg:"#FEF2F2",on:true},
  pilates:{l:"Reformer Pilates",i:"🤸",c:"#7C3AED",bg:"#F5F3FF",on:false},
  yoga:{l:"Yin/Aerial Yoga",i:"🧘",c:"#059669",bg:"#ECFDF5",on:false},
  hardlopen:{l:"Hardlopen",i:"🏃",c:"#D97706",bg:"#FFFBEB",on:false},
  wellness:{l:"Wellness",i:"🧖",c:"#DB2777",bg:"#FDF2F8",on:false},
  fitness:{l:"Fitness",i:"💪",c:"#EA580C",bg:"#FFF7ED",on:false},
};
const PK={Noord:1.10,Centrum:7.50,West:5.00,"Oud-West":5.00,Zuid:6.00,"Oud-Zuid":6.00,Oost:4.50,"Nieuw-West":3.50,Zuidoost:2.50};

// Known quick-add locations (for cost calc)
const QVENUES={
  "relax-lounge":{n:"Relax Lounge",ar:"Oud-West",km:9,b:22,c:15},
  "rocycle-noord":{n:"Rocycle/Roform Noord",ar:"Noord",km:3,b:10,c:6},
};

const ac=(ar,km,sun)=>+((sun?0:(PK[ar]||2))*PARK_H+km*2*FUEL).toFixed(2);
const eff=(b,c,cost,far)=>{const bS=b,cS=c+cost*0.8;return far?Math.round(cS):Math.round(Math.min(bS,cS))};
const eS=s=>s<=10?{bd:"#BBF7D0",tx:"#166534",lb:"Top"}:s<=20?{bd:"#D9F99D",tx:"#3F6212",lb:"Goed"}:s<=30?{bd:"#FEF08A",tx:"#854D0E",lb:"Oké"}:{bd:"#FECACA",tx:"#991B1B",lb:"Ver"};

const SEED=[
  {id:"noorderparkbad",n:"Noorderparkbad",a:"Sneeuwbalweg 5",ar:"Noord",b:8,c:5,km:3,u:true,un:"Essential/Classic",
   acts:[{t:"zwemmen",sl:[
     {d:1,s:"07:00",e:"14:00",sub:"Banenzwemmen"},{d:1,s:"21:00",e:"22:00",sub:"Banenzwemmen"},
     {d:2,s:"07:00",e:"14:00",sub:"Banenzwemmen"},{d:2,s:"20:00",e:"22:00",sub:"Banenzwemmen"},
     {d:3,s:"07:00",e:"14:00",sub:"Banenzwemmen"},{d:3,s:"21:00",e:"22:00",sub:"Banenzwemmen"},
     {d:4,s:"08:00",e:"11:00",sub:"Banenzwemmen"},{d:4,s:"12:00",e:"14:00",sub:"Banenzwemmen"},
     {d:5,s:"08:00",e:"10:00",sub:"Banenzwemmen"},{d:5,s:"10:00",e:"12:00",sub:"Banenzwemmen"},
     {d:0,s:"11:00",e:"14:00",sub:"Banenzwemmen"},]}]},
  {id:"boogieland",n:"Boogieland",a:"Gedempt Hamerkanaal 38",ar:"Noord",b:6,c:4,km:2,u:true,un:"Classic 4x/mnd + €4,50 handsch.",
   acts:[{t:"kickboksen",sl:[
     {d:1,s:"17:30",e:"18:30",sub:"Kettlebell Skills"},
     {d:1,s:"18:30",e:"19:30",sub:"Boksen"},{d:1,s:"18:30",e:"19:30",sub:"Zaktr. Kickboksen"},
     {d:1,s:"19:30",e:"20:30",sub:"Muay Thai"},{d:1,s:"19:30",e:"20:30",sub:"Zaktr. Boksen"},
     {d:2,s:"17:30",e:"18:30",sub:"Strength & Mobility"},
     {d:2,s:"18:30",e:"19:30",sub:"Boksen"},{d:2,s:"18:30",e:"19:30",sub:"Zaktr. Kickboksen"},
     {d:2,s:"19:30",e:"20:30",sub:"Kickboksen"},{d:2,s:"19:30",e:"20:30",sub:"Zaktr. Boksen"},
     {d:3,s:"08:00",e:"09:00",sub:"Strength & Cond."},
     {d:3,s:"10:00",e:"11:00",sub:"KB Basics"},{d:3,s:"10:00",e:"11:00",sub:"Zaktr. Boksen"},
     {d:3,s:"18:30",e:"19:30",sub:"Kickboksen"},{d:3,s:"18:30",e:"19:30",sub:"Zaktr. Boksen"},
     {d:3,s:"19:30",e:"20:30",sub:"Boksen"},{d:3,s:"19:30",e:"20:30",sub:"Zaktr. Kickboksen"},
     {d:4,s:"10:00",e:"11:00",sub:"Boksen"},
     {d:4,s:"17:30",e:"18:30",sub:"Boksen Fundamentals"},
     {d:4,s:"18:30",e:"19:30",sub:"Sparren All Levels"},{d:4,s:"18:30",e:"19:30",sub:"Zaktr. Kickboksen"},
     {d:4,s:"19:30",e:"20:30",sub:"KB Basics"},{d:4,s:"19:30",e:"20:30",sub:"Zaktr. Boksen"},
     {d:5,s:"10:00",e:"11:00",sub:"Zaktr. Kickboksen"},
     {d:5,s:"11:00",e:"12:00",sub:"Zaktr. Boksen"},
     {d:5,s:"17:00",e:"18:00",sub:"Boksen Fundamentals"},
     {d:6,s:"10:00",e:"11:00",sub:"Strength & Mobility"},
     {d:6,s:"11:00",e:"12:00",sub:"Kickboksen"},{d:6,s:"11:00",e:"12:00",sub:"Zaktr. Boksen"},
     {d:0,s:"10:00",e:"11:00",sub:"Boksen Fundamentals"},
     {d:0,s:"11:00",e:"12:00",sub:"Zaktr. Kickboksen"},
     {d:0,s:"13:00",e:"14:00",sub:"Queer Boxing"},]}]},
  {id:"gymlokaal",n:"Het Gymlokaal Noord",a:"Grasweg 53A",ar:"Noord",b:12,c:8,km:4,u:true,un:"Classic (niet Essential)",
   acts:[{t:"kickboksen",sl:[{d:1,s:"18:30",e:"19:30",sub:"Kickboksen"},{d:3,s:"18:30",e:"19:30",sub:"Kickboksen"},{d:5,s:"17:30",e:"18:30",sub:"Kickboksen"},{d:6,s:"10:00",e:"11:00",sub:"Kickboksen"}]}]},
  // YIN YOGA only
  {id:"yogaschool-noord",n:"Yogaschool Noord",a:"Nachtegaalstraat",ar:"Noord",b:11,c:7,km:3.5,u:true,un:"Essential/Classic",
   acts:[{t:"yoga",sl:[
     {d:1,s:"20:15",e:"21:15",sub:"Yin Yoga"},
     {d:2,s:"07:45",e:"08:30",sub:"Wake up Pilates"},
     {d:3,s:"20:45",e:"21:30",sub:"The Big Chill"},
     {d:4,s:"20:15",e:"21:15",sub:"Yin Yoga"},
     {d:5,s:"19:30",e:"20:45",sub:"The Big Chill"},
     {d:0,s:"09:30",e:"10:30",sub:"Sunday Morning Flow"},
     {d:0,s:"10:45",e:"12:00",sub:"Yin Yoga"},
     {d:0,s:"17:00",e:"18:15",sub:"Yin Yoga"},
   ]}]},
  {id:"studio205",n:"Studio 205",a:"Zamenhofstraat 112",ar:"Noord",b:9,c:6,km:3.5,u:true,un:"Essential/Classic",
   acts:[{t:"yoga",sl:[
     {d:2,s:"18:00",e:"19:00",sub:"Aerial Yoga & Pilates (some exp.)"},
     {d:2,s:"19:15",e:"20:15",sub:"Aerial Yoga & Pilates (beginner)"},
   ]}]},
  // REFORMER PILATES only
  {id:"roform",n:"Roform Noord (Rocycle)",a:"Klaprozenweg 36c",ar:"Noord",b:10,c:6,km:3,u:true,un:"Essential/Classic",
   acts:[{t:"pilates",sl:[
     ...[1,2,3,4,5].flatMap(d=>[{d,s:"07:00",e:"07:50",sub:"Reformer Pilates"},{d,s:"09:00",e:"09:50",sub:"Reformer Pilates"},{d,s:"17:30",e:"18:20",sub:"Reformer Pilates"},{d,s:"18:30",e:"19:20",sub:"Reformer Pilates"}]),
     ...[1,2,3,4].map(d=>({d,s:"19:30",e:"20:20",sub:"Reformer Pilates"})),
     {d:6,s:"09:00",e:"09:50",sub:"Reformer Pilates"},{d:6,s:"10:00",e:"10:50",sub:"Reformer Pilates"},{d:6,s:"11:00",e:"11:50",sub:"Reformer Pilates"},
     {d:0,s:"09:00",e:"09:50",sub:"Reformer Pilates"},{d:0,s:"10:00",e:"10:50",sub:"Reformer Pilates"},
   ]}]},
  {id:"run-noord",n:"Hardloopgroep Noorderpark",a:"Noorderpark",ar:"Noord",b:7,c:4,km:2,u:false,un:"",
   acts:[{t:"hardlopen",sl:[{d:2,s:"18:30",e:"19:30",sub:"Groepsrun"},{d:4,s:"18:30",e:"19:30",sub:"Groepsrun"},{d:6,s:"09:00",e:"10:00",sub:"Groepsrun"}]}]},
  // CROSS-IJ
  {id:"het-marnix",n:"Het Marnix",a:"Marnixplein 1",ar:"Centrum",b:20,c:15,km:8,u:true,un:"Essential/Classic",
   acts:[{t:"zwemmen",sl:[...[1,2,3,4,5].flatMap(d=>[{d,s:"07:00",e:"10:00",sub:"Banenzwemmen"},{d,s:"11:00",e:"17:00",sub:"Banenzwemmen"}]),{d:6,s:"09:00",e:"12:00",sub:"Banenzwemmen"},{d:0,s:"12:00",e:"17:00",sub:"Banenzwemmen"}]}]},
  {id:"brediusbad",n:"TBT Brediusbad",a:"Spaarndammerdijk 306",ar:"West",b:22,c:14,km:10,u:true,un:"Essential/Classic",
   acts:[{t:"zwemmen",sl:[...[1,3,5].flatMap(d=>[{d,s:"07:00",e:"09:00",sub:"Banenzwemmen"},{d,s:"12:00",e:"14:00",sub:"Banenzwemmen"}]),
     ...[2,4].flatMap(d=>[{d,s:"07:00",e:"09:00",sub:"Banenzwemmen"},{d,s:"20:00",e:"21:30",sub:"Banenzwemmen"}]),{d:6,s:"09:00",e:"11:00",sub:"Banenzwemmen"}]}]},
  {id:"sfb-oost",n:"Sportfondsenbad Oost",a:"Land van Cocagneplein 44",ar:"Oost",b:29,c:17,km:8,u:true,un:"Essential/Classic + bijbet.",
   acts:[{t:"zwemmen",sl:[{d:1,s:"12:00",e:"13:00",sub:"Banenzwemmen"},{d:1,s:"15:30",e:"21:00",sub:"Banenzwemmen"},
     {d:2,s:"09:30",e:"13:00",sub:"Banenzwemmen"},{d:2,s:"15:30",e:"18:45",sub:"Banenzwemmen"},
     {d:3,s:"07:30",e:"10:00",sub:"Banenzwemmen"},{d:3,s:"12:00",e:"13:00",sub:"Banenzwemmen"},{d:3,s:"19:30",e:"21:00",sub:"Banenzwemmen"},
     {d:4,s:"09:30",e:"13:00",sub:"Banenzwemmen"},{d:4,s:"15:30",e:"18:00",sub:"Banenzwemmen"},
     {d:5,s:"12:00",e:"13:00",sub:"Banenzwemmen"},{d:5,s:"15:30",e:"18:45",sub:"Banenzwemmen"},
     {d:6,s:"09:00",e:"10:30",sub:"Banenzwemmen"},{d:0,s:"10:00",e:"11:00",sub:"Banenzwemmen"}]}]},
  {id:"flevoparkbad",n:"TBT Flevoparkbad",a:"Insulindeweg 1002",ar:"Oost",b:24,c:13,km:7,u:true,un:"Essential/Classic",
   acts:[{t:"zwemmen",sl:[{d:1,s:"07:00",e:"09:00",sub:"Banenzwemmen"},{d:1,s:"12:00",e:"14:00",sub:"Banenzwemmen"},
     {d:3,s:"07:00",e:"09:00",sub:"Banenzwemmen"},{d:3,s:"12:00",e:"14:00",sub:"Banenzwemmen"},
     {d:5,s:"07:00",e:"09:00",sub:"Banenzwemmen"},{d:6,s:"09:00",e:"11:00",sub:"Banenzwemmen"}]}]},
  {id:"mercator",n:"Sportplaza Mercator",a:"Jan van Galenstraat 315",ar:"West",b:28,c:16,km:12,u:true,un:"Classic 4x/mnd",
   acts:[{t:"zwemmen",sl:[{d:1,s:"12:00",e:"13:00",sub:"Banenzwemmen"},{d:1,s:"19:00",e:"22:00",sub:"Banenzwemmen"},
     {d:2,s:"07:00",e:"14:00",sub:"Banenzwemmen"},{d:3,s:"12:00",e:"13:00",sub:"Banenzwemmen"},{d:3,s:"19:00",e:"22:00",sub:"Banenzwemmen"},
     {d:4,s:"07:00",e:"14:00",sub:"Banenzwemmen"},{d:4,s:"19:00",e:"21:00",sub:"Banenzwemmen"},
     {d:5,s:"09:00",e:"13:00",sub:"Banenzwemmen"},{d:6,s:"12:00",e:"13:00",sub:"Banenzwemmen"},{d:0,s:"09:00",e:"11:00",sub:"Banenzwemmen"}]}]},
  {id:"zuiderbad",n:"Zuiderbad",a:"Hobbemastraat 26",ar:"Oud-Zuid",b:25,c:18,km:10,u:false,un:"Geen USC",
   acts:[{t:"zwemmen",sl:[...[1,2,3,4,5].flatMap(d=>[{d,s:"07:00",e:"11:00",sub:"Banenzwemmen"},{d,s:"12:00",e:"18:00",sub:"Banenzwemmen"}]),
     {d:6,s:"09:00",e:"17:00",sub:"Banenzwemmen"},{d:0,s:"13:00",e:"17:30",sub:"Banenzwemmen"}]}]},
  {id:"mirandabad",n:"De Mirandabad",a:"De Mirandalaan 9",ar:"Zuid",b:32,c:20,km:11,u:true,un:"Classic 4x/mnd",
   acts:[{t:"zwemmen",sl:[...[1,2,3,4,5].flatMap(d=>[{d,s:"07:00",e:"09:00",sub:"Banenzwemmen"},{d,s:"11:00",e:"20:00",sub:"Banenzwemmen"}]),
     {d:6,s:"08:00",e:"11:00",sub:"Banenzwemmen"},{d:0,s:"10:00",e:"17:00",sub:"Banenzwemmen"}]}]},
  {id:"fashion-hotel",n:"Fashion Hotel Wellness",a:"Hendrikje Stoffelsstraat 1",ar:"West",b:23,c:16,km:10,u:true,un:"Check USC app",
   acts:[{t:"wellness",sl:[0,1,2,3,4,5,6].map(d=>({d,s:"10:00",e:"22:00",sub:"Sauna & Wellness"}))}]},
  {id:"badhus",n:"Badhus",a:"Papaverhoek 31",ar:"Noord",b:13,c:8,km:4,u:true,un:"Check USC app",
   acts:[{t:"wellness",sl:[
     {d:3,s:"09:00",e:"21:00",sub:"Sauna"},
     {d:4,s:"09:00",e:"21:00",sub:"Sauna"},
     {d:5,s:"09:00",e:"21:00",sub:"Sauna"},
     {d:6,s:"09:00",e:"21:00",sub:"Sauna"},
     {d:0,s:"09:00",e:"21:00",sub:"Sauna"},
   ]}]},
];

const t2m=t=>{const[h,m]=t.split(":").map(Number);return h*60+m};
const dn=()=>new Date().getDay();const mn=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const mk=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`};
async function sG(k){try{const r=await window.storage.get(k);return r?JSON.parse(r.value):null}catch{return null}}
async function sS(k,v){try{await window.storage.set(k,JSON.stringify(v))}catch(e){console.error(e)}}
const F=`'DM Sans',system-ui,sans-serif`;
const bdg=(bg,tx,bdr)=>({display:"inline-flex",alignItems:"center",padding:"2px 7px",borderRadius:20,fontSize:10,fontWeight:700,background:bg,color:tx,border:bdr?`1px solid ${bdr}`:"none",gap:2,lineHeight:"16px"});

export default function App(){
  const[tab,setTab]=useState("agenda");
  const[cis,setCis]=useState([]);
  const[plan,setPlan]=useState([]); // [{key,lid,name,day,s,e,sub,type,ar,km,b,c,usc}]
  const[rdy,setRdy]=useState(false);
  const[fDay,setFDay]=useState(dn());
  const[actOn,setActOn]=useState(()=>{const m={};Object.entries(TYPES).forEach(([k,v])=>m[k]=v.on);return m});
  const[clk,setClk]=useState(mn());
  const[exp,setExp]=useState(null);
  const[qN,setQN]=useState("");const[qM,setQM]=useState("");
  const[qSel,setQSel]=useState("");
  const nowRef=useRef(null);

  useEffect(()=>{(async()=>{const[c,p]=await Promise.all([sG("sp8:ci"),sG("sp8:pl")]);if(c)setCis(c);if(p)setPlan(p);setRdy(true)})()},[]);
  useEffect(()=>{const i=setInterval(()=>setClk(mn()),60000);return()=>clearInterval(i)},[]);
  useEffect(()=>{if(rdy)sS("sp8:ci",cis)},[cis,rdy]);
  useEffect(()=>{if(rdy)sS("sp8:pl",plan)},[plan,rdy]);

  const isSun=d=>d===0;
  const mkey=mk();
  const mci=useMemo(()=>cis.filter(x=>x.m===mkey),[cis,mkey]);
  const ciL=useMemo(()=>{const m={};mci.forEach(x=>m[x.l]=(m[x.l]||0)+1);return m},[mci]);
  const tot=mci.length;

  const toggleAct=useCallback(k=>setActOn(a=>({...a,[k]:!a[k]})),[]);
  const addCI=useCallback((lid,name,extra)=>setCis(c=>[...c,{l:lid,n:name||lid,m:mkey,t:Date.now(),...(extra||{})}]),[mkey]);
  const undoCI=useCallback(lid=>{setCis(c=>{const i=[...c].reverse().findIndex(x=>x.l===lid&&x.m===mkey);if(i===-1)return c;const r=c.length-1-i;return[...c.slice(0,r),...c.slice(r+1)]})},[mkey]);

  const togglePlan=useCallback((e)=>{
    const key=`${e.lid}-${e.d}-${e.s}-${e.sub}`;
    setPlan(p=>{
      if(p.find(x=>x.key===key))return p.filter(x=>x.key!==key);
      return[...p,{key,lid:e.lid,name:e.name,day:e.d,s:e.s,e:e.e,sub:e.sub,type:e.type,ar:e.area,km:e.km,b:e.bike,c:e.car,usc:e.usc}];
    });
  },[]);

  const qCI=()=>{
    if(!qN.trim()||tot>=USC_MAX)return;
    const qv=QVENUES[qSel];
    const lid=qSel||`q-${qN.trim().toLowerCase().replace(/\s+/g,"-")}`;
    const extra=qv?{ar:qv.ar,km:qv.km}:{};
    addCI(lid,qN.trim()||qv?.n,extra);
    setQN("");setQM("✓ "+(qN.trim()||qv?.n));setTimeout(()=>setQM(""),2000);setQSel("");
  };

  const entries=useMemo(()=>{
    const out=[];
    SEED.forEach(loc=>{loc.acts.forEach(act=>{
      if(!actOn[act.t])return;
      act.sl.filter(sl=>sl.d===fDay).forEach(sl=>{
        const far=loc.b>20;const cost=ac(loc.ar,loc.km,isSun(fDay));
        const ef=eff(loc.b,loc.c,cost,far);const sm=t2m(sl.s),em=t2m(sl.e);
        const today=fDay===dn();
        const planKey=`${loc.id}-${fDay}-${sl.s}-${sl.sub}`;
        out.push({lid:loc.id,name:loc.n,addr:loc.a,area:loc.ar,d:fDay,
          type:act.t,s:sl.s,e:sl.e,sub:sl.sub||"",sm,em,bike:loc.b,car:loc.c,km:loc.km,
          ac:cost,ef,usc:loc.u,un:loc.un,past:today&&clk>=em,live:today&&clk>=sm&&clk<em,
          lci:ciL[loc.id]||0,far,key:planKey,planned:!!plan.find(p=>p.key===planKey)});
      });
    });});
    return out.sort((a,b)=>a.sm-b.sm||a.ef-b.ef);
  },[fDay,ciL,clk,actOn,plan]);

  const agenda=useMemo(()=>{
    const hrs={};entries.forEach(e=>{const h=Math.floor(e.sm/60);if(!hrs[h])hrs[h]=[];hrs[h].push(e)});
    Object.values(hrs).forEach(a=>{a.sort((x,y)=>x.ef-y.ef);if(a[0])a[0]._best=true});return hrs;
  },[entries]);
  const hKeys=useMemo(()=>Object.keys(agenda).map(Number).sort((a,b)=>a-b),[agenda]);
  const nowH=Math.floor(clk/60);const isToday=fDay===dn();
  useEffect(()=>{if(isToday&&nowRef.current&&tab==="agenda")setTimeout(()=>nowRef.current?.scrollIntoView({behavior:"smooth",block:"center"}),400)},[fDay,tab]);

  // Week plan costs
  const planCosts=useMemo(()=>{
    let autoTot=0;const locCounts={};let uscCount=0;
    plan.forEach(p=>{
      if(p.usc)uscCount++;
      locCounts[p.lid]=(locCounts[p.lid]||0)+1;
      if(p.b>20)autoTot+=ac(p.ar,p.km,isSun(p.day));
    });
    return{autoTot:+autoTot.toFixed(2),uscCount,locCounts,total:+(USC_MO+autoTot).toFixed(2),
      perSes:uscCount?+(USC_MO/uscCount).toFixed(2):0,allIn:uscCount?+((USC_MO+autoTot)/uscCount).toFixed(2):0};
  },[plan]);

  // Monthly actual costs
  const costs=useMemo(()=>{
    const s=tot||1;let park=0,fuel=0;
    mci.forEach(ci=>{
      const loc=SEED.find(l=>l.id===ci.l);
      const qv=QVENUES[ci.l];
      const src=loc||qv||(ci.ar?ci:null);
      if(src&&(src.b||0)>20){const d=new Date(ci.t),sun=d.getDay()===0;
        park+=(sun?0:(PK[src.ar]||2))*PARK_H;fuel+=(src.km||0)*2*FUEL}
    });
    const autoTot=+(park+fuel).toFixed(2);
    return{perSes:+(USC_MO/s).toFixed(2),park:+park.toFixed(2),fuel:+fuel.toFixed(2),autoTot,total:+(USC_MO+autoTot).toFixed(2),s};
  },[tot,mci]);

  return(
    <div style={{fontFamily:F,background:"#FAFBFC",color:"#1E293B",minHeight:"100vh",maxWidth:480,margin:"0 auto",paddingBottom:68}}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
      <div style={{padding:"16px 14px 8px",display:"flex",justifyContent:"space-between",alignItems:"center",background:"linear-gradient(135deg,#E0F2FE,#F0FDF4,#FEF3C7)",borderRadius:"0 0 20px 20px"}}>
        <div><div style={{fontSize:20,fontWeight:800}}>⚡ SportPlanner</div><div style={{fontSize:11,color:"#64748B"}}>Purmerplein · USC Classic · €{USC_MO}/mnd (fiscfree)</div></div>
        <div style={{background:"white",borderRadius:12,padding:"6px 10px",boxShadow:"0 1px 3px #0001"}}>
          <div style={{fontSize:10,color:"#64748B",fontWeight:600}}>Check-ins</div>
          <div style={{display:"flex",alignItems:"center",gap:4}}><span style={{fontSize:16,fontWeight:800,color:tot>=9?"#EF4444":tot>=7?"#F59E0B":"#22C55E"}}>{tot}</span><span style={{fontSize:11,color:"#94A3B8"}}>/{USC_MAX}</span></div>
        </div>
      </div>
      <div style={{display:"flex",gap:4,padding:"10px 10px 4px",overflowX:"auto",scrollbarWidth:"none"}}>
        {DS.map((d,i)=><button key={i} onClick={()=>{setFDay(i);setExp(null)}} style={{padding:"7px 11px",borderRadius:16,fontSize:12,fontWeight:fDay===i?700:500,border:"none",background:fDay===i?"#0F172A":i===dn()?"#E2E8F0":"#F1F5F9",color:fDay===i?"white":i===dn()?"#0F172A":"#64748B",cursor:"pointer",fontFamily:F,boxShadow:fDay===i?"0 2px 8px #0002":"none",position:"relative"}}>{d}{i===0?" 🅿️🆓":""}{plan.filter(p=>p.day===i).length>0&&<span style={{position:"absolute",top:-2,right:-2,width:6,height:6,borderRadius:3,background:"#7C3AED"}}/>}</button>)}
      </div>
      <div style={{display:"flex",gap:4,padding:"4px 10px 6px",overflowX:"auto",scrollbarWidth:"none"}}>
        {Object.entries(TYPES).map(([k,v])=>{const on=actOn[k];
          return <button key={k} onClick={()=>toggleAct(k)} style={{padding:"4px 10px",borderRadius:20,fontSize:11,fontWeight:700,border:`2px solid ${on?v.c:"#E2E8F0"}`,background:on?v.bg:"white",color:on?v.c:"#94A3B8",cursor:"pointer",fontFamily:F,whiteSpace:"nowrap"}}>{v.i} {v.l}</button>})}
      </div>
      {isSun(fDay)&&<div style={{margin:"0 12px 6px",padding:"6px 12px",borderRadius:10,background:"#F0FDF4",fontSize:11,color:"#166534",fontWeight:600}}>🅿️ Zondag = gratis parkeren!</div>}

      {/* AGENDA */}
      {tab==="agenda"&&<div>
        {!hKeys.length&&<div style={{textAlign:"center",padding:"50px 20px",color:"#94A3B8"}}><div style={{fontSize:40,marginBottom:10}}>📅</div><div style={{fontWeight:700,fontSize:15,color:"#475569"}}>Niets op {DAYS[fDay]}</div><div style={{fontSize:12,marginTop:6}}>Zet meer activiteiten aan</div></div>}
        {hKeys.map(h=>{const items=agenda[h],isPast=isToday&&h<nowH,isNow=isToday&&h===nowH;
          return <div key={h} ref={isNow?nowRef:null} style={{opacity:isPast?0.3:1}}>
            {isNow&&<div style={{display:"flex",alignItems:"center",padding:"0 8px",margin:"2px 0"}}><div style={{width:8,height:8,borderRadius:4,background:"#EF4444",marginLeft:42}}/><div style={{height:2,flex:1,background:"#EF4444",borderRadius:1}}/></div>}
            <div style={{display:"flex",padding:"0 8px"}}>
              <div style={{width:44,flexShrink:0,paddingTop:6,textAlign:"right",paddingRight:8}}>
                <span style={{fontSize:13,fontWeight:isNow?800:600,color:isNow?"#0891B2":"#94A3B8"}}>{String(h).padStart(2,"0")}:00</span>
              </div>
              <div style={{flex:1,display:"flex",flexDirection:"column",gap:4,paddingTop:3,paddingBottom:5,borderLeft:`2px solid ${isNow?"#0891B233":"#E2E8F0"}`,paddingLeft:8}}>
                {items.map((e,i)=>{const tp=TYPES[e.type],es=eS(e.ef),best=e._best&&!isPast,open=exp===e.key,atM=tot>=USC_MAX,lM=e.lci>=USC_LOC;
                  return <div key={e.key+i} onClick={()=>setExp(open?null:e.key)} style={{background:e.planned?"#F5F3FF":best?"white":"#FAFBFC",border:`1.5px solid ${e.planned?"#7C3AED":best?es.bd:"#E2E8F0"}`,borderLeft:`4px solid ${tp.c}`,borderRadius:12,padding:"8px 10px",cursor:"pointer",boxShadow:best?"0 2px 8px #0001":"none"}}>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <span style={{fontSize:16}}>{tp.i}</span>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{display:"flex",alignItems:"center",gap:4,flexWrap:"wrap"}}>
                          <span style={{fontWeight:700,fontSize:13,color:"#0F172A",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{e.name}</span>
                          {e.planned&&<span style={bdg("#EDE9FE","#6D28D9")}>📌 Gepland</span>}
                          {best&&!e.planned&&<span style={bdg(es.bd,es.tx)}>★ Best</span>}
                          {e.live&&<span style={bdg("#DCFCE7","#166534")}>● Nu</span>}
                        </div>
                        <div style={{fontSize:11,color:"#64748B",marginTop:2,display:"flex",gap:5,alignItems:"center",flexWrap:"wrap"}}>
                          <span style={{fontWeight:600,color:"#475569"}}>{e.s}–{e.e}</span>
                          {e.sub&&<span style={bdg(tp.bg,tp.c,tp.c+"44")}>{e.sub}</span>}
                        </div>
                        <div style={{fontSize:10.5,color:"#94A3B8",marginTop:2,display:"flex",gap:5,alignItems:"center",flexWrap:"wrap"}}>
                          {e.far?<span>🚗 {e.car}m</span>:<span>🚲 {e.bike}m</span>}
                          <span>{e.area}</span>
                          {e.far&&e.ac>0&&<span style={{fontWeight:600,color:"#D97706"}}>€{e.ac}</span>}
                          {e.far&&e.ac===0&&<span style={{color:"#059669",fontWeight:600}}>€0!</span>}
                          {e.usc&&<span style={{color:"#0891B2",fontWeight:600}}>USC</span>}
                          <span style={{marginLeft:"auto"}}><span style={bdg(es.bd,es.tx)}>⚡{e.ef}</span></span>
                        </div>
                      </div>
                    </div>
                    {open&&<div onClick={ev=>ev.stopPropagation()} style={{marginTop:8,paddingTop:8,borderTop:"1px solid #E2E8F0"}}>
                      <div style={{display:"flex",gap:8,fontSize:12,color:"#64748B",marginBottom:4,flexWrap:"wrap"}}>
                        <span>🚲 {e.bike}m</span><span>🚗 {e.car}m · {e.km}km</span>
                        <span>Autokosten: €{e.ac}</span>
                      </div>
                      <div style={{fontSize:11,color:"#94A3B8",marginBottom:6}}>{e.addr}{e.un?` · ${e.un}`:""}</div>
                      {e.usc&&(atM||lM)&&<div style={{padding:"4px 8px",borderRadius:8,background:"#FEF2F2",fontSize:11,color:"#991B1B",marginBottom:5}}>
                        {atM?"⚠️ Maandlimiet ":""}{lM?`⚠️ ${e.lci}/${USC_LOC}x bezocht`:""}
                      </div>}
                      <div style={{display:"flex",gap:5,justifyContent:"flex-end",flexWrap:"wrap"}}>
                        <button onClick={()=>togglePlan(e)} style={{background:e.planned?"#7C3AED":"white",border:`1.5px solid ${e.planned?"#7C3AED":"#E2E8F0"}`,borderRadius:8,padding:"5px 10px",fontSize:11,color:e.planned?"white":"#64748B",cursor:"pointer",fontFamily:F,fontWeight:600}}>
                          {e.planned?"📌 Ingepland":"📌 Inplannen"}
                        </button>
                        {e.usc&&<button onClick={()=>addCI(e.lid,e.name)} disabled={atM||lM} style={{background:atM||lM?"#E2E8F0":"#0F172A",border:"none",borderRadius:8,padding:"5px 14px",fontSize:11,fontWeight:700,color:atM||lM?"#94A3B8":"white",cursor:"pointer",fontFamily:F,opacity:atM||lM?0.5:1}}>Check-in ({e.lci}/{USC_LOC})</button>}
                      </div>
                    </div>}
                  </div>})}
              </div>
            </div>
          </div>})}
      </div>}

      {/* WEEKPLAN */}
      {tab==="plan"&&<div style={{padding:"10px 12px"}}>
        <div style={{fontSize:17,fontWeight:800,marginBottom:10}}>📌 Weekplanning</div>
        {!plan.length&&<div style={{textAlign:"center",padding:"50px 20px",color:"#94A3B8"}}><div style={{fontSize:36,marginBottom:8}}>📌</div><div style={{fontSize:13}}>Tik op "Inplannen" bij een training in de agenda</div></div>}
        {plan.length>0&&<>
          {/* Cost summary */}
          <div style={{background:"white",borderRadius:16,padding:14,boxShadow:"0 1px 4px #0001",marginBottom:12}}>
            <div style={{fontSize:12,fontWeight:700,marginBottom:8,color:"#475569"}}>💰 Weekoverzicht</div>
            {[["USC Classic (fiscfree)",`€${USC_MO.toFixed(2)}/mnd`],
              ["USC check-ins",`${planCosts.uscCount} van ${USC_MAX}`],
              ["Autokosten (parkeren + benzine)",`€${planCosts.autoTot.toFixed(2)}/week`],
              ["Per sessie (abbo)",`€${planCosts.perSes.toFixed(2)}`],
              ["Per sessie all-in",`€${planCosts.allIn.toFixed(2)}`],
            ].map(([l,v],i)=><div key={i} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",fontSize:12,borderBottom:"1px solid #F1F5F9"}}><span style={{color:"#64748B"}}>{l}</span><span style={{fontWeight:700}}>{v}</span></div>)}
            {/* Per-location check-in counts */}
            <div style={{marginTop:8,fontSize:11,color:"#64748B"}}>
              <div style={{fontWeight:600,marginBottom:4}}>Check-ins per locatie:</div>
              {Object.entries(planCosts.locCounts).map(([lid,cnt])=>{
                const loc=SEED.find(l=>l.id===lid);
                return <div key={lid} style={{display:"flex",justifyContent:"space-between",padding:"2px 0"}}>
                  <span>{loc?.n||lid}</span>
                  <span style={{fontWeight:700,color:cnt>=USC_LOC?"#EF4444":cnt>=3?"#F59E0B":"#22C55E"}}>{cnt}/{USC_LOC}{cnt>=USC_LOC?" ⚠️":""}</span>
                </div>})}
            </div>
          </div>

          {/* Per day */}
          {[1,2,3,4,5,6,0].filter(d=>plan.some(p=>p.day===d)).map(d=>{
            const dayPlan=plan.filter(p=>p.day===d).sort((a,b)=>t2m(a.s)-t2m(b.s));
            return <div key={d} style={{marginBottom:10}}>
              <div style={{fontSize:13,fontWeight:800,color:"#0F172A",marginBottom:6}}>{DAYS[d]}{d===0?" 🅿️🆓":""}</div>
              {dayPlan.map(p=>{const tp=TYPES[p.type];const cost=ac(p.ar,p.km,isSun(p.day));const far=p.b>20;
                return <div key={p.key} style={{background:"white",borderLeft:`4px solid ${tp?.c||"#94A3B8"}`,borderRadius:10,padding:"8px 10px",marginBottom:4,display:"flex",justifyContent:"space-between",alignItems:"center",boxShadow:"0 1px 3px #0001"}}>
                  <div>
                    <div style={{fontWeight:700,fontSize:12}}>{tp?.i} {p.name}</div>
                    <div style={{fontSize:11,color:"#64748B"}}>{p.s}–{p.e} · {p.sub}</div>
                    <div style={{fontSize:10,color:"#94A3B8"}}>{far?`🚗 ${p.c}m`:`🚲 ${p.b}m`}{far&&cost>0?` · €${cost} autokosten`:""}{far&&cost===0?" · Gratis!":""}</div>
                  </div>
                  <button onClick={()=>togglePlan({...p,d:p.day,area:p.ar,bike:p.b,car:p.c})} style={{background:"none",border:"1px solid #E2E8F0",borderRadius:8,padding:"4px 8px",fontSize:16,cursor:"pointer",color:"#94A3B8"}}>×</button>
                </div>})}
            </div>})}
        </>}
      </div>}

      {/* KOSTEN */}
      {tab==="kosten"&&<div style={{padding:"10px 12px"}}>
        <div style={{fontSize:17,fontWeight:800,marginBottom:12}}>💰 Kosten deze maand</div>
        <div style={{background:"white",borderRadius:16,padding:16,boxShadow:"0 1px 4px #0001",marginBottom:10}}>
          {[["USC Classic (fiscfree)",`€${USC_MO.toFixed(2)}`],["Sessies",`${tot}`],["Per sessie (abbo)",`€${costs.perSes.toFixed(2)}`],
            ["Autokosten totaal",`€${costs.autoTot.toFixed(2)}`],["   └ parkeren",`€${costs.park.toFixed(2)}`],["   └ benzine",`€${costs.fuel.toFixed(2)}`],
          ].map(([l,v],i)=><div key={i} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:i===5?"none":"1px solid #F1F5F9",fontSize:13}}>
            <span style={{color:l.startsWith("   ")?"#94A3B8":"#475569"}}>{l}</span><span style={{fontWeight:l.startsWith("   ")?400:700}}>{v}</span></div>)}
          <div style={{display:"flex",justifyContent:"space-between",padding:"10px 0 2px",marginTop:6,borderTop:"2px solid #E2E8F0"}}>
            <span style={{fontWeight:800}}>Totaal</span><span style={{fontSize:18,fontWeight:800}}>€{costs.total.toFixed(2)}</span>
          </div>
          <div style={{fontSize:11,color:"#64748B",marginTop:4}}>Per sessie all-in: €{(costs.total/costs.s).toFixed(2)}</div>
        </div>
        <div style={{background:"white",borderRadius:16,padding:16,boxShadow:"0 1px 4px #0001"}}>
          <div style={{fontSize:12,color:"#64748B",fontWeight:600,marginBottom:6}}>🚗 Autokosten per locatie</div>
          {SEED.filter(l=>l.b>20).sort((a,b)=>ac(a.ar,a.km,false)-ac(b.ar,b.km,false)).map(l=>
            <div key={l.id} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",fontSize:12,borderBottom:"1px solid #F8FAFC"}}>
              <span>{l.n}</span><span><b>€{ac(l.ar,l.km,false)}</b> <span style={{color:"#94A3B8"}}>zo €{ac(l.ar,l.km,true)}</span></span>
            </div>)}
          {Object.entries(QVENUES).map(([k,v])=>
            <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",fontSize:12,borderBottom:"1px solid #F8FAFC"}}>
              <span>{v.n}</span><span><b>€{ac(v.ar,v.km,false)}</b> <span style={{color:"#94A3B8"}}>zo €{ac(v.ar,v.km,true)}</span></span>
            </div>)}
        </div>
      </div>}

      {/* USC */}
      {tab==="usc"&&<div style={{padding:"10px 12px"}}>
        <div style={{fontSize:17,fontWeight:800,marginBottom:10}}>🎫 USC Tracker</div>
        <div style={{background:"white",borderRadius:16,padding:14,boxShadow:"0 1px 4px #0001",marginBottom:10}}>
          <div style={{fontSize:12,color:"#64748B",fontWeight:600,marginBottom:8}}>⚡ Snelle check-in</div>
          <div style={{display:"flex",gap:4,marginBottom:6,flexWrap:"wrap"}}>
            {Object.entries(QVENUES).map(([k,v])=><button key={k} onClick={()=>{setQSel(k);setQN(v.n)}} style={{padding:"4px 10px",borderRadius:16,fontSize:11,fontWeight:600,border:`1.5px solid ${qSel===k?"#7C3AED":"#E2E8F0"}`,background:qSel===k?"#F5F3FF":"white",color:qSel===k?"#7C3AED":"#64748B",cursor:"pointer",fontFamily:F}}>{v.n} · €{ac(v.ar,v.km,false)}</button>)}
          </div>
          <div style={{display:"flex",gap:6}}>
            <input value={qN} onChange={e=>{setQN(e.target.value);if(qSel)setQSel("")}} placeholder="Of typ naam..." onKeyDown={e=>e.key==="Enter"&&qCI()}
              style={{flex:1,padding:"8px 12px",borderRadius:10,border:"1.5px solid #E2E8F0",fontSize:13,fontFamily:F,outline:"none",background:"#FAFBFC"}}/>
            <button onClick={qCI} disabled={!qN.trim()||tot>=USC_MAX}
              style={{padding:"8px 16px",borderRadius:10,border:"none",background:tot>=USC_MAX?"#E2E8F0":"#0F172A",color:tot>=USC_MAX?"#94A3B8":"white",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:F}}>+</button>
          </div>
          {qM&&<div style={{marginTop:6,fontSize:12,color:"#059669",fontWeight:600}}>{qM}</div>}
        </div>
        <div style={{background:"white",borderRadius:16,padding:14,boxShadow:"0 1px 4px #0001",marginBottom:10}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
            <span style={{fontSize:13,fontWeight:600}}>Check-ins</span>
            <span style={{fontWeight:800,color:tot>=9?"#EF4444":tot>=7?"#F59E0B":"#22C55E"}}>{tot}/{USC_MAX}</span>
          </div>
          <div style={{height:10,borderRadius:5,background:"#F1F5F9",overflow:"hidden"}}><div style={{height:"100%",width:`${tot/USC_MAX*100}%`,background:tot>=9?"#EF4444":tot>=7?"#F59E0B":"#22C55E",borderRadius:5}}/></div>
          {tot>=8&&<div style={{marginTop:6,fontSize:11,color:tot>=10?"#EF4444":"#D97706",fontWeight:600}}>{tot>=10?"🚫 Limiet":` ⚠️ Nog ${10-tot}`}</div>}
        </div>
        {Object.entries(ciL).sort((a,b)=>b[1]-a[1]).map(([lid,cnt])=>{
          const loc=SEED.find(l=>l.id===lid);const nm=loc?.n||mci.find(x=>x.l===lid)?.n||lid;
          const lc=cnt>=4?"#EF4444":cnt>=3?"#F59E0B":"#22C55E";
          return <div key={lid} style={{background:"white",borderRadius:14,padding:12,marginBottom:6,boxShadow:"0 1px 3px #0001"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div><span style={{fontWeight:700,fontSize:13}}>{nm}</span></div>
              <div style={{display:"flex",gap:6,alignItems:"center"}}><span style={{fontWeight:800,color:lc}}>{cnt}/{USC_LOC}</span>
                <button onClick={()=>undoCI(lid)} style={{background:"#F1F5F9",border:"none",borderRadius:8,padding:"4px 10px",fontSize:10,color:"#64748B",cursor:"pointer",fontFamily:F,fontWeight:600}}>Undo</button></div>
            </div></div>})}
        {!Object.keys(ciL).length&&<div style={{textAlign:"center",padding:30,color:"#94A3B8",fontSize:13}}>Nog geen check-ins</div>}
      </div>}

      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:480,display:"flex",background:"white",borderTop:"1px solid #E2E8F0",zIndex:50,boxShadow:"0 -2px 10px #0001"}}>
        {[["agenda","📅","Agenda"],["plan","📌","Plan"],["kosten","💰","Kosten"],["usc","🎫","USC"]].map(([id,ic,lb])=>
          <button key={id} onClick={()=>setTab(id)} style={{flex:1,padding:"8px 0 7px",textAlign:"center",fontSize:10,fontWeight:700,color:tab===id?"#0891B2":"#94A3B8",background:"none",border:"none",cursor:"pointer",fontFamily:F,position:"relative"}}>
            <span style={{fontSize:18,display:"block",marginBottom:1}}>{ic}</span>{lb}
            {id==="plan"&&plan.length>0&&<span style={{position:"absolute",top:4,right:"calc(50% - 16px)",width:6,height:6,borderRadius:3,background:"#7C3AED"}}/>}
          </button>)}
      </div>
    </div>
  );
}
