// 两个环节共用申请号，各自保留办理记录，待办和已办沿用审核管理的数据源。
const serviceReviews=(()=>{
  const now=()=>new Date().toLocaleString('sv-SE')
  const requests=()=>db.adminRequests||[]
  const pending=id=>requests().find(r=>r.status==='待复核'&&r.payload?.serviceChange?.id===id)
  function changed(next){
    const ids=rows=>rows.filter(r=>r.payload?.serviceChange&&r.status==='待复核').map(r=>r.id)
    return JSON.stringify(ids(requests()))!==JSON.stringify(ids(next))
  }
  function control(s){
    if(s.status==='已停止'){
      const reason=serviceStartRestriction(s)
      return reason?{reason}:{label:'启动'}
    }
    return ['运行中','部分运行中','重试中','更新中'].includes(s.status)?{label:'停止'}:{}
  }
  function submit(s,button){
    if(!s||!can('deployments')||role!=='vendor'||s.owner!==db.unit)return toast('仅所属厂商可以申请启停服务')
    const {label:action,reason}=deployView.serviceControl(s)
    if(!action)return toast(reason||'当前状态无法重复申请启停')
    const change={id:s.id,model:s.model,owner:s.owner,action}
    const impact=action==='停止'?'停止后，关联应用将无法调用此服务。':'启动后，原有授权仍有效的应用可恢复调用。'
    appView.dialog(button,'申请'+action+'服务',`<p>确定申请${action}「${esc(s.name)}」吗？</p>
      <p>系统管理员和授权管理员依次同意后执行。${impact}</p>`,'提交申请',()=>{
      const current=service(change.id)
      if(!current||current.model!==change.model||current.owner!==change.owner||deployView.serviceControl(current).label!==action)
        return toast('服务状态或权限已变化，请重新核对。')
      const id='SVC-'+Date.now()
      db.adminRequests??=[]
      db.adminRequests.unshift({id,kind:'服务'+action,summary:action+'服务 · '+current.name,
        requester:current.owner,requestRole:'vendor',approver:'sys',created:now(),status:'待复核',
        payload:{serviceChange:change}})
      addLog('申请'+action+'服务',current.name+' · '+id)
      saveDB()
      closeModal()
      render()
      toast('已提交系统管理员审核')
    })
  }
  function review(r,decision,button){
    if(!['sys','security'].includes(role)||r.approver!==role)return toast('当前角色无权处理此申请')
    const change=r.payload.serviceChange
    const {id,action}=change
    const first=r.parentId&&requests().find(item=>item.id===r.parentId)
    const info=`<p>${esc(r.summary)}</p><p>${esc(change.owner)} · ${esc(id)} · ${esc(r.created)}</p>
      ${first?'<p>系统管理员意见　'+esc(first.reason)+'</p>':''}`
    if(decision==='view'){
      appView.dialog(button,'服务启停申请',info+(r.reason?`<p>${esc(r.reviewer)}　${esc(r.status)}　${esc(r.reason)}</p>`:''))
      return
    }
    const canReview=()=>pending(id)===r&&r.approver===role&&r.requestRole==='vendor'&&
      (role==='sys'?!r.parentId:first?.approver==='sys'&&first.status==='已复核通过'&&
        first.payload.serviceChange.id===id&&first.payload.serviceChange.action===action)
    if(!canReview()||!['approve','reject'].includes(decision))return toast('申请已处理或审核环节不匹配')
    const agree=decision==='approve',text=agree?'同意':'驳回'
    const modal=appView.dialog(button,text+'服务'+action+'申请',info+
      '<label class="field">审核意见 *<textarea class="textarea" rows="2" maxlength="200" required placeholder="请填写审核意见"></textarea></label>',text,()=>{
      const input=modal.querySelector('textarea'),reason=input.value.trim()
      if(!reason){input.focus();return toast('请填写审核意见')}
      if(!canReview())return toast('申请已处理或审核环节已变化')
      const s=service(id)
      if(agree&&(!s||s.owner!==change.owner||s.model!==change.model||control(s).label!==action))
        return toast('服务状态或启动条件已变化，无法执行。请驳回后重新申请。')
      const reviewedAt=now()
      Object.assign(r,{status:agree?'已复核通过':'已驳回',reason,reviewedAt,reviewer:roles[role]})
      addLog(text+'服务'+action+'申请',r.summary+' · '+r.id)
      let message='已驳回，服务状态不变'
      if(agree&&role==='sys'){
        db.adminRequests.unshift({id:r.id+'-auth',parentId:r.id,kind:r.kind,summary:r.summary,
          requester:r.requester,requestRole:'vendor',approver:'security',status:'待复核',created:reviewedAt,
          payload:r.payload})
        message='已提交授权管理员复核'
      }else if(agree){
        if(action==='停止')beginServiceChange(s,'停止中')
        else{
          s.status='启动中'
          finishStartupLater(id,!!s.pendingListing)
        }
        deployView.record(s,action+'服务')
        addLog(action+'服务',s.name)
        message='已同意，服务'+s.status
      }
      saveDB()
      closeModal()
      render()
      toast(message)
    })
    modal.dataset.requestId=r.id
    modal.querySelector('textarea').focus()
  }
  return {pending,changed,control,submit,review}
})()
