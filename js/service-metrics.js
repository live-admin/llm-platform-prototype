// 服务详情 V3 使用与调用统计相同的请求记录。资源规格不能代替监控采样。
const serviceMetrics=(()=>{
  const stamp=t=>new Date(t).toLocaleString('sv-SE')
  const minute=t=>stamp(t).slice(0,16).replace(' ','T')
  const codes=['1xx','2xx','3xx','4xx','5xx']
  const colors=['#3095ed','#02af87','#19bdcb','#8669e3','#e35d61','#e69329']
  const fmt=n=>Number(n.toFixed(4)).toLocaleString('zh-CN',{maximumFractionDigits:4})
  function html(){
    const select=(name,title,items)=>`<span><select class="select" name="${name}" aria-label="${title}">${items.map(x=>`<option>${x}</option>`).join('')}</select></span>`
    return panel('服务指标详情','<div class="sm-charts"></div>',`<div class="sm-filters">
      ${select('range','时间范围',['近一小时','近一天','近一周','近一月','全部','自定义'])}
      <div class="sm-time"><input class="input" type="datetime-local" aria-label="开始时间">至<input class="input" type="datetime-local" aria-label="结束时间"></div>
      ${select('dimension','统计维度',['按服务','按实例'])}
      ${select('channel','调用渠道',['全部渠道','体验调试','全部 AppCode'])}
      ${select('instance','实例',['全部实例'])}
      ${select('card','加速卡',['全部加速卡'])}
    </div>`)
  }
  function summarize(rows,end){
    const totals=codes.map(()=>0),buckets=new Map(),windows=new Map()
    for(const r of rows){
      const code=Math.floor(+r.status/100)-1
      totals[code]++
      const at=Math.floor(r.at/15000)*15000
      if(!buckets.has(at))buckets.set(at,{counts:codes.map(()=>0),times:[]})
      const bucket=buckets.get(at)
      bucket.at=r.at
      bucket.counts[code]++
      if(Number.isFinite(r.ms)&&r.ms>=0)bucket.times.push(r.ms)
      // 每 30 秒取一次最近 60 秒的请求，同一请求在末尾窗口只计一次。
      if(!usageView.included(r)||+r.status===404)continue
      const next=Math.ceil(r.at/30000)*30000
      for(const t of new Set([Math.min(next,end),Math.min(next+30000,end)])){
        if(!windows.has(t))windows.set(t,codes.map(()=>0))
        windows.get(t)[code]++
      }
    }
    const volume=[],rt=[]
    for(const {at,counts,times} of buckets.values()){
      volume.push([at,[...counts,counts.reduce((a,b)=>a+b,0)]])
      if(!times.length)continue
      times.sort((a,b)=>a-b)
      rt.push([at,[times.reduce((a,b)=>a+b,0)/times.length,...[10,20,50,90].map(p=>times[Math.ceil(p*times.length/100)-1])]])
    }
    const qps=Array.from(windows,([t,counts])=>[t,counts.map(n=>n/60)])
    return {totals,volume,qps,rt}
  }

  function chart(title,help,unit,labels,body,total){
    const key=labels.map((text,i)=>`<span style="--sm-color:${colors[i]}">${text}</span>`).join('')
    return `<section class="sm-chart"><header><h3>${title} <abbr title="${help}">?</abbr></h3>
      <div class="sm-legend">${key}${total==null?'':'总共 '+fmt(total)+' 次'}</div></header>
      <div class="sm-unit">${unit}</div>${body||'<div class="sm-empty">暂无监控数据</div>'}</section>`
  }
  function graph(points,start,end,labels,mode){
    if(!points.length)return '<div class="sm-empty">暂无数据</div>'
    const dual=mode==='dual'
    const max=points.reduce((n,[,vals])=>dual?Math.max(n,vals[0]):Math.max(n,...vals),0)
    const step=mode==='qps'?Math.max(0.0001,Math.ceil(max*2500)/10000):Math.max(1,Math.ceil(max/4))
    const x=t=>Math.round(1000*(t-start)/Math.max(end-start,1))
    const y=(v,i)=>dual&&i===1?160-v*1.6:160-40*v/step
    const axis=[4,3,2,1,0].map(n=>`<div class="sm-gridline" style="top:${100-25*n}%"><span>${fmt(step*n)}</span>${dual?'<small>'+25*n+'%</small>':''}</div>`).join('')
    const bars=mode==='bars'
    const ticks=bars?codes:[start,(start+end)/2,end].map(t=>stamp(t).slice(0,16).replace(' ','<br>'))
    const paths=bars?points.map(([code,[n]],i)=>`<rect x="${i*200+60}" y="${y(n)}" width="80" height="${160-y(n)}" fill="#0aafca"><title>${code}　${fmt(n)} 次</title></rect>`):
      points[0][1].map((_,i)=>{
        const line=points.map(([t,values],j)=>`${j?(mode==='step'?'H':'L'):'M'}${x(t)}${j&&mode==='step'?'V':' '}${y(values[i],i)}`).join('')
        const color=mode==='step'?'#0aafca':colors[i]
        return `<path d="${line}" fill="none" stroke="${color}" vector-effect="non-scaling-stroke" stroke-width="2"/>`+
          (points.length>35?'':points.map(([t,v])=>`<circle cx="${x(t)}" cy="${y(v[i],i)}" r="3" fill="${color}"/>`).join(''))
      })
    // 整列响应悬停，即使多条曲线重合也能核对每条曲线的数值。
    const tips=bars?'':points.map(([t,vals],i)=>{
      const left=i?(x(t)+x(points[i-1][0]))/2:0
      const right=i+1<points.length?(x(t)+x(points[i+1][0]))/2:1000
      const tip=vals.map((n,j)=>labels[j]+' '+fmt(n)).join(' · ')
      return `<rect x="${left}" width="${right-left}" height="160" fill="transparent"><title>${stamp(t)}　${tip}</title></rect>`
    }).join('')
    return `<div class="sm-plot${dual?' sm-dual':''}">${axis}<svg viewBox="0 0 1000 160" preserveAspectRatio="none">${paths.join('')}${tips}</svg>
      <div class="sm-ticks ${bars?'sm-bars':''}">${ticks.map(t=>`<span>${t}</span>`).join('')}</div></div>`
  }

  // 调用渠道仅筛选服务调用明细，其他调用指标始终使用全服务的请求。
  function channelChart(rows,channel,start,end){
    const labels=[],counts=new Map(),choice=channel?.selectedIndex||0
    let total=0
    for(const r of rows){
      const debug=r.channel==='体验调试',id=usageView.appOf(r)
      if((choice===1&&!debug)||(choice===2&&debug)||(choice>2&&id!==channel.value))continue
      const label=debug?'体验调试':choice>2?esc(channel.selectedOptions[0].text):'AppCode'
      if(!labels.includes(label))labels.push(label)
      const at=Math.floor(r.at/60000)*60000
      if(!counts.has(at))counts.set(at,new Map())
      const group=counts.get(at)
      group.set(label,(group.get(label)||0)+1)
      total++
    }
    const points=Array.from(counts,([at,group])=>[Math.max(at,start),labels.map(key=>group.get(key)||0)])
    return chart('服务调用明细','所选时间范围内各调用渠道的响应次数。','服务调用量（次）',labels,graph(points,start,end,labels),total)
  }
  function mount(s,root,signal){
    const box=root.querySelector('.sm-filters')
    if(!box)return
    const grid=root.querySelector('.sm-charts')
    const [range,dimension,channel,instance,card]=box.querySelectorAll('select')
    const [from,to]=box.querySelectorAll('input')
    const group=rgById(s.rg)
    const cpu=group?.type==='CPU'||s.config?.gpuType==='CPU'
    const chip=/昇腾|Ascend|NPU/i.test(s.config?.gpuType||group?.gpuType)?'NPU':'GPU'
    const history=usageView.activities().get(s.id)||[]
    const instances=deployView.instances(s)
    for(const row of instances)instance.add(new Option(row.name,row.name))
    const past=new Set(role==='sys'?history.filter(usageView.called).map(usageView.appOf).filter(Boolean):[])
    if(role!=='vendor'||s.owner===db.unit){
      for(const a of db.apps)if(past.has(a.id)||appView.linked(a).some(item=>item.id===s.id))channel.add(new Option(a.name,a.id))
      for(const id of past)if(!appById(id))channel.add(new Option(id,id))
    }
    const picks=deployView.setupPickers(root,box,signal)
    picks.scan(box)
    let now=Date.now()
    function refresh(event){
      if(event?.target===range)now=Date.now()
      const byInstance=dimension.value==='按实例',custom=range.value==='自定义'
      channel.parentElement.hidden=byInstance
      instance.parentElement.hidden=!byInstance
      card.parentElement.hidden=!byInstance||cpu
      if(!event||event.target===instance){
        const selected=instance.selectedIndex?[instances[instance.selectedIndex-1]]:instances
        const cards=new Set(selected.flatMap(row=>row.gpu?String(row.gpu).split(',').map(x=>x.trim()).filter(Boolean):[]))
        card.options.length=1
        for(const name of cards)card.add(new Option(name,name))
        card.disabled=!cards.size
        picks.sync(card)
      }
      const created=s.createdAt||Date.parse(s.created?.replace(' ','T'))||history[0]?.at||now
      const fixed={'近一小时':now-3600000,'近一天':now-86400000,'近一周':now-604800000,'近一月':usageView.monthsAgo(now,1),'全部':created}
      from.disabled=to.disabled=!custom
      from.min=to.min=minute(usageView.monthsAgo(now,3))
      from.max=to.max=minute(now)
      if(!custom){from.value=minute(fixed[range.value]);to.value=minute(now)}
      const start=custom?Date.parse(from.value):fixed[range.value]
      const end=custom?Math.min(now,Date.parse(to.value)+59999):now
      if(!Number.isFinite(start+end)||start>end||custom&&(from.value>=to.value||!from.validity.valid||!to.validity.valid)){
        grid.textContent='请选择近三个月内的有效时间范围，结束时间须晚于开始时间。'
        return
      }
      const records=event?usageView.activities(now).get(s.id)||[]:history
      const rows=records.filter(r=>r.at>=start&&r.at<=end&&usageView.called(r))
      const {totals,volume,qps,rt}=summarize(rows,end)
      const changes=records.filter(r=>r.action&&Number.isFinite(r.count)&&r.at<=end)
      const prior=changes.filter(r=>r.at<=start).at(-1)
      const points=changes.filter(r=>r.at>start).map(r=>[r.at,[r.count]])
      if(prior)points.unshift([start,[prior.count]])
      const current=deployView.running(s)
      if(end===now&&Number.isFinite(current))points.push([now,[current]])
      else if(points.length)points.push([end,points.at(-1)[1]])
      if(byInstance&&instance.selectedIndex){
        // 服务历史只记录总数，无法据此反推单个实例的历史状态。
        points.length=0
        if(end===now)points.push([now,[Number(instances[instance.selectedIndex-1].status==='运行中')]])
      }
      const line=(title,help,unit,labels,series,mode)=>chart(title,help,unit,labels,graph(series,start,end,labels,mode))
      const samples=serviceDemo.resources(s,start,end,byInstance?instance.selectedIndex:0,byInstance&&card.selectedIndex?card.value:null)
      const resource=(key,title,help,unit,labels,mode)=>{
        const points=samples.map(r=>[r.at,r[key]])
        return chart(title,help,unit,labels,points.length?graph(points,start,end,labels,mode):'')
      }
      const panels=[
        chart('运行实例数','表示服务在该时间点的实例数。','运行实例数（个）',[],graph(points,start,end,['运行实例数'],'step')),
        chart('服务响应情况','选定时间范围内接收的响应总数。','服务调用量（次）',[],graph(rows.length?codes.map((code,i)=>[code,[totals[i]]]):[],start,end,[],'bars'),rows.length),
        channelChart(rows,byInstance?null:channel,start,end),
        line('服务调用量','每 15 秒统计一次，按状态码分组。','调用量（次）',[...codes,'总调用量'],volume),
        line('QPS情况','最近 60 秒每秒处理的请求数，过滤 401、403、404、429。','QPS（次/秒）',codes,qps,'qps'),
        resource('network','网络流量','服务处理请求的网络流入和流出情况。','网络流量（Mbps）',['入站','出站']),
        line('RT响应时间','服务响应请求的时间。','响应时间（ms）',['平均值','TP10','TP20','TP50','TP90'],rt),
        resource('cpu','CPU使用情况','服务在该时间点的 CPU 平均使用量。','CPU 核数（核）',['使用量','使用率'],'dual'),
        resource('memory','内存使用情况','服务在该时间点的内存平均使用率。','内存（GB）',['使用量','使用率'],'dual')
      ]
      if(!cpu)for(const [key,metric,unit] of [['gpu','平均使用率','%'],['vram','显存平均使用量','GB'],['ratio','显存平均使用率','%']]){
        panels.push(resource(key,chip+metric,'服务在该时间点加速卡的'+metric+'。',metric+'（'+unit+'）',[metric]))
      }
      grid.innerHTML=panels.join('')
    }
    box.addEventListener('change',refresh,{signal})
    refresh()
  }
  return {html,mount,graph,chart}
})()
