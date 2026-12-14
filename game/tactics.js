// Cells run west to east, then north to south.
const coast = [
  "##..~~..##",
  "#...A...##",
  "..#.~..#..",
  "....~.....",
  ".~..##..~.",
  "#..~...B..",
  "##...~..##"
].join("")
const cells = Array.from(coast, (_,i)=>i)
const distance = (a,b)=>Math.abs(a%10-b%10)+Math.abs(Math.floor(a/10)-Math.floor(b/10))
const adjacent = p=>cells.filter(i=>distance(i,p)===1)
const coordinate = p=>"ABCDEFGHIJ"[p%10]+(1+Math.floor(p/10))
const limit = 10

function startMission(){
  const unit = (name,p,hp,move,range,kind)=>({name,p,hp,max:hp,move,range,kind,origin:null,done:false})
  return {
    crew:[unit("Skiff",31,5,4,2,0), unit("Tug",52,7,3,3,1)],
    foes:[unit("Crab I",16,4,1,1,2),unit("Ray",35,3,1,2,3),
          unit("Crab II",48,4,1,1,2),unit("Crab III",65,4,1,1,2)],
    towers:[14,57].map((p,i)=>({p,name:"Relay "+"AB"[i],online:false})),
    round:1, hold:0, phase:"crew"
  }
}
const alive = u=>u.hp>0
const at = p=>[...state.crew,...state.foes].find(u=>alive(u)&&u.p===p)
const tower = p=>state.towers.find(t=>t.p===p)
const openSea = p=>coast[p]!=="#"&&!tower(p)&&!at(p)

function routes(unit, budget=unit.move){
  const paths = new Map([[unit.p,{cost:0,steps:[]}]])
  const queue = [unit.p]
  while(queue.length){
    const p=queue.shift(), route=paths.get(p)
    for(const next of adjacent(p).filter(openSea)){
      const cost=route.cost+(unit.kind<2&&coast[next]==="~"?2:1)
      if(cost<=budget && cost<(paths.get(next)?.cost??Infinity)){
        paths.set(next,{cost,steps:[...route.steps,next]})
        queue.push(next)
      }
    }
  }
  return paths
}

function previewAction(u,p){
  if(u.done||!alive(u)) return
  const d=distance(u.p,p), t=tower(p), target=at(p)
  if(t&&!t.online&&d===1) return {label:"Repair "+t.name,repair:t}
  if(!target||d>u.range) return
  if(target.kind<2){
    if(u.kind===1 && target.hp<target.max){
      const heal=Math.min(3,target.max-target.hp)
      return {label:target.name+" +"+heal+" HP",hits:[[target,heal]]}
    }
    return
  }
  const hits=[[target,-2]]
  if(u.kind===1) for(const other of state.foes.filter(alive)){
    if(distance(other.p,p)===1) hits.push([other,-1])
  }
  return {label:target.name+" −2 HP"+(target.hp<=2?" · Disable":u.kind===0?" · Stun":"")+
    (hits.length>1?" · Splash":""),
    hits,stun:u.kind===0?target:null}
}
function applyAction(u,action){
  if(action.repair) action.repair.online=true
  if(action.stun) action.stun.stunned=true
  for(const [target,change] of action.hits||[]) target.hp=Math.max(0,target.hp+change)
  u.done=true
  u.origin=null
}

// Prefer a live relay in reach. Otherwise pursue the nearest reachable target.
function sentryPlan(foe){
  if(foe.stunned) return {p:foe.p,skip:true}
  const goals=[...state.towers.filter(t=>t.online),...state.crew.filter(alive)]
  let best, score=Infinity
  for(const [p,path] of routes(foe,100)){
    for(const target of goals){
      if(distance(p,target.p)>(target.hp?foe.range:1)) continue
      const value=path.steps.length*10+(target.hp?1:0)
      if(value<score){
        score=value
        best={p:path.steps[0]??p,target:path.steps.length<=1?target:null}
      }
    }
  }
  return best||{p:foe.p}
}
function resolveSentry(foe,{p,target}){
  foe.p=p
  foe.stunned=false
  if(!target) return
  if(target.hp) target.hp=Math.max(0,target.hp-1)
  else target.online=false
}
function finishRound(){
  state.hold=state.towers.every(t=>t.online)?state.hold+1:0
  if(!state.crew.some(alive)) state.phase="lost"
  else if(state.hold===2) state.phase="won"
  else if(state.round===limit) state.phase="timeout"
  else{
    state.round++
    state.phase="crew"
    for(const u of state.crew) Object.assign(u,{done:false,origin:null})
  }
}
