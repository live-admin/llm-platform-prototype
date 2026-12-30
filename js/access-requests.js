// 申请单与实际授权分开保存。对外视图仅模拟一个已认证的接入方。
const simulatedAccessIdentity = {systemId:'SYS-AGENT',systemName:'智能体平台',userId:'U-DEMO',name:'示例用户',unit:'示例单位',department:'业务部'}
const accessRequestsPage = (() => {
  const root = 'access-requests'
  const identity = simulatedAccessIdentity
  const states = ['全部','待处理','处理中','退回补充','已拒绝','已办结']
  const filters = {admin:{tab:'全部',q:''}, external:{tab:'全部',q:''}}
  const rows = () => db.externalRequests || []
  const ownRequest = r => r.systemId === identity.systemId && r.userId === identity.userId
  const stamp = () => new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'})
  const grantLink = '<a class="btn" href="#/external-grants">查询授权</a>'
  const link = (label, path, cls='btn') => `<a class="${cls}" href="#/${root}${path?'/'+esc(path):''}">${label}</a>`
  const modelText = s => [s.modelName,s.version,s.serviceLabel].filter(Boolean).join(' · ')
  const info = value => `<small class="ar-info">${esc(value)}</small>`
  const get = key => rows().find(r => r.requestId === key)
  const mode = external => external ? 'external' : 'admin'
  const returnButton = external => link(external?'返回我的申请':'返回申请单',external?'external':'')
  const button = (label,act,cls='btn') => `<button type="button" class="${cls}" data-ar-act="${act}">${label}</button>`

  function filtered(external) {
    const {tab,q}=filters[mode(external)]
    return rows().filter(r => (!external || ownRequest(r)) && (tab==='全部'||r.status===tab)
      && [r.requestId,r.applicationName,r.systemName,r.name,...r.services.map(modelText)]
        .some(v=>v.toLowerCase().includes(q.trim().toLowerCase())))
  }
  function requestRows(external, list) {
    const records = list.map(r=>{
      const path = (external?'progress-':'') + r.requestId
      return tr([
        link(esc(r.applicationName),path,'dp-name') + info(r.requestId),
        esc(r.systemName)+info(r.name+' · '+r.department),
        esc(r.services[0].modelName)+info(r.services.length>1?'共 '+r.services.length+' 个服务':r.services[0].version),
        statusBadge(r.status),esc(r.updatedAt),
        link(external?'查进度':role==='sys'&&['待处理','处理中'].includes(r.status)?'办理':'详情',path,'link')
      ])
    })
    const empty = filters[mode(external)].q || filters[mode(external)].tab!=='全部'
      ? '未找到匹配的申请单。'+button('清空筛选','clear','link')
      : external?'暂无申请，请点击「新建申请」选择模型。':'暂无申请单，接入方提交的申请将在这里显示。'
    return table(['业务应用 / 申请单号','来源系统 / 申请人','申请模型','办理状态','更新时间','操作'],records,empty)
  }
  function listPage(external) {
    const filter=filters[mode(external)], list=filtered(external)
    const title=external?'我的申请':'模型申请单'
    const sub=external?'接入方模拟 · '+identity.systemName+' · '+identity.name
      :role==='sys'?'核对外部系统的申请。请在「应用接入」单独办理授权，再回到原单反馈结果。':'可按申请单号核对原始需求。授权复核请前往「审核管理」。'
    const actions=external?link('返回管理端','')+grantLink+link('＋ 新建申请','new','btn primary'):role==='sys'?link('模拟接入方','external','btn soft'):''
    return head(title,sub,actions)+`<section class="wb-listcard" data-ar-view="${mode(external)}">
      ${wbTabs(states,filter.tab,'access-requests')}
      <div class="wb-listbar"><label class="wb-find"><input type="search" data-ar-search aria-label="搜索申请单" placeholder="搜索单号、应用、来源、申请人或模型" value="${esc(filter.q)}"></label>
      <span class="readonly" data-ar-total>共 ${list.length} 条</span></div>
      <div data-ar-rows>${requestRows(external,list)}</div></section>`
  }
  function field(name,label,control,required=true,full=false) {
    return `<div class="field${full?' full':''}"><label for="ar-${name}">${label}${required?' <b class="ar-required">*</b>':'（选填）'}</label>${control}
      <small class="ar-error" role="alert" id="ar-${name}-error"></small></div>`
  }
  const props = name => `id="ar-${name}" name="${name}" aria-describedby="ar-${name}-error"`
  function groupError(name) {
    return `<div class="ar-error" role="alert" tabindex="-1" id="ar-${name}-error"></div>`
  }
  function invalid(form,key,message) {
    const error=form.querySelector('#ar-'+key+'-error')
    error.textContent=message
    const control=form.querySelector('#ar-'+key) || error
    control.setAttribute('aria-invalid','true')
    control.focus({preventScroll:true})
    control.scrollIntoView({block:'center'})
  }
  function choices(services, selected, feedback=false) {
    const controls=services.map(s=>{
      const available=feedback||s.canApply
      const label=modelText(s)
      const box=`<input type="checkbox" name="serviceIds" aria-label="${esc(label)}" value="${esc(s.serviceId)}"
        ${available?'':'disabled'} ${available&&selected.includes(s.serviceId)?'checked':''}>`
      const cells=[`<label class="ar-choice">${box}<span>${esc(label)}${info(s.serviceId)}</span></label>`,esc(s.environment||'—')]
      if(!feedback) cells.push(statusBadge(s.serviceStatus),esc(available?s.applicationNote||'—':s.unavailableReason||'暂不可申请'))
      return tr(cells)
    })
    return table(feedback?['实际开通的模型服务','环境']:['模型服务（可多选）','环境','服务状态','申请说明'],controls,
      '暂无可见模型，请联系管理员。模拟演示可在「外部模型目录」开启对外可见。')+groupError('serviceIds')
  }
  function requestForm(previous,preferred) {
    const catalog=externalCatalogItems()
    const selected=previous?previous.services.map(s=>s.serviceId):[preferred]
    const removed=previous?.services.filter(s=>!catalog.some(c=>c.canApply&&c.serviceId===s.serviceId))||[]
    const modelNotice=removed.length?`<p class="ar-notice">以下服务已不可申请，请重新选择。 ${esc(removed.map(modelText).join('、'))}</p>`:''
    const input=(name,extra)=>`<input class="input" ${props(name)} value="${esc(previous?.[name]??'')}" ${extra}>`
    const formFields=`<div class="form-grid">
      ${field('applicationName','业务应用名称',input('applicationName','maxlength="30" placeholder="如 合同审查助手"'))}
      ${field('existingAppId','已有应用编号',input('existingAppId','maxlength="64" placeholder="首次申请请留空"'),false)}
      ${field('expiresOn','申请有效期至',input('expiresOn',`type="date" min="${stamp().slice(0,10)}"`))}
      ${field('estimatedDailyCalls','预计日调用量（次）',input('estimatedDailyCalls','inputmode="numeric" placeholder="请输入正整数"'),false)}
      ${field('ipWhitelist','出口 IP 白名单',`<textarea class="textarea" ${props('ipWhitelist')} placeholder="填写调用服务器出口 IP 或网段，每行一个&#10;如 192.0.2.8 或 192.0.2.0/24">${esc(previous?.ipWhitelist.join('\n')||'')}</textarea>`)}
      ${field('purpose','用途',`<textarea class="textarea" ${props('purpose')} maxlength="500" placeholder="说明使用场景，不要填写密钥或 AppCode">${esc(previous?.purpose||'')}</textarea>`)}
    </div>`
    const title=previous?'补充申请':'新建申请'
    const back=previous?'progress-'+previous.requestId:'external'
    return head(title,`接入方模拟 · ${identity.systemName} · ${identity.unit} / ${identity.department} / ${identity.name}`,returnButton(true))+
      `<form data-ar-form="apply" data-id="${esc(previous?.requestId||'')}" novalidate>
        ${previous?`<p class="ar-notice">退回原因　${esc(previous.message)}</p>`:''}
        ${panel('选择模型服务 <b class="ar-required">*</b>',modelNotice+choices(catalog,selected),'<span class="ar-info">同一申请请选择相同环境，环境随所选服务提交。</span>')}
        ${panel('申请信息',formFields)}
        <div class="toolbar-end">${link('取消',back)}<button class="btn primary" type="submit" ${catalog.some(s=>s.canApply)?'':'disabled'}>${previous?'重新提交':'提交申请'}</button></div>
      </form>`
  }
  function validIp(value) {
    const [ip,mask,...extra]=value.split('/')
    const ipv6=ip.includes(':')
    if(extra.length || (mask!==undefined && (!/^[1-9]\d{0,2}$/.test(mask)||Number(mask)>(ipv6?128:32))))return false
    if(!ipv6)return ip.split('.').length===4 && ip.split('.').every(n=>/^(0|[1-9]\d{0,2})$/.test(n)&&Number(n)<=255)
    try{return /^[\da-f:.]+$/i.test(ip)&&!!new URL('http://['+ip+']/').hostname}catch{return false}
  }

  function record(r,status,action,message='',external=false) {
    r.status=status
    r.updatedAt=stamp()
    r.message=message
    r.history.unshift({at:r.updatedAt,actor:external?r.name:'系统管理员',action,message})
    if(!external)addLog(action,r.requestId)
    db.externalRequests=[r,...rows().filter(item=>item.requestId!==r.requestId)]
    saveDB()
  }
  function submitRequest(form,previous) {
    if(previous && (!ownRequest(previous)||previous.status!=='退回补充'))return
    const data=new FormData(form)
    const ids=data.getAll('serviceIds')
    const catalog=externalCatalogItems()
    const services=ids.map(id=>catalog.find(s=>s.serviceId===id&&s.canApply))
    if(!ids.length)return invalid(form,'serviceIds','请至少选择一个可申请的模型服务')
    if(services.some(s=>!s))return invalid(form,'serviceIds','服务已不可申请，请重新选择')
    const environment=services[0].environment
    if(services.some(s=>s.environment!==environment))return invalid(form,'serviceIds','不同环境请分别提交申请')
    const value=key=>String(data.get(key)||'').trim()
    const applicationName=value('applicationName'),existingAppId=value('existingAppId'),expiresOn=value('expiresOn')
    const estimate=value('estimatedDailyCalls'),purpose=value('purpose')
    if(!applicationName)return invalid(form,'applicationName','请输入业务应用名称')
    if(!/^[A-Za-z0-9_\u4e00-\u9fff -]{1,30}$/.test(applicationName))return invalid(form,'applicationName','限 30 个字符，支持中英文、数字、空格、下划线和中划线')
    if(existingAppId&&!/^[\w.-]{1,64}$/.test(existingAppId))return invalid(form,'existingAppId','请核对应用编号，仅支持字母、数字、下划线、中划线或点')
    if(!expiresOn||expiresOn<stamp().slice(0,10))return invalid(form,'expiresOn','请选择今天或以后的日期')
    if(estimate&&(!/^[1-9]\d*$/.test(estimate)||!Number.isSafeInteger(Number(estimate))))return invalid(form,'estimatedDailyCalls','请输入正整数，或留空')
    const ipWhitelist=value('ipWhitelist').split(/\r?\n/).map(v=>v.trim()).filter(Boolean)
    if(!ipWhitelist.length)return invalid(form,'ipWhitelist','请填写调用服务器的出口 IP 或网段')
    if(new Set(ipWhitelist).size>100)return invalid(form,'ipWhitelist','最多填写 100 个不同的出口 IP 或网段')
    const bad=ipWhitelist.find(v=>!validIp(v))
    if(bad)return invalid(form,'ipWhitelist',bad.endsWith('/0')?'不能放开全部来源，请缩小网段范围':'请检查 IP 或网段格式，每行填写一项')
    if(!purpose)return invalid(form,'purpose','请说明申请用途')
    const request={...previous,...identity,requestId:previous?.requestId||'REQ-'+Date.now().toString(36).toUpperCase(),
      createdAt:previous?.createdAt||stamp(),history:previous?.history||[],applicationName,existingAppId,expiresOn,environment,
      estimatedDailyCalls:estimate?Number(estimate):null,purpose,ipWhitelist:[...new Set(ipWhitelist)],
      services:services.map(({serviceId,modelId,modelName,version,serviceLabel,environment})=>({serviceId,modelId,modelName,version,serviceLabel,environment}))}
    record(request,'待处理',previous?'补充后重新提交':'提交申请','',true)
    filters.external={tab:'全部',q:''}
    go(root+'/progress-'+request.requestId)
    toast('已提交，等待系统管理员处理')
  }
  const decisions={return:'退回补充',reject:'拒绝',close:'反馈办结'}
  function allowed(r,act) {
    return role==='sys' && (r.status==='待处理'?['return','reject','accept']:r.status==='处理中'?['return','reject','close']:[]).includes(act)
  }
  function feedback(r,act) {
    const close=act==='close'
    const fields=close?field('appId','实际应用编号',`<input class="input" ${props('appId')} maxlength="64" placeholder="请输入已生效的应用编号，不填 AppCode" value="${esc(r.existingAppId)}">`)+
      choices(r.services,[],true):''
    const message=close?'办理说明':act==='return'?'需要补充的内容':'拒绝原因'
    return panel(decisions[act],`<form data-ar-form="${act}" data-id="${esc(r.requestId)}" novalidate>
      ${fields}${field('message',message,`<textarea class="textarea" ${props('message')} maxlength="500" placeholder="${close?'部分开通时请说明原因。':''}申请人可见，请勿填写凭证"></textarea>`,!close)}
      ${close?`<label class="ar-choice"><input type="checkbox" id="ar-verified" name="verified">已核实以上授权复核通过且已生效。办结仅反馈结果，不修改应用。</label>${groupError('verified')}`:''}
      <div class="toolbar-end">${button('取消','cancel')}<button type="submit" class="btn ${act==='reject'?'danger':'primary'}">${close?'确认办结':'确认'+decisions[act]}</button></div>
    </form>`)
  }
  function decide(form,r,act) {
    if(!allowed(r,act))return
    const data=new FormData(form),message=data.get('message').trim()
    if(act==='close'){
      const appId=data.get('appId').trim(),serviceIds=data.getAll('serviceIds')
      if(!/^[\w.-]{1,64}$/.test(appId))return invalid(form,'appId','请输入有效的应用编号')
      if(!serviceIds.length||serviceIds.some(id=>!r.services.some(s=>s.serviceId===id)))return invalid(form,'serviceIds','请勾选已实际开通的服务')
      if(serviceIds.length<r.services.length&&!message)return invalid(form,'message','请向申请人说明未全部开通的原因')
      if(!data.has('verified'))return invalid(form,'verified','请先核实实际权限，再确认办结')
      r.result={appId,serviceIds}
    }else if(!message)return invalid(form,'message',act==='return'?'请说明需要补充的内容':'请填写拒绝原因')
    const status={return:'退回补充',reject:'已拒绝',close:'已办结'}[act]
    record(r,status,status,message)
    render()
    window.scrollTo(0,0)
    toast('已反馈给申请方')
  }
  function detail(r,external) {
    const actions=external
      ? (r.status==='退回补充'?link('补充申请','supplement-'+r.requestId,'btn primary'):'')+(r.status==='已办结'?grantLink:'')+link('返回管理端','')
      : [['return','退回补充','btn'],['reject','拒绝','btn'],['accept','受理','btn primary'],['close','反馈办结','btn primary']]
          .filter(([key])=>allowed(r,key)).map(([key,label,cls])=>button(label,key,cls)).join('')
    const title=esc(r.applicationName)+' '+statusBadge(r.status)
    const heading=head(title,(external?'接入方模拟 · ':'')+esc(r.requestId)+' · '+esc(r.createdAt)+' 提交',returnButton(external)+actions)
    const prompt=external ? ({待处理:'申请已提交，等待系统管理员受理。',处理中:'申请办理中，请等待处理结果。',已办结:'以下是办结时的开通记录，当前调用权限请以实际授权为准。'})[r.status]
      : role==='sys'&&r.status==='处理中'?'请在「应用接入」手动办理并提交复核。确认权限生效后，再回来反馈办结。':''
    const notice=[prompt,r.message].filter(Boolean).map(x=>`<p class="ar-notice">${esc(x)}</p>`).join('')
    const result=r.result?panel('办结结果',detailGrid([['实际应用编号',r.result.appId],
      ['实际开通的服务',r.services.filter(s=>r.result.serviceIds.includes(s.serviceId)).map(s=>modelText(s)+'（'+s.serviceId+'）').join('、')],['办结时间',r.updatedAt]])):''
    const applicant=detailGrid([['来源系统',r.systemName+'（'+r.systemId+'）'],['申请人',r.name+'（'+r.userId+'）'],['申请单位 / 部门',r.unit+' / '+r.department],
      ['已有应用编号',r.existingAppId||'未提供'],['使用环境',r.environment],['申请有效期至',r.expiresOn],
      ['出口 IP 白名单',r.ipWhitelist.join('\n')],['预计日调用量',r.estimatedDailyCalls?r.estimatedDailyCalls+' 次':'未填写'],['用途',r.purpose]])
    const models=table(['申请模型','版本','服务编号','用途标识'],r.services.map(s=>tr([s.modelName,s.version,s.serviceId,s.serviceLabel||'—'].map(esc))))
    const history=external?'':panel('办理记录',table(['时间','操作人','操作','说明'],r.history.map(h=>tr([h.at,h.actor,h.action,h.message||'—'].map(esc)))))
    return `<div data-ar-id="${esc(r.requestId)}">${heading}<div data-ar-feedback></div>${notice}${result}${panel('申请信息',applicant)}${panel('申请模型',models)}${history}</div>`
  }

  document.addEventListener('click',e=>{
    const target=e.target.closest('.ar-view [data-ar-act],.ar-view [data-wb-tab]')
    if(!target||currentRoute.page!==root)return
    const act=target.dataset.arAct
    const view=target.closest('[data-ar-view]')?.dataset.arView
    if(view){
      if(act==='clear')filters[view]={q:'',tab:'全部'}
      else if(target.dataset.wbTab===root)filters[view].tab=target.dataset.val
      render()
      return
    }
    const area=target.closest('[data-ar-id]')
    if(!area||role!=='sys')return
    const r=get(area.dataset.arId)
    if(!r||currentRoute.id!==r.requestId)return
    if(act==='cancel'){render();return}
    if(!allowed(r,act))return
    if(act==='accept'){
      record(r,'处理中','受理')
      render()
      toast('已受理，请前往应用接入人工办理')
    }else{
      const slot=area.querySelector('[data-ar-feedback]')
      slot.innerHTML=feedback(r,act)
      area.querySelectorAll('.page-head [data-ar-act]').forEach(b=>{b.disabled=true})
      slot.querySelector('input,textarea').focus()
    }
  })
  document.addEventListener('input',e=>{
    const form=e.target.closest('[data-ar-form]')
    if(form){
      const name=e.target.name
      if(name){
        form.querySelector('#ar-'+name+'-error')?.replaceChildren()
        form.querySelector('#ar-'+name+'-error')?.removeAttribute('aria-invalid')
        e.target.removeAttribute('aria-invalid')
        // 已补选全部服务时，办理说明恢复选填。
        if(name==='serviceIds' && form.dataset.arForm==='close' && !form.querySelector('[name=serviceIds]:not(:checked)')){
          form.querySelector('#ar-message-error').replaceChildren()
          form.querySelector('#ar-message').removeAttribute('aria-invalid')
        }
      }
      return
    }
    if(!e.target.matches('[data-ar-search]'))return
    const box=e.target.closest('[data-ar-view]'),key=box.dataset.arView
    filters[key].q=e.target.value
    const list=filtered(key==='external')
    box.querySelector('[data-ar-total]').textContent='共 '+list.length+' 条'
    box.querySelector('[data-ar-rows]').innerHTML=requestRows(key==='external',list)
  })
  document.addEventListener('submit',e=>{
    const form=e.target
    if(!form.matches('[data-ar-form]'))return
    e.preventDefault()
    if(role!=='sys'||currentRoute.page!==root||!form.isConnected)return
    form.querySelectorAll('.ar-error').forEach(el=>{el.textContent=''})
    form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'))
    const {id,arForm}=form.dataset,r=get(id)
    if(id&&!r)return
    if(arForm==='apply')submitRequest(form,r)
    else if(r&&currentRoute.id===id)decide(form,r,arForm)
  })
  function page() {
    if(!['sys','security'].includes(role))return notFoundPage()
    const id=currentRoute.id||''
    if(!id)return listPage(false)
    if(role==='sys'){
      if(id==='external')return listPage(true)
      if(id.split('?')[0]==='new')return requestForm(null,new URLSearchParams(id.split('?')[1]).get('serviceId'))
      const candidate=get(id.replace(/^(progress|supplement)-/,''))
      if(candidate&&ownRequest(candidate)){
        if(id.startsWith('progress-'))return detail(candidate,true)
        if(id.startsWith('supplement-')&&candidate.status==='退回补充')return requestForm(candidate)
      }
    }
    return get(id)?detail(get(id),false):head('申请单不可用','请返回列表核对单号或当前处理状态。',returnButton(false))
  }
  return () => `<div class="dp-view dp-v3 ar-view">${page()}</div>`
})()
