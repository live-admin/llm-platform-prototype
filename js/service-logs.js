// 服务日志按当前服务取数。调用记录未提供实例标识时，只在「全部实例」中展示。
const serviceLogs=(()=>{
  const stamp=at=>new Date(at).toLocaleString('sv-SE')
  const minute=at=>stamp(at).slice(0,16)
  // 《在线服务》日志查看窗口以资源池配置为准，默认 90 天。
  const retention=s=>Number(s.config?.logRetentionDays??rgById(s.rg)?.logRetentionDays??90)
  function html(s){
    const days=retention(s)
    const hint=Number.isInteger(days)&&days>0?`<span class="muted">仅保留近${days}天内日志记录</span>`:''
    return panel('服务日志',`<div class="sv-logs">
      <form class="sv-log-filters">
        <select name="range" class="select" aria-label="时间范围">
          <option value="1">近一小时</option><option value="24">近一天</option><option value="168">近一周</option><option value="custom">自定义</option>
        </select>
        <div class="sv-log-dates">
          <input name="from" class="input" aria-label="开始时间" placeholder="开始时间" disabled required>
          <span>→</span>
          <input name="to" class="input" aria-label="结束时间" placeholder="结束时间" disabled required>
        </div>
        <select name="instance" class="select" aria-label="实例"><option value="">全部实例</option></select>
        <input type="search" class="input" name="keyword" aria-label="日志关键词" maxlength="100" placeholder="请输入日志关键词">
        <button class="btn" type="submit">查询</button>
      </form>
      <div class="sv-log-stream" role="region" aria-label="服务日志内容" tabindex="0"></div>
      <button type="button" class="link sv-log-more" hidden>加载更多</button>
    </div>`,hint)
  }
  function records(s,now,instances){
    const shared=role==='vendor'&&s.owner!==db.unit
    const rows=(usageView.activities(now).get(s.id)||[]).map(r=>{
      const source=r.channel==='体验调试'?'体验调试':shared&&usageView.appOf(r)?'应用调用':r.simulated?'模拟调用 · '+(appById(r.appId)?.name||r.appId):r.channel
      const message=r.action||[r.instance,source,r.status&&'HTTP '+r.status,Number.isFinite(r.ms)&&r.ms>=0?r.ms+' ms':'',r.requestId].filter(Boolean).join(' · ')
      return {at:r.at,instance:r.instance,message}
    })
    for(const item of s.instanceList||instances){
      for(const row of item.logs||[]){
        const example=String(row.time).startsWith('示例 ')
        const time=example?stamp(now).slice(0,10)+row.time.slice(2):row.time
        const at=row.at??Date.parse(String(time).replace(' ','T'))
        const message=[example?'示例':'',item.name,row.level,row.message].filter(Boolean).join(' · ')
        rows.push({at,instance:item.name,message})
      }
    }
    return rows
  }
  function mount(s,root,signal){
    const box=root.querySelector('.sv-logs')
    if(!box)return
    const form=box.querySelector('form'),stream=box.querySelector('.sv-log-stream'),more=box.querySelector('.sv-log-more')
    const {range,from,to,instance,keyword}=form.elements
    const instances=deployView.instances(s)
    for(const item of instances.filter(i=>i.status==='运行中'))instance.add(new Option(item.name,item.name))
    deployView.setupPickers(root,form,signal).scan(form)

    let results=[],offset=0
    function append(){
      const batch=results.slice(offset,offset+100)
      stream.insertAdjacentHTML('beforeend',batch.map(r=>`<div><time>[ ${stamp(r.at)} ]</time><span>${esc(r.message)}</span></div>`).join(''))
      offset+=batch.length
      more.hidden=offset>=results.length
    }
    function setDates(now){
      const custom=range.value==='custom'
      for(const field of [from,to]){
        field.disabled=!custom
        field.type=custom?'datetime-local':'text'
        if(custom){
          field.max=minute(now).replace(' ','T')
          const days=retention(s)
          if(Number.isInteger(days)&&days>0)field.min=minute(new Date(now-days*86400000).setHours(0,0,0,0)).replace(' ','T')
        }
        const at=field===to?now:now-(custom?1:Number(range.value))*3600000
        field.value=custom?minute(at).replace(' ','T'):minute(at).replaceAll('-','.')
      }
    }
    function query(){
      const now=Date.now(),custom=range.value==='custom'
      if(!custom)setDates(now)
      const start=custom?Date.parse(from.value):now-Number(range.value)*3600000
      const end=custom?Math.min(now,Date.parse(to.value)+59999):now
      if(!(start<=end)){toast('结束时间不能早于开始时间');return}
      const days=retention(s)
      const cutoff=Number.isInteger(days)&&days>0?new Date(now-days*86400000).setHours(0,0,0,0):start
      const term=keyword.value.trim().toLowerCase()
      results=records(s,now,instances).filter(r=>r.at>=Math.max(start,cutoff)&&r.at<=end&&
        (!instance.value||r.instance===instance.value)&&r.message.toLowerCase().includes(term)).sort((a,b)=>b.at-a.at)
      stream.innerHTML=results.length?'':'<p class="empty">目前暂无日志</p>'
      stream.scrollTop=offset=0
      append()
    }
    range.onchange=()=>{setDates(Date.now());if(range.value!=='custom')query()}
    instance.onchange=query
    form.onsubmit=e=>{e.preventDefault();query()}
    more.onclick=append
    query()
  }
  return {html,mount}
})()
