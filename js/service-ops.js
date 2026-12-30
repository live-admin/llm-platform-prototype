// 在线服务 3.8.4。运维任务与服务启停、业务调用统计分开，原型不发送网络请求。
const serviceOps=(()=>{
  const load='性能压测', probe='服务拨测'
  const states=['启动中','排队中','运行中','停止中','已停止','成功','失败','已结束']
  const date=value=>value?new Date(value).toLocaleString('sv-SE'):'—'
  const btn=(action,label,kind='link',extra='')=>`<button type="button" class="${kind}" data-ops="${action}" ${extra}>${label}</button>`
  const opts=(values,selected)=>values.map(v=>`<option ${selected===v?'selected':''}>${esc(v)}</option>`).join('')
  const field=(name,value='',attr='')=>`<input class="input" name="${name}" value="${esc(value)}" ${attr}>`
  const line=(title,html,required=true)=>`<div class="so-line"><div>${required?'<em>*</em> ':''}${title}</div><div>${html}</div></div>`
  const radios=(name,values,selected=values[0])=>values.map(v=>`<label><input type="radio" name="${name}" value="${v}" ${v===selected?'checked':''}> ${v}</label>`).join('')
  const writable=s=>role==='vendor'&&db.unit===s.owner
  const html=()=>'<section class="so-view"></section>'
  function mount(s,root,signal){
    const el=root.querySelector('.so-view')
    if(!el)return
    const canEdit=writable(s)
    // 只读角色仅在视图内推演经过的时间，不能借刷新写回服务记录。
    let snapshot
    const tasks=()=>canEdit?s.opsTasks||[]:snapshot
    const q=sel=>el.querySelector(sel)
    const all=sel=>[...el.querySelectorAll(sel)]
    const modelInfo=model(s.model)
    const version='V'+(s.serviceVersion||1)
    const creator=()=>db.vendors?.find(a=>a.name===s.owner)?.accounts?.find(a=>a.status==='启用')?.name||roles[role]
    const selected=new Set()
    let page=1,size=10,desc=true,query='',filters={status:[],type:[]},current,report=false
    const show=content=>{el.innerHTML=content}
    function list(){
      current=null
      if(!canEdit)snapshot=(s.opsTasks||[]).map(t=>({...t}))
      selected.clear()
      show(`<div class="panel"><div class="panel-head"><h2>运维任务列表</h2><div class="so-row">
        ${btn('refresh',deployView.icon('refresh'),'dp-back','title="刷新" aria-label="刷新"')}
        ${field('search',query,'type="search" placeholder="任务名称/创建人" aria-label="任务名称/创建人"')}
        ${canEdit?btn('create',deployView.icon('plus')+'新建任务','btn primary'):''}</div></div>
        <div data-ops-table></div></div>`)
      q('[name=search]').oninput=e=>{query=e.target.value;page=1;rows()}
      rows()
    }
    function actions(t,copy=true){
      if(!canEdit)return '—'
      const run=['已停止','失败','启动中'].includes(t.status)
      if(copy&&t.status==='已结束')return btn('copy','复制','link',`data-task="${t.id}"`)
      const disabled=['成功','已结束','启动中','停止中'].includes(t.status)
      return `<div class="so-row" data-task="${t.id}">${btn(run?'run':'stop',run?'运行':'停止','link',disabled?'disabled':'')}${copy?btn('copy','复制'):''}</div>`
    }
    function rows(){
      selected.clear()
      const match=tasks().filter(t=>Object.entries(filters).every(([k,v])=>!v.length||v.includes(t[k]))&&
        [t.name,t.creator].some(v=>v.toLowerCase().includes(query.trim().toLowerCase())))
        .sort((a,b)=>desc?b.submitted-a.submitted:a.submitted-b.submitted)
      const pages=Math.max(1,Math.ceil(match.length/size))
      page=Math.min(page,pages)
      const check=canEdit?['<input type="checkbox" data-all aria-label="全选本页任务">']:[]
      const filter=(key,title)=>btn(key,title+' ▾','so-sort'+(filters[key].length?' active':''))
      const headers=[...check,'任务名称',filter('status','任务状态'),'监控版本',filter('type','任务类型'),'创建人',btn('sort','最近提交时间 '+(desc?'↓':'↑'),'so-sort'),'操作']
      const body=match.slice((page-1)*size,page*size).map(t=>tr([
        ...(canEdit?[`<input type="checkbox" data-check="${t.id}" aria-label="选择 ${esc(t.name)}">`]:[]),
        btn('view',esc(t.name),'link',`data-task="${t.id}"`),statusBadge(t.status),esc(t.version),esc(t.type),esc(t.creator),date(t.submitted),actions(t)]))
      const empty=tasks().length?'抱歉，没有找到相关运维任务，您可以换一个关键词试试':'目前暂无运维任务'+(canEdit?'，去 '+btn('create','新建任务'):'')
      q('[data-ops-table]').innerHTML=`<div class="table-wrap"><table><thead><tr>${headers.map(h=>'<th>'+h+'</th>').join('')}</tr></thead>
        <tbody>${body.join('')||`<tr><td colspan="${headers.length}"><div class="empty">${empty}</div></td></tr>`}</tbody></table></div>
        <div class="so-row so-foot">${canEdit?btn('delete','删除','btn small','disabled'):''}共 ${match.length} 条
        每页显示 <select class="select" aria-label="每页显示" name="size">${opts([5,10,20],size)}</select> 条
        <div class="so-row">${btn('prev','‹','btn small','aria-label="上一页" '+(page===1?'disabled':''))} ${page} / ${pages}
        ${btn('next','›','btn small','aria-label="下一页" '+(page===pages?'disabled':''))}</div></div>`
      if(canEdit)q('[data-all]').disabled=!body.length
    }
    function modal(b,title,content,text,submit){
      const box=appView.dialog(b,title,content,text,submit)
      box.classList.add('so-modal')
      return box
    }
    function datasets(){
      return [...(db.datasets||[]).filter(d=>d.owner===s.owner&&d.status==='可用'&&d.format==='问答对-单轮'),
        {id:'so-example',name:'单轮问答示例',source:'预置数据集',description:'问答对-单轮（示例）'}]
    }
    function datasetTable(ids,edit){
      return table(['数据集来源','数据集名称','数据集版本','数据集描述',...(edit?['操作']:[])],
        datasets().filter(d=>ids.includes(d.id)).map(d=>tr([esc(d.source||'自定义数据集'),esc(d.name),esc(d.version||'—'),esc(d.description||'—'),
          ...(edit?[btn('removeSet','删除','link',`data-set="${esc(d.id)}"`)]:[])])),'暂无数据集')
    }
    const headerRow=(key='',first=false)=>`<div class="so-row">${field('headerKey',key,'required placeholder="Key" aria-label="请求头名称"'+(first?' readonly':''))}
      ${field('headerValue','','required type="password" autocomplete="off" placeholder="Value" aria-label="请求头值"')}
      ${btn('appendHeader','＋','btn small','aria-label="添加请求头"')}${btn('remove','−','btn small','aria-label="删除请求头" '+(first?'disabled':''))}</div>`
    const logic=key=>key==='HTTP状态码'?['包含','不包含']:['大于','小于','大于等于','小于等于','等于']
    const assertion=([key,op,value])=>`<div class="so-row"><select class="select" name="assertKey">${opts(['HTTP状态码','整体时延'],key)}</select>
       <select class="select" name="assertOp">${opts(logic(key),op)}</select>${field('assertValue',value,'required placeholder="'+(key==='整体时延'?'时延（ms）':'如 200-299,500,504')+'"')}${btn('remove','−','btn small','aria-label="删除断言"')}</div>`
    function create(copy={}){
      current=null
      const route=deployView.accessRows(s.config||{})[0]
      const path=s.endpoint?.startsWith('/')?s.endpoint:'/v1/chat/completions'
      const url=route?.externalAddress||''
      const prefix=copy.prefix??(url.endsWith(path)?url.slice(0,-path.length):url)
      const nameRule='30个字符以内，必须以中英文或数字开头，支持小括号、短横线和空格'
      const baseBody=JSON.stringify({model:modelInfo?.name||s.name,messages:[{role:'user',content:'用户问题'}],stream:false,max_tokens:258},null,2)
      const limits=(key,min,max,def)=>field(key,copy[key]||def,`type="number" required min="${min}" ${max?'max="'+max+'"':''} placeholder="${min}${max?'～'+max:' 以上'}整数"`)
      const times=['1分钟','3分钟','5分钟','10分钟','15分钟','30分钟','1小时','6小时','12小时','1天']
      const ids=new Set((copy.sets||[]).filter(id=>datasets().some(d=>d.id===id)))
      show(panel('新建运维任务',`<form class="so-form" autocomplete="off">
        ${line('运维任务名称',field('name','','required maxlength="30" placeholder="请输入"')+`<small>${nameRule}</small>`)}
        ${line('服务版本',esc(s.name)+' · '+esc(version))}
        ${line('任务类型',radios('type',[load,probe],copy.type))}
        ${line('<span data-address></span>',`<div class="so-row"><select class="select" name="method">${opts(['POST','GET'],copy.method)}</select><span class="so-prefix" title="${esc(prefix)}">${esc(prefix)}</span>${field('path',copy.path??path,'required')}</div>`)}
        <div data-probe>${line('拨测点','<label><input name="node" type="checkbox" value="呼和浩特" required '+(copy.node?'checked':'')+'> 呼和浩特</label>')}</div>
        ${line('请求体',`<textarea class="textarea" name="body" rows="7">${esc(copy.body??baseBody)}</textarea>`,false)}
        <div data-load>
        ${line('选择数据集',btn('choose','＋ 选择','btn small')+' <span data-sets></span>')}
        ${line('压测策略',radios('strategy',['固定并发策略']))}
        ${line('并发数',limits('concurrency',1,500))}${line('请求样本数',limits('samples',100,1000))}
        ${line('压测时长上限（秒）',limits('duration',30,null,300))}</div>
        ${line('HTTP Header',`<div data-headers>${(copy.headers||['Authorization']).map((k,i)=>headerRow(k,i===0)).join('')}</div>
          <small>仅作本地模拟，请勿填写真实凭证。请求头值不保存。</small>`)}
        <div data-probe>
        ${line('执行方式',radios('schedule',['非周期执行','周期执行'],copy.schedule))}
        <div data-once>${line('执行时间',radios('until',['永久','自定义时间'],copy.until)+field('end',copy.end,'type="datetime-local" required'))}</div>
        <div data-cycle>${line('执行周期',`<div class="so-row"><select class="select" name="cycle">${opts(['每天','每周','每月'],copy.cycle)}</select><select class="select" name="day"></select>${field('from',copy.from,'type="time" step="1" required')}至${field('to',copy.to,'type="time" step="1" required')}</div>`)}</div>
        ${line('拨测频率',`<select class="select" required name="frequency"><option value="">请选择</option>${opts(times,copy.frequency)}</select>`)}
        ${line('断言配置',`<div data-asserts>${(copy.rules||[]).map(assertion).join('')}</div><select name="join" class="select">${opts(['与','或'],copy.join)}</select>${btn('appendRule','＋','btn small','aria-label="添加断言"')}`,false)}</div>
        <div class="so-row so-end">${btn('list','取消','btn')}<button class="btn primary" type="submit">立即新建</button></div></form>`))
      const form=q('form'),e=form.elements
      const toggle=(element,enabled)=>{
        element.hidden=!enabled
        element.querySelectorAll('input,select,textarea').forEach(x=>x.disabled=!enabled)
      }
      function sync(){
        const isLoad=e.type.value===load,cycle=e.schedule.value==='周期执行'
        q('[data-address]').textContent=isLoad?'压测地址':'拨测地址'
        e.method.hidden=e.method.disabled=isLoad
        e.body.required=isLoad
        e.body.closest('.so-line').classList.toggle('so-required',isLoad)
        toggle(q('[data-load]'),isLoad)
        all('[data-probe]').forEach(x=>toggle(x,!isLoad))
        toggle(q('[data-once]'),!cycle&&!isLoad)
        toggle(q('[data-cycle]'),cycle&&!isLoad)
        e.end.hidden=e.end.disabled=cycle||isLoad||e.until.value==='永久'
        e.day.hidden=e.day.disabled=!cycle||isLoad||e.cycle.value==='每天'
        e.join.hidden=e.join.disabled=isLoad||all('[name=assertKey]').length<2
        q('[data-ops=appendRule]').hidden=!e.join.hidden
      }
      function setDays(){
        e.day.innerHTML=opts(e.cycle.value==='每周'?Array.from('一二三四五六日',d=>'周'+d):Array.from({length:31},(_,i)=>(i+1)+'日'),copy.day)
      }
      function renderSets(){
        q('[data-sets]').innerHTML='已选数据集 '+ids.size+datasetTable([...ids],true)
      }
      setDays();sync();renderSets()
      form.onchange=event=>{
        if(event.target===e.cycle)setDays()
        if(event.target.name==='assertKey'){
          event.target.nextElementSibling.innerHTML=opts(logic(event.target.value))
          event.target.parentElement.querySelector('[name=assertValue]').placeholder=event.target.value==='整体时延'?'时延（ms）':'如 200-299,500,504'
        }
        sync()
      }
      form.onclick=event=>{
        const b=event.target.closest('[data-ops]')
        if(!b)return
        switch(b.dataset.ops){
          case 'appendHeader':q('[data-headers]').insertAdjacentHTML('beforeend',headerRow());break
          case 'remove':b.parentElement.remove();sync();break
          case 'appendRule':
            q('[data-asserts]').insertAdjacentHTML('beforeend',assertion([q('[name=assertKey]')?.value==='HTTP状态码'?'整体时延':'HTTP状态码']))
            sync();break
          case 'removeSet':ids.delete(b.dataset.set);renderSets();break
          case 'choose':
            modal(b,'选择数据集',table(['选择','数据集名称','数据类型','版本'],datasets().map(d=>tr([`<input type="checkbox" value="${esc(d.id)}" ${ids.has(d.id)?'checked':''}>`,esc(d.name),'问答对-单轮',esc(d.version||'—')]))),'确定',box=>{
              ids.clear()
              box.querySelectorAll('input:checked').forEach(x=>ids.add(x.value))
              renderSets();closeModal()
            });break
        }
      }
      form.onsubmit=event=>{
        event.preventDefault()
        if(!writable(s)||s.status!=='运行中')return toast('服务未运行或当前无操作权限')
        const data=new FormData(form),t=Object.fromEntries(data)
        t.name=t.name.trim()
        if(!/^[\u4e00-\u9fa5a-zA-Z0-9][\u4e00-\u9fa5a-zA-Z0-9()（） -]{0,29}$/.test(t.name))return toast(nameRule)
        if(db.deployments.some(x=>x.owner===s.owner&&x.opsTasks?.some(r=>r.name===t.name)))return toast('已有同名运维任务')
        if(t.body.trim()){try{JSON.parse(t.body)}catch{return toast('请填写有效的 JSON 请求体')}}
        else if(t.type===load)return toast('请填写请求体')
        if(t.type===load&&!ids.size)return toast('请选择问答对-单轮数据集')
        if(t.end&&Date.parse(t.end)<=Date.now())return toast('结束时间须晚于当前时间')
        if(t.from&&t.from>=t.to)return toast('结束时间须晚于开始时间')
        t.headers=data.getAll('headerKey').map(k=>k.trim())
        if(t.headers.some(k=>!k)||new Set(t.headers.map(k=>k.toLowerCase())).size!==t.headers.length)return toast('请求头名称不能为空或重复')
        if(data.getAll('headerValue').some(v=>!v.trim()))return toast('请填写请求头值')
        delete t.headerKey;delete t.headerValue
        t.rules=data.getAll('assertKey').map((k,i)=>[k,data.getAll('assertOp')[i],data.getAll('assertValue')[i]])
        if(new Set(t.rules.map(r=>r[0])).size!==t.rules.length)return toast('判定对象不能重复')
        delete t.assertKey;delete t.assertValue;delete t.assertOp
        Object.assign(t,{id:Date.now(),creator:creator(),version,sets:t.type===load?[...ids]:[],prefix})
        s.opsTasks??=[]
        s.opsTasks.unshift(t)
        query='';filters={status:[],type:[]};page=1;desc=true
        start(t)
        list()
        toast('运维任务新建成功')
      }
    }
    function save(action,t){
      if(action)addLog(action+'运维任务',s.name+' · '+t.name)
      saveDB()
    }
    function start(t){
      const time=Date.now()
      Object.assign(t,{status:t.type===load?'启动中':'运行中',submitted:time,start:t.type===load?null:time,finish:null})
      save('运行',t)
    }
    // 原型按时间推进任务队列，不创建真实压测作业。
    function tick(){
      const now=Date.now()
      let dirty=false
      for(const t of tasks()){
        if(t.status==='停止中'||(t.status==='运行中'&&(t.type===load?now>=t.start+t.duration*1000:t.end&&now>=Date.parse(t.end)))){
          t.status=t.status==='停止中'?'已停止':t.type===load?'成功':'已结束'
          t.finish=now;dirty=true
        }
      }
      let busy=tasks().some(t=>t.type===load&&t.status==='运行中')
      for(const t of [...tasks()].sort((a,b)=>a.submitted-b.submitted)){
        if(!['启动中','排队中'].includes(t.status))continue
        if(busy&&t.status==='排队中')continue
        t.status=busy?'排队中':'运行中'
        if(!busy)t.start=now
        busy=dirty=true
      }
      if(dirty){
        if(canEdit&&writable(s))save()
        if(current)detail(current)
        else if(q('[data-ops-table]'))rows()
      }
      if(current&&q('[data-elapsed]'))q('[data-elapsed]').textContent=elapsed(current)
    }
    const elapsed=t=>t.start?Math.floor(((t.finish||Date.now())-t.start)/1000)+' 秒':'—'
    function detail(t){
      current=t
      const isLoad=t.type===load,kind=isLoad?'压测':'拨测'
      const facts=[['任务名称',t.name],['最近提交时间',date(t.submitted)],['任务状态',t.status],[kind+'对象',s.name+' · '+t.version],['任务起止时间',date(t.start)+' 至 '+date(t.finish)],['创建人',t.creator],
        ...(isLoad?[['压测策略',t.strategy],['并发数',t.concurrency],['请求样本数',t.samples],['压测时长上限',t.duration+' 秒']]:[['拨测点',t.node],['执行方式',t.schedule],['拨测频率',t.frequency],['执行时间',t.cycle?[t.cycle,t.day,t.from+' 至 '+t.to].filter(Boolean).join(' '):t.end||t.until]])]
      const config=`${isLoad?'<h3>挂载数据集</h3>'+datasetTable(t.sets):''}
        <h3>请求体</h3><pre>${esc(t.body||'—')}</pre>
        ${t.rules.length?'<h3>断言配置 '+esc(t.join)+'</h3>'+table(['判定对象','条件','值'],t.rules.map(rule=>tr(rule.map(esc)))):''}
        <h3>HTTP Header</h3>${table(['Key','Value'],t.headers.map(k=>tr([esc(k),'******'])))}`
      show(panel('基本信息',`<div class="so-facts">${facts.map(([k,v])=>`<div><small>${k}</small>${esc(v)}</div>`).join('')}
        <div><small>运行时长</small><span data-elapsed>${elapsed(t)}</span></div>
        <div class="so-address"><small>${kind}地址</small>${esc(t.method||'POST')} ${esc(t.prefix+t.path)}</div></div>`,
        `<div class="so-row">${actions(t,false)}${btn('list','返回列表','btn small')}</div>`)+
        `<div class="panel"><div class="wb-tabs">${btn('config','配置信息','wb-tab','aria-pressed="'+!report+'"')}${btn('report',kind+'报告','wb-tab','aria-pressed="'+report+'"')}</div>
        ${report?reportView(t):config}</div>`)
    }
    function reportView(t){
      if(t.type===probe)return probeView(t)
      if(!['成功','失败'].includes(t.status))return '<div class="empty">压测完成后可查看报告</div>'
      if(t.demo&&t.status==='成功')return loadReport(t)
      const metrics=['请求总量','失败数','失败率','压测总时间','调用耗时','Tokens','TTFT','TPOT']
      const heads=['调用失败情况','模型调用耗时','QPS','TPS','首 Token 时延','非首 Token 时延']
      return `<h3>性能指标</h3><div class="so-facts">${metrics.map(label=>'<div><small>'+label+'</small>'+(label==='压测总时间'?elapsed(t):'—')+'</div>').join('')}</div>
        <h3>压测看板</h3><div class="table-wrap"><table><thead><tr>${heads.map(h=>'<th>'+h+'</th>').join('')}</tr></thead></table></div>
        <div class="empty">本地模拟任务未发送请求，暂无实测数据</div>`
    }
    // 以同一批演示请求汇总指标和各时间段的图表，不计入业务调用用量。
    function loadReport(t){
      const count=Number(t.samples),seconds=(t.finish-t.start)/1000
      const rows=Array.from({length:count},(_,i)=>{
        const ok=i%151!==9,first=90+i*31%95,next=7+i*13%8,tokens=55+i*17%129
        return {ok,first,next,tokens,ms:ok?first+next*(tokens-1):3000}
      })
      const successes=rows.filter(r=>r.ok),failed=count-successes.length
      const sum=(a,key)=>a.reduce((n,r)=>n+r[key],0)
      const mean=(a,key)=>Math.round(sum(a,key)/a.length*100)/100
      const metrics=[['请求总量',count+' 次'],['失败数',failed+' 次'],['失败率',(100*failed/count).toFixed(2)+'%'],['压测总时间',seconds+' 秒'],
        ['调用耗时',mean(rows,'ms')+' ms'],['输出 Tokens',sum(successes,'tokens').toLocaleString()],['TTFT',mean(successes,'first')+' ms'],['TPOT',mean(successes,'next')+' ms']]
      const buckets=Array.from({length:20},(_,i)=>{
        const batch=rows.slice(i*count/20,(i+1)*count/20),ok=batch.filter(r=>r.ok)
        return [t.start+seconds*1000*(i+1)/20,[batch.length-ok.length,mean(batch,'ms'),batch.length*20/seconds,sum(ok,'tokens')*20/seconds,mean(ok,'first'),mean(ok,'next')]]
      })
      const units=['次','ms','次/秒','Token/秒','ms','ms']
      const charts=['调用失败情况','模型调用耗时','QPS','TPS','首 Token 时延','非首 Token 时延'].map((label,i)=>{
        const points=buckets.map(([at,values])=>[at,[values[i]]])
        return serviceMetrics.chart(label,'每 15 秒统计一次模拟压测请求。',units[i],[],serviceMetrics.graph(points,t.start,t.finish,[label]))
      })
      return `<h3>性能指标</h3><div class="so-facts">${metrics.map(([name,v])=>`<div><small>${name}</small>${v}</div>`).join('')}</div>
        <h3>压测看板</h3><div class="sm-charts">${charts.join('')}</div>`
    }
    // 仅使用当前任务收到的采样。请求量配置、服务调用日志都不能充当拨测结果。
    const day=86400000,units=['天','小时','分钟','全部明细']
    const times=['整体时延（ms）','响应用时（ms）','首字节时间（ms）']
    const headings=raw=>[...(raw?['拨测时间','拨测点','拨测结果','状态码']:['数据统计时间','拨测次数','失败次数']),...times]
    const minute=time=>date(time).slice(0,16).replace(' ','T')
    const history=[]
    let range,displayed
    function initRange(){
      history.length=0
      const now=Date.now()
      range={from:now-3600000,to:now+1,level:2}
    }
    function cutoff(months){
      const d=new Date(),n=d.getDate()
      d.setDate(1)
      d.setMonth(d.getMonth()-months)
      d.setDate(Math.min(n,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))
      return +d
    }
    function probeRows(t){
      const source=[t.probeSamples,t.samples,t.records].find(Array.isArray)||serviceDemo.probes(t,range.from,range.to)
      return source.flatMap(r=>{
        const start=r?.start??r?.startTime??r?.at
        if(start==null)return []
        const at=+new Date(start)
        if(!(at>=range.from&&at<range.to))return []
        const ok=r.success??r.ok??({'成功':true,'失败':false})[r.result]
        if(typeof ok!=='boolean')return []
        const ms=[r.latencyMs??r.latency,r.responseMs??r.responseTime,r.ttfbMs??r.ttfb]
          .map(v=>Number.isFinite(v)&&v>=0?v:null)
        return [{at,ok,node:r.node??t.node,code:String(r.statusCode??r.code??'—'),end:r.end??r.endTime,ms,source:r}]
      })
    }
    function aggregate(samples,level){
      if(level===3)return samples.map(r=>({...r,cells:[date(r.at)+' 至 '+date(r.end),r.node??'—',r.ok?'成功':'失败',r.code,...r.ms.map(v=>r.ok?v:null)]}))
      const buckets=new Map()
      for(const sample of samples){
        const start=new Date(sample.at)
        if(!level)start.setHours(0)
        if(level<2)start.setMinutes(0)
        start.setSeconds(0,0)
        if(!buckets.has(+start))buckets.set(+start,[])
        buckets.get(+start).push(sample)
      }
      return [...buckets].map(([at,items])=>{
        const end=new Date(at)
        if(!level)end.setDate(end.getDate()+1)
        else end.setTime(at+(level===1?3600000:60000))
        const averages=times.map((_,i)=>{
          const values=items.map(r=>r.ms[i])
          if(!items.some(r=>r.ok)||values.includes(null))return null
          return Number((values.reduce((a,b)=>a+b,0)/values.length).toFixed(2))
        })
        return {at,end:+end,cells:[date(at).slice(0,[10,13,16][level])+(level===1?':00':''),items.length,items.filter(r=>!r.ok).length,...averages]}
      })
    }
    const orderByTime=(a,b)=>b.at-a.at
    function probeView(t){
      const samples=probeRows(t),raw=range.level===3
      const count=samples.length,success=samples.filter(r=>r.ok).length
      const totals=count?[count,success,count-success,(success*100/count).toFixed(2)+'%']:['—','—','—','—']
      const codes=[...new Set(samples.map(r=>r.code))].sort()
      const filter=(name,options)=>`<select class="select" aria-label="${name}" name="${name}"><option value="">全部${name}</option>${opts(options,range[name])}</select>`
      const controls=raw?filter('拨测结果',['成功','失败'])+filter('状态码',codes):''
      displayed=aggregate(samples,range.level).filter(r=>!raw||(!range.拨测结果||range.拨测结果===r.cells[2])&&(!range.状态码||range.状态码===r.code))
      const sort=range.sort||0
      displayed.sort((a,b)=>{
        const x=sort?a.cells[sort]:a.at,y=sort?b.cells[sort]:b.at
        if(x===null||y===null)return Number(x===null)-Number(y===null)
        return (range.asc?1:-1)*(x-y)||orderByTime(a,b)
      })
      const heads=headings(raw).map((name,i)=>raw&&i>0&&i<4?name:btn('probeSort',name+(i===sort?(range.asc?' ↑':' ↓'):''),'so-sort','data-index="'+i+'"'))
      const year=cutoff(12),month=Date.now()-30*day
      const body=displayed.map((r,i)=>{
        const allowed=raw?r.at>=month:Math.max(range.from,r.at)>=year
        const reason=raw?'仅支持查看近三十天内的详细信息':'仅支持下钻查看近一年的数据'
        const jump=(level,label)=>btn('probeDetail',label,'link',`data-index="${i}" data-level="${level}" ${allowed?'':'disabled title="'+reason+'"'}`)
        const actions=range.level===1?jump(2,'分钟明细')+' '+jump(3,'详情'):jump(range.level+1,'详情')
        return tr([...r.cells.map(v=>esc(v??'—')),actions])
      })
      const input=(name,title,time)=>field(name,minute(time),`type="datetime-local" required aria-label="${title}" ${history.length?'disabled':''}`)
      const empty=count?'没有符合筛选条件的拨测明细':'所选时段暂无实测数据'
      return `<div class="so-row"><h3>拨测指标</h3>${input('reportStart','起始时间',range.from)} 至 ${input('reportEnd','结束时间',range.to-1)}
        ${history.length?btn('probeBack','返回上一级'):''}</div>
        <div class="so-facts">${['拨测次数','成功次数','失败次数','可用率'].map((label,i)=>'<div><small>'+label+'</small>'+totals[i]+'</div>').join('')}</div>
        <div class="so-row"><h3>服务拨测明细</h3>${controls}${btn('export','导出','btn small',count?'':'disabled title="暂无拨测明细"')}</div>
        <div class="table-wrap"><table><thead><tr>${heads.map(h=>'<th>'+h+'</th>').join('')}<th>操作</th></tr></thead>
        <tbody>${body.join('')||'<tr><td colspan="'+(heads.length+1)+'"><div class="empty">'+empty+'</div></td></tr>'}</tbody></table></div>`
    }
    function drill(b){
      const r=displayed[Number(b.dataset.index)]
      if(range.level===3){
        if(!r||r.at<Date.now()-30*day)return
        const sections=[['请求头','requestHeaders'],['请求体','requestBody'],['响应头','responseHeaders'],['响应体','responseBody']]
        const content=sections.map(([title,k])=>{
          const value=r.source[k]??'—'
          const text=typeof value==='string'?value:JSON.stringify(value,null,2)
          return '<h3>'+title+'</h3><pre>'+esc(text)+'</pre>'
        }).join('')
        return modal(b,'拨测详情',content)
      }
      if(!r||Math.max(range.from,r.at)<cutoff(12))return
      history.push(range)
      range={from:Math.max(range.from,r.at),to:Math.min(range.to,r.end),level:Number(b.dataset.level)}
      detail(current)
    }
    function exportReport(b){
      const options=units.map((u,i)=>`<option value="${i}" ${i&&range.from<cutoff(i===3?3:12)?'disabled':''}>${u}</option>`).join('')
      modal(b,'导出拨测明细',`<p>仅支持导出近一年的小时/分钟维度数据，以及近三月的明细数据</p>
        <label>时间粒度 <select class="select" name="granularity">${options}</select></label>`,'导出',box=>{
        const level=Number(box.querySelector('[name=granularity]').value)
        if(level&&range.from<cutoff(level===3?3:12))return toast('所选时间范围超出导出限制')
        const samples=probeRows(current).filter(r=>(!range.拨测结果||range.拨测结果===(r.ok?'成功':'失败'))&&(!range.状态码||range.状态码===r.code))
        const records=aggregate(samples,level).sort(orderByTime)
        if(!records.length)return toast('暂无拨测明细')
        const quote=value=>{
          let text=String(value??'—')
          if(/^\s*[=+@-]/.test(text))text="'"+text
          return '"'+text.replaceAll('"','""')+'"'
        }
        const csv=[headings(level===3),...records.map(r=>r.cells)].map(row=>row.map(quote).join(',')).join('\r\n')
        const a=document.createElement('a')
        a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
        a.download='拨测明细-'+units[level]+'.csv'
        a.click()
        setTimeout(()=>URL.revokeObjectURL(a.href),1000)
        closeModal()
      })
    }
    el.addEventListener('change',event=>{
      const x=event.target
      if(x.name==='reportStart'||x.name==='reportEnd'){
        const start=q('[name=reportStart]'),end=q('[name=reportEnd]')
        const from=Date.parse(start.value),to=Date.parse(end.value)+60000
        if(!start.reportValidity()||!end.reportValidity())return
        if(from>=to){toast('结束时间须晚于开始时间');return detail(current)}
        range={from,to,level:to-from<=day?2:to-from<=30*day?1:0}
        return detail(current)
      }
      if(x.name==='拨测结果'||x.name==='状态码'){range[x.name]=x.value;return detail(current)}
      if(x.name==='size'){size=Number(x.value);page=1;rows()}
      if(x.matches('[data-check],[data-all]')){
        const items=all('[data-check]')
        if(x.hasAttribute('data-all'))items.forEach(box=>box.checked=x.checked)
        selected.clear()
        items.filter(box=>box.checked).forEach(box=>selected.add(Number(box.dataset.check)))
        q('[data-all]').checked=items.length===selected.size
        q('[data-all]').indeterminate=selected.size>0&&selected.size<items.length
        q('[data-ops=delete]').disabled=!selected.size
      }
    },{signal})
    el.addEventListener('click',event=>{
      const b=event.target.closest('[data-ops]')
      if(!b||!el.contains(b))return
      const action=b.dataset.ops,t=tasks().find(item=>item.id===Number(b.closest('[data-task]')?.dataset.task))
      if(action==='list'||action==='refresh')return list()
      if(action==='prev'||action==='next'){page+=action==='prev'?-1:1;return rows()}
      if(action==='sort'){desc=!desc;page=1;return rows()}
      if(action==='type'||action==='status'){
        const options=action==='type'?[load,probe]:states
        modal(b,action==='type'?'任务类型':'任务状态',options.map(v=>`<label><input type="checkbox" value="${v}" ${filters[action].includes(v)?'checked':''}> ${v}</label>`).join(' '),'确定',box=>{
          filters[action]=[...box.querySelectorAll('input:checked')].map(x=>x.value);page=1;rows();closeModal()
        })
        return
      }
      if(action==='view'&&t){report=false;return detail(t)}
      if(action==='config'||action==='report'){report=action==='report';initRange();return detail(current)}
      if(action==='probeBack'){range=history.pop();return detail(current)}
      if(action==='probeSort'){
        const i=Number(b.dataset.index)
        range.asc=i===(range.sort||0)?!range.asc:false
        range.sort=i
        return detail(current)
      }
      if(action==='probeDetail')return drill(b)
      if(action==='export')return exportReport(b)
      if(!writable(s))return
      if(action==='create'||action==='copy')return create(t)
      if(action==='run'&&t){
        if(s.status!=='运行中')return toast('服务未运行')
        if(t.end&&Date.parse(t.end)<=Date.now())return toast('拨测结束时间已过')
        start(t);return current?detail(t):rows()
      }
      if(action==='stop'&&t){
        modal(b,'停止任务',`确定停止${t.type}任务「${esc(t.name)}」吗？停止后可再次运行。`,'停止',()=>{
          if(!writable(s)||!['运行中','排队中'].includes(t.status))return toast('任务状态已变化')
          t.status=t.type===probe?'已停止':'停止中'
          t.finish=Date.now();save('停止',t);closeModal();current?detail(t):rows()
        })
      }
      if(action==='delete'&&selected.size){
        const removing=tasks().filter(r=>selected.has(r.id))
        modal(b,'删除运维任务',`<p>将永久删除以下任务及相关数据，无法恢复。</p><p>${removing.map(r=>esc(r.name)).join('、')}</p>${field('confirmDelete','','placeholder="请输入确定删除"')}`,'删除',box=>{
          if(!writable(s)||box.querySelector('[name=confirmDelete]').value!=='确定删除')return toast('请输入确定删除')
          s.opsTasks=tasks().filter(r=>!removing.includes(r))
          removing.forEach(r=>addLog('删除运维任务',s.name+' · '+r.name))
          save();closeModal();rows();toast('运维任务已删除')
        })
      }
    },{signal})
    list()
    const timer=setInterval(tick,1000)
    signal.addEventListener('abort',()=>{
      clearInterval(timer)
      if(document.querySelector('#modalRoot .so-modal'))closeModal()
    },{once:true})
  }
  return {html,mount}
})()
