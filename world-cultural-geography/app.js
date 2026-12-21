const icons={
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
const token=RegExp('('+[...Object.keys(places)].sort((a,b)=>b.length-a.length).join('|')+')','g')
function annotate(s){
 return esc(s).replace(token,(n,match,index,txt)=>{
 if(n==='亚历山大'&&!txt.slice(index+4).startsWith('教会')&&txt.slice(index-3,index)!=='埃及的')return n
 if(n==='加纳'&&txt[index-1]==='参'||n==='南非'&&txt.slice(index-2,index)==='以'||n==='尼什'&&txt[index-1]==='丹')return n
 return '<button class="place" data-n="'+n+'">'+n+'</button>'
 })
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
 if(k==='img')return '<img class="gaiji" src="'+imgs[node.getAttribute('src').split('/').pop()]+'">'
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
 if(el.classList.contains('picture'))return {type:'fig',src:imgs[el.querySelector('img').getAttribute('src').split('/').pop()],text:''}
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
// Wrap complete sentences while preserving inline buttons, emphasis and superscripts.
function wrapSentences(){
 for(const p of article.querySelectorAll('p.p')){
  const group=document.createDocumentFragment()
  let span
  function append(node){
   if(!span){span=document.createElement('span');span.className='sentence';group.append(span)}
   span.append(node)
  }
  for(const child of [...p.childNodes]){
   if(child.nodeType!==3){
    if(child.matches('.visualPrompt'))group.append(child)
    else append(child)
    continue
   }
   const text=child.data
   let from=0
   for(const match of text.matchAll(/[。！？!?]+[」』”’】）〕〉》]*|…{2,}[」』”’]*/gu)){
    const end=match.index+match[0].length
    append(document.createTextNode(text.slice(from,end)))
    from=end
    span=null
   }
   if(from<text.length)append(document.createTextNode(text.slice(from)))
  }
  p.replaceChildren(group)
 }
}
let hovered=null,hoverTimer=0,scrollFrame=0,mouseX=null,mouseY=null,holdUntil=0
function stopFollow(clear=true){
 clearTimeout(hoverTimer)
 cancelAnimationFrame(scrollFrame)
 scrollFrame=0
 if(clear){hovered?.classList.remove('lit');hovered=null}
}
function pauseFollow(){
 stopFollow()
 holdUntil=performance.now()+450
}
function centerSentence(el){
 if(el!==hovered||modal.open||prefs.follow===false||!getSelection().isCollapsed)return
 const r=el.getBoundingClientRect(),pane=sc.getBoundingClientRect()
 const from=sc.scrollTop
 const middle=r.height>pane.height?mouseY:(r.top+r.bottom)/2
 const target=Math.max(0,Math.min(sc.scrollHeight-sc.clientHeight,from+middle-pane.top-pane.height/2))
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
 const el=e.target.closest('.sentence')
 if(el===hovered)return
 stopFollow()
 if(!el||!getSelection().isCollapsed)return
 hovered=el
 el.classList.add('lit')
 if(prefs.follow!==false&&performance.now()>=holdUntil)
  hoverTimer=setTimeout(()=>centerSentence(el),420)
})
sc.addEventListener('pointerleave',()=>{stopFollow();mouseX=mouseY=null})
sc.addEventListener('pointerdown',()=>stopFollow(false))
sc.addEventListener('wheel',pauseFollow,{passive:true})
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
 restore=true
 modal.close();chap=c
 article.dataset.key=stateKey()
 const {title,blocks}=book[c]
 sectionList=blocks.map((b,j)=>b.type==='h2'||j===0?j:-1).filter(j=>j>=0)
 let html=blocks.map((b,j)=>{
 let id=' id="b'+j+'" data-pos="'+j+'"'
 if(b.type==='fig')return '<figure'+id+'><button data-fig="'+b.idx+'"><img alt="'+esc(b.title)+'" src="'+b.src+'"></button></figure>'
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
 readingLinks(c)
 wrapSentences()
 if(c===6)$('b0').insertAdjacentHTML('afterend','<aside>阅读提示　书中的人种分类反映了特定时期的观点。观察服饰、语言与生活环境时，避免用外貌推断族群或文化。</aside>')
 let target=$('b'+i)||$('b0')
 let pick=n||[...article.querySelectorAll('.place')].find(el=>Number(el.closest('[data-pos]').dataset.pos)>=i)?.dataset.n||selected||'古希腊'
 choose(pick,false)
 function locate(){sc.scrollTop=i===0&&!offset?0:target.offsetTop-28+offset;progress()}
 locate()
 let imgs=[...article.querySelectorAll('img')]
 const epoch=++go.epoch
 Promise.allSettled(imgs.map(img=>img.decode())).then(()=>{if(epoch===go.epoch&&restore){locate();restore=false;progress()}})
}
go.epoch=0
function progress(){
 if(!book.length||!article.children.length)return
 let max=sc.scrollHeight-sc.clientHeight,p=max?sc.scrollTop/max:0
 current=0
 for(let e of article.children){if(e.offsetTop>sc.scrollTop+36)break;if(e.dataset.pos)current=+e.dataset.pos}
 section=sectionList.findLastIndex(i=>i<=current)
 let sec=book[chap].blocks[sectionList[section]]
 let title=book[chap].title.replace('　',' · ')
 $('path').textContent=title+(section?'　/　'+sec.text.split('　')[0]:'')
 if(!loaded)$('path').innerHTML='<button data-upload>伴读示例 · 打开本地 EPUB 课本</button>'
 $('path').title=book[chap].title+'　'+(section?sec.text:'')
 $('percent').textContent=Math.round(p*100)+'%'
 $('range').value=Math.round(p*1000);$('range').style.setProperty('--p',p*100+'%')
 $('prev').disabled=!section&&!chap;$('next').disabled=section===sectionList.length-1&&chap===book.length-1
 $('bookmark').classList.toggle('filled',marks.some(m=>m.c===chap&&m.i===current))
 if(!restore){
  const pos={c:chap,i:current,n:selected,y:sc.scrollTop-$('b'+current).offsetTop+28,percent:Math.round(p*100)}
  save(stateKey(),pos)
  save(chapterKey(chap),pos)
 }
}
sc.onscroll=progress
window.addEventListener('pagehide',progress)
document.addEventListener('visibilitychange',()=>{if(document.hidden)progress()})
// Stop waiting for late images as soon as the reader takes control.
for(const ev of ['wheel','pointerdown','touchstart'])sc.addEventListener(ev,()=>{restore=false},{passive:true})
$('range').addEventListener('input',()=>{restore=false;stopFollow()})
$('range').oninput=()=>sc.scrollTop=(sc.scrollHeight-sc.clientHeight)*$('range').value/1000
$('prev').onclick=()=>{if(section)go(chap,sectionList[section-1]);else if(chap>0)go(chap-1)}
$('next').onclick=()=>{if(section+1<sectionList.length)go(chap,sectionList[section+1]);else go(chap+1)}
$('bookmark').onclick=()=>{
 let idx=marks.findIndex(m=>m.c===chap&&m.i===current)
 if(idx<0)marks.unshift({c:chap,i:current,n:selected});else marks.splice(idx,1)
 save(stateKey()+'marks',marks);progress();toast(idx<0?'已收藏当前段落':'已移除段落收藏')
}
function tile(p,i){return '<button class="tile" data-view="'+i+'"><img loading="lazy" src="'+p.src+'" alt="'+esc(p.title)+'"><span>'+esc(p.title)+'</span></button>'}
let strip=[]
function choose(n,saveIt=true){
 if(!places[n])return
 pin(n,saveIt);$('atlas').scrollTop=0
 article.querySelectorAll('.place').forEach(el=>el.classList.toggle('selected',el.dataset.n===n))
 let [a,b,w,k,en]=places[n],coord=Math.abs(a).toFixed(2)+'°'+(a<0?'S':'N')+'　'+Math.abs(b).toFixed(2)+'°'+(b<0?'W':'E')
 strip=related(n).slice(0,6)
 let note=guides[n]||(k==='历史地名'?'地图以代表点示意历史位置，底图为现代地理环境。':k==='河流与运河'?'对照周边地形，沿水道观察它与城市、海洋及平原的位置关系。':k==='城市'?'从局部切换到区域，看看这座城市靠近哪些河流、海岸或山地。':'切换到世界尺度确认相对位置，再回到区域尺度观察周围的地形。')
 $('info').innerHTML='<div class="placehead"><button id="seeMap">地图</button>'+I('pin')+'<h2>'+n+'</h2><span class="en">'+(en||k)+'</span><div class="spacer"></div><button class="ico '+(stars.includes(n)?'filled':'')+'" id="fav" title="收藏地点">'+I('star')+'</button></div><div class="meta">'+(en?k+'　·　':'')+coord+'</div><p class="guide">'+note+'</p><div class="striphead">'+I('photo')+'<strong>'+(strip[0].keys.includes(n)?'相关图像':'周边与区域图像')+'</strong><div class="spacer"></div><button id="more">查看更多 '+I('right')+'</button></div><div id="strip" class="grid">'+strip.slice(0,3).map(tile).join('')+'</div>'
 $('info').scrollTop=0;$('seeMap').onclick=()=>$('atlas').scrollTo({top:0,behavior:'smooth'})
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
 show('阅读设置','<h4>正文字号</h4><div class="tabs"><button id="smaller">A−</button><strong>'+prefs.size+' px</strong><button id="bigger">A＋</button></div><h4>字体与纸张</h4><div class="tabs"><button id="font">'+(prefs.serif?'切换黑体':'切换宋体')+'</button><button id="paper">'+(prefs.paper?'白色纸张':'暖色纸张')+'</button></div><h4>鼠标跟读</h4><div class="tabs"><button id="follow" aria-pressed="'+(prefs.follow!==false)+'">自动居中 · '+(prefs.follow===false?'关':'开')+'</button></div><h4>课本</h4><button class="primary" data-upload>打开本地 EPUB 课本</button><p class="muted">邓辉编著《世界文化地理》第 2 版，北京大学出版社，2012 年。点击绿色地名看地图，同一段内只标出第一次出现的地名。点击段末的图片标签看主题图集。未标注的内容可以选中文字后在线查询。进度与收藏保存在当前浏览器。书中数据与分类请结合出版年代阅读。</p><p class="muted">地形与地名来自 Natural Earth 及整理补注。区域以代表点示意，历史位置、边界仅供学习参考。照片来源见各图。</p>')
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
$('seeInfo').onclick=()=>$('atlas').scrollTo({top:$('atlas').scrollHeight,behavior:'smooth'})
 $('album').onclick=()=>album()
$('toc').onclick=toc;$('search').onclick=search;$('setup').onclick=settings
$('read').onclick=()=>{document.body.classList.remove('expanded');toc()}
$('saves').onclick=()=>show('我的收藏','<h4>地点 · '+stars.length+'</h4><div class="tabs">'+stars.map(n=>'<button data-locate="'+n+'">'+n+'</button>').join('')+'</div><h4>段落 · '+marks.length+'</h4>'+marks.map(m=>result(m.c,m.i)).join('')+(!stars.length&&!marks.length?'<p>点击地点旁的星标或阅读栏的书签，保存想复习的内容。</p>':''))
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前窗口不支持全屏')}}
document.addEventListener('click',e=>{
 let button=e.target.closest('button')
 if(!button)return
 let d=button.dataset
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
 if(d.jump){let [c,i]=d.jump.split(',').map(Number),q=$('query')?.value.trim();document.body.classList.remove('expanded');go(c,i,places[q]?q:'');$('b'+i)?.classList.add('flash')}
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
