const icons={
 settings:'M9.4 3.8L10 1.9H14L14.6 3.8L17 5.2L19 4.7L21.1 8.2L19.7 9.8V14.2L21.1 15.8L19 19.3L17 18.8L14.6 20.2L14 22.1H10L9.4 20.2L7 18.8L5 19.3L2.9 15.8L4.3 14.2V9.8L2.9 8.2L5 4.7L7 5.2ZM15.5 12A3.5 3.5 0 1 1 8.5 12A3.5 3.5 0 1 1 15.5 12',
 book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 photo:'M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3M3 17L9 11L14 16L17 13L21 17M16 7a1.5 1.5 0 1 0 .01 0',
 star:'M12 3L15 9L22 10L17 15L18 22L12 18.6L6 22L7 15L2 10L9 9Z',
 search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10L21 21',
 list:'M8 5H21M8 12H21M8 19H21M3 5h.6M3 12h.6M3 19h.6',
 full:'M3 9V4H8M16 4H21V9M21 15V20H16M8 20H3V15',
 mark:'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z',
 left:'M15 5L8 12L15 19',right:'M9 5L16 12L9 19',close:'M5 5L19 19M19 5L5 19',
 plus:'M5 12H19M12 5V19',minus:'M5 12H19',target:'M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M2 12H6M12 2V6M22 12H18M12 22V18M12 11a1 1 0 1 0 .01 0',
 stack:'M12 3L22 8L12 13L2 8ZM2 12L12 17L22 12M2 16L12 21L22 16',
 pin:'M12 22S4 14 4 9A8 8 0 0 1 20 9Q20 14 12 22M15 9A3 3 0 1 1 9 9A3 3 0 1 1 15 9',
 globe:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2'
}
const I=k=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',I(el.dataset.i)))
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('denghui.'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('denghui.'+k,JSON.stringify(v))}catch{}}
let timeout
function toast(t){clearTimeout(timeout);$('toast').textContent=t;$('toast').classList.add('show');timeout=setTimeout(()=>$('toast').classList.remove('show'),2400)}
let modal=$('modal'),content=$('content'),sc=$('scroll'),article=$('article')
function show(title,html,cls=''){
 modal.className=cls;$('modtitle').textContent=title;content.innerHTML=html;content.scrollTop=0
 if(!modal.open)modal.showModal()
}
$('close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){let b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}}
let chap=0,book=[],loaded=false,images={},figs=[],seq=[],viewIndex=-1
let stars=read('stars',[]),marks=[],prefs=read('prefs',{size:19,serif:true,paper:false})
function apply(){
 document.documentElement.style.setProperty('--size',prefs.size+'px')
 article.classList.toggle('sans',!prefs.serif);$('reader').classList.toggle('paper',prefs.paper);save('prefs',prefs)
}
apply()
const token=RegExp('(中(?=欧洲)|北(?=亚齐)|'+[...Object.keys(places)].sort((a,b)=>b.length-a.length).join('|')+')','g')
// Exclude names of people, language families and words spanning a place-name boundary.
function annotate(s){
 return esc(s).replace(token,(n,match,index,txt)=>{
 const before=txt[index-1],after=txt.slice(index+n.length,index+n.length+5)
 if(n==='中'||n==='北')return n
 if(n==='海地'&&before==='沿'||n==='乌尔'&&/^[曼都]/.test(after))return n
 if(/^(利亚人种|地域人种|人种|语族|语系)/.test(after))return n
 if(n==='都柏林'&&before==='首')return '都<button class="place" data-n="柏林">柏林</button>'
 if(n==='亨廷顿'||n==='中非'&&after.startsWith('常')||n==='罗马'&&/^(天主教|字母)/.test(after))return n
 if(n==='马赛'&&/^[克语人族]/.test(after)||n==='阿尔泰'&&after.startsWith('语'))return n
 if((n==='马其顿'||n==='黑山')&&/^[族语]/.test(after))return n
 if(n==='华盛顿'&&after.startsWith('总统')||n==='海南'&&before==='航'||n==='包头'&&before==='徒')return n
 if(n==='亚历山大'&&!after.startsWith('教会')&&txt.slice(index-3,index)!=='埃及的')return n
 if(n==='加纳'&&before==='参'||n==='南非'&&before==='以'||n==='尼什'&&before==='丹')return n
 return '<button class="place" data-n="'+n+'">'+n+'</button>'
 })
}
// Reserve the supplied edition's image boxes before the network response.
const imageDimensions={"Image00001.jpg":[1168,972],"Image00002.jpg":[994,990],"Image00003.jpg":[901,972],"Image00004.jpg":[1045,882],"Image00005.jpg":[1548,905],"Image00006.jpg":[1500,972],"Image00007.jpg":[1191,1359],"Image00008.jpg":[1509,1227],"Image00009.jpg":[1713,1288],"Image00010.jpg":[1224,591],"Image00011.jpg":[1290,825],"Image00012.jpg":[1713,650],"Image00013.jpg":[562,320],"Image00014.jpg":[560,357],"Image00015.jpg":[807,425],"Image00016.jpg":[1713,532],"Image00017.jpg":[1087,733],"Image00018.jpg":[839,1016],"Image00019.jpg":[1219,835],"Image00020.jpg":[1290,981],"Image00021.jpg":[1661,1020],"Image00022.jpg":[1057,993],"Image00023.jpg":[1319,1037],"Image00024.jpg":[1506,997],"Image00025.jpg":[1713,1028],"Image00026.jpg":[1713,1016],"Image00027.jpg":[1622,962],"Image00028.jpg":[943,168],"Image00029.jpg":[943,261],"Image00030.jpg":[774,1581],"Image00031.jpg":[811,292],"Image00032.jpg":[919,345],"Image00033.jpg":[912,249],"Image00034.jpg":[912,309],"Image00035.jpg":[912,342],"Image00036.jpg":[1429,769],"Image00037.jpg":[912,332],"Image00038.jpg":[1489,780],"Image00039.jpg":[1481,776],"Image00040.jpg":[1502,787],"Image00041.jpg":[1713,768],"Image00042.jpg":[1481,777],"Image00043.jpg":[1499,775],"Image00044.jpg":[1465,779],"Image00045.jpg":[1713,662],"Image00046.jpg":[1020,1014],"Image00047.jpg":[1627,775],"Image00048.jpg":[1582,629],"Image00049.jpg":[1442,756],"Image00050.jpg":[1272,945],"Image00051.jpg":[1417,879],"Image00052.jpg":[1627,640],"Image00053.jpg":[1257,981],"Image00054.jpg":[1339,990],"Image00055.jpg":[1030,1447],"Image00056.jpg":[1707,601],"Image00057.jpg":[1578,1001],"Image00058.jpg":[1228,652],"Image00059.jpg":[1713,874],"Image00060.jpg":[1582,796],"Image00061.jpg":[984,1284],"Image00062.jpg":[750,1427],"Image00063.jpg":[1713,981],"Image00064.jpg":[1269,1162],"Image00065.jpg":[1940,1030],"Image00066.jpg":[1813,962],"Image00067.jpg":[1253,1250],"Image00068.jpg":[1605,1245],"Image00069.jpg":[1704,1241],"Image00070.jpg":[1035,700],"Image00071.jpg":[1453,1536],"Image00072.jpg":[1308,1175],"Image00073.jpg":[1216,1529],"Image00074.jpg":[650,647],"Image00075.jpg":[1474,1520],"Image00076.jpg":[1303,922],"Image00077.jpg":[1214,862],"Image00078.jpg":[999,79],"Image00079.jpg":[999,297],"Image00080.jpg":[1657,872],"Image00081.jpg":[2079,1394],"Image00082.jpg":[2059,1512],"Image00083.jpg":[2200,739],"Image00084.jpg":[2176,1148],"Image00085.jpg":[2026,861],"Image00086.jpg":[1536,1191],"Image00087.jpg":[1213,948],"Image00088.jpg":[1545,1136],"Image00089.jpg":[1258,1296],"Image00090.jpg":[1616,713],"Image00091.jpg":[1108,845],"Image00092.jpg":[808,991],"Image00093.jpg":[2120,1335],"Image00094.jpg":[2066,1427],"Image00095.jpg":[1448,1326],"Image00096.jpg":[2123,1318],"Image00097.jpg":[2436,1222],"Image00098.jpg":[2157,1340],"Image00099.jpg":[1224,915],"Image00100.jpg":[1757,1562],"Image00101.jpg":[296,152],"Image00102.jpg":[1315,564],"Image00103.jpg":[1344,1356],"Image00104.jpg":[2272,1238],"Image00105.jpg":[1859,940],"Image00106.jpg":[999,178],"Image00107.jpg":[999,244],"Image00108.jpg":[999,111],"Image00109.jpg":[859,319],"Image00110.jpg":[1878,944],"Image00111.jpg":[1969,998],"Image00112.jpg":[1235,1224],"Image00113.jpg":[1308,1358],"Image00114.jpg":[713,1390],"Image00115.jpg":[2103,1087],"Image00116.jpg":[1559,1075],"Image00117.jpg":[1899,1107],"Image00118.jpg":[999,341],"Image00119.jpg":[759,1495],"Image00120.jpg":[1754,1312],"Image00121.jpg":[999,177],"Image00122.jpg":[1227,1061],"Image00123.jpg":[1306,947],"Image00124.jpg":[943,136],"Image00125.jpg":[943,292],"Image00126.jpg":[1008,1008],"Image00127.jpg":[1592,928],"Image00128.jpg":[1632,920],"Image00129.jpg":[1664,840],"Image00130.jpg":[1383,915],"Image00131.jpg":[1619,921],"Image00132.jpg":[30,36],"Image00133.jpg":[40,33],"Image00134.jpg":[1713,922],"Image00135.jpg":[1083,769],"Image00136.jpg":[960,266],"Image00137.jpg":[31,30],"Image00138.jpg":[31,30],"Image00139.jpg":[31,30],"Image00140.jpg":[31,30],"Image00141.jpg":[31,30],"Image00142.jpg":[31,30],"Image00143.jpg":[31,30],"Image00144.jpg":[31,30],"Image00145.jpg":[31,30],"Image00146.jpg":[31,30],"Image00147.jpg":[31,30],"Image00148.jpg":[31,30],"Image00149.jpg":[31,30],"Image00150.jpg":[31,30],"Image00151.jpg":[31,30],"Image00152.jpg":[31,30],"Image00153.jpg":[31,30],"Image00154.jpg":[31,30],"Image00155.jpg":[31,30],"Image00156.jpg":[31,30],"Image00157.jpg":[31,30],"Image00158.jpg":[31,30],"Image00159.jpg":[1461,974],"Image00160.jpg":[1411,1056],"Image00161.jpg":[1072,899],"Image00162.jpg":[1125,994],"Image00163.jpg":[806,620],"Image00164.jpg":[885,783],"Image00165.jpg":[1136,1016],"Image00166.jpg":[1680,856],"Image00167.jpg":[848,1134],"Image00168.jpg":[814,1114],"Image00169.jpg":[1281,886],"Image00170.jpg":[784,1144],"Image00171.jpg":[1504,808],"Image00172.jpg":[1392,448],"Image00173.jpg":[1697,792],"Image00174.jpg":[1090,1382],"Image00176.jpg":[189,240]}
function imageSize(filename){
 const [w,h]=imageDimensions[filename]||[]
 return w?' width="'+w+'" height="'+h+'"':''
}
function decodeBook(bytes){
 const raw=!bytes?textbook:fflate.unzipSync(bytes,{filter:f=>/OEBPS\/(Images\/Image\d+.jpg|Text\/text\d+.html)$/.test(f.name)&&f.originalSize<4000000})
 const imgs={},chs=[],all=[]
 if(!bytes)for(let i=1;i<200;i++){
 const file='Image'+String(i).padStart(5,'0')+'.jpg'
 imgs[file]='illustrations/'+file
 }
 for(let [file,val] of Object.entries(raw))if(file.endsWith('.jpg'))imgs[file.split('/').pop()]=URL.createObjectURL(new Blob([val],{type:'image/jpeg'}))
 function inner(node){
 if(node.nodeType===3)return annotate(node.nodeValue)
 let k=node.localName
 if(k==='img'){
  const file=node.getAttribute('src').split('/').pop()
  return '<img class="gaiji"'+imageSize(file)+' src="'+imgs[file]+'">'
 }
 let val=[...node.childNodes].map(inner).join('')
 return ['sup','sub','i','b'].includes(k)?'<'+k+'>'+val+'</'+k+'>':val
 }
 for(let j of [6,7,8,9,10,11,12,13,14,15,16,17,2,3,4,18,1]){
 let data=raw['OEBPS/Text/text'+String(j).padStart(5,'0')+'.html']
 if(!data)throw Error('版本不符')
 let xml=new DOMParser().parseFromString(bytes?fflate.strFromU8(data):data,'application/xhtml+xml')
 let body=xml.querySelector('body')
 if(!body)throw Error('解析章节失败 '+j)
 let blocks=[...body.querySelectorAll('p,h1,h2,h3,h4')].map(el=>{
 let text=el.textContent.trim(),type=el.localName
 if(el.classList.contains('picture')){
  const file=el.querySelector('img').getAttribute('src').split('/').pop()
  return {type:'fig',src:imgs[file],size:imageSize(file),text:''}
 }
 if(el.classList.contains('tp'))type='caption'
 if(el.classList.contains('fnote'))type='note'
 if(el.classList.contains('sgc-1')&&type==='p'&&text.length<42)type='h4'
 return {type,text,html:inner(el)}
 }).filter(b=>b.text||b.src)
 let c=chs.length
 let title=j===1?'版权信息':blocks[0].text
 blocks.forEach((b,i)=>{
 if(!b.src)return
 const cap=[blocks[i-1]?.text.startsWith('表')?blocks[i-1]:null,blocks[i+1],blocks[i-1],blocks[i-2],blocks[i+2]].find(x=>x?.type==='caption')
 b.title=cap?.text||title;b.c=c;b.pos=i;b.idx=all.length;all.push(b)
 })
 chs.push({title,blocks})
 }
 if(!chs[0].title.includes('导言')||!chs[11].title.includes('全球化'))throw Error('请使用邓辉《世界文化地理》第 2 版')
 Object.values(images).forEach(URL.revokeObjectURL)
 images=imgs;book=chs;figs=all;loaded=true;start()
}
function sample(){
 const data=[['h1','第一章　导言'],['h2','第一节　古代的东西方地理学知识体系'],['h3','二、古代希腊的地理学'],['p','古希腊人眼中的世界有多大？先在右侧找到希腊半岛，再沿着爱琴海向东看。许多岛屿像踏脚石一样，连接着欧洲南部与小亚细亚。'],['p','把地图切换到世界尺度，比较欧洲、亚洲和非洲的位置。回到地中海附近，你会发现，从这里出发的航海者可以沿着海岸抵达三个大洲。'],['p','现在试着点击雅典，对照卫城、山地与海岛的照片，想一想山脉和海湾怎样影响古代城市之间的往来。']]
 book=[{title:data[0][1],blocks:data.map(([type,text])=>({type,text,html:annotate(text)}))}]
 start()
}
let current=0,section=0,sectionList=[],restore=false
const stateKey=()=>loaded?'pos':'demo'
function start(){
 let p=read(stateKey(),{});marks=read(stateKey()+'marks',[])
 let first=book[0].blocks.findIndex(b=>b.type==='h3'&&b.text.includes('古代希腊'))
 go(p.c??0,p.i??Math.max(0,first),p.n||'古希腊',p.y||0)
}
// Each visual prompt belongs to a specific chapter. Prefer concrete subjects to generic terms.
const prompts=[
 ['建筑','游牧','蒙古包','服饰'],
 ['沙漠','热带雨林','草原','冰川','高山'],
 ['沙漠','草原','游牧','印第安人'],
 ['梯田','水稻','游牧','农业'],
 ['金字塔','城市景观','建筑','港口'],
 ['港口','城市化','城市景观'],
 ['因纽特','爱斯基摩人','蒙古族','印第安人','人种','服饰'],
 ['爱斯基摩人','蒙古族','服饰'],
 ['清真寺','佛教','印度教','伊斯兰教','基督教'],
 ['沙漠','高山'],
 ['港口','地理大发现'],
 ['热带雨林','梯田','游牧','港口','城市化','冰川','蒙古包']
]
topics.因纽特=topics.爱斯基摩人
const captions={人种:'人群与地域差异',因纽特:'因纽特人的生活',爱斯基摩人:'因纽特人的生活',印第安人:'安第斯地区的生活',农业:'农业景观',服饰:'各地服饰',建筑:'建筑实例',城市化:'城市景观',地理大发现:'海上交通'}
function readingLinks(c){
 const seenTopics=new Set(),seenFigures=new Set()
 let gap=10,refs=false
 for(const el of article.querySelectorAll('[data-pos]')){
  let seen=new Set()
  for(const link of el.querySelectorAll('[data-n]')){
   const n=link.dataset.n
   if(seen.has(n))link.replaceWith(document.createTextNode(n))
   else seen.add(n)
  }
  if(el.tagName==='H2'&&el.textContent.includes('参考文献'))refs=true
  if(!el.matches('p.p')||refs)continue
  gap++
  let visual=false
  for(const link of el.querySelectorAll('[data-fig]')){
   const id=link.dataset.fig
   if(seenFigures.has(id))link.replaceWith(document.createTextNode(link.textContent))
   else{seenFigures.add(id);visual=true}
  }
  const text=el.textContent.trim()
  if(!loaded||visual||text.length<26||gap<3||!prompts[c])continue
  const t=prompts[c].find(t=>{
   const key=captions[t]||t
   if(seenTopics.has(key)||!text.includes(t))return false
   if(t==='人种')return text.startsWith('严格地讲，世界上所有的人种')
   if(t==='服饰'&&c===6)return false
   if(t==='印第安人'&&!/安第斯|南美|秘鲁|拉丁美洲/.test(text))return false
   if(t==='港口'&&!/海|航运|贸易/.test(text))return false
   return true
  })
  if(!t)continue
  const label=captions[t]||t
  seenTopics.add(label);gap=0
  el.insertAdjacentHTML('beforeend','<button class="visualPrompt" data-t="'+t+'">'+I('photo')+label+'</button>')
 }
}
// Scroll position and the paragraph being bookmarked are independent.
const readingOffset=96/2.54 // one CSS centimetre
let markTarget=null
function isMarked(c,i){return marks.some(m=>m.c===c&&m.i===i)}
function paintMark(btn,on){
 btn.classList.toggle('filled',on)
 btn.setAttribute('aria-pressed',String(on))
 btn.title=on?'取消收藏此段':'收藏此段'
 btn.setAttribute('aria-label',btn.title)
}
function attachMarks(){
 markTarget=null
 for(const el of article.querySelectorAll('p.p[data-pos]')){
  const btn=document.createElement('button')
  btn.className='paraMark'
  btn.dataset.mark=el.dataset.pos
  btn.innerHTML=I('mark')
  paintMark(btn,isMarked(chap,+el.dataset.pos))
  el.prepend(btn)
 }
}
function visibleParagraph(){
 const top=sc.scrollTop,bottom=top+sc.clientHeight
 if(markTarget&&markTarget.offsetTop<bottom&&markTarget.offsetTop+markTarget.offsetHeight>top)return markTarget
 const focus=top+sc.clientHeight/2-readingOffset
 let closest=null,best=Infinity
 for(let i=current;i<book[chap].blocks.length;i++){
  const p=$('b'+i)
  if(!p||p.offsetTop>=bottom)break
  if(!p.matches('p.p')||p.offsetTop+p.offsetHeight<=top)continue
  const gap=Math.max(p.offsetTop-focus,focus-p.offsetTop-p.offsetHeight,0)
  if(gap<best){best=gap;closest=p}
 }
 return closest
}
function updateBookmark(){
 const el=visibleParagraph(),btn=$('bookmark')
 btn.disabled=!el
 const i=el?+el.dataset.pos:-1
 btn.dataset.target=String(i)
 paintMark(btn,isMarked(chap,i))
 if(el)btn.title+=' · '+book[chap].blocks[i].text.slice(0,18)+'…'
}
function targetParagraph(el){
 markTarget=el
 updateBookmark()
}
function toggleParagraph(c,i){
 const idx=marks.findIndex(m=>m.c===c&&m.i===i)
 if(idx<0)marks.unshift({c,i,n:selected})
 else marks.splice(idx,1)
 save(stateKey()+'marks',marks)
 if(c===chap){
  const p=$('b'+i),btn=p?.querySelector('.paraMark')
  if(btn){paintMark(btn,idx<0);targetParagraph(p)}
 }
 if(!modal.open)toast(idx<0?'已收藏此段':'已取消收藏')
}
let hovered=null,hoverTimer=0,scrollFrame=0,mouseX=null,mouseY=null,holdUntil=0
function stopFollow(clear=true){
 clearTimeout(hoverTimer)
 cancelAnimationFrame(scrollFrame)
 scrollFrame=0
 if(clear){hovered?.classList.remove('lit');hovered=null}
}
function pauseFollow(){
 markTarget=null
 stopFollow()
 holdUntil=performance.now()+450
}
function centerParagraph(el){
 if(el!==hovered||modal.open||prefs.follow===false||!getSelection().isCollapsed)return
 const r=el.getBoundingClientRect(),pane=sc.getBoundingClientRect()
 const from=sc.scrollTop
 // For oversized paragraphs keep the first line visible.
 const middle=r.top+Math.min(r.height/2,Math.max(0,pane.height/2-readingOffset-16))
 const target=Math.max(0,Math.min(sc.scrollHeight-sc.clientHeight,from+middle-pane.top-pane.height/2+readingOffset))
 if(Math.abs(target-from)<9)return
 const start=performance.now()
 function tick(t){
  const f=Math.max(0,Math.min(1,(t-start)/320))
  sc.scrollTop=from+(target-from)*f*f*(3-2*f)
  scrollFrame=f<1?requestAnimationFrame(tick):0
 }
 scrollFrame=requestAnimationFrame(tick)
}
sc.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||e.buttons||modal.open)return
 // Scrolling can deliver synthetic mouse moves at the old screen coordinates.
 if(mouseX===e.clientX&&mouseY===e.clientY)return
 mouseX=e.clientX;mouseY=e.clientY
 const el=e.target.closest('p.p[data-pos]')
 if(e.target.closest('.paraMark')){clearTimeout(hoverTimer);if(el===hovered)return}
 if(el===hovered)return
 stopFollow()
 if(!el||!getSelection().isCollapsed)return
 hovered=el
 targetParagraph(el)
 el.classList.add('lit')
 if(!e.target.closest('.paraMark')&&prefs.follow!==false&&performance.now()>=holdUntil)
  hoverTimer=setTimeout(()=>centerParagraph(el),420)
})
sc.addEventListener('pointerleave',()=>{stopFollow();mouseX=mouseY=null})
sc.addEventListener('pointerdown',e=>{
 stopFollow(false)
 const el=e.target.closest('p.p[data-pos]')
 if(el)targetParagraph(el)
})
sc.addEventListener('wheel',pauseFollow,{passive:true})
sc.addEventListener('touchmove',pauseFollow,{passive:true})
document.addEventListener('keydown',e=>{if(['PageUp','PageDown','ArrowUp','ArrowDown','Home','End',' '].includes(e.key))pauseFollow()})
function chapterKey(c){return stateKey()+'.chapter.'+c}
function go(c,i=null,n='',offset=0){
 if(!book[c])return
 stopFollow()
 if(!restore&&article.querySelector('[data-pos]')&&article.dataset.key===stateKey())progress()
 if(i===null){
  const last=read(chapterKey(c),{})
  i=last.i??0;n=last.n||'';offset=last.y||0
 }
 closeRealms(true)
 restore=true
 modal.close();chap=c
 article.dataset.key=stateKey()
 const {title,blocks}=book[c]
 sectionList=blocks.map((b,j)=>b.type==='h2'||j===0?j:-1).filter(j=>j>=0)
 let html=blocks.map((b,j)=>{
 let id=' id="b'+j+'" data-pos="'+j+'"'
 if(b.type==='fig')return '<figure'+id+'><button data-fig="'+b.idx+'"><img'+b.size+' alt="'+esc(b.title)+'" src="'+b.src+'"></button></figure>'
 let tag=b.type.startsWith('h')?b.type:'p'
 let val=b.html
 if(b.type==='p')val=val.replace(/[图表]\d+-\d+/g,key=>{
 let fig=figs.find(f=>f.title.split(/[　 ]/)[0]===key)
 return fig?'<button class="topic" data-fig="'+fig.idx+'">'+key+I('photo')+'</button>':key
 })
 if(b.type==='h3')val=val.replace(/^[一二三四五六七八九十]+、/,'')
 if(b.type==='h2')val=val.trim().replace(/^第.+?节[　 ]+/,'')
 return '<'+tag+id+' class="'+b.type+'">'+val+'</'+tag+'>'
 }).join('')
 
 if(!loaded)html+='<div class="import"><strong>以上为伴读示例</strong><p>选择邓辉《世界文化地理》第 2 版 EPUB，解锁全书。文件仅在本机浏览器中解析。</p><button class="primary" data-upload>打开本地课本</button></div>'
 article.innerHTML=html
 prepareRealms(c,blocks,i)
 readingLinks(c)
 attachMarks()
 if(c===6)$('b0').insertAdjacentHTML('afterend','<aside>阅读提示　书中的人种分类反映了特定时期的观点。观察服饰、语言与生活环境时，避免用外貌推断族群或文化。</aside>')
 let target=$('b'+i)||$('b0')
 let pick=n||[...article.querySelectorAll('.place')].find(el=>Number(el.closest('[data-pos]').dataset.pos)>=i)?.dataset.n||selected||'古希腊'
 choose(pick,false)
 if(target.matches('p.p'))markTarget=target
 function locate(){sc.scrollTop=i===0&&!offset?0:target.offsetTop-28+offset;progress()}
 locate()
 let imgs=[...article.querySelectorAll('img')]
 const epoch=++go.epoch
 if(imgs.every(img=>img.hasAttribute('width')&&img.hasAttribute('height'))){
  restore=false
  progress()
 }else{
  Promise.allSettled(imgs.map(img=>img.decode())).then(()=>{if(epoch===go.epoch&&restore){locate();restore=false;progress()}})
 }
}
go.epoch=0
function progress(){
 if(!book.length||!article.children.length)return
 let max=sc.scrollHeight-sc.clientHeight,p=max?sc.scrollTop/max:0
 current=0
 for(let e of article.children){if(e.offsetTop>sc.scrollTop+36)break;if(e.dataset.pos)current=+e.dataset.pos}
 section=sectionList.findLastIndex(i=>i<=current)
 syncRealms()
 let sec=book[chap].blocks[sectionList[section]]
 let title=book[chap].title.replace('　',' · ')
 $('path').textContent=title+(section?'　/　'+sec.text.split('　')[0]:'')
 if(!loaded)$('path').innerHTML='<button data-upload>伴读示例 · 打开本地 EPUB 课本</button>'
 $('path').title=book[chap].title+'　'+(section?sec.text:'')
 $('percent').textContent=Math.round(p*100)+'%'
 $('range').value=Math.round(p*1000);$('range').style.setProperty('--p',p*100+'%')
 $('prev').disabled=!section&&!chap;$('next').disabled=section===sectionList.length-1&&chap===book.length-1
 updateBookmark()
 if(!restore){
  const pos={c:chap,i:current,n:selected,y:sc.scrollTop-$('b'+current).offsetTop+28,percent:Math.round(p*100)}
  save(stateKey(),pos)
  save(chapterKey(chap),pos)
 }
}
sc.onscroll=()=>{
 if(!restore&&!hovered&&markTarget){
  const y=markTarget.offsetTop-sc.scrollTop
  if(y+markTarget.offsetHeight<=0||y>=sc.clientHeight)markTarget=null
 }
 progress()
}
window.addEventListener('pagehide',progress)
document.addEventListener('visibilitychange',()=>{if(document.hidden)progress()})
// Stop waiting for late images as soon as the reader takes control.
for(const ev of ['wheel','pointerdown','touchstart'])sc.addEventListener(ev,()=>{restore=false},{passive:true})
$('range').addEventListener('input',()=>{restore=false;pauseFollow()})
$('range').oninput=()=>sc.scrollTop=(sc.scrollHeight-sc.clientHeight)*$('range').value/1000
$('prev').onclick=()=>{if(section)go(chap,sectionList[section-1]);else if(chap>0)go(chap-1)}
$('next').onclick=()=>{if(section+1<sectionList.length)go(chap,sectionList[section+1]);else go(chap+1)}
$('bookmark').onclick=()=>{
 const el=visibleParagraph()
 if(el)toggleParagraph(chap,+el.dataset.pos)
}
function tile(p,i){return '<button class="tile" data-view="'+i+'"><img loading="lazy" src="'+p.src+'" alt="'+esc(p.title)+'"><span>'+esc(p.title)+'</span></button>'}
let strip=[]
function choose(n,saveIt=true){
 if(!places[n])return
 leaveRealmView(false)
 const outlineName=setPoliticalFocus(chap===9?n:null)
 setInfoVisible(false);pin(n,saveIt||!!marker)
 article.querySelectorAll('.place').forEach(el=>el.classList.toggle('selected',el.dataset.n===n))
 let [a,b,w,k,en]=places[n],coord=Math.abs(a).toFixed(2)+'°'+(a<0?'S':'N')+'　'+Math.abs(b).toFixed(2)+'°'+(b<0?'W':'E')
 strip=related(n).slice(0,6)
 let note=guides[n]||(k==='历史地名'?'地图以代表点示意历史位置，底图为现代地理环境。':k==='河流与运河'?'对照周边地形，沿水道观察它与城市、海洋及平原的位置关系。':k==='城市'?'从局部切换到区域，看看这座城市靠近哪些河流、海岸或山地。':'切换到世界尺度确认相对位置，再回到区域尺度观察周围的地形。')
 $('info').innerHTML='<div class="placehead"><button id="seeMap">地图</button>'+I('pin')+'<h2>'+n+'</h2><span class="en">'+(en||k)+'</span><div class="spacer"></div><button class="ico '+(stars.includes(n)?'filled':'')+'" id="fav" title="收藏地点">'+I('star')+'</button></div><div class="meta">'+(en?k+'　·　':'')+coord+'</div><p class="guide">'+note+'</p><div class="striphead">'+I('photo')+'<strong>'+(strip[0].keys.includes(n)?'相关图像':'周边与区域图像')+'</strong><div class="spacer"></div><button id="more">查看更多 '+I('right')+'</button></div><div id="strip" class="grid">'+strip.slice(0,3).map(tile).join('')+'</div>'
 if(outlineName){
  const key=document.createElement('span')
  key.style.cssText='display:inline-flex;align-items:center;gap:5px;color:#8e3b23;margin-left:14px'
  key.innerHTML='<i style="width:18px;border-top:3px solid #a13d22"></i>'+esc(outlineName)+'边界'
  $('info').querySelector('.meta').append(key)
 }
 $('info').scrollTop=0;$('seeMap').onclick=()=>setInfoVisible(false)
 $('fav').onclick=()=>{let i=stars.indexOf(n);if(i>=0)stars.splice(i,1);else stars.unshift(n);save('stars',stars);$('fav').classList.toggle('filled',i<0);toast(i<0?'已收藏地点':'已移除地点收藏')}
 $('more').onclick=()=>gallery(n+' · 相关与周边图像',strip)
 if(saveIt)progress()
}
let back=null
function gallery(title,list,filter='',q=''){
 seq=list;back=()=>gallery(title,list,filter,q)
 let tabs=['全部','地形','城市','人文','建筑','农业','课本图表']
 show(title,(filter?'<div class="tabs">'+tabs.map(t=>'<button class="'+(filter===t?'active':'')+'" data-filter="'+t+'">'+t+'</button>').join('')+'</div><input id="findPic" placeholder="搜索图名、地名或主题" value="'+esc(q)+'">':'')+'<div class="grid gallery">'+list.map(tile).join('')+'</div>'+(!list.length?'<p>未找到图片</p>':'')+(!loaded&&filter==='课本图表'?'<button class="primary" data-upload>打开本地课本</button>':'')+'<p class="muted">实景照片用于观察具体场景。周边照片的拍摄地可能与地图选点不同，点开可查看地点和来源。</p>','wide')
 if(filter)$('findPic').oninput=e=>{
 const q=e.target.value.trim()
 seq=list.filter(p=>(p.keys||p.title).includes(q))
 content.querySelector('.gallery').innerHTML=seq.map(tile).join('')||'<p>未找到图片</p>'
 back=()=>{album(filter);$('findPic').value=q;$('findPic').oninput({target:$('findPic')})}
 }
}
function album(filter='全部',q=''){
 let list=(filter==='课本图表'?figs:filter==='全部'?[...photos,...figs]:photos.filter(p=>p.tag===filter)).filter(p=>(p.keys||p.title).includes(q.trim()))
 gallery('图像馆',list,filter,q)
}
function view(i){
 viewIndex=(i+seq.length)%seq.length
 let p=seq[viewIndex]
 show(p.title,'<div class="lightbox"><button data-turn="-1" title="上一张">'+I('left')+'</button><img src="'+p.src+'" alt="'+esc(p.title)+'"><button data-turn="1" title="下一张">'+I('right')+'</button></div><div class="captionbar">'+(back?'<button id="backToGallery">'+I('list')+' 返回图集</button>':'')+'<span>'+(viewIndex+1)+' / '+seq.length+'</span><div class="spacer"></div>'+(p.url?'<a href="'+p.url+'" target="_blank" rel="noopener">Pexels 原图</a><button data-locate="'+p.place+'">'+I('pin')+p.place+'</button>':'<button data-jump="'+p.c+','+p.pos+'">定位课文</button>')+'</div>','wide light')
 if(back)$('backToGallery').onclick=back
}
function outlineType(b){
 if(['h2','h3','h4'].includes(b.type))return b.type
 if(b.type==='p'&&/^（[一二三四五六七八九十\d]+）[^。；，、：！？]{2,26}$/.test(b.text))return 'minor'
 return ''
}
function toc(){
 stopFollow()
 progress()
 const html=book.map(({title,blocks},c)=>{
  const last=read(chapterKey(c),null)
  const active=c===chap
  const outline=blocks.map((b,i)=>({i,type:outlineType(b),text:b.text})).filter(b=>b.type)
  const here=outline.findLast(b=>b.i<=(last?.i??0))
  const status=last?'<small>续读 '+last.percent+'%</small>':''
  const rows=outline.map(b=>'<button class="row '+b.type+(here===b?' here':'')+'" data-jump="'+c+','+b.i+'">'+esc(b.text)+'</button>').join('')
  return '<section class="chapter'+(active?' currentChapter':'')+'"><div class="chapterHead"><button class="resume" data-resume="'+c+'"><span>'+esc(title)+'</span>'+status+'</button><button class="disclose" aria-label="展开或收起细目" aria-expanded="'+active+'" aria-controls="outline'+c+'" data-outline="'+c+'">'+I('right')+'</button></div><div id="outline'+c+'" class="outline" '+(active?'':'hidden')+'><button class="row restart" data-jump="'+c+',0">从头阅读</button>'+rows+'</div></section>'
 }).join('')
 show('课本目录',(!loaded?'<button class="primary" data-upload>打开本地 EPUB 课本</button>':'')+'<div class="tocHint">点章名继续阅读，点右侧展开细目</div>'+html,'drawer')
 const active=content.querySelector('.currentChapter')
 const row=active.querySelector('.here')||active
 content.scrollTop=Math.max(0,row.getBoundingClientRect().top-content.getBoundingClientRect().top-content.clientHeight*.32)
}
function result(c,i,q=''){
 let b=book[c].blocks[i],idx=Math.max(0,b.text.indexOf(q)-25),snippet=b.text.slice(idx,idx+88)||b.title
 return '<button class="row result" data-jump="'+c+','+i+'"><small>'+esc(book[c].title)+'</small><span>'+(idx?'…':'')+(q?esc(snippet).replaceAll(esc(q),'<mark>'+esc(q)+'</mark>'):esc(snippet))+'</span></button>'
}
function search(){
 show('搜索','<input id="query" placeholder="输入地名、主题或课文关键词"><div id="hits"></div>')
 let input=$('query');input.focus()
 input.oninput=()=>{
 const q=input.value.trim()
 let names=q?Object.keys(places).filter(n=>n.includes(q)||places[n][4]?.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>a.length-b.length):[...new Set([...article.querySelectorAll('.place')].map(b=>b.dataset.n))]
 let found=[]
 if(q)book.forEach(({blocks},c)=>blocks.forEach((b,i)=>{if(b.text.includes(q))found.push([c,i])}))
 $('hits').innerHTML='<h4>'+(q?'地图定位':'本章地名')+'</h4><div class="tabs">'+names.map(n=>'<button data-locate="'+n+'">'+n+'</button>').join('')+'</div>'+(q?'<h4>课文段落 · '+found.length+'</h4>'+found.map(([c,i])=>result(c,i,q)).join(''):'')
 }
 input.oninput()
}
function settings(){
 show('阅读设置','<h4>正文字号</h4><div class="tabs"><button id="smaller">A−</button><strong>'+prefs.size+' px</strong><button id="bigger">A＋</button></div><h4>字体与纸张</h4><div class="tabs"><button id="font">'+(prefs.serif?'切换黑体':'切换宋体')+'</button><button id="paper">'+(prefs.paper?'白色纸张':'暖色纸张')+'</button></div><h4>鼠标段落伴读</h4><div class="tabs"><button id="follow" aria-pressed="'+(prefs.follow!==false)+'">自动居中 · '+(prefs.follow===false?'关':'开')+'</button></div><h4>课本</h4><button class="primary" data-upload>打开本地 EPUB 课本</button><p class="muted">邓辉编著《世界文化地理》第 2 版，北京大学出版社，2012 年。点击绿色地名看地图，同一段内只标出第一次出现的地名。点击段末的图片标签看主题图集。未标注的内容可以选中文字后在线查询。段落左侧的书签可以独立收藏每段。进度与收藏保存在当前浏览器。书中数据与分类请结合出版年代阅读。</p><p class="muted">地形与地名来自 Natural Earth 及整理补注。区域以代表点示意，历史位置、边界仅供学习参考。照片来源见各图。</p>')
 $('follow').onclick=()=>{prefs.follow=prefs.follow===false;save('prefs',prefs);settings()}
 for(let id of ['smaller','bigger','font','paper'])$(id).onclick=()=>{
 let pos=current
 if(id==='paper')prefs.paper=!prefs.paper
 else if(id==='font')prefs.serif=!prefs.serif
 else prefs.size=Math.max(16,Math.min(28,prefs.size+(id==='bigger'?1:-1)))
 apply();sc.scrollTop=$('b'+pos).offsetTop-28;settings()
 }
}
$('layers').onclick=()=>{
 show('地图图层','<button id="relief" class="row">离线地形图 '+(!street?'✓':'')+'</button><button class="row" id="street">在线街道图 '+(street?'✓':'')+'</button><p class="muted">在线图由 OpenStreetMap 提供，需联网加载所查看区域的地图瓦片。离线图适合观察地形与区域分布，放大后细节有限。</p>')
 $('street').onclick=()=>{modal.close();toggleStreet(true)}
 $('relief').onclick=()=>{modal.close();toggleStreet(false)}
}
// Switching panels must not move or resize the Leaflet container.
const narrow=matchMedia('(max-width:760px)')
function setInfoVisible(open){
 const visible=narrow.matches&&open
 $('atlas').classList.toggle('showInfo',visible)
 $('mapbox').inert=visible
 $('info').inert=narrow.matches&&!visible
}
narrow.addEventListener('change',()=>setInfoVisible(false))
$('seeInfo').onclick=()=>setInfoVisible(true)
 $('album').onclick=()=>album()
$('toc').onclick=toc;$('search').onclick=search;$('setup').onclick=settings
$('read').onclick=()=>{document.body.classList.remove('expanded');toc()}
function showSaves(){
 const rows=marks.map(m=>'<div class="savedRow">'+result(m.c,m.i)+'<button class="ico filled" data-remove="'+m.c+','+m.i+'" aria-label="取消收藏此段" title="取消收藏此段">'+I('mark')+'</button></div>').join('')
 show('我的收藏','<h4>地点 · '+stars.length+'</h4><div class="tabs">'+stars.map(n=>'<button data-locate="'+n+'">'+n+'</button>').join('')+'</div><h4>段落 · '+marks.length+'</h4>'+rows+(!marks.length?'<p>点击段落左侧的书签即可收藏，同一章可以收藏多段。</p>':''))
}
$('saves').onclick=showSaves
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前窗口不支持全屏')}}
document.addEventListener('click',e=>{
 let button=e.target.closest('button')
 if(!button)return
 let d=button.dataset
 if(d.mark!==undefined)toggleParagraph(chap,+d.mark)
 if(d.remove){
  const top=content.scrollTop
  toggleParagraph(...d.remove.split(',').map(Number))
  showSaves()
  content.scrollTop=top
 }
 if(d.sail!==undefined){pauseFollow();showRealm(+d.sail)}
 if(d.port){pauseFollow();openPort(d.port,true)}
 if(d.study){
  pauseFollow()
  if(d.study==='stars'){
   studyStars=!studyStars
   map.closePopup()
   updateRealmUI()
   renderLabels()
  }else showStudy(d.study)
 }
 if(d.realm!==undefined){pauseFollow();if(+d.realm<0)closeRealms();else showRealm(+d.realm)}
 if(d.n)choose(d.n)
 if(d.t){
  let pictures=byIds(topics[d.t])
  if(d.t==='人种')pictures=[...figs.filter(f=>/^图7-[124][　 ]/.test(f.title)),...pictures]
  gallery((captions[d.t]||d.t)+' · 主题图像',pictures)
 }
 if(d.fig!==undefined){seq=figs;back=null;view(+d.fig)}
 if(d.view!==undefined){if(button.closest('#strip')){seq=strip;back=null}view(+d.view)}
 if(d.turn)view(viewIndex+Number(d.turn))
 if(d.filter)album(d.filter)
 if(d.locate){modal.close();choose(d.locate)}
 if(d.outline!==undefined){
  const list=$('outline'+d.outline)
  list.hidden=!list.hidden
  button.setAttribute('aria-expanded',String(!list.hidden))
  if(!list.hidden)button.closest('.chapterHead').scrollIntoView({block:'nearest'})
 }
 if(d.resume!==undefined){document.body.classList.remove('expanded');go(+d.resume)}
 if(d.jump){let [c,i]=d.jump.split(',').map(Number),q=$('query')?.value.trim();document.body.classList.remove('expanded');go(c,i,places[q]?q:button.closest('.savedRow')?marks.find(m=>m.c===c&&m.i===i)?.n:'');$('b'+i)?.classList.add('flash')}
 if(d.upload!==undefined)$('upload').click()
})
document.onkeydown=e=>{
 if(e.key==='Escape'&&$('lookup'))$('lookup').remove()
 if(e.target.tagName==='INPUT')return
 if(e.key==='/'&&!modal.open){e.preventDefault();search()}
 if(e.key==='Escape'&&!modal.open)document.body.classList.remove('expanded')
 if(modal.open&&modal.classList.contains('light')&&['ArrowLeft','ArrowRight'].includes(e.key))view(viewIndex+(e.key==='ArrowLeft'?-1:1))
}
$('upload').onchange=async e=>{
 let file=e.target.files[0];if(!file)return
 try{
 let buf=await file.arrayBuffer()
 decodeBook(new Uint8Array(buf));toast('已打开课本')
 }catch(err){toast('无法打开，请选择邓辉《世界文化地理》第 2 版 EPUB');console.error(err)}
 e.target.value=''
}
try{decodeBook(null)}catch(err){console.error(err);sample();toast('课本加载失败，请刷新重试')}
document.addEventListener('selectionchange',()=>{
 const sel=getSelection(),t=sel.toString().trim()
 $('lookup')?.remove()
 if(!t||t.length>28||!article.contains(sel.anchorNode)||!sel.rangeCount)return
 const rect=sel.getRangeAt(0).getBoundingClientRect()
 const el=document.createElement('div');el.id='lookup'
 el.style.left=Math.min(innerWidth-240,Math.max(10,rect.left))+'px'
 el.style.top=Math.max(10,rect.top-52)+'px'
 const term=encodeURIComponent(t)
 el.innerHTML=(places[t]?'<button data-locate="'+esc(t)+'">地图定位</button>':'<a target="_blank" rel="noopener noreferrer" href="https://www.bing.com/maps?q='+term+'">在线查地图</a>')+'<a target="_blank" rel="noopener noreferrer" href="https://www.bing.com/images/search?q='+term+'">在线查图片</a>'
 el.onmousedown=e=>e.preventDefault()
 el.onclick=()=>el.remove()
 document.body.append(el)
})
sc.addEventListener('scroll',()=>$('lookup')?.remove())

function homeEntry(){
 if(location.hash==='#gallery')album()
 if(location.hash==='#contents')toc()
}
homeEntry()
window.addEventListener('hashchange',homeEntry)
modal.addEventListener('close',()=>{if(['#gallery','#contents'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search)})
