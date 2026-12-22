// Figure 11-2 and the five legs described in chapter 11, section 1.
// Coordinates are [longitude, latitude]. Ports stand for coastal stops, not political centroids.
const voyagePorts={
 '南京':[118.72,32.11,'龙湾出发 · 1431 年 1 月 19 日','1'],
 '太仓':[121.26,31.56,'返航终点 · 1433 年 7 月 7 日','15'],
 '长乐':[119.58,25.99,'国内集结 · 在此候风约 8 个月','1'],
 '五虎门':[119.69,26.12,'闽江口 · 1432 年 1 月 12 日出海','25'],
 '南澳山':[117.14,23.42,'中国东南沿海的航路标记','25'],
 '占城':[109.35,13.76,'今越南中部沿海 · 去程和返程均经过','25'],
 '昆仑山':[106.69,8.66,'图中的南海航路标记','25'],
 '苏鲁马益':[112.72,-7.19,'爪哇泗水 · 候风点一，停留 4 个多月','23'],
 '三佛齐':[104.78,-2.98,'旧港 · 今苏门答腊岛巨港一带','3'],
 '满剌加':[102.23,2.18,'马六甲 · 返航时各支船队在此会合','35'],
 '苏门答剌':[97.17,5.28,'候风点二、分船点一 · 一支前往榜葛剌','3456'],
 '南巫里':[95.32,5.67,'又称蓝里 · 苏门答腊岛西北端','45'],
 '锡兰':[80.23,6.01,'今斯里兰卡 · 航线绕过岛屿南端','45'],
 '柯枝':[76.2,9.97,'印度西南海岸','45'],
 '古里':[75.72,11.26,'卡利卡特 · 分船点二，分赴阿拉伯半岛及东非','456'],
 '忽鲁谟斯':[56.45,27.04,'霍尔木兹 · 1433 年 1 月 17 日抵达，3 月 9 日返航','45'],
 '榜葛剌':[91.8,22.24,'从苏门答剌分出的船队北上至孟加拉湾','6'],
 '祖法尔':[54.05,16.95,'从古里分出的船队前往阿拉伯半岛南岸','6'],
 '阿丹':[45.02,12.77,'今亚丁一带 · 通往红海的航路','6'],
 '天方':[39.12,21.45,'图示红海东岸的抵达点','6'],
 '木骨都束':[45.36,2.03,'今摩加迪沙 · 东非海岸','6']
}
const voyageLegs=[
 ['全程','1431—1433',[37,-10,126,34]],
 ['国内集结','1431.1.19 — 4.8',[117.8,25.4,124,32.7]],
 ['五虎门至爪哇','1432.1.12 — 3.7',[104,-8.5,124,27]],
 ['爪哇至苏门答剌','1432.7.13 — 9.12',[95,-8.4,114,6.3]],
 ['苏门答剌至忽鲁谟斯','1432.11.2 — 1433.1.17',[54,4,99,28.5]],
 ['忽鲁谟斯至太仓','1433.3.9 — 7.7',[54,-1,125,33]],
 ['分船队','苏门答剌、古里分航',[37,1,99,24]],
 ['去程','南京至忽鲁谟斯',[54,-10,126,34]]
]
const voyageColors=['#006863','#c75020','#623d98']
const voyageTracks=(()=>{
 const yangtze=['太仓',[121.62,31.46],[122.13,31.42],[122.66,31.15],[122.95,30.38],[123.04,29.2],[122.72,28.36],[122.08,27.55],[121.26,26.85],[120.39,26.33],'五虎门']
 const coast=['五虎门',[119.99,25.65],[119.58,24.78],[118.6,24.05],'南澳山',[116.59,22.8],[115.06,22.14],[112.8,21.2],[111.77,20.25],[111.43,19.15],[110.9,17.94],[109.84,16.39],[109.52,15.16],'占城',[109.56,13.14],[109.61,12.12],[109.23,11.37],[108.54,10.49],[107.39,9.46],'昆仑山']
 const east=['昆仑山',[106.09,7.63],[105.58,5.54],[105.14,3.27],[104.69,1.49]]
 const strait=['满剌加',[103.07,1.28],[103.55,1.18],[104.06,1.21],[104.45,1.29],[104.69,1.49]]
 const malacca=['满剌加',[101.74,2.29],[100.91,2.9],[100.16,3.76],[99.1,4.37],[98.28,5.25],'苏门答剌']
 const ocean=['苏门答剌',[96.58,5.42],[96.2,5.53],[95.57,5.73],'南巫里',[94.3,6.05],[92.3,6.39],[89.71,6.48],[86.84,6.14],[83.64,5.56],[81.61,5.44],[80.66,5.56],'锡兰',[79.2,6.35],[78,7.34],[77.34,7.8],[76.75,8.15],[76.34,8.73],[76.14,9.36],'柯枝',[75.9,10.54],'古里',[74.05,12.29],[70.14,14.88],[66.77,17.42],[62.6,20.95],[60.24,22.53],[58.21,23.96],[57.09,24.74],[56.81,25.78],[56.75,26.47],'忽鲁谟斯']
 const toJava=[[105.31,.49],[105.68,-.69],[106.38,-1.7],[106.88,-2.63],[107.48,-3.48],[109.41,-4.96],[111.85,-5.94],[112.97,-6.56],[112.68,-6.95],'苏鲁马益']
 const bank=[[104.87,-2.4],[105.21,-2.24],[105.04,-1.99],[104.95,-1.64],[105.19,-.86],[105.03,.16],[104.97,1.19],[104.45,1.29]]
 const home=[...ocean].reverse().concat([...malacca].reverse().slice(1),strait.slice(1),[...east].reverse().slice(1),[...coast].reverse().slice(1),[...yangtze].reverse().slice(1))
 const legs=[
  [1,['南京',[118.96,32.203],[119.64,32.235],[119.77,32.207],[120.07,31.96],[120.29,31.93],[120.62,32.04],[121.02,31.82],...yangtze,'长乐']],
  [2,[...coast,...east.slice(1),...toJava]],
  [3,['苏鲁马益',[112.68,-6.95],[112.46,-6.58],[111.35,-6.25],[109.4,-5.61],[107.9,-4.82],[106.32,-3.74],[106.19,-3.3],[106.14,-3.1],[106.05,-2.93],[105.9,-2.8],[105.76,-2.57],[105.57,-2.34],[105.21,-2.24],[104.87,-2.4],'三佛齐',...bank,...strait.slice(0,-2).reverse(),...malacca.slice(1)]],
  [4,ocean],[5,home],
  [6,['苏门答剌',[96.04,6.15],[94.18,8.42],[92.2,10.42],[91.46,12.4],[91.87,14.32],[92.42,16.52],[92.52,18.42],[91.78,20.39],[91.64,21.55],'榜葛剌']],
  [6,['古里',[70,11.5],[64.31,12.67],[58.49,14.36],[55.25,15.81],'祖法尔']],
  [6,['古里',[65.1,10.46],[60.54,10.58],[52.27,11.94],[50.4,12.37],[47.09,12.34],'阿丹',[43.7,12.43],[43.37,12.68],[42.45,15.32],[40.76,17.97],[39.31,19.72],[38.89,20.85],'天方']],
  [6,['古里',[73.79,9.87],[66.42,8.36],[59,6.39],[53.67,4.74],[48.79,2.87],'木骨都束']]
 ]
 return legs.map(([id,points])=>({id,points:points.map(p=>typeof p==='string'?voyagePorts[p].slice(0,2):p)}))
})()


// Render routes in the same projected space as the relief tiles. The return
// shares much of the outward track, so offset the two strokes to the right.
const sailed=voyageTracks.map(({id,points})=>({id,path:projected(points)}))
function drawVoyage(ctx,x,y,f){
 const full=realmId===0
 const tracks=sailed.filter(({id})=>full||id===realmId||realmId===7&&id<=4)
 const offset=full?2:0
 ctx.lineCap=ctx.lineJoin='round'
 for(const {id,path} of tracks){
  const color=voyageColors[id===6?2:id===5?1:0]
  const pts=path.map(([u,v],j)=>{
   const [a,b]=path[Math.max(0,j-1)],[c,d]=path[Math.min(path.length-1,j+1)]
   const k=(id===6?0:offset)/(Math.hypot(c-a,d-b)||1)
   return [(u*f-x)*256-k*(d-b),(v*f-y)*256+k*(c-a)]
  })
  if([0,1].some(i=>pts.every(p=>p[i]<-10)||pts.every(p=>p[i]>266)))continue
  ctx.beginPath()
  pts.forEach(([a,b],i)=>ctx[i?'lineTo':'moveTo'](a,b))
  ctx.setLineDash(id===6?[5,5]:[])
  ctx.lineWidth=full?4.1:5.2
  ctx.strokeStyle='rgba(255,255,249,.93)'
  ctx.stroke()
  ctx.lineWidth=full?2.2:3
  ctx.strokeStyle=color
  ctx.stroke()
  ctx.setLineDash([])
  // Space arrows along the whole route, including when it spans multiple tiles.
  const length=pts.slice(1).reduce((n,[a,b],j)=>n+Math.hypot(a-pts[j][0],b-pts[j][1]),0)
  if(length<29)continue
  const step=length/Math.max(1,Math.round(length/94))
  let next=step*(id===5?.73:.52)
  for(let j=1;j<pts.length;j++){
   const [a,b]=pts[j-1],dx=pts[j][0]-a,dy=pts[j][1]-b
   const span=Math.hypot(dx,dy)
   if(!span)continue
   while(next<span){
    const u=a+dx*next/span,v=b+dy*next/span
    if(u>=-9&&u<=265&&v>=-9&&v<=265){
     ctx.save()
     ctx.translate(u,v);ctx.rotate(Math.atan2(dy,dx))
     ctx.beginPath()
     ctx.moveTo(6,0);ctx.lineTo(-4,-4);ctx.lineTo(-2,0);ctx.lineTo(-4,4);ctx.closePath()
     ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.stroke()
     ctx.fillStyle=color;ctx.fill()
     ctx.restore()
    }
    next+=step
   }
   next-=span
  }
 }
}
function prepareVoyage(blocks,i){
 const start=blocks.findIndex(b=>b.type==='h2'&&b.text.includes('郑和航海'))
 if(start<0)return
 const end=blocks.findIndex((b,j)=>j>start&&b.type==='h2')
 let initial=0
 const steps=[]
 for(let j=start+1;j<end;j++){
  const {type,text}=blocks[j],el=$('b'+j)
  const part=/^（([1-5])）[^。]{1,22}区段。/.exec(text)
  if(part){
   const id=+part[1]
   // Keep every place link intact and make the numbered prefix a separate control.
   const node=el.firstChild
   if(node?.nodeType===3&&node.data.startsWith('（'+id+'）')){
    node.deleteData(0,3)
    el.insertAdjacentHTML('afterbegin','<button class="sailNumber" data-sail="'+id+'" aria-label="查看第'+id+'航段" title="查看第'+id+'航段">'+id+'</button>')
   }
   if(j===i)initial=id
   steps.push(j)
  }
  if(type==='h3'&&/郑和船队的海上航行路线|主船队与分船队/.test(text)){
   const id=text.includes('分船队')?6:0
   if(j===i)initial=id
   el.innerHTML='<button class="realmTitle" style="--shade:'+voyageColors[id?2:0]+'" data-sail="'+id+'">'+esc(el.textContent)+I('pin')+'</button>'
  }
  if(type==='h4'&&/^(1．候风点一|2．候风点二|3．分|4．合)/.test(text)){
   const port=['苏鲁马益','苏门答剌','古里','满剌加'][+text[0]-1]
   el.insertAdjacentHTML('beforeend','<button class="portFocus" data-port="'+port+'" title="查看航线节点" aria-label="在航线上查看'+port+'">'+I('pin')+'</button>')
  }
 }
 realmSection={voyage:true,first:$('b'+start),last:$('b'+end),inside:false,initial,steps}
}
function voyageBar(){
 $('seeInfo').textContent=realmView?'航段图例':'查看图像'
 const id=realmId
 realmBar.innerHTML=id<0?'<button data-sail="0">显示郑和航线</button>':
  '<button data-sail="'+id+'">'+(id===0?'图 11-2 · 郑和航线':id>=6?voyageLegs[id][0]:'第 '+id+' 航段')+'</button>'+
  (id?'<button data-sail="0">全程</button>':'')+
  (id!==6?'<button data-sail="6">分船队</button>':'')+
  '<button data-realm="-1">隐藏</button>'
 for(const b of article.querySelectorAll('[data-sail]'))b.setAttribute('aria-pressed',String(+b.dataset.sail===id))
}
function voyageLegend(){
 const fig=figs.find(f=>f.c===chap&&f.title.startsWith('图11-2'))
 const key=['去程','返程','分船队'].map((label,i)=>'<button data-sail="'+[7,5,6][i]+'"><i style="border-color:'+voyageColors[i]+'"></i>'+label+'</button>').join('')
 const stops=['苏鲁马益','苏门答剌','古里','满剌加'].map((name,i)=>'<button data-port="'+name+'">'+['候风一','候风二 · 分船一','分船二','会合'][i]+'<strong>'+name+'</strong></button>').join('')
 const rows=voyageLegs.slice(1,6).map(([name,dates],i)=>'<button data-sail="'+(i+1)+'" aria-pressed="'+(realmId===i+1)+'"><b>'+(i+1)+'</b><span>'+name+'</span><small>'+dates+'</small></button>').join('')
 $('info').innerHTML='<div class="placehead"><button id="seeMap">地图</button><h2>宣德六年郑和航海路线</h2><div class="spacer"></div>'+
  (fig?'<button class="realmAll" data-fig="'+fig.idx+'">原图 11-2</button>':'')+'</div>'+
  '<div class="sailKey">'+key+'<div class="spacer"></div><button data-sail="0">全程</button></div>'+
  '<div class="sailRows">'+rows+'</div><div class="sailStops">'+stops+'</div><p class="realmNote">航线及停靠位置根据教材图 11-2 和正文示意。</p>'
 $('info').scrollTop=0
 $('seeMap').onclick=()=>setInfoVisible(false)
}
function onVoyageLeg(legs){
 return realmId===0||legs.includes(String(realmId))||realmId===7&&/[1-4]/.test(legs)
}
function openPort(name,zoom=false){
 const [lng,lat,note]=voyagePorts[name]
 if(zoom){
  if(!realmView||!onVoyageLeg(voyagePorts[name][3]))showRealm(0)
  setInfoVisible(false)
  interruptFlight()
  map.stop()
  map.setView([lat,lng],Math.max(map.getZoom(),5.5),{animate:false})
 }
 const pos=[lat,lng+360*Math.round((map.getCenter().lng-lng)/360)]
 L.popup({maxWidth:210,autoPanPaddingTopLeft:[12,108],autoPanPaddingBottomRight:[54,40]})
  .setLatLng(pos).setContent('<strong>'+name+'</strong><br>'+note).openOn(map)
}
function renderPorts(){
 const {x:w,y:h}=map.getSize()
 const used=[[0,0,Math.min(w-48,300),w<500?88:111],[w-65,0,w,70],[w-60,h-220,w,h],[0,h-42,w,h]]
 const hits=[]
 if(!realmView){
  const p=map.latLngToContainerPoint(marker.getLatLng())
  used.push([p.x-64,p.y-70,p.x+64,p.y+6])
 }
 const priority=['忽鲁谟斯','古里','苏门答剌','满剌加','苏鲁马益','占城','太仓','木骨都束','天方','榜葛剌','祖法尔','阿丹','五虎门','三佛齐','锡兰','南京','长乐','南巫里','柯枝','昆仑山','南澳山']
 // Reserve all visible dots before placing text, including nearby coastal stops.
 for(const name of priority){
  const [lng,lat,,legs]=voyagePorts[name]
  if(!onVoyageLeg(legs))continue
  const pos=[lat,lng+360*Math.round((map.getCenter().lng-lng)/360)]
  const {x,y}=map.latLngToContainerPoint(pos)
  if(x<4||y<4||x>w-4||y>h-4||hits.some(p=>Math.hypot(x-p.x,y-p.y)<11))continue
  if(!realmView&&selected===name)continue
  hits.push({name,pos,x,y})
  used.push([x-6,y-6,x+6,y+6])
 }
 for(const {name,pos,x,y} of hits){
  const [,,note,legs]=voyagePorts[name]
  const color=voyageColors[legs==='6'?2:realmId===5?1:0]
  const combined=name==='太仓'&&realmId!==5&&map.getZoom()<2.9
  const label=combined?'南京 · 太仓':name
  const width=label.length*(w<500?11:12)+6
  const candidates=[[-width/2,-25],[-width/2,7],[8,-9],[-width-8,-9]]
  const flip=['苏鲁马益','满剌加','木骨都束','锡兰','阿丹','三佛齐'].includes(name)
  if(flip)candidates.reverse()
  let title=''
  for(const [dx,dy] of candidates){
   const l=x+dx,r=l+width,t=y+dy,b=t+18
   if(l<1||r>w-1||t<0||b>h||used.some(([x1,y1,x2,y2])=>r>x1&&l<x2&&b>y1&&t<y2))continue
   used.push([l-2,t-1,r+2,b+1])
   title='<span style="left:'+(dx+9)+'px;top:'+(dy+9)+'px;width:'+width+'px">'+label+'</span>'
   break
  }
  const icon=L.divIcon({className:'voyagePort',iconSize:[18,18],html:'<i style="--port:'+color+'"></i>'+title})
  L.marker(pos,{icon,title:combined?'查看南京至太仓航段':name+' · '+note,riseOnHover:true}).on('click',()=>combined?showRealm(1):openPort(name)).addTo(labels)
 }
}
