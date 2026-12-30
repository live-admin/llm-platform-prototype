// 对外目录只读取部署状态和已确认的公开资料，不读取应用和申请记录。
const externalCatalog=(()=>{
  let tab='全部服务',query=''
  const settings=s=>db.externalCatalog?.[s.id]?.modelId===s.model?db.externalCatalog[s.id]:{}
  const listed=s=>model(s.model)?.status==='已上架'
  const visible=s=>!!settings(s).visible&&listed(s)
  function reason(s){
    const m=model(s.model)
    if(!listed(s))return '模型未上架'
    if(!m.name||!m.version||!m.type)return '请补全模型名称、版本和分类'
    if(s.status!=='运行中')return '服务'+(s.status||'状态未知')
    if(!businessEndpoints(s).length)return '暂无业务调用路径'
    return ''
  }
  function item(s,c=settings(s)){
    const m=model(s.model),why=reason(s)
    const result={serviceId:s.id,modelId:m.id,modelName:m.name,version:m.version,category:m.type,
      environment:s.env||c.environment,serviceStatus:SERVICE_STATES.includes(s.status)?s.status:'未知',canApply:!why}
    if(why)result.unavailableReason=why
    for(const k of ['summary','applicationNote','parameterSize','serviceLabel'])if(c[k])result[k]=c[k]
    return result
  }
  const items=()=>db.deployments.filter(visible).map(s=>item(s))
  const flag=s=>visible(s)?'对外可见':'对外不可见'
  function serviceSetting(s,shared){
    if(shared||!['sys','vendor'].includes(role))return ''
    return `<div class="ec-line">外部模型目录 <strong>${flag(s)}</strong>${role==='sys'?editButton(s):''}</div>`
  }
  const editButton=s=>`<button type="button" class="link" data-ec-setting="${esc(s.id)}">展示设置</button>`
  function results(){
    const rows=db.deployments.filter(s=>{
      const m=model(s.model)
      return (tab==='全部服务'||tab===flag(s))&&[s.id,s.name,m?.name,m?.version,settings(s).serviceLabel].some(v=>v?.toLowerCase().includes(query.trim().toLowerCase()))
    })
    const small=v=>`<small>${esc(v||'—')}</small>`
    return {count:rows.length,html:table(['模型 / 版本','部署服务','服务状态','对外展示','申请说明','操作'],rows.map(s=>{
      const m=model(s.model),c=settings(s),why=reason(s)
      return tr([
        `<strong>${esc(m?.name||'模型已移除')}</strong>${small([m?.version,s.env||c.environment,c.serviceLabel].filter(Boolean).join(' · '))}`,
        `<a href="#/service-v3/${encodeURIComponent(s.id)}" class="link">${esc(s.name)}</a>${small(s.id)}`,
        statusBadge(s.status||'未知'),
        `<span class="badge ${visible(s)?'':'gray'}">${flag(s)}</span>${why?small(why):visible(s)?small('可申请'):''}`,
        esc(c.applicationNote||'—'),editButton(s)
      ])
    }),'没有匹配的服务，请更换筛选条件。')}
  }
  function previewRow(d){
    return `<article class="ec-preview"><div><strong>${esc(d.modelName)} · ${esc(d.version)}</strong><span class="badge ${d.canApply?'':'warn'}">${esc(d.canApply?'可申请':d.unavailableReason)}</span></div>
      <small>${[d.category,d.parameterSize,d.environment,d.serviceLabel,d.serviceId].filter(Boolean).map(esc).join(' · ')}</small>
      ${d.summary?`<p>${esc(d.summary)}</p>`:''}${d.applicationNote?`<p><b>申请说明</b>　${esc(d.applicationNote)}</p>`:''}</article>`
  }
  function page(){
    if(currentRoute.id==='preview'){
      const list=items()
      return head('目录预览','以下为接入系统可见的模型和服务。', '<a class="btn" href="#/external-catalog">返回目录管理</a>')+
        panel('对外可见 · '+list.length,list.map(d=>`<div class="ec-item">${previewRow(d)}${d.canApply?`<a class="link" href="#/access-requests/new?serviceId=${encodeURIComponent(d.serviceId)}">模拟申请</a>`:''}</div>`).join('')||'<div class="empty">当前没有对外可见的服务，请返回目录管理设置。</div>')
    }
    const r=results()
    return head('外部模型目录','按部署服务设置对外展示。隐藏服务会停止新申请，已授权的应用不受影响。','<a class="btn primary" href="#/external-catalog/preview">预览对外目录</a>')+
      `<div class="wb-listcard ec-list">${wbTabs(['全部服务','对外可见','对外不可见'],tab,'external-catalog')}
        <div class="wb-listbar"><label class="wb-find">⌕ <input type="search" id="ec-query" aria-label="搜索模型或服务" placeholder="搜索模型、服务名称或编号" value="${esc(query)}"></label><span class="readonly">共 ${r.count} 条</span></div>
        <div id="ec-table">${r.html}</div></div>`
  }
  function edit(s,trigger){
    const c=settings(s),m=model(s.model),why=reason(s)
    const value=(key,fallback='')=>esc(c[key]??fallback)
    const clean=v=>v&&v!=='—'?v:''
    const extra=visible(s)||!why
    openModal('展示设置',`<form id="ec-form">
      <div class="ec-source"><b>${esc(s.name)}</b>　${esc(s.id)}<small>${esc([m?.name,m?.version,m?.type,s.env].filter(Boolean).join(' · '))}</small></div>
      <div class="ec-line"><b>对外展示</b>
        <label><input name="visibility" type="radio" value="on" ${visible(s)?'checked':''} ${extra?'':'disabled'}> 对外可见</label>
        <label><input name="visibility" type="radio" value="off" ${!visible(s)?'checked':''}> 对外不可见</label></div>
      <div class="field-help" id="ec-hint"></div>
      <div id="ec-fields">
        <div class="form-grid">
        ${s.env?'':'<div class="field full"><label for="ec-env">环境</label><select id="ec-env" class="select" name="environment"><option>生产</option><option>测试</option></select></div>'}
        <div class="field"><label for="ec-label">对外用途</label><input name="serviceLabel" id="ec-label" class="input" maxlength="40" placeholder="同版本多条服务时用于区分" value="${value('serviceLabel')}"></div>
        <div class="field"><label for="ec-size">参数规模</label><input name="parameterSize" id="ec-size" class="input" maxlength="40" placeholder="未确认请留空" value="${value('parameterSize')}"></div>
        <div class="field full"><label for="ec-summary">模型简介</label><textarea name="summary" id="ec-summary" class="textarea" rows="2" maxlength="300" placeholder="简述模型适用的任务">${value('summary',String(clean(m?.desc)).slice(0,300))}</textarea></div>
        <div class="field full"><label for="ec-note">申请说明</label><textarea name="applicationNote" id="ec-note" class="textarea" rows="2" maxlength="300" placeholder="例如：面向法务部门，月底停止受理新申请">${value('applicationNote')}</textarea><div class="field-help">仅作提示，不自动限制部门或申请时间。请勿填写内部地址或凭证。</div></div>
        </div><div id="ec-preview"></div>
      </div>
      <div class="ec-error" role="alert"></div>
      <div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn primary" type="submit">保存</button></div>
    </form>`)
    const f=document.getElementById('ec-form')
    if(!s.env&&c.environment)f.elements.environment.value=c.environment
    const read=()=>Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]))
    function update(){
      const fields=read(),show=fields.visibility==='on'
      f.querySelector('#ec-hint').textContent=show?(why?why+'，暂停受理申请。':'所有已接入系统均可见，保存前请核对下方预览。'):(why?why+'。':'')+'不接收新申请，保留展示资料和已有授权。'
      f.querySelector('#ec-fields').hidden=!show
      f.querySelector('#ec-preview').innerHTML=show?previewRow(item(s,fields)):''
      f.querySelector('.ec-error').textContent=''
    }
    update()
    f.oninput=update
    f.onsubmit=e=>{
      e.preventDefault()
      if(role!=='sys'||service(s.id)!==s)return closeModal()
      const {visibility,...data}=read(),show=visibility==='on'
      const fail=msg=>{f.querySelector('.ec-error').textContent=msg}
      if(show&&!visible(s)&&reason(s))return fail(reason(s))
      const same=items().filter(d=>d.serviceId!==s.id&&d.modelId===s.model&&d.environment===(s.env||data.environment))
      if(show&&same.some(d=>!d.serviceLabel))return fail('请先为同版本服务 '+same.find(d=>!d.serviceLabel).serviceId+' 补充对外用途，再发布第二条服务。')
      if(show&&same.length&&(!data.serviceLabel||same.some(d=>d.serviceLabel===data.serviceLabel))){
        f.elements.serviceLabel.focus()
        return fail('该环境有同版本服务，请填写不同的对外用途。')
      }
      db.externalCatalog??={}
      db.externalCatalog[s.id]={...(show?data:c),modelId:s.model,visible:show}
      addLog('设置外部模型目录',s.id+' · '+flag(s))
      saveDB()
      closeModal()
      render()
      toast('已保存，'+flag(s))
    }
    deployView.focusDialog(f.closest('.modal'),trigger,()=>document.querySelector('[data-ec-setting="'+CSS.escape(s.id)+'"]')||document.querySelector('#ec-query')||trigger)
  }
  document.addEventListener('input',e=>{
    if(e.target.id!=='ec-query'||role!=='sys')return
    query=e.target.value
    const r=results()
    document.querySelector('#ec-table').innerHTML=r.html
    document.querySelector('.ec-list .readonly').textContent='共 '+r.count+' 条'
  })
  document.addEventListener('click',e=>{
    if(role!=='sys')return
    const t=e.target.closest('[data-wb-tab="external-catalog"]')
    if(t){tab=t.dataset.val;render();return}
    const b=e.target.closest('[data-ec-setting]'),s=b&&service(b.dataset.ecSetting)
    if(s)edit(s,b)
  })
  window.addEventListener('hashchange',()=>{if(document.getElementById('ec-form'))closeModal()})
  return {page,items,serviceSetting}
})()
function externalCatalogItems(){return externalCatalog.items()}

// 只取网关路径或集群外业务地址。内网及容器地址不用于接入方模拟。
function businessEndpoints(s){
  const paths=[s.endpoint,...deployView.accessRows(s.config||{}).map(a=>a.externalAddress)]
  return [...new Set(paths.map(v=>String(v||'').trim()).filter(v=>{
    if(/[?#\\\s]/.test(v))return false
    if(/^\/(?!\/)\S+/.test(v))return true
    try{
      const u=new URL(v)
      return u.protocol==='https:'&&!u.username&&!u.password&&!/^(localhost$|127\.|0\.0\.0\.0$|\[::1\]$)/i.test(u.hostname)
    }catch{return false}
  }))]
}

// 此视图只读应用现有授权，不以办理记录认定归属，也不向前端下发 AppCode。
function externalGrantsPage(){
  return head('查询授权','接入方模拟 · '+esc(simulatedAccessIdentity.systemName)+' · '+esc(simulatedAccessIdentity.systemId),'<a class="btn" href="#/access-requests/external">返回我的申请</a>')+
    panel('当前授权',`<form id="ec-grant" class="table-tools">
      <label for="ec-app">应用编号</label><input class="input" id="ec-app" name="appId" maxlength="64" placeholder="填写办结结果中的应用编号" required>
      <button class="btn primary">查询</button></form>
      <div id="ec-grant-result" aria-live="polite" class="field-help">仅可查询本系统的应用。查询结果反映当前授权，不改变申请单。</div>`)
}
document.addEventListener('submit',e=>{
  if(e.target.id!=='ec-grant')return
  e.preventDefault()
  if(role!=='sys'||currentRoute.page!=='external-grants')return
  const out=document.getElementById('ec-grant-result'),a=appById(e.target.elements.appId.value.trim())
  if(!a||a.systemId!==simulatedAccessIdentity.systemId){out.textContent='未找到可查询的应用，请核对应用编号或联系管理员。';return}
  const active=appView.status(a)==='已接入'
  const rows=appView.linked(a).map(s=>{
    const m=model(s.model)
    const disabled=appView.blocked(a,s.id)
    const endpoints=active&&!disabled&&s.status==='运行中'&&m?.status==='已上架'?businessEndpoints(s):[]
    const reason=disabled?'该应用对此服务的授权已禁用':!active?'应用未启用或已过期':m?.status!=='已上架'?'模型未上架':s.status!=='运行中'?'服务暂不可用':'暂无业务调用地址'
    return tr([esc(m?.name||'—'),esc(m?.version||'—'),esc(s.id),statusBadge(s.status),
      endpoints.length?endpoints.map(endpoint=>deployView.address({endpoint})).join(''):'当前不可调用，'+reason])
  })
  out.innerHTML=`<div class="ec-line"><strong>${esc(a.name)} · ${esc(a.id)}</strong>${statusBadge(appView.displayStatus(a))}<span>${a.expires?.startsWith('2099-12-31')?'不限期':'有效期至 '+esc(a.expires||'—')}</span></div>
      ${table(['模型','版本','服务编号','服务状态','调用地址或网关路径'],rows,'暂无已授权的服务。')}
      <p>网关路径需拼接接入网关地址。AppCode 由调用方后台单独领取，进度和授权查询均不返回凭证。</p>`
  out.onclick=deployView.copyAddress
})
document.addEventListener('input',e=>{
  if(e.target.id==='ec-app')document.getElementById('ec-grant-result').textContent=''
})
