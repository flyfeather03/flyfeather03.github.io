const $=s=>document.getElementById(s)
const map=L.map('map',{zoomControl:false,trackResize:false,attributionControl:false,zoomSnap:0.1,zoomDelta:.7,minZoom:0,maxZoom:10,worldCopyJump:true,preferCanvas:true,zoomAnimation:false,maxBounds:[[-85,-540],[85,540]],maxBoundsViscosity:1}).setView([38,23],5)
L.control.attribution({prefix:false}).addTo(map)
const scaleBar=L.control.scale({imperial:false,maxWidth:100}).addTo(map)
const standardKm=3000
// Convert the great-circle distance along the view centre to Mercator pixels.
function spanFraction(lat,km){
 const cos=Math.cos(lat*Math.PI/180)
 return Math.asin(Math.min(1,Math.sin(km/(2*6371))/cos))/Math.PI
}
const earth=new Image()
earth.src='earth.webp'
let [countries,cities,borders,rivers]=geo
let projected=a=>a.map(([x,y])=>[x/360+.5,.5-Math.asinh(Math.tan(Math.min(85,Math.max(-85,y))*Math.PI/180))/(2*Math.PI)])
function line(a){
 let path=projected(a),xs=path.map(p=>p[0]),ys=path.map(p=>p[1])
 return [Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys),path]
}
const edges=borders.map(line),water=rivers.map(([n,z,a])=>[n,z,line(a)])
const Relief=L.GridLayer.extend({createTile({x,y,z},done){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d'),f=2**z,size=f*256
 canvas.width=canvas.height=512
 function draw(){
 c.scale(2,2)
 c.drawImage(earth,x*8192/f,y*8192/f,8192/f,8192/f,0,0,256,256)
 function stroke([l,r,t,b,path]){
 if(l*f>x+1.01||r*f<x-.01||t*f>y+1.01||b*f<y-.01)return
 path.forEach(([u,v],i)=>c[i?'lineTo':'moveTo'](u*size-x*256,v*size-y*256))
 }
 const width=z>4?1:.7
 c.lineJoin='round'
 c.beginPath();edges.forEach(stroke)
 c.strokeStyle='rgba(255,250,233,.35)';c.lineWidth=width+.6;c.stroke()
 c.strokeStyle='rgba(99,87,75,.68)';c.lineWidth=width;c.stroke()
 c.beginPath();for(let [,level,a] of water)if(z+1>=level)stroke(a)
 c.strokeStyle='#428bb7';c.lineWidth=z>5?1:.72;c.stroke()
 done(null,canvas)
 }
 if(earth.complete&&earth.naturalWidth)requestAnimationFrame(draw);else earth.addEventListener('load',draw,{once:true})
 return canvas
}})
const terrain=new Relief({attribution:'<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>',updateWhenIdle:true,maxNativeZoom:8}).addTo(map)
const online=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',maxZoom:18})
let selected='',marker,river,mode='region',street=false
const labels=L.layerGroup().addTo(map)
countries.sort((a,b)=>b[3]-a[3])
const big='亚洲 非洲 北美洲 南美洲 欧洲 大洋洲 太平洋 印度洋 大西洋 南极洲'.split(' ')
const seas='地中海 爱琴海 黑海 里海 红海 波斯湾 墨西哥湾 波罗的海 北海 日本海 南海 加勒比海 阿拉伯海 黄海 孟加拉湾 东海 挪威海'.split(' ')
function renderLabels(){
 labels.clearLayers()
 if(realmSection?.voyage&&realmId>=0){renderPorts();return}
 if(realmSection?.topic){
  renderOrigins()
  if(realmView&&(realmId===0||studyKey==='branches'||studyKey==='origins')){
   renderStudyLabels()
   return
  }
 }else if(realmView&&realmId===0){renderRealmLabels();return}
 if(street||!marker)return
 let zoom=map.getZoom(),box=map.getSize(),taken=[[6,4,290,70],[box.x-66,0,box.x,72],[box.x-65,box.y-216,box.x,box.y],[0,box.y-40,scaleBar.options.maxWidth+38,box.y]]
 function project(a,b){return map.latLngToContainerPoint([a,b+360*Math.round((map.getCenter().lng-b)/360)])}
 if(realmId>=0)taken.push([0,40,235,108])
 if(!realmView){
  let {x,y}=project(...places[selected].slice(0,2));taken.push([x-44,y-70,x+44,y+5])
 }
 function put(n,a,b,kind){
 if(!realmView&&n===selected||!n||n.length>12)return
 let {x,y}=project(a,b),w=n.length*(kind==='city'?6:8)+6
 if(x<w||y<13||x>box.x-w||y>box.y-13||taken.some(([l,t,r,d])=>x+w>l&&x-w<r&&y+14>t&&y-14<d))return
 taken.push([x-w,y-14,x+w,y+14])
 const active=!!places[n]
 let icon=L.divIcon({className:'label '+kind,html:n,iconSize:[w*2,22]})
 L.marker(map.containerPointToLatLng([x,y]),{icon,interactive:active,keyboard:false}).on('click',()=>choose(n)).addTo(labels)
 }
 if(realmView&&realmId===12){
  put('密克罗尼西亚',8.5,152,'sea')
  put('美拉尼西亚',-10,161,'sea')
  put('波利尼西亚',-12,-147,'sea')
 }
 if(!realmView&&zoom<3.3)for(let n of big)put(n,...places[n].slice(0,2),'continent')
 if(zoom>=2)for(let [n,a,b,area] of countries)if(area*4**zoom>(realmView?1300:2500))put(realmView&&shortCountry[n]||n,a,b,'country')
 if(zoom>3.1)for(let n of seas)put(n,...places[n].slice(0,2),'sea')
 if(zoom>=4.25)for(let [n,a,b,p] of cities)if(p*2**zoom>38000000)put(n,a,b,'city')
}
// Keep a lightweight relief image under the tiles on long, fixed-zoom pans.
// Draw just the visible strip and wrap at the antimeridian.
const backdrop=document.createElement('canvas')
backdrop.className='reliefBackdrop'
$('map').prepend(backdrop)
function drawBackdrop(){
 if(!earth.naturalWidth)return
 const size=map.getSize(),world=map.options.crs.scale(map.getZoom())
 const origin=map.project(map.getCenter()).subtract(size.divideBy(2))
 if(backdrop.width!==size.x||backdrop.height!==size.y){
  backdrop.width=size.x;backdrop.height=size.y
 }
 const ctx=backdrop.getContext('2d'),factor=earth.naturalWidth/world
 ctx.clearRect(0,0,size.x,size.y)
 for(let left=-((origin.x%world+world)%world);left<size.x;left+=world){
  const x=Math.max(0,left),w=Math.min(size.x,left+world)-x
  if(w>0)ctx.drawImage(earth,(x-left)*factor,origin.y*factor,w*factor,size.y*factor,x,0,w,size.y)
 }
}
map.on('move',drawBackdrop)
earth.addEventListener('load',drawBackdrop)
map.on('moveend',()=>{if(!finishFlight)renderLabels()})
let moving=false
map.on('zoomstart dragstart',()=>{if(!moving)markLevel('')})
function markLevel(v,keepWidth=false){
 mode=v
 if(v==='standard'){
  const actual=spanFraction(map.getCenter().lat,standardKm)*map.options.crs.scale(map.getZoom())
  // Leaflet rounds down to its nearest 1/2/3/5 interval.
  scaleBar.options.maxWidth=Math.ceil(actual*1.15)
 }else if(!keepWidth)scaleBar.options.maxWidth=100
 scaleBar._update()
 document.querySelectorAll('[data-level]').forEach(b=>b.classList.toggle('active',b.dataset.level===v))
}
let finishFlight=null,resizeFrame=0,resizePending=false
// Invalidate only after a flight. A mid-flight invalidate emits moveend,
// which can otherwise finish the trip early when the browser toolbar moves.
function scheduleMapSize(){
 resizePending=true
 if(finishFlight||resizeFrame)return
 resizeFrame=requestAnimationFrame(()=>{
  resizeFrame=0
  if(finishFlight||!resizePending)return
  resizePending=false
  const before=map.getSize(),el=$('map')
  if(!el.clientWidth||!el.clientHeight)return
  if(el.clientWidth===before.x&&el.clientHeight===before.y)return
  map.invalidateSize({pan:true,animate:false})
  if(realmView)focusRealm(false)
  else if(mode)position(mode)
 })
}
function cancelFlight(){
 if(!finishFlight)return
 map.off('moveend',finishFlight)
 finishFlight=null
 if(resizePending)scheduleMapSize()
}
function position(v){
 if(realmView){
  if(v==='world')return showRealm(0)
  if(v==='region')return focusRealm()
  map.stop()
  const zoom=v==='standard'?Math.log2(100/(256*spanFraction(map.getCenter().lat,standardKm))):map.getZoom()+1.9
  map.setZoom(zoom,{animate:false})
  markLevel(v)
  return
 }
 if(!selected)return
 const [a,b,w]=places[selected],{x,y}=map.getSize()
 const max=Math.min(x,y*1.65),z=Math.log2(max*360/(256*w))
 let zoom=v==='world'?Math.log2(Math.min(x,y*1.95)/256):v==='local'?Math.max(z+1.9,5.7):z
 let world=Math.log2(x/256)
 let center=v==='world'?[15,0]:[a,b]
 if(v==='standard'){
  // Keep polar locations visible without moving the centre beyond Mercator's limit.
  center=[Math.max(-70,Math.min(70,a)),b]
  const px=Math.max(86,Math.min(x*.19,y*.37))
  zoom=Math.log2(px/(256*spanFraction(center[0],standardKm)))
 }
 interruptFlight()
 moving=true
 map.setMinZoom(Math.min(2,Math.max(0,world-.08)))
 const targetZoom=Math.round(Math.max(world,Math.min(zoom,street?17:v==='local'?10:8.6))*10)/10
 map.setView(center,targetZoom,{animate:false})
 moving=false
 markLevel(v)
 renderLabels()
}
// A preset sets the zoom once. Later place selections only move the centre.
function panToPlace(animate=true){
 const [lat,lng]=places[selected]
 const zoom=map.getZoom()
 const shift=animate?360*Math.round((map.getCenter().lng-lng)/360):0
 const dest=[lat,lng+shift]
 markLevel('',true)
 if(!animate||map.distance(map.getCenter(),dest)<0.01){
  map.setView([lat,lng],zoom,{animate:false})
  return
 }
 if(shift)marker.setLatLng(dest)
 finishFlight=()=>{
  cancelFlight()
  if(shift){
   marker.setLatLng([lat,lng])
   map.setView([lat,lng],zoom,{animate:false})
  }
  renderLabels()
 }
 map.on('moveend',finishFlight)
 const mobile=matchMedia('(max-width:760px), (pointer:coarse) and (max-height:540px)').matches
 map.panTo(dest,{animate:true,duration:mobile?0.5:1,easeLinearity:0.4})
}
function interruptFlight(){
 if(!finishFlight)return
 cancelFlight()
 map.stop()
 markLevel('')
 if(marker)marker.setLatLng(places[selected].slice(0,2))
}
for(const type of ['pointerdown','wheel','keydown'])$('map').addEventListener(type,interruptFlight,{capture:true,passive:true})
function pin(n,animate=true){
 const initial=!marker
 interruptFlight()
 selected=n
 if(marker)marker.remove()
 if(river)river.remove()
 const [a,b,w,kind]=places[n]
 marker=L.marker([a,b],{icon:L.divIcon({html:'<span>'+n+'</span><i></i>',className:'pin',iconSize:[0,0]}),zIndexOffset:3000,keyboard:false}).addTo(map)
 if(kind==='河流与运河'){
 const riverName=({'卡马河':'卡馬河','哈得逊河':'哈德遜河','哈德逊河':'哈德遜河','亚马孙河':'亚马逊河'})[n]||n.replace('流域','')
 const paths=rivers.filter(r=>r[0]&&riverName===r[0]).map(r=>r[2].map(([x,y])=>[y,x]))
 if(paths.length)river=L.polyline(paths,{weight:3,color:'#0078da',interactive:false}).addTo(map)
 }
 if(initial)position('standard')
 else panToPlace(animate)
}
function toggleStreet(v){
 street=v
 if(street){map.setMaxZoom(18);online.addTo(map)}else{online.remove();map.setMaxZoom(10)}
 renderLabels();$('layers').classList.toggle('on',v)
}
online.on('tileerror',()=>{if(street){toggleStreet(false);toast('在线街道图不可用，已切回离线地形图')}})
document.querySelectorAll('[data-level]').forEach(el=>el.onclick=()=>position(el.dataset.level))
$('center').onclick=()=>{if(realmView)return focusRealm();interruptFlight();panToPlace()}
$('plus').onclick=()=>{interruptFlight();map.zoomIn(.7,{animate:false})}
$('minus').onclick=()=>{interruptFlight();map.zoomOut(.7,{animate:false})}
$('expand').onclick=()=>document.body.classList.toggle('expanded')
new ResizeObserver(scheduleMapSize).observe($('map'))
