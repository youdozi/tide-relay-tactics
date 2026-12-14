const $=id=>document.getElementById(id)
let state, selected, acting, cursor, mode, message, preview, audio, muted=false
const ready=()=>state.phase==="crew"&&$("veil").hidden
const available=()=>state.crew.find(u=>alive(u)&&!u.done)
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
function tone(hz){
  if(muted||!window.AudioContext)return
  audio??=new AudioContext()
  const o=audio.createOscillator(),g=audio.createGain()
  o.frequency.value=hz
  g.gain.value=.06
  g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.24)
  o.connect(g).connect(audio.destination)
  o.start()
  o.stop(audio.currentTime+.25)
}
function select(u){
  selected=u
  cursor=u.p
  mode=u.done?"wait":u.origin!=null?"skill":"move"
  message=""
}
function restart(){
  $("veil").hidden=true
  state=startMission()
  acting=null
  select(state.crew[0])
  render()
}
function commands(){
  const u=selected
  const name=u.kind?"Surge":"Pulse"
  const moved=u.origin!=null
  const button=(id,icon,title,key,disabled)=>'<button data-action="'+id+'" class="command '+(mode===id?"active":"")+'" '+(disabled||u.done||!ready()?"disabled":"")+'><svg viewBox="0 0 24 24">'+path(icon,"none","currentColor",2.3)+'</svg>'+title+'<kbd>'+key+'</kbd></button>'
  $("panel").innerHTML='<label>DRONE 0'+(u.kind+1)+' &nbsp; / &nbsp; '+(u.done?"COMPLETE":moved?"MOVED":"READY")+'</label>'+
    '<div class="profile">'+portrait(u.kind)+'<div><h1>'+u.name+'</h1><small>'+(u.kind?"Support drone":"Scout drone")+'</small></div></div>'+
    '<div class="stats"><span>HP '+u.hp+'/'+u.max+'</span><span>MOVE '+u.move+'</span><span>RANGE '+u.range+'</span></div>'+
    button("move","M3 12H21M14 5L21 12 14 19",moved?"Undo move":"Move","M")+
    button("skill","M14 2L4 14H11L10 22 20 9H13Z",name,"A")+
    button("repair","M12 3V21M3 12H21M3 6V3H6M18 21H21V18","Repair relay","F",!state.towers.some(t=>!t.online&&distance(t.p,u.p)===1))+
    '<p>'+(u.done?"Action complete. Select another drone or end your turn.":u.kind?"Surge deals 2 damage, plus 1 to adjacent foes. Target a drone to heal 3 HP instead.":"Pulse deals 2 damage and stuns a sentry for one turn. Move beside a relay to repair it.")+'</p>'
}
function render(){
  $("round").textContent=String(state.round).padStart(2,"0")
  $("phase").textContent=state.phase==="crew"?"● YOUR TURN":state.phase==="enemy"?"◆ SENTRY TURN":"MISSION OVER"
  $("order").innerHTML='TURN ORDER &nbsp;'+[...state.crew,...state.foes].map((u,i)=>
    (i===2?" › ":"")+'<span title="'+u.name+'" data-unit="'+i+'">'+portrait(u.kind).replace("<svg",'<svg class="'+(!alive(u)||u.done?"spent":u===(acting||selected)?"current":"")+'"')+'</span>').join("")
  $("relays").innerHTML=state.towers.map(t=>'<div class="'+(t.online?"live":"")+'"><b>'+t.name.slice(-1)+'</b>'+(t.online?"ONLINE":"OFFLINE")+'</div>').join("")
  $("hold").innerHTML='HOLD '+state.hold+' / 2 ROUNDS '+[1,2].map(n=>'<span class="'+(state.hold>=n?"live":"")+'"></span>').join("")
  $("end").disabled=!ready()
  $("help").disabled=$("reset").disabled=state.phase!=="crew"
  $("sound").innerHTML='<svg viewBox="0 0 24 24">'+path("M2 9H6L12 4V20L6 15H2Z",ink,ink,1)+path(muted?"M16 9L22 15M16 15L22 9":"M16 8Q20 12 16 16M19 5Q26 12 19 19","none",ink,2)+'</svg>'
  commands()
  $("units").innerHTML=drawFleet()
  preview=mode==="move"?routes(selected):new Map()
  paint()
}
function paint(){
  const u=selected,p=cursor
  const active=ready()&&!u.done
  const range=cells.filter(i=>distance(u.p,i)<=(mode==="repair"?1:u.range)&&coast[i]!=="#")
  const targets=range.filter(i=>validAction(i))
  $("overlay").innerHTML=active?drawRange(preview,range,targets):""
  let hint=mode==="move"?"Choose a destination · A to use ability without moving":mode==="repair"?"Choose an adjacent offline relay":"Select a target in range"
  let focus=""
  if(active&&p!=null){
    const a=validAction(p), unit=at(p)
    if(p!==u.p||a) focus=group(X(p),Y(p),'<rect x="3" y="3" width="74" height="74" rx="9" stroke="white" stroke-width="4" fill="none"/>')
    if(a){
      hint=a.label+" · Click or Enter"
      for(const [target,change] of a.hits||[]) focus+=group(X(target.p),Y(target.p),box(43,-8,39,24,7,change<0?"#be3035":"#028967")+'<text x="62" y="10" fill="white">'+(change>0?"+":"")+change+'</text>')
    }else if(unit?.kind>=2){
      const plan=sentryPlan(unit)
      if(!plan.skip){
        for(const i of cells.filter(i=>distance(i,plan.p)<=unit.range&&coast[i]!=="#")){
          focus+=group(X(i),Y(i),box(1,1,78,78,6,"#ff432d33")+path("M6 18V6H18M62 74H74V62","none","#ff7250",3))
        }
      }
      hint=unit.name+" · "+unit.hp+" HP · Range "+unit.range+" · "+(plan.skip?"Stunned":plan.target?"Threatens "+plan.target.name:"Advancing to "+coordinate(plan.p))
    }else if(unit&&unit!==u) hint="Select "+unit.name
    else if(preview.has(p)&&p!==u.p)hint=coordinate(p)+" · Move cost "+preview.get(p).cost+" / "+u.move+(adjacent(p).some(i=>tower(i)&&!tower(i).online)?" · Repair available":"")
    else if(tower(p))hint=tower(p).name+(tower(p).online?" · Online":" · Move next to the pier to repair")
    else if(coast[p]==="#")hint="Island · Impassable"
    else if(p!==u.p&&!range.includes(p)&&mode!=="move")hint="Outside action range"
    else if(p!==u.p&&mode==="move")hint="Beyond movement budget"
  }
  $("focus").innerHTML=focus
  $("status").textContent=message||(!available()?"Both actions resolved · End turn":hint)
}
function validAction(p){
  const a=previewAction(selected,p)
  if(mode==="repair"&&!a?.repair)return
  if(mode==="move"&&!a?.repair)return
  return a
}
function choose(action){
  if(!ready()||selected.done)return
  if(action==="repair"&&!state.towers.some(t=>!t.online&&distance(t.p,selected.p)===1)){
    message="Move next to an offline relay first"
    paint()
    return
  }
  if(action==="move"&&selected.origin!=null){
    if(at(selected.origin)){message="Another drone occupies your starting cell";paint();return}
    selected.p=selected.origin
    selected.origin=null
  }
  mode=action
  cursor=selected.p
  message=""
  tone(480)
  render()
}
function activate(p){
  if(!ready()||p==null)return
  const unit=at(p),a=validAction(p)
  if(a){
    applyAction(selected,a)
    tone(a.repair?900:320)
    select(available()||selected)
    message=a.label+"  /  "+(available()?selected.name+" ready":"End turn to continue")
  }else if(unit?.kind<2){
    select(unit)
    tone(540)
  }else if(!selected.done&&preview.has(p)){
    selected.origin=selected.p
    selected.p=p
    cursor=p
    mode=adjacent(p).some(i=>tower(i)&&!tower(i).online)?"repair":"skill"
    message=""
    tone(660)
  }else{
    message=unit?"Select ability and check range":tower(p)?"Repair requires an adjacent drone":"No legal action here"
    tone(155)
  }
  render()
}
async function endTurn(){
  if(!ready())return
  state.phase="enemy"
  for(const f of state.foes.filter(alive)){
    if(!state.crew.some(alive))break
    acting=f
    const plan=sentryPlan(f)
    const t=plan.target
    message=f.name+(plan.skip?" · Stunned":t?t.hp?" hits "+t.name+" · −1 HP":" shuts down "+t.name:" patrols "+coordinate(plan.p))
    resolveSentry(f,plan)
    tone(t?155:240)
    render()
    await wait(520)
  }
  acting=null
  finishRound()
  if(state.phase==="crew"){
    select(available())
    message=state.hold?"Signal stable · Hold both relays for one more round":"Round "+state.round+" · Move, then repair or use an ability"
    tone(720)
    render()
  }else{
    render()
    dialog(state.phase)
  }
}
function dialog(type){
  const win=type==="won",help=type==="help",reset=type==="reset"
  const titles={won:"Signal restored",lost:"Fleet offline",timeout:"Out of time",reset:"Restart mission?",help:"Field guide"}
  const copy={
    won:"Both relays held for two rounds. The estuary is back on the grid.",
    lost:"Both drones went offline. Use Pulse to stall a sentry and Surge to heal the fleet.",
    timeout:"The tide turned before the signal stabilized. Keep both relays online through two sentry turns.",
    reset:"Current progress will be lost.",
    help:"<p>Move each drone once, then use one ability or repair an adjacent relay. Acting ends that drone’s turn. M undoes a move before acting.</p><p>Use 1 or 2 to switch drones. Choose M to move, A for ability or F to repair. Click a tile or use arrows and Enter. Press E to end the round.</p><p>Sentries advance one tile, then hit for 1 HP or shut down a neighboring relay. Crabs reach 1 tile and Ray reaches 2. Hover to inspect their current plan. Earlier moves may change it.</p><p>Keep both relays online through two consecutive sentry turns by round 10. At least one drone must survive.</p>"}
  $("veil").hidden=false
  $("modal").innerHTML=(help?"":win?'<svg viewBox="0 0 80 80">'+relay(state.towers[0])+'</svg>':portrait(reset?0:2))+
    '<div><label>KESTREL ESTUARY &nbsp; / &nbsp; ROUND '+state.round+'</label></div><h1>'+titles[type]+'</h1>'+copy[type]+
    '<button id="accept">'+(help?"Back to mission":"Restart mission")+' &nbsp; ↵</button>'+(reset?'<button id="cancel">Cancel</button>':"")
  $("accept").onclick=help?dismiss:restart
  if(reset)$("cancel").onclick=dismiss
  if(!reset&&!help)tone(win?980:110)
}
function dismiss(){if(state.phase==="crew")$("veil").hidden=true}
function pointer(event){
  const {x,y}=new DOMPoint(event.clientX,event.clientY).matrixTransform($("chart").getScreenCTM().inverse())
  if(x>=0&&y>=0&&x<800&&y<560)return Math.floor(x/80)+10*Math.floor(y/80)
}
$("chart").onmousemove=e=>{
  if(!ready())return
  const p=pointer(e)
  if(p!==cursor){cursor=p;message="";paint()}
}
$("chart").onclick=e=>activate(pointer(e))
$("order").onclick=e=>{
  const u=state.crew[e.target.closest("span")?.dataset.unit]
  if(ready()&&u&&alive(u)){select(u);render()}
}
$("panel").onclick=e=>{
  const action=e.target.closest("button")?.dataset.action
  if(action)choose(action)
}
$("reset").onclick=()=>dialog("reset")
$("help").onclick=()=>dialog("help")
$("sound").onclick=()=>{muted=!muted;tone(600);render()}
$("end").onclick=endTurn
window.onkeydown=e=>{
  const key=e.key.toLowerCase()
  if(key==="tab"||e.ctrlKey||e.metaKey||e.altKey)return
  e.preventDefault()
  if(!ready()){
    if(!$("veil").hidden){
      if(key==="escape")dismiss()
      if(key==="enter"||key==="r"&&state.phase!=="crew")$("accept").click()
    }
    return
  }
  const u=state.crew[Number(key)-1]
  if(u&&alive(u)){select(u);render()}
  if(key==="e"&&!e.repeat)endTurn()
  if(key==="r")dialog("reset")
  if(key==="?")dialog("help")
  if(key==="enter")activate(cursor)
  if(["m","a","f","escape"].includes(key))choose(({a:"skill",f:"repair"})[key]||"move")
  const step=({arrowup:-10,arrowdown:10,arrowleft:-1,arrowright:1})[key]
  if(step){
    cursor??=selected.p
    if(cells.includes(cursor+step)&&distance(cursor,cursor+step)===1)cursor+=step
    message=""
    paint()
  }
}
window.onresize=()=>document.querySelector("main").style.transform="translate(-50%,-50%) scale("+Math.min(innerWidth/1240,innerHeight/830)+")"
window.onresize()
$("terrain").innerHTML=drawEstuary()
restart()
