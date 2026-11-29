const $ = (id) => document.getElementById(id);
const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
let monthly = [680,520,710,1160,880,820,690,760,570,550,850,690];
let categories = [["Furniture",32],["Electronics",19],["Clothing",49]];

function drawLineChart() {
  const canvas=$("salesChart"), ctx=canvas.getContext("2d"), rect=canvas.getBoundingClientRect(), dpr=window.devicePixelRatio||1;
  canvas.width=rect.width*dpr; canvas.height=rect.height*dpr; ctx.scale(dpr,dpr);
  const w=rect.width,h=rect.height,p={l:35,r:12,t:12,b:27}, max=Math.max(...monthly)*1.15;
  ctx.clearRect(0,0,w,h); ctx.font="10px DM Sans"; ctx.fillStyle="#9aa3b1"; ctx.strokeStyle="#edf0f4"; ctx.lineWidth=1;
  for(let i=0;i<4;i++){let y=p.t+(h-p.t-p.b)*i/3;ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(w-p.r,y);ctx.stroke();ctx.fillText(Math.round(max*(1-i/3)).toString(),2,y+3)}
  const pts=monthly.map((v,i)=>({x:p.l+(w-p.l-p.r)*i/(monthly.length-1),y:p.t+(h-p.t-p.b)*(1-v/max)}));
  ctx.beginPath();pts.forEach((pt,i)=>i?ctx.lineTo(pt.x,pt.y):ctx.moveTo(pt.x,pt.y));ctx.strokeStyle="#8170df";ctx.lineWidth=2.5;ctx.stroke();
  pts.forEach((pt,i)=>{ctx.beginPath();ctx.arc(pt.x,pt.y,3,0,Math.PI*2);ctx.fillStyle="#8170df";ctx.fill();ctx.fillStyle="#9aa3b1";ctx.textAlign="center";ctx.fillText(months[i],pt.x,h-7)});
}
function drawCategoryChart(){
  const canvas=$("categoryChart"),ctx=canvas.getContext("2d"),rect=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
  canvas.width=rect.width*dpr;canvas.height=rect.height*dpr;ctx.scale(dpr,dpr);
  const w=rect.width,h=rect.height,p={l:20,r:10,t:12,b:34}, colors=["#8877e5","#e5a14d","#43b987"], max=Math.max(...categories.map(x=>x[1]))*1.2;
  ctx.clearRect(0,0,w,h);ctx.strokeStyle="#edf0f4";ctx.fillStyle="#9aa3b1";ctx.font="10px DM Sans";
  for(let i=0;i<4;i++){let y=p.t+(h-p.t-p.b)*i/3;ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(w-p.r,y);ctx.stroke()}
  const slot=(w-p.l-p.r)/categories.length,bw=Math.min(48,slot*.52);
  categories.forEach((item,i)=>{let bh=(h-p.t-p.b)*item[1]/max,x=p.l+slot*i+(slot-bw)/2,y=h-p.b-bh;ctx.fillStyle=colors[i%3];ctx.beginPath();ctx.roundRect(x,y,bw,bh,4);ctx.fill();ctx.fillStyle="#7e8999";ctx.textAlign="center";ctx.fillText(item[0],x+bw/2,h-10);ctx.fillStyle="#526071";ctx.fillText(item[1]+"%",x+bw/2,y-6)});
}
function renderCharts(){drawLineChart();drawCategoryChart()}
window.addEventListener("resize",renderCharts); window.addEventListener("load",renderCharts);
$("closeNotice").addEventListener("click",()=>$("notice").remove());
$("menuButton").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
document.querySelectorAll(".nav-item").forEach(a=>a.addEventListener("click",()=>{$("sidebar").classList.remove("open");document.querySelectorAll(".nav-item").forEach(n=>n.classList.remove("active"));a.classList.add("active")}));
function toast(message){const t=$("toast");t.textContent=message;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3200)}
$("runPipeline").addEventListener("click",()=>{const b=$("runPipeline");b.disabled=true;b.textContent="Running…";toast("Demo pipeline started. Connect your Python backend to run the real ETL.");setTimeout(()=>{b.disabled=false;b.textContent="▶ Run pipeline";toast("Demo run complete. No database was modified.");},1500)});

// Lightweight CSV preview: accepts common sales columns and computes row counts in-browser.
// It does not replace the Python ETL or write records to MySQL.
$("csvInput").addEventListener("change", async (event)=>{
  const file=event.target.files[0]; if(!file)return;
  const text=await file.text(); const rows=parseCSV(text);
  if(rows.length<2){toast("CSV appears empty or could not be read.");return}
  const headers=rows[0].map(x=>x.trim().toLowerCase().replace(/\s+/g,"_"));
  const records=rows.slice(1).filter(r=>r.some(v=>v.trim()!==""));
  const indexOf=(names)=>headers.findIndex(h=>names.includes(h));
  const qty=indexOf(["quantity","qty"]), price=indexOf(["price","unit_price","selling_price"]), date=indexOf(["order_date","date"]);
  let missing=0,badDates=0,invalid=0,seen=new Set(),duplicates=0,valid=0;
  records.forEach(r=>{
    if(!r[indexOf(["order_id","orderid"])>=0?indexOf(["order_id","orderid"]):0]?.trim() || (qty>=0&&!r[qty]?.trim()) || (price>=0&&!r[price]?.trim())){missing++;return}
    const key=r.join("|").toLowerCase();if(seen.has(key)){duplicates++;return}seen.add(key);
    if(date>=0 && r[date]?.trim() && isNaN(Date.parse(r[date]))){badDates++;return}
    if((qty>=0&&Number(r[qty])<=0)||(price>=0&&Number(r[price])<=0)){invalid++;return}
    valid++;
  });
  $("extracted").textContent=records.length.toLocaleString();$("loaded").textContent=valid.toLocaleString();$("removed").textContent=(records.length-valid).toLocaleString();
  $("missing").textContent=missing.toLocaleString();$("duplicates").textContent=duplicates.toLocaleString();$("badDates").textContent=badDates.toLocaleString();$("invalid").textContent=invalid.toLocaleString();
  const pct=records.length?valid/records.length*100:0;$("loaded").parentElement.querySelector(".positive").textContent=pct.toFixed(1)+"%";
  document.querySelector(".quality-score").textContent=pct.toFixed(1)+"%";document.querySelector(".quality-bar span").style.width=pct+"%";
  $("notice").innerHTML=`<span>✓</span><div><b>${file.name} imported for local preview</b><p>${records.length.toLocaleString()} data rows scanned. This preview runs in your browser only; it does not load data into MySQL.</p></div><button id="closeNotice" aria-label="Dismiss">×</button>`;
  $("closeNotice").addEventListener("click",()=>$("notice").remove());
  toast("CSV analysed in browser. Review the updated row counts.");
  event.target.value="";
});
function parseCSV(str){
  const out=[];let row=[],cell="",quoted=false;
  for(let i=0;i<str.length;i++){const c=str[i],n=str[i+1];
    if(c==='"'&&quoted&&n==='"'){cell+='"';i++}
    else if(c==='"')quoted=!quoted;
    else if(c===","&&!quoted){row.push(cell);cell=""}
    else if((c==="\n"||c==="\r")&&!quoted){if(c==="\r"&&n==="\n")i++;row.push(cell);out.push(row);row=[];cell=""}
    else cell+=c;
  }row.push(cell);if(row.some(x=>x!==""))out.push(row);return out;
}
