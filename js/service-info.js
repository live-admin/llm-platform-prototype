// V3 服务信息。服务版本与模型版本分别取值，旧部署缺少的配置不从其他服务补齐。
const serviceInfo=(()=>{
  const present=v=>v!=null&&v!==''
  const value=v=>present(v)?esc(v):'—'
  const unit=(v,u)=>present(v)?v+' '+u:'—'
  const facts=items=>`<dl class="di-facts">${items.map(([k,v,html])=>`<div><dt>${k}</dt><dd>${html||value(v)}</dd></div>`).join('')}</dl>`
  const block=(name,html)=>`<section class="si-block"><h3>${name}</h3>${html}</section>`
  const action=(key,label,extra='',style='link')=>`<button type="button" class="${style}" data-si="${key}" ${extra}>${label}</button>`
  const owner=s=>role==='vendor'&&db.unit===s.owner
  const version=s=>s.serviceVersion||1
  function grid(headers,rows){
    if(rows.length)return table(headers,rows)
    return table(headers,[`<tr><td class="si-empty" colspan="${headers.length}">暂无数据</td></tr>`])
  }
  function basic(s,c,shared){
    const mode=c.rateLimit||c.rateType
    const rate=mode&&mode!=='不限流'&&c.rateValue?mode+' '+c.rateValue:mode
    const group=rgById(s.rg)
    const gpu=c.gpuType||group?.gpuType
    const type=group?.type==='CPU'||gpu==='CPU'?'CPU':gpu&&gpu!=='--'?'加速卡 · '+gpu:group?.type
    const framework=[c.imageName||c.imageFile,c.imageVersion].filter(Boolean).join(':')||c.framework
    const fields=[
      ['服务名称',s.name],['服务类型',!c.serviceType||c.serviceType==='模型部署服务'?'模型服务':c.serviceType],['版本状态',null,deployView.state(s.status)],
      ['框架类型',c.frameworkType==='自定义镜像'?'用户自定义框架':c.frameworkType||c.framework],
      ['部署状态',c.workload],['部署方式',c.deployMode],
      ['推理框架',framework],['资源类型',type],['服务创建人',c.createdBy||s.createdBy],
      ['调用信息',null,`<button class="link" data-di="call" ${s.status==='运行中'?'':'disabled title="服务运行后可查看调用信息"'}>查看调用信息</button>`],
      ['请求限流',rate],['创建时间',s.created],['内容安全审核',c.contentSafety],['更新时间',s.updated],['业务类型',c.businessType]
    ]
    const controls=owner(s)?`<button class="btn" data-action="toggle-service" data-id="${esc(s.id)}"></button><button class="btn" data-di="edit">编辑</button>`:
      role==='sys'?'<button class="btn" data-di="rename">修改推理服务名称</button>':''
    return panel(`基本信息 <small>当前版本 V${value(version(s))}</small>`,facts(fields)+externalCatalog.serviceSetting(s,shared),
      `<div class="di-tools">${action('versions','切换版本','','btn')}${controls}</div>`)
  }
  function resources(s,c){
    const group=rgById(s.rg)
    const fields=[['资源组',[group?.name||c.resourceGroup,group?.rgType].filter(Boolean).join(' · ')],
      ['运行实例',unit(deployView.running(s),'个')],['AI 加速卡',[c.gpuType,unit(c.gpuCount,'张')].filter(x=>x&&x!=='—'&&x!=='--').join(' · ')],
      ['CPU',unit(c.cpu,'核')],['内存',unit(c.memory,'GB')]]
    return panel('资源部署信息',block('资源组与实例配置',facts(fields))+'<div class="si-instances"></div>')
  }
  function instanceTable(s,page,size){
    const list=deployView.instances(s)
    const rows=list.slice(page*size,(page+1)*size).map((item,i)=>{
      const btn=(key,name,enabled=true)=>action(key,name,`data-index="${page*size+i}" ${enabled?'':'disabled'}`)
      const tools=`<div class="si-actions">${owner(s)?btn('shell','进入容器',item.status==='运行中'):''}${btn('logs','日志')}${btn('events','事件')}${owner(s)?btn('delete','删除'):''}</div>`
      return tr([value(item.name),item.status?deployView.state(item.status):'—',value(item.node),value(item.gpu),value(item.restartCount),value(item.created),tools])
    })
    return `<h3 class="di-ins">实例列表 <small>实际/期望启动数　${deployView.running(s)} / ${value(s.instances)}</small>${action('refresh','刷新','','btn small')}</h3>
      ${grid(['实例名称','实例状态','节点','加速卡','重启次数','创建时间','操作'],rows)}
      <div class="si-pages">共 ${list.length} 条 <label>每页显示 <select class="select" aria-label="每页显示">${[10,20,50,100].map(n=>`<option ${size===n?'selected':''}>${n}</option>`).join('')}</select> 条</label>
      ${action('prev','‹',`aria-label="上一页" ${page?'':'disabled'}`,'btn small')}${page+1}${action('next','›',`aria-label="下一页" ${(page+1)*size<list.length?'':'disabled'}`,'btn small')}</div>`
  }
  function baseInfo(c,m,shared){
    const env=c.env||String(c.envVars||'').split(/\r?\n/).filter(Boolean).map(line=>{
      const [envKey,...rest]=line.split('=')
      return {envKey,envValue:rest.join('=')}
    })
    const code=c.code||(c.codeConfig?[{codePath:c.codeConfig,codeMount:c.codeMount,codePerm:c.codeReadOnly?'只读':'读写'}]:[])
    const mask=(key,v)=>(shared||/token|secret|password|passwd|密钥|凭据|appcode|key$|authorization/i.test(key))?'••••••':value(v)
    const addr=endpoint=>deployView.address({endpoint})
    const access=deployView.accessRows(c).map(a=>tr([value(a.accessName),value(a.containerPort),value(a.exposePort),
      addr(a.containerAddress||(a.containerPort&&a.containerPath?`127.0.0.1:${a.containerPort}${a.containerPath}`:'')),
      addr(a.internalAddress),addr(a.externalAddress),value(a.protocol),value(a.accessType),value(a.auth)]))
    return block('模型配置',facts([['模型配置',c.modelMode],['模型名称',m?.name],['容器映射目录',c.mountPath],['模型版本',m?.version]]))+
      block('启动命令',facts([['工作空间',c.workspace]])+`<div class="di-command">启动命令<pre>${value(c.startCommand||c.command)}</pre></div>`)+
      block('服务访问方式',grid(['名称','容器端口','暴露端口','容器内完整地址','项目内服务调用地址','项目外服务调用地址','协议','服务类型','鉴权'],access))+
      block('环境变量',grid(['变量名','变量值'],env.map(a=>tr([value(a.envKey),mask(a.envKey,a.envValue)]))))+
      block('代码配置',grid(['代码/数据集存储路径','映射的容器内部目录','是否只读'],code.map(a=>tr([value(a.codePath),value(a.codeMount),a.codePerm==='只读'?'是':a.codePerm==='读写'?'否':'—']))))
  }
  function advancedInfo(c){
    const h=c.health||{},files=c.files||[],hosts=c.hostPath||[]
    const runtime=[['控制台类型',c.consoleType],['自动重启',c.autoRestart],['用户 UID',c.uid],['文件系统组',c.gid],
      ['停止超时',unit(c.stopTimeout,'秒')],['主机容器内目录',hosts.map(a=>a.hostConfig).join('、')||c.hostConfig],
      ['是否挂载时区',c.mountTimezone],['主机地址',hosts.map(a=>a.hostAddress).join('、')||c.hostAddress]]
    if(c.mountTimezone==='是')runtime.push(['主机时区',c.timezone])
    const groups=[['start','启动','startupCheck'],['ready','就绪','readinessCheck'],['alive','存活','livenessCheck']]
    const check=([key,,legacy])=>h[key]?(h[key+'Type']||'开启'):h[key]===false||c[legacy]==='关闭'?'无健康检查':c[legacy]
    const enabled=groups.filter(g=>check(g)&&check(g)!=='无健康检查')
    const probes=enabled.map(([key,name,legacy])=>{
      const p=h[key+'Policy']||{},type=h[key+'Type']||c[legacy]||''
      const target=h[key+'Param']
      const how=type.includes('命令')||type.includes('进程')?'容器命令':type.startsWith('HTTP')?'HTTP 请求':type.startsWith('TCP')?'TCP 端口':type
      const items=[['检查方式',how],[how==='容器命令'?'检查命令':'容器端口',target]]
      if(p.Path)items.push(['请求路径',p.Path])
      if(p.headers?.length)items.push(['请求头名称',p.headers.join('、')])
      for(const [field,label] of Object.entries({Delay:'运行多久后检查',Interval:'检查间隔',Timeout:'单次超时',Healthy:'连续成功',Unhealthy:'连续失败'})){
        if(present(p[field]))items.push([label,unit(p[field],['Healthy','Unhealthy'].includes(field)?'次':'秒')])
      }
      return `<h3>${name}检测</h3>`+facts(items)
    }).join('')
    const scale=[['自动扩缩容',c.autoscaling],...(c.metrics||[]).map((a,i)=>['指标阈值 '+(i+1),a.scaleMetric+' '+a.metricThreshold+'%'])]
    if(!c.metrics?.length&&!c.rules?.length)scale.push(['指标阈值 1',null])
    if(!c.rules?.length)scale.push(['实例数范围',[c.minInstances,c.maxInstances].filter(present).join(' – ')],['扩容观察期',unit(c.scaleUpWindow,'秒')],['缩容观察期',unit(c.scaleDownWindow,'秒')])
    const schedule=c.rules?.length?table(['优先级','重复周期','执行时间','目标实例数'],c.rules.map((a,i)=>
      tr([i+1,value([a.scheduleCycle,a.scheduleCycle==='每周'?a.scheduleWeek:a.scheduleCycle==='每月'?a.scheduleDay:''].filter(Boolean).join(' ')),value(a.scheduleTime),value(a.scheduleInstances)]))):''
    const update=[['更新方式',c.rollingUpdate==='开启'?'滚动更新':c.updateMethod],['滚动更新',c.rollingUpdate]]
    if(c.rollingUpdate==='开启')update.push(present(c.partition)?['分区值',c.partition]:['最大溢出实例数',c.maxSurge],['最大不可用实例数',c.maxUnavailable])
    return block('高级配置',facts(runtime))+
      block('配置文件',grid(['配置类型','配置名','容器映射文件','读写权限','配置内容'],files.map(a=>tr([value(a.configType),value(a.configName),value(a.configPath),a.configReadOnly==='是'?'只读':'读写',a.demoText?value(a.demoText):'••••••']))))+
      block('健康检查',facts(groups.map(g=>[g[1]+'状态检测',check(g)]))+probes)+
      block('自动扩缩容',facts(scale)+schedule)+block('滚动更新',facts(update))
  }
  function html(s,m,linked,shared){
    const c=s.config||{}
    const apps=role==='sys'?panel('已关联业务系统应用',table(['应用名称','创建人','应用状态','本应用授权','操作'],linked.map(a=>tr([
      `<a class="link" href="#/app-v3/${encodeURIComponent(a.id)}">${esc(a.name)}</a>`,value(a.createdBy),statusBadge(appView.displayStatus(a)),statusBadge(appView.status(a)==='已停用'||appView.blocked(a,s.id)?'已禁用':'已启用'),
      `<a class="link" href="${esc(usageView.href({detail:s.id,app:a.id,period:'今日'}))}">查看调用明细</a>`
    ])),'暂无关联应用')):''
    return `<div class="di-info">${basic(s,c,shared)}${resources(s,c)}${panel('基础服务配置',baseInfo(c,m,role==='vendor'&&shared))}${panel('高级服务配置',advancedInfo(c))}${apps}</div>`
  }
  // 版本只记录部署参数。限流、内容安全和预览配置始终沿用当前设置。
  function snapshot(s){
    const {rateType,rateValue,rateLimit,contentSafety,businessType,previewExp,...config}=s.config||{}
    return {no:version(s),time:s.versionTime||s.created,config:clone(config),instances:s.instances,model:s.model,rg:s.rg}
  }
  function beforeEdit(s){
    if(s.config?.rollingUpdate!=='开启')return
    s.versions=[snapshot(s),...(s.versions||[])].slice(0,999)
    s.serviceVersion=Number(version(s))+1
    s.versionTime=new Date().toLocaleString('sv-SE')
  }
  function versions(s,modal){
    const area=modal.querySelector('.si-dialog'),rows=[snapshot(s),...(s.versions||[])]
    let desc=true
    function draw(){
      area.innerHTML='<p>仅展示近1000条变更记录</p>'+table(['服务版本',action('order','创建时间 '+(desc?'↓':'↑')),'操作'],
        (desc?rows:[...rows].reverse()).map(v=>tr(['V'+value(v.no)+(v===rows[0]?'　当前生效':''),
          value(v.time),action('rollback','回滚到此版本',`data-no="${value(v.no)}" ${v===rows[0]||!owner(s)||s.config?.rollingUpdate!=='开启'?'disabled':''}`)])))
    }
    area.onclick=e=>{
      const b=e.target.closest('[data-si]')
      if(!b)return
      if(b.dataset.si==='order'){desc=!desc;draw();return}
      if(b.dataset.si==='cancel'){draw();return}
      const target=rows.find(v=>String(v.no)===b.dataset.no)
      if(!target||target===rows[0]||!owner(s)||s.config?.rollingUpdate!=='开启')return
      if(b.dataset.si==='rollback'){
        area.innerHTML=`<p>确认将服务配置回滚到 V${value(target.no)}？</p><div class="toolbar-end">${action('cancel','取消','','btn')}${action('confirm','确定',`data-no="${value(target.no)}"`,'btn primary')}</div>`
        return
      }
      if(b.dataset.si!=='confirm')return
      beforeEdit(s)
      const {rateType,rateValue,rateLimit,contentSafety,businessType,previewExp}=s.config
      s.config={...clone(target.config),rateType,rateValue,rateLimit,contentSafety,businessType,previewExp}
      Object.assign(s,{instances:target.instances,model:target.model,rg:target.rg})
      deployView.record(s,'回滚到 V'+target.no)
      saveDB()
      closeModal()
      render()
    }
    draw()
  }
  function mount(s,root,signal){
    const box=root.querySelector('.si-instances')
    let page=0,size=10
    const draw=()=>{
      page=Math.max(0,Math.min(page,Math.ceil(deployView.instances(s).length/size)-1))
      box.innerHTML=instanceTable(s,page,size)
    }
    draw()
    box.onchange=e=>{if(e.target.matches('.si-pages select')){size=Number(e.target.value);page=0;draw()}}
    root.addEventListener('click',e=>{
      const b=e.target.closest('[data-si]')
      if(!b)return
      const {si,index}=b.dataset
      if(['prev','next','refresh'].includes(si)){
        page+=si==='prev'?-1:si==='next'?1:0
        draw()
        return
      }
      const list=deployView.instances(s),item=list[index]
      if(si!=='versions'&&!item)return
      if(['delete','shell'].includes(si)&&!owner(s))return
      const title={versions:'服务版本记录',delete:'删除实例',shell:'进入容器',events:'实例事件',logs:'实例日志'}[si]
      if(!title)return
      openModal(title,'<div class="si-dialog"></div>')
      const modal=document.querySelector('#modalRoot .modal'),area=modal.querySelector('.si-dialog')
      const life=new AbortController()
      const observer=new MutationObserver(()=>{
        if(!modal.isConnected){life.abort();observer.disconnect()}
      })
      observer.observe(document.querySelector('#modalRoot'),{childList:true})
      signal.addEventListener('abort',()=>{if(modal.isConnected)closeModal()},{once:true,signal:life.signal})
      if(si==='versions')versions(s,modal)
      if(si==='delete'){
        area.innerHTML=`<p>删除实例「${value(item.name)}」后，服务将自动补建一个实例。</p>
          <div class="toolbar-end"><button class="btn" data-action="close-modal">取消</button><button class="btn danger" data-confirm>删除</button></div>`
        area.querySelector('[data-confirm]').onclick=()=>{
          if(!owner(s)||deployView.instances(s)[index]?.name!==item.name)return
          const name='instance-'+Date.now().toString(36)
          const created=new Date().toLocaleString('sv-SE')
          list[index]={name,status:'运行中',created,demo:true,restartCount:0,events:[{time:created,type:'Normal',reason:'Created',message:'替换实例 '+item.name}]}
          s.instanceList=list
          deployView.record(s,'删除实例 '+item.name+'，补建 '+name)
          saveDB()
          closeModal()
          draw()
        }
      }
      if(si==='events'){
        area.innerHTML=`<div class="si-bar"><b>${value(item.name)}</b><button class="btn small">刷新</button></div><div class="si-events"></div>`
        function refresh(){
          const events=deployView.instances(s).find(i=>i.name===item.name)?.events||[]
          const rows=events.filter(r=>!(Date.parse(r.time)<Date.now()-7*86400000)).map(r=>tr([r.time,r.type,r.reason,r.message].map(value)))
          area.querySelector('.si-events').innerHTML=grid(['更新时间','类型','事件原因','事件信息'],rows)
        }
        area.querySelector('button').onclick=refresh
        refresh()
        const timer=setInterval(refresh,10000)
        life.signal.addEventListener('abort',()=>clearInterval(timer))
      }
      if(si==='logs'||si==='shell'){
        const shell=si==='shell'
        area.innerHTML=`<div class="si-bar"><span></span><select class="select" aria-label="实例">${list.map((row,i)=>`<option value="${i}" ${row===item?'selected':''} ${shell&&row.status!=='运行中'?'disabled':''}>${value(row.name)}</option>`).join('')}</select>
          <button class="link" data-connect>重连</button><button class="link" data-full>全屏</button></div><pre class="si-console"></pre>`
        const select=area.querySelector('select'),output=area.querySelector('pre'),state=area.querySelector('span')
        function display(){
          const row=list[select.value]
          state.textContent=shell?'本地演示 · 未连接真实容器':'本地日志'
          output.textContent=shell?row.name+' $':(row.logs||[]).map(r=>[r.time,r.level,r.message].join(' ')).join('\n')||'暂无日志'
        }
        select.onchange=display
        area.querySelector('[data-connect]').onclick=()=>{
          state.textContent='重连中…'
          setTimeout(display,350)
        }
        area.querySelector('[data-full]').onclick=e=>{e.target.textContent=modal.classList.toggle('si-full')?'退出全屏':'全屏'}
        display()
      }
      deployView.focusDialog(modal,b)
    },{signal})
  }
  return {html,mount,beforeEdit}
})()
