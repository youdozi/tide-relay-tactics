const ink="#102f47", gold="#ffbf32", red="#fa5548", blue="#238aff", mint="#26dfad"
function path(d,fill="none",stroke=ink,width=3){
  return '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
}
function disk(x,y,r,fill,stroke=ink,width=3){
  return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
}
function pair(shape){
  return shape+'<g transform="translate(80 0) scale(-1 1)">'+shape+'</g>'
}
function drone(kind){
  const eye=path("M26 36Q40 30 54 36L52 46Q40 51 28 46Z",ink)+
    pair(path("M33 39v4","none","#91fffa",4))
  if(kind===0) return pair(
    path("M33 26L10 17 8 27 25 42 12 55 17 63 34 53Z",blue)+
    disk(13,21,11,"#d3faff")+disk(13,21,6,blue)+disk(14,59,9,"white")+disk(14,59,4,blue)
  )+path("M40 10L58 30 58 49 40 65 22 49 22 30Z","#1670dc")+
    path("M40 10L58 30 54 45 40 53 26 45 22 30Z","#fffef3")+
    path("M40 14L48 27H32Z",blue,blue,1)+eye+path("M36 57h8","none","white",2)
  if(kind===1) return pair(path("M7 17H22L28 58 20 68H7L3 60V26Z","#1554b8")+
    path("M7 17H22V53H4V26Z",blue)+path("M9 26h8m-8 6h8m-8 6h8","none","white",2))+
    path("M23 17H57L63 27V55L53 65H27L17 55V27Z",blue)+
    path("M23 13H57L61 24V47L53 56H27L19 47V24Z","#fffcdf")+
    eye+path("M40 18v12m-6-6h12","none",blue,5)
  if(kind===2) return pair(path("M28 41L12 34 4 45M26 48L12 49 8 60M33 51L24 59 26 66","none",ink,6)+
    path("M25 30L16 17 14 25 6 15 3 29 12 38 24 37Z",red))+
    path("M17 37L26 21 54 21 63 37 56 55 40 61 24 55Z","#bc3143")+
    path("M18 36L27 20 53 20 62 36 54 49 26 49Z",red)+
    path("M28 28L33 24H45","none","#ffb276")+
    path("M24 34L40 38 56 34 52 46H28Z",ink)+pair(path("M31 39l4 2","none","#ffe669",3))
  return path("M40 71L34 46 45 46Z",red)+
    path("M40 8L76 48 71 59 40 49 9 59 4 48Z","#c12e49")+
    path("M40 8L76 48 51 41 40 54 29 41 4 48Z",red)+
    pair(path("M12 44l12-14","none","#ffc28f"))+
    disk(40,33,12,ink)+disk(40,33,7,gold)+disk(38,31,2,"white","none")
}
function relay(t){
  const color=t.online?mint:gold
  return path("M14 56L26 45H54L66 56V65L55 73H25L14 65Z","#577384")+
    path("M14 56L26 45H54L66 56L55 64H25Z","#fffbe6")+
    path("M28 55L35 24H45L52 55Z",color)+path("M31 44H49","none",ink,5)+
    disk(40,23,11,color)+disk(38,21,4,"white","none")+
    pair(path("M22 12Q13 23 22 34M15 6Q1 23 15 40","none",ink,4))+
    '<rect x="28" y="51" width="24" height="23" rx="6" fill="'+ink+'"/><text x="40" y="69" font-size="18" fill="white">'+t.name.slice(-1)+'</text>'
}
function portrait(i){
  return '<svg viewBox="0 0 80 80">'+drone(i)+'</svg>'
}
