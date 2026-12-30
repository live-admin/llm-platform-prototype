// 调用统计只读视图。保留原请求的渠道和资源归属，按服务、时间段、单次请求逐级查看。
const callStats=(()=>{
  const min=60000,hour=60*min,day=24*hour
  const types=['在线服务','服务群组','批量服务']
  const presets=['近一小时','近一天','近一周','近一月','近三月']
  const names={name:'服务名称',type:'服务类型',calls:'调用量',fails:'失败量',rate:'失败率',tokens:'调用Tokens',input:'输入Tokens',output:'输出Tokens',
    ms:'平均调用时长',first:'平均首Token时延',p95:'P95 TPOT',speed:'单位时间生成 Token 数量',qps:'QPS 每秒查询请求数',peak:'最大并发请求数',vram:'加速卡显存占用平均值',
    bucket:'数据统计时间',context:'平均上下文窗口大小',tpot:'平均单 Token 生成时延',open:'操作',at:'请求起止时间',app:'应用名称',status:'状态码',
    group:'所属资源组',resource:'资源类型',gpu:'加速卡类型',instances:'实例数',spec:'单实例资源配置'}
  const units=['tokens','input','output'],measures=['calls','fails','rate',...units]
  const serviceKeys=['name','type',...measures,'ms','first','p95','speed','qps','peak','vram']
  const timeKeys=['bucket','calls','fails',...units,'context','ms','first','tpot','p95','speed','qps','peak','vram','open']
  const requestKeys=['at','app','status',...units,'context','ms','first','tpot','speed','group','resource','gpu','instances','spec']
  const forRequests=s=>typeOf(s)==='服务群组'?['at','name',...requestKeys.slice(1)]:requestKeys
  const typeOf=s=>types.find(x=>[s.type,s.config?.serviceType,s.serviceType].includes(x))||types[0]
  const num=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:2})
  const values=(rows,key)=>rows.map(r=>r[key]).filter(Number.isFinite)
  const sum=vs=>vs.reduce((a,b)=>a+b,0)
  const avg=vs=>vs.length?sum(vs)/vs.length:null
  const percentile=(vs,p)=>vs.length?vs[Math.ceil(vs.length*p/100)-1]:null
  function group(rows,key){
    const map=new Map()
    for(const r of rows){
      const k=key(r)
      if(!map.has(k))map.set(k,[])
      map.get(k).push(r)
    }
    return [...map]
  }
  // 跨分钟请求按发起时间归入分时统计，明细仍按结束时间排序。
  const began=r=>r.start??r.at
  const within=(r,range)=>began(r)>=range[0]&&began(r)<=range[1]
  function enrich(r){
    const {s,raw}=r,app=appById(r.app)
    const sample=serviceDemo.sample(s,raw)
    const res=raw.resources||sample.resources||{}
    const tpot=raw.tpotMs
    return {...r,name:s.name,type:typeOf(s),appName:app?.name||r.app||(r.debug?'体验调试':null),
      context:raw.contextSize??r.tokens,tpot,speed:raw.tokensPerSecond??(tpot>0?1000/tpot:null),
      group:res.group,resource:res.resource,gpu:res.gpu,instances:res.instances,spec:res.spec,vram:raw.vramPercent??sample.vramPercent}
  }
  function concurrency(rows){
    const times=[]
    for(const r of rows)if(r.start!=null&&r.start<r.at)times.push([r.start,1],[r.at,-1])
    let count=0,peak=0
    for(const [,change] of times.sort((a,b)=>a[0]-b[0]||a[1]-b[1]))peak=Math.max(peak,count+=change)
    return peak||null
  }
  function summary(rows){
    const calls=rows.length,fails=rows.filter(r=>r.status!==200).length
    const result={calls,fails,rate:calls?100*fails/calls:null}
    for(const key of units){
      const vs=values(rows,key)
      result[key]=vs.length||!calls?sum(vs):null
    }
    return result
  }
  function aggregate(rows,span){
    const result=summary(rows)
    for(const k of ['ms','first','context','tpot','speed','vram'])result[k]=avg(values(rows,k))
    result.p95=percentile(values(rows,'tpot').sort((a,b)=>a-b),95)
    result.qps=span>0?rows.filter(r=>r.status!==404).length*1000/span:null
    result.peak=concurrency(rows)
    return result
  }
  function compact(n,unit){
    if(n==null)return ['—',unit]
    const factor=n>=1e8?1e8:n>=1e4?1e4:1
    const prefix=factor===1?'':(factor===1e8?'亿':'万')+(unit==='Tokens'?'/':'')
    return [factor===1?num(n):(n/factor).toFixed(2),prefix+unit]
  }
  function overview(source,now){
    const totals=[summary(source.filter(r=>began(r)>=now-7*day)),summary(source)]
    return '<div class="us-overview">'+['calls','tokens'].map((key,i)=>`<section class="panel"><h2>${names[key]}</h2>${totals.map((r,j)=>{
      const [value,unit]=compact(r[key],i?'Tokens':'次')
      return `<div><span>${j?'累计':'近一周'}（${unit}）</span><strong title="${r[key]??'—'}">${value}</strong></div>`
    }).join('')}</section>`).join('')+'</div>'
  }
  function cards(rows){
    const total=summary(rows)
    return '<div class="us-sums">'+measures.map(k=>{
      const [v,u]=k==='rate'?[display(k,total[k]),'']:compact(total[k],units.includes(k)?'个':'次')
      return `<div><span>${names[k]}${u?'（'+u+'）':''}</span><b title="${total[k]??'—'}" class="${['rate','fails'].includes(k)&&total.fails?'us-failed':''}">${v}</b></div>`
    }).join('')+'</div>'
  }
  function display(k,v){
    if(v==null||v==='')return '—'
    if(k==='rate'||k==='vram')return v.toFixed(2)+'%'
    if(['ms','first','tpot','p95'].includes(k))return v>=1000?(v/1000).toFixed(2)+'s':v.toFixed(2)+'ms'
    if(k==='speed')return v.toFixed(1)+' tokens/s'
    if(k==='qps')return v.toFixed(4)
    return typeof v==='number'?num(v):v
  }
  const label=(level,k)=>({time:{calls:'调用次数',fails:'失败次数',vram:'加速卡显存占用'},request:{context:'上下文窗口大小',ms:'调用时长',first:'首Token时延',tpot:'单 Token 生成时延'}}[level]?.[k]||names[k])
  const options=(items,val)=>items.map(item=>{
    const [id,text]=Array.isArray(item)?item:[item,item]
    return `<option value="${esc(id)}" ${id===val?'selected':''}>${esc(text)}</option>`
  }).join('')
  function filters(k,items,chosen){
    return `<details class="us-filter"><summary class="${chosen.length?'active':''}">${names[k]} ▾</summary><div>${items.map(v=>`<label><input type="checkbox" value="${v}" ${chosen.includes(v)?'checked':''}>${v}</label>`).join('')}<button type="button" class="link" data-filter="reset">重置</button><button type="button" class="link" data-filter="apply">确定</button></div></details>`
  }
  const order=key=>({key,dir:-1,page:1,limit:10,chosen:[]})
  function ordered(rows,state){
    const {key,dir}=state
    return rows.slice().sort((a,b)=>a[key]==null?Number(b[key]!=null):b[key]==null?-1:dir*(a[key]-b[key]))
  }
  function grid(box,rows,level,state,{render,cell,onFilter,serviceInfo}){
    const keys=level==='service'?serviceKeys:level==='time'?timeKeys:forRequests(serviceInfo)
    const sortable=level==='service'?keys.slice(2):level==='time'?keys.slice(1,6):['at',...units]
    const head=keys.map(k=>{
      const dir=k===state.key?state.dir:0
      const text=label(level,k)
      const content=k==='type'?filters(k,types,state.chosen):k==='status'?filters(k,['1xx','2xx','3xx','4xx','5xx'],state.chosen):
        sortable.includes(k)?`<button data-sort="${k}" class="${dir?'active':''}">${text} ${dir===1?'↑':dir?'↓':'⇅'}</button>`:text
      return `<th>${content}</th>`
    }).join('')
    const pages=Math.max(1,Math.ceil(rows.length/state.limit))
    state.page=Math.min(pages,state.page)
    const offset=(state.page-1)*state.limit
    const body=rows.slice(offset,offset+state.limit).map(r=>'<tr>'+keys.map(k=>'<td>'+cell(r,k)+'</td>').join('')+'</tr>').join('')
    const left=box.querySelector('.us-scroll')?.scrollLeft||0
    box.innerHTML=`<div class="us-scroll"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>${rows.length?'':'<div class="empty">目前暂无调用信息</div>'}</div>
      <div class="us-pager">共 ${rows.length} 条 <label>每页显示 <select aria-label="每页显示">${options([10,20,50,100],state.limit)}</select> 条</label>
      <button aria-label="上一页" ${state.page===1?'disabled':''}>‹</button>${state.page} / ${pages}<button aria-label="下一页" ${state.page===pages?'disabled':''}>›</button>
      ${pages>1?`<label>跳至 <input type="number" min="1" max="${pages}" value="${state.page}"> 页</label>`:''}</div>`
    box.querySelector('.us-scroll').scrollLeft=left
    const filter=box.querySelector('details')
    if(filter)filter.ontoggle=()=>{
      const panel=filter.querySelector('div')
      if(!filter.open)return
      filter.querySelectorAll('input').forEach(x=>x.checked=state.chosen.includes(x.value))
      const rect=filter.getBoundingClientRect()
      panel.style.left=Math.min(innerWidth-170,rect.left)+'px'
      panel.style.top=Math.max(4,Math.min(innerHeight-panel.offsetHeight-8,rect.bottom+5))+'px'
    }
    box.onclick=e=>{
      const b=e.target.closest('button')
      if(!b)return
      if(b.dataset.sort){
        state.dir=state.key===b.dataset.sort?-state.dir:-1
        state.key=b.dataset.sort
        state.page=1
      }else if(b.dataset.filter){
        state.chosen=b.dataset.filter==='reset'?[]:[...filter.querySelectorAll('input:checked')].map(x=>x.value)
        state.page=1
        onFilter?.()
      }else if(b.closest('.us-pager'))state.page+=b.getAttribute('aria-label')==='下一页'?1:-1
      else return
      render()
    }
    box.onchange=e=>{
      if(e.target.matches('select')){state.limit=+e.target.value;state.page=1}
      else if(e.target.matches('input[type=number]'))state.page=Math.min(pages,Math.max(1,+e.target.value|0))
      else return
      render()
    }
  }

  function dateControls(q){
    const custom=q.period==='自定义'
    return `<select class="select" name="period" aria-label="时间">${options([...presets,'自定义'],q.period)}</select>
      <span class="us-dates" ${custom?'':'hidden'}><input class="input" type="datetime-local" name="from" aria-label="开始时间" value="${esc(q.from||'')}">至<input class="input" type="datetime-local" name="to" aria-label="结束时间" value="${esc(q.to||'')}"></span>`
  }
  function dateChange(form,e,api){
    const {from,to,period}=form.elements
    if(e.target!==period)return
    form.querySelector('.us-dates').hidden=period.value!=='自定义'
    if(period.value==='自定义'&&!from.value){
      const now=Date.now()
      from.value=api.minute(now-hour)
      to.value=api.minute(now)
    }
  }
  function info(s){
    const c=s.config||{},demo=s.detailDemo
    const fields=[['服务名称',s.name],['服务创建人',c.createdBy],['服务类型',typeOf(s)],['所属项目空间',s.projectName||demo?.projectName],
      ['所属项目空间ID',s.projectId||demo?.projectId],['上下文窗口大小',c.contextWindow||demo?.contextWindow],['推理计算精度',c.precision||demo?.precision]]
    return `<section class="panel us-info"><h2>基本信息</h2><dl>${fields.map(([key,v])=>`<div><dt>${key}</dt><dd>${esc(v??'—')}</dd></div>`).join('')}</dl></section>`
  }
  function excel(headers,rows,title){
    const xml=[headers,...rows].map(row=>'<Row>'+row.map(v=>'<Cell><Data ss:Type="String">'+esc(v)+'</Data></Cell>').join('')+'</Row>').join('')
    const book='<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="调用明细"><Table>'+xml+'</Table></Worksheet></Workbook>'
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([book],{type:'application/vnd.ms-excel'}))
    a.download=title+'.xml'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  function mount(root,signal,api){
    const {href,interval,minute,stamp,snapshot,exportRows}=api
    const params=new URLSearchParams(location.hash.split('?')[1])
    const q=Object.fromEntries(['service','app','period','from','to','serviceText','appText','detail','types','start','end'].map(k=>[k,params.get(k)||'']))
    const detail=q.detail&&service(q.detail)
    if(q.detail&&!detail){root.innerHTML='<a class="link" href="#/stats-v3">返回调用统计</a>';return}
    let now=Date.now(),source=snapshot(now).map(enrich)
    if(q.period==='今日'){q.period='自定义';q.from=minute(new Date(now).setHours(0,0,0,0));q.to=minute(now)}
    if(![...presets,'自定义'].includes(q.period))q.period=presets[0]
    const state=order(detail?'bucket':'calls')
    state.chosen=types.filter(t=>q.types.split(',').includes(t))
    const back=href({...q,detail:'',start:'',end:''})
    const title=detail?`<a class="dp-back" href="${esc(back)}" aria-label="返回调用统计">${deployView.icon('back')}</a>服务用量详情`:'调用统计'
    document.querySelector('#breadcrumb').textContent=detail?'服务用量详情':'调用统计'
    root.innerHTML=`<div class="us-top"><div class="page-head"><h1>${title}</h1></div>${detail?info(detail):overview(source,now)}</div>
      <section class="us-main wb-listcard"><h2>调用明细</h2>
      <div class="us-detail"><form class="us-controls">
      ${detail?'':`<label>服务<input class="input" type="search" name="serviceText" placeholder="服务名/创建人/模型名" value="${esc(q.serviceText||service(q.service)?.name||'')}"></label>
        <label>应用<input class="input" type="search" name="appText" placeholder="应用名/创建人" value="${esc(q.appText||appById(q.app)?.name||'')}"></label><span>时间</span>`}
      ${dateControls(q)}
      ${detail?'':'<button type="submit" class="btn primary">搜索</button><button type="button" class="btn" data-refresh aria-label="刷新" title="刷新">'+deployView.icon('refresh')+'</button>'}
      <button type="button" class="btn" data-export>导出</button></form>
      <div class="us-total"></div><div class="us-grid"></div></div></section>`
    const main=root.querySelector('.us-detail')
    const form=main.querySelector('form'),box=main.querySelector('.us-grid')
    const exp=form.querySelector('[data-export]')
    let range=detail&&q.start&&q.end?[+q.start,+q.end]:interval(q,now)
    const match=(key,...fields)=>fields.some(v=>String(v||'').toLowerCase().includes(key.trim().toLowerCase()))
    const channel=r=>q.app?(q.app==='debug'?r.debug:r.app===q.app):match(q.appText,r.appName,appById(r.app)?.creator,appById(r.app)?.createdBy)
    function filtered(){
      return source.filter(r=>within(r,range)&&channel(r)&&
        (detail?r.s.id===detail.id:(!state.chosen.length||state.chosen.includes(r.type))&&
          (q.service?r.s.id===q.service:match(q.serviceText,r.s.name,r.s.config?.createdBy,model(r.s.model)?.name))))
    }
    const slice=(rows,size)=>group(rows,r=>size===day?new Date(began(r)).setHours(0,0,0,0):Math.floor(began(r)/size)*size)
      .map(([bucket,items])=>({bucket,items,...aggregate(items,size)}))
    function raw(r,k,size){
      if(k==='bucket')return stamp(r.bucket)+' ~ '+stamp(r.bucket+size)
      if(k==='name'&&r.raw)return r.raw.serviceName||service(r.raw.serviceId)?.name||'—'
      if(k==='qps'&&r.bucket!=null&&r.qps!=null)return r.qps.toFixed(2)
      if(k==='at')return (r.start==null?'—':stamp(r.start))+' ~ '+stamp(r.at)
      return display(k,k==='app'?r.appName:r[k])
    }
    function pop(title,content){
      openModal(title,content)
      const modal=document.querySelector('#modalRoot .modal')
      modal.classList.add('us-dialog')
      return modal
    }
    signal.addEventListener('abort',()=>{if(document.querySelector('.us-dialog'))closeModal()},{once:true})
    document.addEventListener('click',e=>{
      for(const el of document.querySelectorAll('.us-filter[open]'))if(!el.contains(e.target))el.open=false
    },{signal})
    function drill(rows,size,parent){
      const modal=pop(size?'调用明细':'请求明细','<div class="us-grid"></div>')
      if(parent){
        const back=modal.querySelector('[data-action="close-modal"]')
        back.onclick=e=>{e.stopPropagation();parent()}
      }
      const local=order(size?'bucket':'at')
      const data=size?slice(rows,size):rows
      function render(){
        const list=ordered(data.filter(r=>!local.chosen.length||local.chosen.includes(String(r.status)[0]+'xx')),local)
        grid(modal.querySelector('.us-grid'),list,size?'time':'request',local,{render,serviceInfo:detail,cell:(r,k)=>k==='open'?button(r):esc(raw(r,k,size))})
        bindRows(modal,list,size,()=>drill(rows,size,parent))
      }
      render()
    }
    const button=r=>`<button type="button" class="link" data-bucket="${r.bucket}">明细</button>`
    function bindRows(el,list,size,parent){
      for(const b of el.querySelectorAll('[data-bucket]'))b.onclick=()=>drill(list.find(r=>r.bucket===+b.dataset.bucket).items,size===day?hour:size===hour?min:0,parent)
    }
    function exportDetail(rows){
      const dialog=pop('导出调用明细',`<p>仅支持导出近一年的小时/分钟维度数据，以及近三月的明细数据。</p>
        <label>时间粒度 <select class="select">${options(['天','小时','分钟','全部明细'])}</select></label>
        <div class="toolbar-end"><button class="btn" data-action="close-modal">取消</button><button class="btn primary" data-download>导出</button></div>`)
      dialog.classList.add('us-export')
      const select=dialog.querySelector('select')
      for(const item of select.options)item.disabled=item.value!=='天'&&range[0]<Date.parse(minute(usageView.monthsAgo(now,item.value==='全部明细'?3:12)))
      dialog.querySelector('[data-download]').onclick=()=>{
        const size=({天:day,小时:hour,分钟:min})[select.value]
        const keys=size?timeKeys.slice(0,-1):forRequests(detail)
        const items=size?slice(rows,size):rows
        const list=ordered(items,order(size?'bucket':'at'))
        excel(keys.map(k=>label(size?'time':'request',k)),list.map(r=>keys.map(k=>raw(r,k,size))),(detail.projectName||detail.detailDemo?.projectName||'')+'用量-'+detail.name+'服务调用详情-'+now)
        closeModal()
      }
    }
    function draw(){
      if(!range||!Number.isFinite(range[0]+range[1])||range[0]>=range[1]){
        main.querySelector('.us-total').innerHTML='<div class="us-invalid">请选择有效的起止时间</div>'
        box.innerHTML=''
        exp.disabled=true
        return
      }
      const rows=filtered(),span=range[1]-range[0]
      const size=span<day?min:span<30*day?hour:day
      const list=ordered(detail?slice(rows,size):group(rows,r=>r.s.id).map(([id,items])=>({id,name:items[0].name,type:items[0].type,...aggregate(items,span)})),state)
      main.querySelector('.us-total').innerHTML=cards(rows)
      const link=r=>href({...q,detail:r.id,start:range[0],end:range[1]})
      grid(box,list,detail?'time':'service',state,{render:draw,onFilter:()=>q.types=state.chosen.join(','),cell:(r,k)=>{
        if(k==='name'&&r.type!=='批量服务')return `<a class="link us-name" href="${esc(link(r))}">${esc(r.name)}</a>`
        if(k==='open')return button(r)
        return esc(raw(r,k,size))
      }})
      bindRows(box,list,size)
      for(const a of box.querySelectorAll('a.us-name'))a.closest('tr').onclick=e=>{if(!e.target.closest('a')&&!window.getSelection().toString())location.hash=a.hash}
      exp.disabled=!list.length
      exp.onclick=()=>detail?exportDetail(rows):exportRows(serviceKeys.map(k=>names[k]),list.map(r=>serviceKeys.map(k=>raw(r,k))),(rows[0]?.s.projectName||rows[0]?.s.detailDemo?.projectName||'')+'用量-服务调用统计')
    }
    function search(){
      const data=Object.fromEntries(new FormData(form))
      if(!detail){
        if(q.service&&data.serviceText!==service(q.service)?.name)q.service=''
        if(q.app&&data.appText!==appById(q.app)?.name)q.app=''
      }
      Object.assign(q,data)
      now=Date.now()
      source=snapshot(now).map(enrich)
      range=interval(q,now)
      if(!detail)root.querySelector('.us-overview').outerHTML=overview(source,now)
      state.page=1
      if(!detail)history.replaceState(null,'',href({...q,start:'',end:''}))
      draw()
    }
    form.onsubmit=e=>{e.preventDefault();search()}
    form.onchange=e=>{
      dateChange(form,e,api)
      if(detail&&(e.target.name!=='period'||e.target.value!=='自定义'))search()
    }
    const refresh=form.querySelector('[data-refresh]')
    if(refresh)refresh.onclick=search
    draw()
  }
  return {mount}
})()
