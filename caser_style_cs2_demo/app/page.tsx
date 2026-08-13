'use client';

import { useEffect, useMemo, useState } from "react";
import { Boxes, Gamepad2, History, User, ArrowUp, Gift, Wallet, ShieldCheck } from "lucide-react";

type Item={id:number;name:string;rarity:string;value:number;emoji:string};
type Case={id:number;name:string;price:number;emoji:string;items:Item[]};

const items:Item[]=[
 {id:1,name:"P250 | Sand Dune",rarity:"Consumer",value:8,emoji:"🔫"},
 {id:2,name:"Glock-18 | Bunsen Burner",rarity:"Mil-Spec",value:35,emoji:"🔫"},
 {id:3,name:"AK-47 | Slate",rarity:"Restricted",value:120,emoji:"🔫"},
 {id:4,name:"AWP | Atheris",rarity:"Classified",value:280,emoji:"🎯"},
 {id:5,name:"M4A1-S | Printstream",rarity:"Covert",value:750,emoji:"💎"},
 {id:6,name:"Karambit | Demo Fade",rarity:"Rare",value:1500,emoji:"🗡️"}
];

const cases:Case[]=[
 {id:1,name:"Starter Case",price:25,emoji:"📦",items:[items[0],items[1],items[2]]},
 {id:2,name:"Night Case",price:90,emoji:"🌙",items:[items[1],items[2],items[3],items[4]]},
 {id:3,name:"Elite Case",price:250,emoji:"💠",items:[items[2],items[3],items[4],items[5]]},
 {id:4,name:"Legend Case",price:600,emoji:"👑",items:[items[3],items[4],items[5]]}
];

function pick(arr:Item[]){return arr[Math.floor(Math.random()*arr.length)]}

export default function Home(){
 const [tab,setTab]=useState("cases");
 const [balance,setBalance]=useState(1000);
 const [inventory,setInventory]=useState<Item[]>([]);
 const [history,setHistory]=useState<string[]>([]);
 const [message,setMessage]=useState("");
 const [upgradeItem,setUpgradeItem]=useState<Item|null>(null);
 const [target,setTarget]=useState<Item|null>(null);
 const [busy,setBusy]=useState(false);

 useEffect(()=>{
   const saved=localStorage.getItem("caseforge");
   if(saved){const x=JSON.parse(saved);setBalance(x.balance??1000);setInventory(x.inventory??[]);setHistory(x.history??[])}
 },[]);
 useEffect(()=>{localStorage.setItem("caseforge",JSON.stringify({balance,inventory,history}))},[balance,inventory,history]);

 const openCase=(c:Case)=>{
   if(balance<c.price||busy)return;
   setBusy(true);setBalance(v=>v-c.price);setMessage("Открываем кейс…");
   setTimeout(()=>{
     const win=pick(c.items);
     setInventory(v=>[win,...v]);setHistory(v=>[`Кейс ${c.name}: ${win.name} (+${win.value})`,...v]);
     setMessage(`🎉 Выпал ${win.name} — ${win.value} CR`);
     setBusy(false);
   },1300);
 };

 const doUpgrade=()=>{
   if(!upgradeItem||!target||busy)return;
   setBusy(true);
   const chance=Math.min(95,(upgradeItem.value/target.value)*100);
   setTimeout(()=>{
     const win=Math.random()*100<chance;
     if(win){setInventory(v=>[...v.filter(x=>x!==upgradeItem),target]);setMessage(`🚀 Успех! Получен ${target.name}`);setHistory(v=>[`Upgrade: ${upgradeItem.name} → ${target.name} — успех`,...v])}
     else {setInventory(v=>v.filter(x=>x!==upgradeItem));setMessage("💥 Upgrade не удался. Предмет потерян.");setHistory(v=>[`Upgrade: ${upgradeItem.name} → ${target.name} — неудача`,...v])}
     setBusy(false);setUpgradeItem(null);setTarget(null);
   },1100)
 };

 const nav=(id:string)=>{setTab(id);setMessage("")};
 const availableTargets=useMemo(()=>items.filter(x=>x.value>(upgradeItem?.value??0)),[upgradeItem]);

 return <div className="app">
  <header className="top">
   <div className="logo">CASE<span>FORGE</span></div>
   <nav className="nav">
    <button className={tab==="cases"?"active":""} onClick={()=>nav("cases")}>Кейсы</button>
    <button className={tab==="upgrade"?"active":""} onClick={()=>nav("upgrade")}>Upgrade</button>
    <button className={tab==="inventory"?"active":""} onClick={()=>nav("inventory")}>Инвентарь</button>
   </nav>
   <div className="balance">💰 <b>{balance} CR</b></div>
  </header>
  <div className="layout">
   <aside className="side">
    <h4>Играть</h4>
    <button className={tab==="cases"?"sel":""} onClick={()=>nav("cases")}><Boxes size={16}/> Кейсы</button>
    <button className={tab==="upgrade"?"sel":""} onClick={()=>nav("upgrade")}><ArrowUp size={16}/> Upgrade</button>
    <h4>Аккаунт</h4>
    <button className={tab==="inventory"?"sel":""} onClick={()=>nav("inventory")}><Wallet size={16}/> Инвентарь</button>
    <button className={tab==="history"?"sel":""} onClick={()=>nav("history")}><History size={16}/> История</button>
    <button className={tab==="profile"?"sel":""} onClick={()=>nav("profile")}><User size={16}/> Профиль</button>
    <h4>Сервис</h4>
    <button onClick={()=>setMessage("Демо: поддержка доступна в production-версии.")}><ShieldCheck size={16}/> Поддержка</button>
   </aside>
   <main className="main">
    <section className="hero">
      <span className="pill">DEMO • VIRTUAL CREDITS</span>
      <h1>Открывай. Улучшай. Собирай.</h1>
      <p className="muted">CS2 case-платформа с кейсами, Upgrade и личным инвентарём.</p>
      <div className="row" style={{justifyContent:"flex-start",marginTop:18}}>
       <button className="primary" onClick={()=>nav("cases")}>Открыть кейсы</button>
       <span className="muted">Стартовый баланс: 1000 CR</span>
      </div>
    </section>

    {message&&<div className="notice">{message}</div>}

    {tab==="cases"&&<><div className="row" style={{marginBottom:14}}><h2>Кейсы</h2><span className="muted">Выбери кейс и испытай удачу</span></div>
      <div className="grid">{cases.map(c=><div className="card" key={c.id}>
       <div className="case-art">{c.emoji}</div><h3>{c.name}</h3><p className="muted">Внутри {c.items.length} предмета</p>
       <div className="row"><span className="price">{c.price} CR</span><button className="primary" disabled={balance<c.price||busy} onClick={()=>openCase(c)}>Открыть</button></div>
      </div>)}</div></>}

    {tab==="inventory"&&<><div className="row"><h2>Инвентарь</h2><span className="muted">{inventory.length} предметов</span></div>
      <div className="items">{inventory.length?inventory.map((x,i)=><div className="item" key={i}><div className="emoji">{x.emoji}</div><b>{x.name}</b><p className="muted">{x.rarity}</p><strong>{x.value} CR</strong><button className="ghost" style={{width:"100%",marginTop:10}} onClick={()=>{setUpgradeItem(x);nav("upgrade")}}>В Upgrade</button></div>):<div className="panel">Инвентарь пуст. Открой кейс.</div>}</div>
    </>}

    {tab==="upgrade"&&<><h2>Upgrade</h2><p className="muted">Выбери предмет из инвентаря и цель дороже. Шанс рассчитывается от стоимости.</p>
      <div className="panel upgrade">
       <div className="slot">{upgradeItem?<><div className="emoji">{upgradeItem.emoji}</div><b>{upgradeItem.name}</b><span>{upgradeItem.value} CR</span></>:<span className="muted">Выбери предмет ниже</span>}</div>
       <div className="arrow">→</div>
       <div className="slot">{target?<><div className="emoji">{target.emoji}</div><b>{target.name}</b><span>{target.value} CR</span></>:<span className="muted">Выбери цель</span>}</div>
      </div>
      {upgradeItem&&target&&<div className="panel"><b>Шанс: {Math.min(95,(upgradeItem.value/target.value)*100).toFixed(1)}%</b><button className="primary" style={{marginLeft:15}} onClick={doUpgrade} disabled={busy}>Upgrade</button></div>}
      <h3>Мои предметы</h3><div className="items">{inventory.map((x,i)=><button key={i} className="item" style={{textAlign:"left",color:"inherit"}} onClick={()=>setUpgradeItem(x)}><div className="emoji">{x.emoji}</div><b>{x.name}</b><p className="muted">{x.value} CR</p></button>)}</div>
      {upgradeItem&&<><h3>Цели</h3><div className="items">{availableTargets.map(x=><button key={x.id} className="item" style={{textAlign:"left",color:"inherit"}} onClick={()=>setTarget(x)}><div className="emoji">{x.emoji}</div><b>{x.name}</b><p className="muted">{x.value} CR</p></button>)}</div></>}
    </>}

    {tab==="history"&&<><h2>История</h2><div className="panel"><table className="history"><thead><tr><th>Операция</th></tr></thead><tbody>{history.map((x,i)=><tr key={i}><td>{x}</td></tr>)}</tbody></table>{!history.length&&<span className="muted">История пока пуста.</span>}</div></>}

    {tab==="profile"&&<><h2>Профиль</h2><div className="panel"><div className="row"><div><h3>EternalVoid67</h3><p className="muted">Demo Steam profile</p></div><span className="pill">ONLINE</span></div><hr style={{borderColor:"#252c38",margin:"20px 0"}}/><p>Баланс: <b>{balance} CR</b></p><p>Предметов: <b>{inventory.length}</b></p><button className="primary" onClick={()=>{setBalance(1000);setInventory([]);setHistory([]);setMessage("Демо-аккаунт сброшен.")}}>Сбросить демо</button></div></>}

    <div className="notice"><Gift size={16}/> Промокод <b>DEMO100</b> в этой версии зарезервирован под подключение бонусной системы.</div>
   </main>
  </div>
 </div>
}
