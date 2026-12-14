const X=p=>p%10*80, Y=p=>Math.floor(p/10)*80
const group=(x,y,body,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+body+'</g>'
const box=(x,y,w,h,r,color)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>'
function island(p){
  const x=X(p), y=Y(p)
  let d="M12 18L35 9 60 14 71 36 64 61 43 70 17 63 8 42Z"
  const tree=path("M0 0v-11","none","#876449",4)+
    path("M0-34L-10-18H-6L-14-7Q0 0 14-7L6-18H10Z","#248960","#206951",1.6)+
    path("M0-33L-9-18H-5L-13-8 0-13Z","#6ac556","none")
  return {x,y,d,flora:group(0,0,
    path("M15 46L27 36 55 41 64 49 33 57Z","#82b757","none")+
    group(27,46,tree,.65+p%5*.1)+group(44,43,tree,1+p%3*.14)+
    (p%2?group(54,54,tree,.7):disk(55,50,4,"#ffe591","none"))+
    path("M17 54l5-6 6 4 1 5H18ZM41 61l4-5 7 4-1 3Z","#879790","#576e68",1.3))}
}
function drawEstuary(){
  let seed=19
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  let s='<defs><linearGradient id="sea" x2=".4" y2="1"><stop stop-color="#47d2d3"/><stop offset="1" stop-color="#179abe"/></linearGradient></defs>'+
    box(-34,-34,868,628,0,"url(#sea)")
  for(let i=0;i<13;i++){
    s+=group(-50,i*63-220,path("M0 30Q145-58 310 55T590 45T930 96","none","#ffffff22",1.5))
  }
  for(let i=0;i<340;i++){
    s+=group(rand()*856-28,rand()*610-25,path("M0 0h10m3 0h3", "none",i%3?"#d3ffff66":"#057c9f55",2),rand()+.3)
  }
  for(const p of cells.filter(i=>coast[i]==="~")){
    let waves=""
    for(let j=0;j<3;j++) waves+=group(15+j%2*6,27+j*11,path("M0 0q5 7 11 0q5 7 11 0q5 7 11 0q5 7 11 0","none","#eaffed",3))
    s+=group(X(p),Y(p),box(0,0,80,80,0,"#09589135")+waves)
  }
  const islands=cells.filter(i=>coast[i]==="#").map(island)
  for(const [width,c] of [[54,"#6df6d658"],[37,"#94f7dc"],[25,"#f2ffde"],[18,"#d8a166"],[14,"#ffe6a1"],[1,"#abda65"]]){
    for(const {x,y,d} of islands) s+=group(x,y,path(d,c,c,width))
    for(const {x,y} of islands) {
      if(islands.some(t=>t.x===x+80&&t.y===y)) s+=group(x,y,path("M40 23H120V57H40Z",c,c,width))
      if(islands.some(t=>t.y===y+80&&t.x===x)) s+=group(x,y,path("M23 40H57V120H23Z",c,c,width))
    }
  }
  for(const {x,y,flora} of islands) s+=group(x,y,flora)
  const light=path("M22 63L30 21H50L58 63Z","white")+path("M27 37H53L55 49H25Z",red)+
    box(29,9,22,16,0,gold)+path("M24 24H56M30 24V10H50V24M40 8V-6")+path("M22 10L40-2 58 10Z",red)+box(36,54,8,10,3,ink)
  s+=group(42,17,light)+group(707,469,light,.82)
  for(const p of [14,57]){
    s+=group(X(p)-6,Y(p)+48,Array.from({length:9},(_,i)=>box(i*10,0,10,22,1,"#945c3a")+box(i*10,0,9,18,1,"#e7ad68")).join("")+
      pair(disk(2,6,4,"#ffdf9e","#885334",2)))
  }
  for(let i=0;i<=10;i++){
    s+=path("M"+i*80+" 0v560","none","#10496868",1.4)
    if(i<10)s+='<text x="'+(40+i*80)+'" y="-10">'+ "ABCDEFGHIJ"[i]+'</text>'
  }
  for(let i=0;i<=7;i++){
    s+=path("M0 "+i*80+"h800","none","#10496868",1.4)
    if(i<7)s+='<text x="-15" y="'+(45+i*80)+'">'+(i+1)+'</text>'
  }
  return s
}
function health(u){
  let s=box(38-u.max*5,65,u.max*10+4,11,4,ink)
  for(let i=0;i<u.max;i++) s+=box(43-u.max*5+i*10,68,8,5,1,i>=u.hp?"#526575":u.kind<2?"#82ffde":"#ff705e")
  return s
}
function drawFleet(){
  let s=""
  for(const t of state.towers){
    s+=group(X(t.p),Y(t.p),disk(40,29,32,t.online?"#42ffd485":"#fff19899","none")+
      '<g class="sticker">'+relay(t)+'</g>')
  }
  for(const u of [...state.crew,...state.foes].filter(alive)){
    let art='<ellipse cx="40" cy="51" rx="31" ry="13" fill="#12477166" stroke="#bcfff5" stroke-width="2"/>'
    if(u===selected||u===acting) art+=disk(40,39,36,"#ffffff44",u===acting?red:"#ffdf42",5)
    art+='<g class="sticker '+(u.done?"spent":"")+'">'+group(4,0,drone(u.kind),.9)+'</g>'+health(u)
    if(u.stunned||u.done) art+=disk(66,14,11,ink,"white",2)+'<text x="66" y="19" fill="white">'+(u.done?"✓":"Ⅱ")+'</text>'
    s+=group(X(u.p),Y(u.p),art)
  }
  return s
}
function drawRange(routes,range,targets){
  let s=""
  const show=mode==="move"?[...routes.keys()]:range
  for(const p of show){
    const color=mode==="move"?"#cffcfd":mode==="repair"?gold:"#ffeed3"
    let tile=box(0,0,80,80,0,mode==="move"?"#0258ee66":"#ffad4059")
    if(p!==selected.p) tile+=disk(40,40,5,color,"#14355555",2)
    for(const [n,d] of [[-10,"M1 1h78"],[10,"M1 79h78"],[-1,"M1 1v78"],[1,"M79 1v78"]]){
      if(!show.includes(p+n)||distance(p,p+n)!==1) tile+=path(d,"none",color,3)
    }
    s+=group(X(p),Y(p),tile)
  }
  for(const p of targets) s+=group(X(p),Y(p),path("M4 21V4H21M59 4H76V21M76 59V76H59M21 76H4V59","none",tower(p)?gold:"#fff",4))
  if(routes.has(cursor)&&mode==="move"){
    const pts=[selected.p,...routes.get(cursor).steps]
    s+='<polyline points="'+pts.map(i=>[X(i)+40,Y(i)+40].join(",")).join(" ")+'" stroke="white" stroke-width="5" stroke-dasharray="5 9" fill="none"/>'
  }
  return s
}
