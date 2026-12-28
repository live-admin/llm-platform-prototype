const requiredModelDocs=[{title:'生成式人工智能服务备案证明',note:'备案证明材料',optional:true},{title:'境内深度合成服务算法备案证明',note:'涉及图像、语音或视频生成的模型建议上传',optional:true},{title:'模型评测报告',note:'第三方测试中心出具，含性能、安全、偏见与鲁棒性指标',optional:true},{title:'部门领导签字的《模型引入申请单》',note:'需部门领导签字',optional:true}];const attachmentUrls={},attachmentFiles={};
/* 演示模式：必填项仅做视觉提示（保留 *），不再拦截提交；缺失值自动补演示默认值 */
const DEMO_SOFT_REQUIRED=false;
function demoStamp(){return String(Date.now()).slice(-4)}
function demoText(v,fb){const t=String(v==null?'':v).trim();return t||fb}
function demoNum(v,fb,min,max){const n=Number(v);if(!Number.isFinite(n)||n<min)return fb;return Math.min(max,Math.round(n))}const modelWizardSteps=['基本信息','模型文件','镜像选择','材料上传'];const operationNames=['增量预训练','有监督微调','偏好对齐','模型蒸馏','模型压缩','模型评估','模型部署','模型预览'];
const CARD_TYPE_OPTIONS=['昇腾 910B-3','Atlas 300I DUO'];
const roles={vendor:'厂商普通用户',sys:'系统管理员',security:'授权管理员',audit:'安全审计员'};
const groups=[['工作台',[['dashboard','▦','首页'],['approvals','✓','审核管理']]],['模型管理',[['assets','◧','模型资源管理'],['models','◈','模型上架管理'],['deployments','⇧','部署服务']]],['应用与运营',[['apps','▣','应用接入'],['stats','▥','调用统计']]],['模型调优',[['datasets','▧','数据集管理'],['dev-env','⌘','开发环境'],['train-jobs','⚙','训练任务'],['incremental','↗','增量预训练'],['supervised','▤','有监督微调'],['preference','⇄','偏好对齐'],['distillation','◉','模型蒸馏'],['compression','▱','模型压缩'],['evaluation','▥','模型评估']]],['运营管理',[['vendors','▤','厂商与权限'],['resource-groups','⊞','资源组管理'],['physical-hosts','▦','算力资源管理'],['dicts','◫','字典管理'],['alerts','◔','告警管理'],['audit','◷','审计日志']]]];
const labels={'physical-hosts':'算力资源管理','dicts':'字典管理','eval-center':'模型评估检测','model-eval':'功能与安全评估','resource-groups':'资源组管理','resource-group':'资源组详情','rg-new':'新建资源组','alerts':'告警管理','alert':'告警事件详情','alert-rule':'查看告警规则','alert-rule-edit':'编辑告警规则','alert-rule-new':'新建告警规则',datasets:'数据集管理',lineage:'模型血缘',experience:'模型预览','exp-config':'模型预览','dev-env':'开发环境','train-jobs':'训练任务',incremental:'增量预训练',supervised:'有监督微调',preference:'偏好对齐',distillation:'模型蒸馏',compression:'模型压缩',evaluation:'模型评估',dashboard:'首页',models:'模型上架管理',model:'模型详情','model-config':'操作配置',upload:'新增模型',approvals:'审核管理','review-detail':'审批详情',tasks:'训练任务',task:'任务详情',deployments:'部署服务',service:'服务详情',deploy:'创建部署',apps:'应用接入',app:'应用详情','app-new':'新建应用',stats:'调用统计',vendors:'厂商与权限管理',assets:'模型资源管理',audit:'审计日志'};
const roleAvatars={vendor:'张',sys:'系',security:'授',audit:'审'};
const previewParam=new URLSearchParams(location.search).get('role'),previewUnit=previewParam&&previewParam.startsWith('vendor-')?({a:'A厂商',b:'B厂商',c:'C厂商'}[previewParam.split('-')[1]]||null):null,previewRole=previewParam&&previewParam.startsWith('vendor-')?'vendor':previewParam,allowedRoles=['vendor','sys','security','audit'];let role=(previewRole&&allowedRoles.includes(previewRole)?previewRole:localStorage.getItem('llm-demo-role'))||'vendor';if(!allowedRoles.includes(role))role='vendor';if(previewUnit)db.unit=previewUnit;if(previewRole&&allowedRoles.includes(previewRole))localStorage.setItem('llm-demo-role',role);let currentRoute=parseRoute();let filter='';let statsFilter={q:'',app:''};let toastTimer;
function notFoundPage(){return `${head('页面不存在','该链接可能已失效，或当前角色无权访问。')}<div class="callout">请从左侧导航重新进入，或返回<a href="#/dashboard">首页</a>。</div>`} function parseRoute(){const p=(location.hash.replace(/^#\/?/,'')||'dashboard').split('/');return {page:p[0],id:p[1]?decodeURIComponent(p[1]):null}}
function esc(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function own(items){return items.filter(x=>x.owner===db.unit)}function visibleUnitsFor(unit,scope){return [unit,...(db.dataShares||[]).filter(x=>x.to===unit&&x.scope===scope&&x.enabled).map(x=>x.from)]}function visibleUnits(scope){return visibleUnitsFor(db.unit,scope)}function canViewModel(m){if(!m)return false;if(role!=='vendor')return true;return m.owner===db.unit||(visibleUnitsFor(db.unit,'模型目录').includes(m.owner)&&m.status==='已上架')}function appLinkedServices(a){if(!a)return [];if(a.serviceScope==='all'&&a.status!=='已停用'){return db.deployments.filter(s=>s.status==='运行中')}return (a.services||[]).map(service).filter(Boolean)}function visibleItems(items,scope){return items.filter(x=>x.owner===db.unit||(visibleUnits(scope).includes(x.owner)&&(scope!=='模型目录'||x.status==='已上架')&&(scope!=='部署服务'||x.status==='运行中')))}function model(id){return db.models.find(x=>x.id===id)}function appById(id){return db.apps.find(x=>x.id===id)}function service(id){return db.deployments.find(x=>x.id===id)}function modelHasRunningDeployment(m){return !!m&&db.deployments.some(s=>s.model===m.id&&s.status==='运行中')}function bumpVersion(v){const m=String(v||'v1.0.0').match(/^v?(\d+)\.(\d+)\.(\d+)/);return m?`v${m[1]}.${m[2]}.${Number(m[3])+1}`:'v1.0.0'}function taskCapability(type){return {'微调':'finetune','有监督微调':'finetune','增量预训练':'pretrain','偏好对齐':'preference','模型蒸馏':'distill','压缩':'compress','评估':'evaluate'}[type]||'finetune'}function modelSupportsTask(m,type){return !!m&&!!m[taskCapability(type)]}function taskModelsFor(type){return own(db.models).filter(m=>['已上架','待部署','草稿'].includes(m.status)&&modelSupportsTask(m,type))}function taskModelOptions(type){return taskModelsFor(type).map(m=>`<option value="${m.id}">${esc(m.name)} ${m.version}</option>`).join('')}function finishTask(id){const t=db.tasks.find(x=>x.id===id);if(!t){toast('任务不存在');return}if(role!=='vendor'||t.owner!==db.unit){toast('此操作仅限任务所属厂商');return}if(t.status==='已完成'){toast('任务已完成');return}t.status='已完成';t.progress=100;t.finished=new Date().toLocaleString('zh-CN',{hour12:false});addLog('完成任务',`${t.name} ${t.id}`);saveDB();render();toast('任务已完成，可生成模型新版本')}function makeVersion(id){const t=db.tasks.find(x=>x.id===id);if(!t){toast('任务不存在');return}if(role!=='vendor'||t.owner!==db.unit){toast('此操作仅限任务所属厂商');return}if(t.status!=='已完成'){toast('任务完成后才能生成新版本');return}if(t.type==='评估'){toast('评估任务只输出评估报告，不生成模型版本');return}if(t.outputModel&&model(t.outputModel)){go('model/'+t.outputModel);return}const parent=model(t.model);if(!parent){toast('来源模型不存在');return}const version=bumpVersion(parent.version),newId='M-'+Date.now().toString().slice(-6);const copy=JSON.parse(JSON.stringify(parent));copy.id=newId;copy.version=version;copy.status='草稿';copy.owner=db.unit;copy.parent=parent.id;copy.source='模型调优';copy.created=new Date().toISOString().slice(0,10);copy.updated=copy.created;copy.listedAt='';copy.attachments=[];copy.flow=[];copy.leaderNote='';copy.leaderReviewedAt='';copy.intro=parent.intro||parent.desc||'';copy.desc=parent.desc||'';copy.file=parent.file||'demo-model.bin';copy.config=JSON.parse(JSON.stringify(parent.config||{}));db.models.unshift(copy);t.outputModel=newId;t.updated=copy.created;addLog('生成模型新版本',`${copy.name} ${version}`);saveDB();go('model/'+newId);toast(`已生成新版本 ${version}，请补充材料后提交上架`)}function statusBadge(s){let c=['已上架','运行中','已接入','已完成','已复核通过','互斥通过','无兼任','已授权','导入成功'].includes(s)?'':(['系统管理员审核中','授权审批中','授权管理员审核','下架审核中','导入中','运行中','待接入授权','待评估','待复核','已暂停','待授权复核','转出审核中'].includes(s)?'warn':['草稿','待部署','待系统管理员审核'].includes(s)?'info':['已退回','驳回','失败','已下架','已驳回','已停用'].includes(s)?'red':'gray');return `<span class="badge ${c}">${esc(s)}</span>`}
function toast(msg){const t=document.querySelector('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400)}
function addLog(action,target){db.logs=db.logs||[];db.logs.unshift({time:new Date().toLocaleString('zh-CN',{hour12:false}),actor:role==='vendor'?db.unit+'用户':roles[role]||'用户',actorRole:roles[role]||'用户',action,target,result:'已完成'});db.logs=db.logs.slice(0,500)}
function openModal(title,content){const root=document.querySelector('#modalRoot');if(!root)return;root.innerHTML=`<div class="modal-backdrop" data-modal-backdrop><section class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><h2>${esc(title)}</h2><button type="button" class="btn small" data-action="close-modal" aria-label="关闭">×</button></div><div class="modal-content">${content}</div></section></div>`;decorateHelp(root);root.onclick=e=>{if(e.target.matches('[data-modal-backdrop]')||e.target.closest('[data-action="close-modal"]')){e.preventDefault();e.stopPropagation();closeModal()}};root.onsubmit=e=>{if(e.target.id==='appServicesForm'){e.preventDefault();e.stopPropagation();handleAppServicesSubmit(e.target)}}}
function closeModal(){const root=document.querySelector('#modalRoot');if(root)root.innerHTML=''}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('#modalRoot')?.innerHTML)closeModal()})
function go(path){location.hash='#/'+path}
function can(id){if(role==='sys')return ['dashboard','approvals','review','review-detail','vendors','physical-hosts','dicts','eval-center','model-eval','resource-groups','resource-group','rg-new','alerts','alert','alert-rule','alert-rule-edit','alert-rule-new','audit','stats','models','model','model-config','experience','exp-config','deployments','service','apps','app','app-new','assets'].includes(id);if(role==='security')return ['dashboard','approvals','review','review-detail','physical-hosts'].includes(id);if(role==='audit')return ['dashboard','audit'].includes(id);const routes={'resource-group':'resource-groups',models:'models',model:'models','model-config':'models',lineage:'models',experience:'models','exp-config':'models',upload:'models',datasets:'datasets',tasks:'tasks',task:'tasks','task-new':'tasks','dev-env':'tasks','train-jobs':'tasks',incremental:'tasks',supervised:'tasks',preference:'tasks',distillation:'tasks',compression:'tasks',evaluation:'tasks',deployments:'deployments',service:'deployments',deploy:'deployments','deploy-new':'deployments',apps:'apps',app:'apps','app-new':'apps',stats:'stats'};const mapped=routes[id]||id;if(role==='vendor'&&['apps','stats'].includes(mapped))return false;const grants=(db.vendorRoles||[]).find(x=>x.vendor===db.unit&&x.role==='厂商普通用户')?.menus||['models','datasets','tasks','deployments','assets'];return ['dashboard',...grants].includes(mapped)||(mapped==='datasets'&&grants.includes('tasks'))}
function renderNav(){const navAlias={model:'models','model-config':'models',upload:'models',experience:'deployments','exp-config':'deployments',lineage:'models',review:'approvals','review-detail':'approvals',service:'deployments','deploy-new':'deployments',deploy:'deployments',task:'tasks','task-new':'tasks',app:'apps','app-new':'apps','resource-group':'resource-groups','rg-new':'resource-groups',alert:'alerts','alert-rule':'alerts','alert-rule-new':'alerts','alert-rule-edit':'alerts'};const navPage=navAlias[currentRoute.page]||currentRoute.page;const root=document.querySelector('#nav');root.innerHTML=groups.map(([g,items])=>{if(g==='模型调优'&&!db.ui?.showTuningMenus)return '';const links=items.filter(x=>can(x[0])&&x[0]!=='physical-hosts');if(!links.length)return '';return `<div class="nav-group"><div class="nav-label">${g}</div>${links.map(([id,icon,text])=>`<a href="#/${id}" class="nav-link ${(navPage===id||(id==='train-jobs'&&currentRoute.page==='tasks'))?'active':''}"><span class="nav-icon">${icon}</span><span class="nav-text">${id==='dashboard'?(role==='sys'?'系统管理首页':role==='security'?'授权管理首页':role==='audit'?'安全审计工作台':'首页'):text}</span>${id==='approvals'&&['sys','security'].includes(role)?(()=>{const n=db.models.filter(x=>x.status===(role==='sys'?'系统管理员审核中':'授权审批中')).length+(db.adminRequests||[]).filter(x=>x.approver===role&&x.status==='待复核'&&x.requestRole!==role).length;return n?`<span class="nav-count" title="待你处理的审批事项">${n}</span>`:''})():''}</a>`).join('')}</div>`}).join('');const toggle=document.querySelector('#tuningMenuToggle');if(toggle){toggle.textContent=db.ui?.showTuningMenus?'关闭模型调优菜单':'显示模型调优菜单';toggle.setAttribute('aria-pressed',String(!!db.ui?.showTuningMenus))}}
/* ===== 工作台布局组件（仅外观，数据来自 23:08 原型） ===== */
const wbSparkData=[[1,1,2,2,2,3,3,4,4,4,5,5],[1,3,2,5,4,4,6,5,7,6,7,8],[2,5,3,6,4,8,6,7,5,7,9,8],[3,4,6,4,7,6,4,6,5,8,7,9]];
const wbCurve=(v,w,ht,limit)=>{const step=w/(v.length-1),y=x=>(ht-x/limit*ht).toFixed(2);return 'M0 '+y(v[0])+v.slice(1).map((n,k)=>` C${(k+.42)*step} ${y(v[k])},${(k+.58)*step} ${y(n)},${(k+1)*step} ${y(n)}`).join('')};
const wbArea=(v,id,w,h,max)=>{const d=wbCurve(v,w,h,max);return `<defs><linearGradient id="wbg${id}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity=".012"/></linearGradient></defs><path d="${d} V${h} H0 Z" fill="url(#wbg${id})"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/>`};
function wbKpi(items){return `<div class="wb-kpis">${items.map(([label,val,suffix,icon,color,route,foot],i)=>`<button class="wb-kpi" data-action="route" data-route="${route}"><span class="wb-kpi-top"><span class="wb-tile ${color}">${icon}</span><span>${esc(label)}</span></span><span class="wb-kpi-val">${val} <small>${suffix}</small></span><small class="wb-kpi-foot">${esc(foot||'')}</small><svg class="wb-spark ${color}" viewBox="0 0 105 42" aria-hidden="true">${wbArea(wbSparkData[i%4],'k'+i,105,42,Math.max(...wbSparkData[i%4])+1)}</svg></button>`).join('')}</div>`}
function wbTrend(series,labels){
  const n=series.length,max=Math.max(1000,Math.ceil(Math.max(...series)/4/1000)*1000)*4,tick=max/4;
  const curve=wbCurve(series,640,190,max),prev=wbCurve(series.map((v,i)=>Math.round(v*(.72+.09*Math.sin(i*2.3)))),640,190,max);
  return `<div class="wb-chart"><div class="wb-legend"><span><i class="wb-lg-main"></i>调用次数</span><span><i class="wb-lg-prev"></i>上一周期</span></div><div class="wb-plot">${[4,3,2,1,0].map((v,i)=>`<div class="wb-gridline" style="top:${i*25}%"><small>${v?v*tick/1000+'k':'0'}</small></div>`).join('')}<svg width="100%" height="100%" viewBox="0 0 640 190" preserveAspectRatio="none" aria-hidden="true"><path d="${prev}" fill="none" stroke="#a6b8da" stroke-dasharray="5 5" stroke-width="1.8" vector-effect="non-scaling-stroke"/><defs><linearGradient id="wbtrend" x2="0" y2="1"><stop stop-color="#285bec" stop-opacity=".22"/><stop offset="1" stop-color="#285bec" stop-opacity=".01"/></linearGradient></defs><path d="${curve} V190 H0 Z" fill="url(#wbtrend)"/><path d="${curve}" fill="none" stroke="#285bec" stroke-width="2.4" vector-effect="non-scaling-stroke"/></svg><div class="wb-xlabels">${labels.map(x=>`<small>${x}</small>`).join('')}</div></div></div>`;
}
function wbRing(pct,used,total){return `<div class="wb-alloc"><div class="wb-ring" style="--ratio:${Math.min(100,pct)*3.6}deg"><b>${pct}%</b></div><div><b>${used} / ${total} 卡</b><small>已分配 / 总卡数</small></div></div>`}
function wbTabs(items,active,prefix){return `<div class="wb-tabs">${items.map(x=>`<button type="button" class="wb-tab ${x===active?'on':''}" data-wb-tab="${prefix}" data-val="${esc(x)}">${esc(x)}</button>`).join('')}</div>`}
function wbHead(title,extra){return `<div class="wb-head"><div><h1>${esc(title)}</h1></div><div class="wb-head-r"><small class="wb-updated">更新于 ${new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})}</small>${extra}</div></div>`}
function head(title,sub,action=''){return `<div class="page-head"><div><h1>${title}</h1><p>${sub||''}</p></div>${action?`<div class="page-head-actions">${action}</div>`:''}</div>`}
function btn(text,act,variant='primary',extra=''){return `<button class="btn ${variant}" data-action="${act}" ${extra}>${text}</button>`}
function table(headers,rows,empty='暂无数据'){return rows.length?`<div class="table-wrap"><table><thead><tr>${headers.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`:`<div class="empty">${empty}</div>`}
function tr(cells){return `<tr>${cells.map(c=>`<td>${c}</td>`).join('')}</tr>`}
function panel(title,content,extra=''){return `<div class="panel"><div class="panel-head"><h2>${title}</h2>${extra}</div>${content}</div>`}
function statsCards(items){return `<div class="stats">${items.map(([a,b,c])=>`<div class="stat"><div class="stat-label">${a}</div><div class="stat-value">${b}</div><div class="stat-foot">${c||''}</div></div>`).join('')}</div>`}
function chart(){return `<div class="chart">${[42,58,51,73,64,85,94].map((h,i)=>`<div class="bar-set"><i class="bar" style="height:${h}%"></i><i class="bar second" style="height:${h*.63}%"></i><span class="bar-label">${['周一','周二','周三','周四','周五','周六','周日'][i]}</span></div>`).join('')}</div><div class="chart-legend"><i class="legend-dot"></i>调用次数<i class="legend-dot second"></i>成功调用</div>`}

function securityPolicyPanel(){
  const policies=db.securityPolicies||[
    {name:'最小权限原则',desc:'新账号默认仅授予完成工作的必要菜单',on:true},
    {name:'管理角色互斥',desc:'系统 / 授权 / 安全审计员不得由同一账号兼任',on:true},
    {name:'高权限变更复核',desc:'高权限账号、跨厂商数据权限必须双人复核',on:true},
    {name:'登录失败锁定',desc:'连续失败 5 次后临时锁定并记录告警',on:true},
    {name:'定期权限复核',desc:'每季度复核高权限账号及跨厂商授权',on:false}
  ];
  db.securityPolicies=policies;
  const rows=policies.map((x,i)=>tr([x.name,x.desc,`<input type="checkbox" data-policy="${i}" ${x.on?'checked':''}> ${x.on?'启用':'停用'}`]));
  return panel('访问控制策略',`<div class="table-tools"><span class="readonly">策略变更后由授权管理员保存生效</span></div>${table(['策略','控制目的','状态'],rows)}<div class="toolbar-end"><button class="btn primary" data-security="save-policy">保存策略</button></div>`);
}
function myTodos(){
  const rows=[];
  if(role==='vendor'){
    for(const x of own(db.models).filter(x=>['草稿','已退回'].includes(x.status)))rows.push({id:x.id,type:'模型上架',title:x.name+' · '+x.version,state:x.status,source:x.owner||db.unit,kind:'model'});
    for(const x of own(db.tasks).filter(x=>['失败','待处理'].includes(x.status)))rows.push({id:x.id,type:'调优任务',title:x.name,state:x.status,source:x.created||'',kind:'task'});
  }
  // 审批待办统一由工作台「审核管理」入口承载，不再重复出现在「待我处理」

  if(role==='sys'||role==='security'){
    for(const r of (db.adminRequests||[]).filter(x=>x.approver===role&&x.status==='待复核'&&x.requestRole!==role))rows.push({id:r.id,type:r.kind,title:r.summary,state:r.status,source:(r.requester||'')+' · '+(r.created||''),kind:'triad'});
  }
  if(role==='audit'){
    for(const x of (db.alerts||[]).filter(x=>x.status==='待处理'))rows.push({id:x.id,type:'告警待抽查',title:x.event+' · '+x.target,state:x.status,source:(x.level||'')+' · '+(x.time||''),kind:'audit'});
  }
  return rows;
}
function todoPanel(){
  const rows=myTodos(),link={vendor:'models',sys:'audit',security:'approvals',audit:'audit'}[role]||'dashboard',label={vendor:'查看我的模型',sys:'查看审计记录',security:'查看全部审核',audit:'查看审计日志'}[role]||'查看';
  const ops=r=>{
    if(r.kind==='model'||r.kind==='task')return `<button class="link" data-action="${r.kind}" data-id="${r.id}">${r.kind==='model'?(r.state==='已退回'?'修改并提交':'继续处理'):'查看任务'}</button>`;
    if(r.kind==='triad')return `<button class="btn small primary" data-triad="approve" data-id="${r.id}">批准</button> <button class="btn small danger" data-triad="reject" data-id="${r.id}">拒绝</button>`;
    if(r.kind==='review')return `<button class="btn small primary" data-action="review" data-id="${r.id}">去审核</button>`;
    return `<a class="link" href="#/${link}">查看告警</a>`;
  };
  return panel('待我处理',`<div class="table-tools"><span class="readonly">${rows.length} 项待处理 · 审批操作自动写入审计日志</span>${label?`<a class="btn soft" href="#/${link}">${label}</a>`:''}</div>${table(['事项','类型','当前状态','来源 / 时间','操作'],rows.map(r=>tr([r.title,r.type,statusBadge(r.state),r.source,ops(r)])),'当前没有待你处理的事项。')}`);
}
/* 我已处理：与「待我处理」同源对应的已办结视图（同一数据源、取已处理状态） */
function myDone(){
  const rows=[];
  if(role==='vendor'){
    for(const x of own(db.models).filter(x=>!['草稿','已退回'].includes(x.status)))rows.push({id:x.id,type:'模型上架',title:x.name+' · '+x.version,state:x.status,source:x.owner||db.unit,kind:'model'});
    for(const x of own(db.tasks).filter(x=>x.status==='已完成'))rows.push({id:x.id,type:'调优任务',title:x.name,state:x.status,source:x.created||'',kind:'task'});
  }
  if(role==='sys'||role==='security'){
    for(const r of (db.adminRequests||[]).filter(x=>x.approver===role&&['已复核通过','已驳回','已撤回'].includes(x.status)))rows.push({id:r.id,type:r.kind,title:r.summary,state:r.status,source:(r.reviewer||'')+' · '+(r.reviewedAt||r.created||''),kind:'triad'});
  }
  if(role==='audit'){
    for(const x of (db.alerts||[]).filter(x=>x.status!=='待处理'))rows.push({id:x.id,type:'告警已处置',title:x.event+' · '+x.target,state:x.status,source:(x.level||'')+' · '+(x.time||''),kind:'audit'});
  }
  return rows;
}
function doneLink(){return {vendor:'models',sys:'approvals',security:'approvals',audit:'alerts'}[role]||'dashboard'}
function doneLabel(){return {vendor:'查看我的模型',sys:'查看全部审核',security:'查看全部审核',audit:'查看告警管理'}[role]||'查看'}
function donePanel(){
  const rows=myDone();
  const ops=r=>{
    if(r.kind==='model')return `<button class="link" data-action="model" data-id="${r.id}">查看</button>`;
    if(r.kind==='task')return `<button class="link" data-action="task" data-id="${r.id}">查看任务</button>`;
    if(r.kind==='triad')return `<span class="readonly">${r.state==='已撤回'?'申请人已撤回':'已办结'}</span>`;
    return `<a class="link" href="#/alert/${r.id}">查看告警</a>`;
  };
  return panel('我已处理',`<div class="table-tools"><span class="readonly">${rows.length} 项已处理 · 与「待我处理」同源对应</span><a class="btn soft" href="#/${doneLink()}">${doneLabel()}</a></div>${table(['事项','类型','处理结果','处理人 / 时间','操作'],rows.map(r=>tr([r.title,r.type,statusBadge(r.state),r.source,ops(r)])),'暂无已处理事项。')}`);
}
function wbTodoLink(t){
  if(t.kind==='model')return `data-action="model" data-id="${t.id}"`;
  if(t.kind==='task')return `data-action="task" data-id="${t.id}"`;
  if(t.kind==='triad')return `data-action="route" data-route="approvals"`;
  return `data-action="route" data-route="alerts"`;
}
function wbTodoRow(t,icoCls,ico){
  return `<div class="wb-todo"><span class="wb-todo-ico ${icoCls}">${ico}</span><div><b><a class="wb-todo-link" ${wbTodoLink(t)}>${esc(t.title||t.name||'—')}</a></b><small>${esc(t.type||'待办')} · ${esc(t.state||'')}</small></div><span class="wb-todo-date">${esc((t.reviewedAt||t.created||t.time||'').slice(5,10))}</span></div>`;
}
function wbTodoHint(){return role==='vendor'?'<div class="wb-todo-hint">上架审批由管理员在「审核管理」处理；厂商无需审批菜单，点事项进入模型详情，用「流程跟踪」查看审批进度与批复结果。</div>':''}
function wbDoneBox(limit){
  const rows=myDone();
  return panel('我已处理 <em>'+rows.length+'</em>',`<div class="wb-todos">${(rows.length?rows.slice(0,limit).map(t=>wbTodoRow(t,'teal','✓')).join(''):'<div class="empty">暂无已处理</div>')}${wbTodoHint()}</div>`,`<button class="link" data-action="route" data-route="${doneLink()}">查看全部 ›</button>`);
}
/* 工作台 · 审核管理入口：系统管理员与授权管理员一眼看到待审数量并直接进入 */
function reviewEntry(){
  if(!['sys','security'].includes(role))return '';
  const by=st=>db.models.filter(x=>x.status===st).length;
  const mine=by(role==='sys'?'系统管理员审核中':'授权审批中');
  const done=db.models.filter(x=>['待部署','已上架','已退回'].includes(x.status)).length;
  const cards=role==='sys'
    ?[['待系统管理员审核',by('系统管理员审核中'),'核验申请材料、模型资料与镜像部署规格',true],['待确认上架',by('授权审批中'),'系统管理员通过后由授权管理员确认上架',''],['已处理申请',done,'含审核通过与被退回','']]
    :[['待确认上架',by('授权审批中'),'确认上架授权范围与合规性',true],['待系统管理员审核',by('系统管理员审核中'),'系统管理员审核中',''],['已处理申请',done,'含审核通过与被退回','']];
  return `<section class="review-entry"><div class="re-head"><div class="re-title"><span class="re-icon">✓</span><div><h3>审核管理</h3><p>${mine?`你有 <b>${mine}</b> 项模型上架申请待审核，点击下方数字直接进入处理。`:'当前没有待你审核的申请，新申请提交后会在这里提醒。'}</p></div></div><a class="btn primary" href="#/approvals">进入审核管理 →</a></div><div class="re-cards">${cards.map(c=>`<a class="re-card ${c[3]?'is-mine':''}" href="#/approvals" title="${c[0]}：进入审核管理"><span class="re-num">${c[1]}</span><span class="re-body"><strong>${c[0]}</strong><small>${c[2]}</small></span></a>`).join('')}</div></section>`;
}
function sysDashboard(){
  const models=db.models||[],deps=db.deployments||[],pools=db.resourcePools||[],alerts=db.alerts||[],reqs=db.adminRequests||[],apps=db.apps||[];
  const listed=models.filter(m=>m.status==='已上架').length,running=deps.filter(d=>d.status==='运行中').length;
  const cardTotal=pools.reduce((n,p)=>n+(Number(p.cardTotal)||0),0),cardUsed=pools.reduce((n,p)=>n+(Number(p.cardUsed)||0),0);
  const sum=deps.reduce((n,d)=>n+(Number(d.requests)||0),0),calls=sum||128600;
  const kpi=wbKpi([
    ['已上架模型',listed,'个','▣','blue','models','共 '+models.length+' 个版本'],
    ['运行中服务',running,'个','▤','teal','deployments','共 '+deps.length+' 个服务'],
    ['今日调用量',calls.toLocaleString(),'次','∿','purple','stats','较昨日 +12.8%'],
    ['已分配算力卡',cardUsed,'张','▦','amber','resource-groups','共 '+cardTotal+' 张']
  ]);
  const range=window.wbRange||7;
  const series=Array.from({length:range},(_,i)=>Math.round(calls*([.48,.54,.47,.62,.76,.7,.57,.48,.62,.84,.74,.68,.71,.56,.64,.8,.72,.9,.94,.8,.71,.63,.68,.53,.72,.61,.94,.72,.8865,1].slice(-range))[i]));
  const labels=Array.from({length:range},(_,i)=>{const d=new Date(Date.now()-(range-1-i)*86400000);return (d.getMonth()+1)+'/'+d.getDate()});
  const trend=panel('调用趋势',wbTrend(series,labels),`<div class="wb-seg">${[7,30].map(r=>`<button type="button" class="${range===r?'on':''}" data-wb-range="${r}">近 ${r} 天</button>`).join('')}</div>`);
  const todos=myTodos();
  const todoBox=panel('待我处理 <em>'+todos.length+'</em>',`<div class="wb-todos">${(todos.length?todos.slice(0,4).map(t=>wbTodoRow(t,t.kind==='triad'?'amber':'blue',t.kind==='triad'?'▲':'▣')).join(''):'<div class="empty">暂无待办</div>')}</div>`,`<button class="link" data-action="route" data-route="approvals">查看全部 ›</button>`);
  const svcRows=deps.slice(0,5).map(d=>{const m=model(d.model);return `<tr><td><div class="flex"><span class="wb-tile blue sm">▣</span><div><a class="link" data-action="service" data-id="${d.id}">${esc(d.name)}</a><small>${esc(m?.name||'')} · ${esc(m?.version||'')}</small></div></div></td><td>${statusBadge(d.status)}</td><td>${(Number(d.requests)||0).toLocaleString()}</td><td>${d.latency?d.latency+' ms':'—'}</td><td><a class="link" data-action="service" data-id="${d.id}">›</a></td></tr>`});
  const svcBox=panel('服务运行概况',`<div class="wb-tbl"><table><thead><tr><th>推理服务</th><th>状态</th><th>今日调用</th><th>平均时延</th><th></th></tr></thead><tbody>${svcRows.join('')||'<tr><td colspan="5" class="empty">暂无服务</td></tr>'}</tbody></table></div>`,`<button class="link" data-action="route" data-route="deployments">查看全部 ›</button>`);
  const pct=cardTotal?Math.round(cardUsed/cardTotal*100):0;
  const poolsBox=panel('算力分配',`<div class="wb-pools">${wbRing(pct,cardUsed,cardTotal)}${pools.map(p=>`<div class="wb-pool"><div class="between"><span>${esc(p.name)}</span><b>${p.cardUsed||0} / ${p.cardTotal||0}</b></div><div class="wb-meter"><i style="width:${Math.min(100,Math.round((p.cardUsed||0)/(p.cardTotal||1)*100))}%"></i></div></div>`).join('')}</div>`,`<button class="ib" data-action="route" data-route="resource-groups" title="查看资源组">↗</button>`);
  const action=`<button class="btn" data-action="wb-refresh" title="刷新">↻</button>${btn('＋ 新建应用','app-new','primary')}`;
  return wbHead('工作台',action)+kpi+`<div class="wb-dash"><div>${trend}${svcBox}</div><div>${todoBox}${wbDoneBox(4)}${poolsBox}</div></div>`;
}
function dashboard(){
 if(role==='vendor'){
  const ms=own(db.models),deps=own(db.deployments),tasks=own(db.tasks),todos=myTodos();
  const listed=ms.filter(m=>m.status==='已上架').length,running=deps.filter(d=>d.status==='运行中').length;
  const pending=ms.filter(m=>['草稿','已退回'].includes(m.status)).length,runningTasks=tasks.filter(t=>t.status==='运行中').length;
  const kpi=wbKpi([
    ['已上架模型',listed,'个','▣','blue','models','共 '+ms.length+' 个版本'],
    ['运行中服务',running,'个','▤','teal','deployments','共 '+deps.length+' 个服务'],
    ['待处理模型',pending,'个','▧','purple','models','草稿、退回与部署'],
    ['调优任务',runningTasks,'个','▦','amber','tasks','本单位任务']
  ]);
  const nextStep={'草稿':'修改并提交','已退回':'补充材料','系统管理员审核中':'审核中','授权审批中':'授权复核','待部署':'部署','已上架':'详情'};
  const mRows=ms.slice(0,5).map(m=>`<tr><td><div class="flex"><span class="wb-tile ${m.name.startsWith('Q')?'purple':'blue'} sm">▣</span><div><a class="link" data-action="model" data-id="${m.id}">${esc(m.name)}</a><small>${esc(m.version||'')} · ${esc(m.id)}</small></div></div></td><td>${statusBadge(flowStatusLabel(m.status))}</td><td><a class="link" data-action="${m.status==='待部署'?'route-deploy-new':'model'}" data-id="${m.id}">${nextStep[m.status]||'详情'}</a></td></tr>`);
  const progress=panel('模型进度',`<div class="wb-tbl"><table><thead><tr><th>模型版本</th><th>流程状态</th><th>下一步</th></tr></thead><tbody>${mRows.join('')||'<tr><td colspan="3" class="empty">暂无模型</td></tr>'}</tbody></table></div>`,`<button class="link" data-action="route" data-route="models">查看全部 ›</button>`);
  const todoBox=panel('待我处理 <em>'+todos.length+'</em>',`<div class="wb-todos">${(todos.length?todos.slice(0,3).map(t=>wbTodoRow(t,'blue','▣')).join(''):'<div class="empty">所有待办已处理</div>')}${wbTodoHint()}<div class="wb-shortcuts"><h3>常用操作</h3><div>${btn('登记资源','route-assets','','')}${btn('调优任务','route-tasks','','')}${btn('推理部署','route-deploy-new','','')}</div></div></div>`,`<button class="link" data-action="route" data-route="models">查看全部 ›</button>`);
  const svcRows=deps.slice(0,5).map(d=>{const m=model(d.model);return `<tr><td><div class="flex"><span class="wb-tile amber sm">▣</span><div><a class="link" data-action="service" data-id="${d.id}">${esc(d.name)}</a><small>${esc(m?.name||'')} · ${esc(m?.version||'')}</small></div></div></td><td>${statusBadge(d.status)}</td><td>${d.status==='运行中'?(d.cardTotal||d.cards||'—'):0}</td><td>${d.latency?d.latency+' ms':'—'}</td><td><a class="link" data-action="service" data-id="${d.id}">›</a></td></tr>`});
  const svcBox=panel('服务运行概况',`<div class="wb-tbl"><table><thead><tr><th>推理服务</th><th>状态</th><th>占用卡数</th><th>平均时延</th><th></th></tr></thead><tbody>${svcRows.join('')||'<tr><td colspan="5" class="empty">暂无服务</td></tr>'}</tbody></table></div>`,`<button class="link" data-action="route" data-route="deployments">查看全部 ›</button>`);
  const action=`<button class="btn" data-action="wb-refresh" title="刷新">↻</button>${btn('＋ 新增模型','route-upload','primary')}`;
  return wbHead('工作台',action)+kpi+`<div class="wb-dash"><div>${progress}${svcBox}</div><div>${todoBox}${wbDoneBox(3)}</div></div>`;
 }
 if(role==='sys')return sysDashboard();
 if(role==='security')return `${head('授权管理首页','复核模型上架授权与高风险权限变更，保障授权合规。')}${statsCards([['待授权复核',(db.adminRequests||[]).filter(x=>x.approver==='security'&&x.status==='待复核'&&x.requestRole!=='security').length,'高风险变更'],['跨厂商授权',(db.dataShares||[]).filter(x=>x.enabled).length,'定期复核'],['角色冲突检查','通过','管理角色互斥']])}${todoPanel()}${donePanel()}`;
 return `${head('安全审计工作台','独立查看全系统操作、审批及权限变更记录。')}${todoPanel()}${donePanel()}`;
}

function flowCards(items,title='操作指引'){return `<details class="flow-section" open><summary><b>${esc(title)}</b><span class="flow-fold-tip">点击展开 / 收起</span></summary><div class="flow-cards">${items.map((x,i)=>`<div class="flow-card"><span class="flow-no">0${i+1}</span><b>${esc(x[0])}</b><p>${esc(x[1])}</p></div>`).join('')}</div></details>`}
function modelCanPreview(m){return !!m&&m.status==='已上架'}
function modelCard(m){const mayPreview=modelCanPreview(m),mayDeploy=role==='vendor'&&m.owner===db.unit&&['待部署','已上架'].includes(m.status)&&!modelHasRunningDeployment(m);return `<article class="model-card"><div class="model-card-top"><div class="model-card-icon">◈</div>${statusBadge(modelStatusForDisplay(m))}</div><h3>${esc(m.name)}</h3><p class="model-card-desc">${esc(m.desc||'暂无模型用途描述')}</p><div class="model-card-meta"><span>${esc(m.type)}</span><span>${esc(m.version)}</span></div><div class="model-card-meta"><span>厂商：${esc(m.owner)}</span><span>${esc(m.network||'模型网络待补充')}</span></div><div class="model-card-tags">${(m.tags||[]).slice(0,3).map(t=>`<span class="badge gray">${esc(t)}</span>`).join('')}${m.preview?'<span class="badge info">支持预览</span>':''}</div><div class="model-card-actions"><button class="btn soft" data-action="model" data-id="${m.id}">查看详情</button>${mayPreview?`<button class="btn primary" data-action="preview-model" data-id="${m.id}">预览</button>`:''}${mayDeploy?`<button class="btn primary" data-action="route-deploy-new" data-id="${m.id}">厂商部署</button>`:''}${m.status==='已退回'&&role==='vendor'?`<button class="btn" data-action="update-model-docs" data-id="${m.id}">补充附件并提交</button>`:''}${role==='sys'&&m.status==='已上架'?(modelDelistPending(m.id)?`<button class="btn soft" data-action="withdraw-delist" data-id="${m.id}">撤销下架</button>`:`<button class="btn danger" data-action="delist-model" data-id="${m.id}">下架</button>`):''}</div></article>`}
function renderModelCards(items){return items.length?`<div class="model-cards">${items.map(modelCard).join('')}</div>`:'<div class="empty">没有找到符合条件的模型。</div>'}
function listedModels(){return role==='vendor'?db.models.filter(canViewModel):db.models}
function versionNum(v){const m=String(v||'v1.0.0').match(/v?(\d+)\.(\d+)\.(\d+)/i);return m?[Number(m[1]),Number(m[2]),Number(m[3])]:[1,0,0]}
function nextModelVersion(v){const p=versionNum(v);return `v${p[0]}.${p[1]+1}.0`}
function familyVersions(m){const fid=m&&(m.familyId||m.id);return (db.models||[]).filter(x=>(x.familyId||x.id)===fid).sort((a,b)=>{const A=versionNum(a.version),B=versionNum(b.version);return B[0]-A[0]||B[1]-A[1]||B[2]-A[2]})}
function openVersionHistory(id){
  const m=model(id);if(!m)return;
  const list=familyVersions(m),canEdit=role==='vendor'&&m.owner===db.unit;
  const rows=list.map(v=>{const acts=`<button class="link" data-action="version-view" data-id="${v.id}">查看</button>${canEdit&&v.status==='已上架'&&!v.isCurrent?` <button class="link" data-action="version-current" data-id="${v.id}">设为当前</button>`:''}${canEdit?` <button class="link" data-action="version-create" data-id="${v.id}">创建新版本</button>`:''}`;return tr([`<b>${esc(v.version)}</b>${v.isCurrent?' <span class="badge info">当前版本</span>':''}`,statusBadge(v.status),esc(v.source||'—'),esc((v.evaluation||{}).status||'—'),esc(v.created||'—'),acts])});
  openModal(`版本历史 · ${esc(m.familyName||m.name)}`,`<div class="banner">同一模型族下各版本独立审核、评估和部署；部署服务固定绑定具体模型版本。${canEdit?'可基于任一版本创建新草稿。':''}</div>${table(['版本','状态','来源','评估状态','创建时间','操作'],rows,'暂无版本')}<div class="toolbar-end"><button class="btn" data-action="close-modal">关闭</button>${canEdit?`<button class="btn primary" data-action="version-create" data-id="${m.id}">＋ 创建新版本</button>`:''}</div>`);
}
function createModelVersion(baseId){
  const base=model(baseId);if(!base||role!=='vendor'||base.owner!==db.unit){toast('仅模型所属厂商可为该模型创建新版本');return}
  const id='M-'+Date.now().toString().slice(-6),now=new Date().toISOString().slice(0,10),v=JSON.parse(JSON.stringify(base));
  Object.assign(v,{id,familyId:base.familyId||base.id,familyName:base.familyName||base.name,version:nextModelVersion(base.version),parentVersionId:base.id,status:'草稿',listedAt:'',created:now,updated:now,preview:false,online:false,opsConfigured:false,attachments:[],evaluation:{status:'未开始',items:{},conclusion:'',opinion:'',evaluator:'',evaluatedAt:'',reportNo:''}});
  v.flow=[{step:'创建新版本草稿',actor:db.unit+'用户',time:new Date().toLocaleString('zh-CN',{hour12:false}),note:`基于 ${base.version} 创建新版本 ${v.version}`}];
  db.models.unshift(v);addLog('创建模型新版本',`${v.name} ${v.version}`);saveDB();closeModal();go('upload/'+id);toast(`已创建 ${v.version} 草稿，可继续编辑后提交审核`);
}
function modelTableRows(items){return table(['模型名称','模型分类','所属厂商','流程状态','模型导入状态','操作配置','更新时间','操作'],items.map(m=>{const ownModel=m.owner===db.unit,imp=modelImportStatus(m),deployable=imp==='导入成功';const actions=`<button class="link" data-action="model" data-id="${m.id}">详情</button>${role==='vendor'&&ownModel&&['待部署','已上架'].includes(m.status)?`<button class="link" data-action="model-config" data-id="${m.id}">配置</button>`:''}${role==='vendor'&&ownModel&&m.status==='待部署'&&deployable&&!modelHasRunningDeployment(m)?`<button class="link" data-action="route-deploy-new" data-id="${m.id}">部署</button>`:''}${role==='vendor'&&ownModel&&m.status==='已退回'?`<button class="link" data-action="update-model-docs" data-id="${m.id}">补充材料</button>`:''}${role==='vendor'&&ownModel&&['系统管理员审核中','授权审批中'].includes(m.status)?`<button class="link" data-action="withdraw-model" data-id="${m.id}">撤回</button>`:''}${role==='sys'&&m.status==='已上架'?(modelDelistPending(m.id)?`<button class="link" data-action="withdraw-delist" data-id="${m.id}">撤销下架</button>`:`<button class="link" data-action="delist-model" data-id="${m.id}">下架</button>`):''}`;const showCaps=m.status==='已上架'&&m.opsConfigured;const capabilities=showCaps?([m.pretrain?'增量预训练':'',m.finetune?'微调':'',m.preference?'偏好对齐':'',m.distill?'蒸馏':'',m.compress?'压缩':'',m.evaluate?'评估':''].filter(Boolean).join('、')||'—'):'';return tr([`<button class="link model-name-link" data-action="model" data-id="${m.id}">${esc(m.name)}</button>`,esc(m.type),esc(m.owner),statusBadge(flowStatusLabel(modelStatusForDisplay(m))),importStatusBadge(imp),esc(capabilities),esc(m.updated||'—'),actions||'—'])}))}
function modelsPage(){
 const tabs=role==='vendor'?['本单位','待部署','已上架','待修改','共享给我']:['全部版本','审核中','待部署','已上架','已下架'];
 const active=window.wbModelTab||tabs[0];
 const list=listedModels(),q=(filter||'').toLowerCase();
 const match=m=>(!q||`${m.name} ${m.type} ${m.owner}`.toLowerCase().includes(q))&&(
   active==='本单位'||active==='全部版本'?true:
   active==='待修改'?['草稿','已退回'].includes(m.status):
   active==='审核中'?['系统管理员审核中','授权审批中'].includes(m.status):
   active==='共享给我'?m.owner!==db.unit&&m.status==='已上架':
   m.status===active);
 const rows=list.filter(match);
 return `${head('模型上架管理','按列表查看本厂商模型及已上架的其他厂商模型。',role==='vendor'?btn('＋ 新增模型','route-upload'): '')}`
  +`<div class="wb-listcard">${wbTabs(tabs,active,'model')}<div class="wb-listbar"><label class="wb-find">⌕ <input id="searchModels" placeholder="搜索名称、类型或厂商" value="${esc(filter||'')}"></label><span class="readonly">共 ${rows.length} 条</span></div><div id="modelRows">${modelTableRows(rows)}</div></div>`;
}
function refreshModelCards(){const q=(document.querySelector('#searchModels')?.value||'').toLowerCase();filter=document.querySelector('#searchModels')?.value||'';const tabs=role==='vendor'?['本单位','待部署','已上架','待修改','共享给我']:['全部版本','审核中','待部署','已上架','已下架'];const active=window.wbModelTab||tabs[0];const list=listedModels();const match=m=>(!q||`${m.name} ${m.type} ${m.owner}`.toLowerCase().includes(q))&&(active==='本单位'||active==='全部版本'?true:active==='待修改'?['草稿','已退回'].includes(m.status):active==='审核中'?['系统管理员审核中','授权审批中'].includes(m.status):active==='共享给我'?m.owner!==db.unit&&m.status==='已上架':m.status===active);const rows=list.filter(match);const root=document.querySelector('#modelRows');if(root)root.innerHTML=modelTableRows(rows);const c=document.querySelector('.wb-listbar .readonly');if(c)c.textContent='共 '+rows.length+' 条';}
function operationCard(key,title,description,enabled=false){return `<label class="cap-card ${enabled?'is-on':''}" data-operation-card="${key}"><input type="checkbox" name="operation" value="${key}" ${enabled?'checked':''}><span class="cap-box" aria-hidden="true"></span><span class="cap-text"><strong>${title}</strong><small>${description}</small></span></label>`}
function imagePrerequisiteHint(){
  const imgs=visibleImages().filter(img=>imageFiles(img).length);
  return `<div class="callout callout-action"><b>第 3 步镜像选择前，请先准备镜像资源</b>模型部署运行需要匹配的镜像文件，请先在「模型资源管理 → 镜像资源」上传与模型架构一致的镜像（当前可用 ${imgs.length} 个）；没有可用镜像时模型仍可保存草稿，但无法完成第 3 步并提交上架。<button type="button" class="link" data-action="route-assets">去导入镜像</button></div>`
}
function imageFileStoragePath(img,f){
  if(!img||!f)return '';
  const files=db.files||[],getPath=sf=>{if(!sf)return '';const b=bucketById(sf.bucket);return (b?b.name+'/':'')+sf.name};
  if(f.storageFileId){const sf=files.find(x=>x.id===f.storageFileId);if(sf)return getPath(sf)}
  if(f.package){const sf=files.find(x=>x.id===f.package||x.name===f.package);if(sf)return getPath(sf)}
  const b=(db.buckets||[]).find(x=>x.owner===img.owner);
  return b?`${b.name}/推理镜像/${img.name}-${f.version}.tar.gz`:`${img.owner}/推理镜像/${img.name}-${f.version}.tar.gz`;
}
function syncModelImageVersions(imageId,selectedVersion){
  const img=visibleImages().find(x=>x.id===imageId),sel=document.querySelector('#modelImageVersion');
  if(!sel)return;
  const files=img?imageFiles(img):[];
  sel.innerHTML='<option value="">请选择镜像版本</option>'+files.map(f=>`<option value="${esc(f.version)}">${esc(f.version)} · ${esc(f.tag||'')}</option>`).join('');
  if(selectedVersion&&files.some(f=>f.version===selectedVersion))sel.value=selectedVersion;
}
function modelWeightFileOptions(){
  const ids=visibleBuckets().map(b=>b.id),re=/\.(safetensors|bin|pt|pth|ckpt|model|onnx|pb|tar\.gz|tgz|gz)$/i;
  return (db.files||[]).filter(f=>ids.includes(f.bucket)&&!String(f.name||'').endsWith('/')&&re.test(String(f.name||''))&&!/(^|\/)(推理镜像|训练镜像|镜像导出)\//.test(String(f.name||''))).map(f=>{const b=bucketById(f.bucket);return{id:f.id,bucket:f.bucket,name:f.name,path:(b?b.name+'/':'')+f.name,size:String(f.size||'—')}});
}
function modelWeightFileTree(){
  const opts=modelWeightFileOptions(),tree=new Map();
  opts.forEach(o=>{
    const b=bucketById(o.bucket),bn=b?b.name:'未命名存储桶';
    if(!tree.has(bn))tree.set(bn,{name:bn,dirs:new Map(),files:[]});
    let cur=tree.get(bn);
    const parts=String(o.name||'').split('/');
    const fname=parts.pop()||o.name;
    parts.forEach(seg=>{if(!cur.dirs.has(seg))cur.dirs.set(seg,{name:seg,dirs:new Map(),files:[]});cur=cur.dirs.get(seg)});
    cur.files.push({path:o.path,name:fname,size:o.size});
  });
  return [...tree.values()];
}
function wftCountFiles(node){let n=node.files.length;node.dirs.forEach(d=>n+=wftCountFiles(d));return n}
function wftNodeHtml(node,depth){
  const dirs=[...node.dirs.values()].sort((a,b)=>a.name.localeCompare(b.name));
  const files=[...node.files].sort((a,b)=>a.name.localeCompare(b.name));
  const isRoot=depth===0;
  const kids=dirs.map(d=>wftNodeHtml(d,depth+1)).concat(files.map(f=>`<div class="wft-item" data-wft-file="${esc(f.path)}" title="${esc(f.path)}"><span class="wft-ico">▤</span><span class="wft-name">${esc(f.name)}</span><span class="wft-size">${esc(f.size)}</span></div>`)).join('');
  return `<div class="wft-branch"><div class="wft-folder ${isRoot?'is-root':''}" data-wft-folder><span class="wft-caret">▾</span><span class="wft-ico">▱</span><span class="wft-name">${esc(node.name)}</span><span class="wft-count">${wftCountFiles(node)} 个文件</span></div><div class="wft-children">${kids||'<div class="wft-empty">暂无可用权重文件</div>'}</div></div>`;
}
function modelWeightFileTreeHtml(){
  const tree=modelWeightFileTree();
  if(!tree.length)return '<div class="empty" style="padding:18px">暂无可用模型权重文件</div>';
  return tree.map(n=>wftNodeHtml(n,0)).join('');
}
function syncWeightFileTreeSelection(){
  const inp=document.querySelector('#objectPath'),val=inp?inp.value:'';
  document.querySelectorAll('#weightFileTree .wft-item').forEach(x=>x.classList.toggle('is-selected',x.dataset.wftFile===val));
  const lbl=document.querySelector('#weightFilePicked');if(lbl)lbl.textContent=val||'未选择';
  if(inp)inp.classList.remove('invalid-field');
}
function uploadPage(editId){const editM=editId?model(editId):null,editing=!!editM&&role==='vendor'&&editM.owner===db.unit&&['草稿','已退回'].includes(editM.status);if(editing){if(window.editWizardModel!==editM.id){window.editWizardModel=editM.id;modelWizardStep=1}}else{modelWizardStep=1;window.editWizardModel=null}const categories=['计算机视觉','自然语言处理','语音','多模态','其他'],networks=['ChatGLM2','ChatGLM3','Baichuan','Qwen','DeepSeek','Jiutian'],tags=['基础语言大模型','多模态大模型','jiutian','deepseek','Qwen','计算机视觉','推理服务','增量预训练'];const modelImages=visibleImages();return `${head(editing?'编辑模型':'新增模型',editing?'按步骤继续完善模型资料，可回到任意步骤修改后保存草稿。':'按步骤完善基本信息、模型文件、镜像选择与合规材料。')}${editing?`<div class="banner">正在编辑「${esc(editM.name)}」，当前状态：${esc(editM.status)}。按步骤修改后保存草稿或重新提交审核，模型名称不可修改。</div>`:'<div class="banner">模型归属当前单位：'+esc(db.unit)+'。提交后进入平台内部审核；模型名称创建后不可修改。</div>'}${imagePrerequisiteHint()}<div class="panel model-wizard"><form id="modelForm" novalidate${editing?` data-edit="${editM.id}"`:''}><input type="hidden" name="version" value="v1.0.0"><div class="model-wizard-steps">${modelWizardSteps.map((x,i)=>`<button type="button" class="wizard-step ${i+1===modelWizardStep?'active':''}" data-model-wizard="jump" data-step="${i+1}"><span>${i+1}</span><b>${x}</b></button>`).join('')}</div><div class="wizard-step-pane" data-step="1"><div class="wizard-section-title"><h2>基本信息</h2><p>填写模型标识与技术分类，带 * 项为必填。</p></div><div class="form-grid wizard-form-grid"><div class="field full"><label for="modelName">模型名称 <em>*</em><span class="field-note inline-note">创建后不可修改</span></label><input id="modelName" class="input" name="name" maxlength="50" required placeholder="请输入模型名称"><small class="field-help">50 个字符内，支持中文、英文字母、数字、小数点、中划线和下划线</small></div><div class="field"><label for="modelCategory">模型分类 <em>*</em></label><select id="modelCategory" class="select" name="type" required><option value="">请选择</option>${categories.map(x=>`<option>${x}</option>`).join('')}</select></div><div class="field full"><label>模型标签 <em>*</em><span class="field-note inline-note">最多选择 5 个</span></label><div class="tag-choice-list" id="modelTagChoices">${tags.map((x,i)=>`<label class="tag-choice"><input type="checkbox" name="tags" value="${x}" ${i===0?'':''}><span>${x}</span></label>`).join('')}</div><div class="custom-option-row"><input class="input" id="customModelTag" placeholder="添加自定义标签"><button type="button" class="btn" data-model-option="tag">添加标签</button></div><small class="field-help">至少选择 1 个标签，最多选择 5 个。</small></div><div class="field"><label for="modelNetwork">模型网络 <em>*</em></label><select id="modelNetwork" class="select" name="network" required><option value="">请选择网络</option>${networks.map(x=>`<option>${x}</option>`).join('')}<option value="其他">其他</option></select><input class="input" id="modelNetworkOther" name="networkOther" placeholder="请输入模型网络" hidden></div><div class="field"><label for="modelFramework">模型框架 <em>*</em></label><select id="modelFramework" class="select" name="framework" required><option value="">请选择</option><option>MindSpore</option><option value="其他">其他</option></select><input class="input" id="modelFrameworkOther" name="frameworkOther" placeholder="请输入模型框架" hidden></div><div class="field"><label for="modelParamSize">参数量 <em>*</em></label><input id="modelParamSize" class="input" name="paramSize" maxlength="24" required placeholder="例如：671B（MoE）、72B（Dense）"><small class="field-help">填写模型参数规模，如 7B / 14B / 72B / 671B。</small></div><div class="field"><label for="modelAppSoftware">应用软件名称 <em>*</em></label><select id="modelAppSoftware" class="select" name="appSoftware" required><option value="">请选择应用软件名称</option>${appSystemDict().map(x=>`<option>${esc(x.name)}</option>`).join('')}<option value="其他">其他</option></select><input class="input" id="modelAppSoftwareOther" name="appSoftwareOther" placeholder="请输入应用软件名称" hidden><small class="field-help">从平台维护的应用系统名称中选择；若不在列表中，选择「其他」后手动录入。</small></div><div class="field full"><label for="modelDesc">模型用途描述 <em>*</em></label><textarea id="modelDesc" class="textarea" name="desc" maxlength="100" required placeholder="请输入模型用途描述"></textarea><small class="field-help char-count" data-count-for="modelDesc">0/100</small></div></div></div><div class="wizard-step-pane" data-step="2" hidden><div class="wizard-section-title"><h2>模型文件</h2><p>从对象存储中选择已上传的模型权重文件，作为该模型的权重来源。</p></div><div class="form-grid wizard-form-grid">
  <div class="field full"><label>模型权重文件 <em>*</em></label><input type="hidden" id="objectPath" name="objectPath" value="${esc(editM?.objectPath||'')}"><div class="wft" id="weightFileTree">${modelWeightFileTreeHtml()}</div><div class="wft-picked">已选权重文件：<b id="weightFilePicked">${esc(editM?.objectPath||'未选择')}</b></div><small class="field-help">点击展开目录，点击文件即选中。仅展示对象存储中已上传的模型权重文件（safetensors / bin / pt / ckpt / tar.gz 等），不含镜像包。如需新增文件，请先到「模型资源管理 → 文件资源」上传或对象存储导入。</small></div>
</div></div><div class="wizard-step-pane" data-step="3" hidden><div class="wizard-section-title"><h2>镜像选择</h2><p>选择推理镜像及版本，并填写部署所需的资源与镜像规格（带 * 项为必填）。</p></div><div class="form-grid wizard-form-grid">
  <div class="field full"><label for="modelImageSelect">镜像选择 <em>*</em></label><select id="modelImageSelect" class="select" name="imageId" required><option value="">请选择镜像</option>${modelImages.map(img=>`<option value="${img.id}">${esc(img.name)}</option>`).join('')}</select><small class="field-help">仅可选择本厂商在「模型资源管理 → 镜像资源」中维护的镜像。</small></div>
  <div class="field full"><label for="modelImageVersion">镜像版本 <em>*</em></label><select id="modelImageVersion" class="select" name="imageVersion" required><option value="">请选择镜像版本</option></select><small class="field-help">仅可选择镜像下已导入的版本。</small></div>
  <div class="field"><label for="specCardType">预估算力卡类型 <em>*</em></label><select id="specCardType" class="select" name="specCardType" required><option value="">请选择卡型</option><option>昇腾 910B-3</option><option>Atlas 300I DUO</option></select></div>
  <div class="field"><label for="specCardCount">预估算力卡数量 <em>*</em></label><input id="specCardCount" class="input" type="number" min="1" max="1024" name="specCardCount" value="1" required></div>
  <div class="field full start-command-field"><label for="specStartCommand">启动命令 <em>*</em></label><textarea id="specStartCommand" class="textarea start-command" name="startCommand" required spellcheck="false" placeholder="请填写启动命令，例：tail -f">tail -f</textarea><small class="field-help">所选镜像已内置默认启动命令，可按容器挂载情况调整。</small></div>
  <div class="field"><label for="specWorkspace">镜像工作空间 <em>*</em></label><input id="specWorkspace" class="input" name="workspace" value="/workspace" required placeholder="例如：/workspace"></div>
  <div class="field"><label for="specInstanceMin">实例数下限 <em>*</em></label><input id="specInstanceMin" class="input" type="number" min="1" name="instanceMin" value="1" required></div>
  <div class="field"><label for="specInstanceMax">实例数上限 <em>*</em></label><input id="specInstanceMax" class="input" type="number" min="1" name="instanceMax" value="10000" required></div>
  <div class="field"><label for="specDeployMode">部署方式 <em>*</em></label><select id="specDeployMode" class="select" name="deployMode" required><option>标准部署</option><option>分布式部署</option></select></div>
  <div class="field"><label for="specNodeMin">单实例节点数下限 <em>*</em></label><input id="specNodeMin" class="input" type="number" min="1" name="nodeMin" value="1" required></div>
  <div class="field"><label for="specCardMin">单节点卡数下限 <em>*</em></label><input id="specCardMin" class="input" type="number" min="1" name="cardMin" value="1" required></div>
  <div class="field"><label for="specCpuMin">单实例/节点CPU下限 <em>*</em></label><input id="specCpuMin" class="input" type="number" min="1" name="cpuMin" value="1" required></div>
  <div class="field"><label for="specMemMin">单实例/节点内存下限 <em>*</em></label><input id="specMemMin" class="input" type="number" min="1" name="memMin" value="1" required></div>
</div><div class="banner" style="margin-top:12px">此处填写的资源与镜像规格随模型保存，作为创建部署服务时的参考规格，部署前可继续调整。</div></div><div class="wizard-step-pane" data-step="4" hidden><div class="wizard-section-title"><h2>合规材料上传</h2><p>以下材料均为选填，可在提交前按需上传。支持 PDF、图片与 Word 文件；PDF、图片和 DOCX 可预览，其他格式可下载到本地查看。</p></div><div class="attachment-grid">${requiredModelDocs.map((doc,i)=>`<article class="attachment-card"><div class="attachment-number">0${i+1}</div><div class="attachment-info"><strong>${doc.title} <span class="field-note">选填</span></strong><p>${doc.note}</p><input class="input attachment-input" type="file" name="doc${i}" data-doc-input="${i}" accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.bmp,.svg,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.7z"><div class="attachment-file" id="docFileName${i}">尚未上传</div></div><button class="btn soft" type="button" data-doc-preview="${i}" disabled id="docPreview${i}">预览材料</button></article>`).join('')}</div><div class="banner warning">提交上架申请前，请确认材料真实、完整且可阅读。审核意见和每次流转均会保留在模型流程记录中。</div></div><div class="wizard-footer"><div class="wizard-footer-note"><span>ⓘ</span><span id="wizardFooterHint">请确认基本信息填写完整后进入下一步</span><small class="wizard-error" id="wizardStepError" role="alert"></small></div><div class="wizard-footer-actions"><button type="button" class="btn" data-action="route-models">取消</button><button type="button" class="btn" data-model-submit="draft">保存草稿</button><button type="button" class="btn" id="wizardPrev" data-model-wizard="prev" hidden>上一步</button><button type="button" class="btn primary" id="wizardNext" data-model-wizard="next">下一步</button><div id="wizardSubmitActions" hidden><button class="btn primary" type="button" data-model-submit="submit">提交上架审核</button></div></div></div></form></div>`}
function updateModelWizard(){document.querySelectorAll('.wizard-step-pane').forEach(p=>p.hidden=Number(p.dataset.step)!==modelWizardStep);document.querySelectorAll('.wizard-step').forEach(b=>{const n=Number(b.dataset.step);b.classList.toggle('active',n===modelWizardStep);b.classList.toggle('complete',n<modelWizardStep)});const prev=document.querySelector('#wizardPrev'),next=document.querySelector('#wizardNext'),submit=document.querySelector('#wizardSubmitActions'),hint=document.querySelector('#wizardFooterHint'),error=document.querySelector('#wizardStepError');if(prev)prev.hidden=modelWizardStep===1;if(next)next.hidden=modelWizardStep===4;if(submit)submit.hidden=modelWizardStep!==4;if(hint)hint.textContent=modelWizardStep===4?'申请材料均为选填，可按需上传后提交上架审核':(modelWizardStep===3?'请确认镜像及规格配置后进入下一步':'请确认以上信息填写完整后进入下一步');if(error)error.textContent='';window.scrollTo({top:0,behavior:'smooth'})}

function prefillModelWizard(editId){
  const m=model(editId),form=document.querySelector('#modelForm');
  if(!m||!form||form.dataset.edit!==m.id)return;
  const set=(name,val)=>{const el=form.querySelector('[name="'+name+'"]');if(el&&val!=null)el.value=val};const setOther=(name,val)=>{const el=form.querySelector('[name="'+name+'"]');if(!el)return;const opts=[...el.options].map(o=>o.value),inp=form.querySelector('[name="'+name+'Other"]');if(val&&!opts.includes(val)){el.value='其他';if(inp){inp.value=val;inp.hidden=false}}else{el.value=val||'';if(inp)inp.hidden=true}};
  const radio=(name,val)=>{const list=[...form.querySelectorAll('[name="'+name+'"]')];const hit=list.find(x=>x.value===val);if(hit)hit.checked=true};
  set('name',m.name||'');set('type',m.type||'');set('desc',m.desc||'');setOther('network',m.network||'');setOther('framework',m.framework||'');set('paramSize',m.paramSize||'');setOther('appSoftware',m.appSoftware||'');
  const nameEl=form.querySelector('[name="name"]');if(nameEl)nameEl.readOnly=true;
  [...form.querySelectorAll('[name="tags"]')].forEach(x=>{x.checked=(m.tags||[]).includes(x.value)});
  const intro=form.querySelector('#modelIntroEditor');if(intro)intro.innerHTML=m.intro||'';
  const introVal=form.querySelector('#modelIntroValue');if(introVal)introVal.value=m.intro||'';
  const preview=form.querySelector('#modelIntroPreview');if(preview&&m.intro)preview.innerHTML=m.intro;
  setOther('fileFormat',m.fileFormat||'');
  const imgSel=form.querySelector('#modelImageSelect');if(imgSel&&m.imageId){imgSel.value=m.imageId;syncModelImageVersions(m.imageId,m.imageVersion||'')}
  const opSel=form.querySelector('#objectPath');if(opSel&&m.objectPath){opSel.value=m.objectPath;syncWeightFileTreeSelection()}
  set('objectPath',m.objectPath||'');
  const sp=((m.config||{}).onlineSpecs||[])[0]||{};
  set('specCardType',sp.cardType||'');set('specCardCount',sp.cardCount||'');set('startCommand',sp.startCommand||'');set('workspace',sp.workspace||'');set('instanceMin',sp.instanceMin||'');set('instanceMax',sp.instanceMax||'');set('deployMode',sp.deployMode||'');set('nodeMin',sp.nodeMin||'');set('cardMin',sp.cardMin||'');set('cpuMin',sp.cpuMin||'');set('memMin',sp.memMin||'');
  const opKeys=m.operations&&m.operations.length?m.operations:MODEL_OPS.filter(o=>m[o.key]).map(o=>o.key);
  [...form.querySelectorAll('[name="operation"]')].forEach(x=>{x.checked=opKeys.includes(x.value);x.closest('.cap-card')?.classList.toggle('is-on',x.checked)});
  const cfg=m.config||{};Object.keys(cfg).forEach(k=>{const el=form.querySelector('[name="'+k+'"]');if(!el)return;if(el.type==='checkbox')el.checked=!!cfg[k];else el.value=cfg[k]});
  (m.attachments||[]).forEach((a,i)=>{const el=form.querySelector('#docFileName'+i);if(el&&a&&a.name)el.textContent='已上传：'+a.name});
  updateModelWizard();
}
function validateModelWizardStep(step){if(DEMO_SOFT_REQUIRED){const errEl=document.querySelector('#wizardStepError');if(errEl)errEl.textContent='';return true}const form=document.querySelector('#modelForm'),pane=form?.querySelector(`.wizard-step-pane[data-step="${step}"]`),error=document.querySelector('#wizardStepError');if(!pane)return true;pane.querySelectorAll('.invalid-field').forEach(x=>x.classList.remove('invalid-field'));let message='';if(step===1){const name=form.elements.name.value.trim(),desc=form.elements.desc.value.trim();if(!name)message='请输入模型名称';else if(!/^[\u4e00-\u9fa5a-zA-Z0-9._-]{1,50}$/.test(name))message='模型名称不符合字符规则（最多 50 个字符）';else if(!form.elements.type.value)message='请选择模型分类';else if(!form.querySelector('[name="tags"]:checked'))message='请至少选择 1 个模型标签';else if(!form.elements.network.value)message='请选择模型网络';else if(form.elements.network.value==='其他'&&!String(form.elements.networkOther?.value||'').trim())message='请输入模型网络';else if(!form.elements.framework.value)message='请选择模型框架';else if(form.elements.framework.value==='其他'&&!String(form.elements.frameworkOther?.value||'').trim())message='请输入模型框架';else if(!String(form.elements.paramSize?.value||'').trim())message='请输入参数量';else if(!form.elements.appSoftware?.value)message='请选择应用软件名称';else if(form.elements.appSoftware.value==='其他'&&!String(form.elements.appSoftwareOther?.value||'').trim())message='请输入应用软件名称';else if(!desc)message='请输入模型用途描述';if(!name)form.elements.name.classList.add('invalid-field');if(!form.elements.type.value)form.elements.type.classList.add('invalid-field');if(!form.elements.network.value)form.elements.network.classList.add('invalid-field');if(!form.elements.framework.value)form.elements.framework.classList.add('invalid-field');if(!form.elements.appSoftware?.value)form.elements.appSoftware?.classList.add('invalid-field');if(!desc)form.elements.desc.classList.add('invalid-field');if(form.querySelectorAll('[name="tags"]:checked').length>5)message='模型标签最多选择 5 个'}else if(step===2){if(!String(form.elements.objectPath?.value||'').trim()){message='请选择模型权重文件';form.elements.objectPath?.classList.add('invalid-field')}}else if(step===3){if(!form.elements.imageId?.value)message='请选择镜像';else if(!form.elements.imageVersion?.value)message='请选择镜像版本';else if(!String(form.elements.specCardType?.value||'').trim())message='请选择预估算力卡类型';else if(!String(form.elements.specCardCount?.value||'').trim())message='请输入预估算力卡数量';else if(!String(form.elements.startCommand?.value||'').trim())message='请输入启动命令';else if(!String(form.elements.workspace?.value||'').trim())message='请输入镜像工作空间';else if(!String(form.elements.instanceMin?.value||'').trim())message='请输入实例数下限';else if(!String(form.elements.instanceMax?.value||'').trim())message='请输入实例数上限';else if(!String(form.elements.deployMode?.value||'').trim())message='请选择部署方式';else if(!String(form.elements.nodeMin?.value||'').trim())message='请输入单实例节点数下限';else if(!String(form.elements.cardMin?.value||'').trim())message='请输入单节点卡数下限';else if(!String(form.elements.cpuMin?.value||'').trim())message='请输入单实例/节点CPU下限';else if(!String(form.elements.memMin?.value||'').trim())message='请输入单实例/节点内存下限'}if(error)error.textContent=message;if(message){pane.querySelector('.invalid-field')?.focus?.();return false}return true}
/* ===== 模型详情 · 操作配置（能力定义 8 项；操作配置页仅展示 6 项训练/评估能力，模型部署与模型预览不在此配置） ===== */
const MODEL_OPS=[
 {key:'pretrain',name:'增量预训练',desc:'使用新增语料在既有权重上继续训练。'},
 {key:'finetune',name:'有监督微调',desc:'基于标注数据完成全量更新或 LoRA 微调。'},
 {key:'preference',name:'偏好对齐',desc:'使用偏好数据优化模型输出分布。'},
 {key:'distill',name:'模型蒸馏',desc:'以教师模型蒸馏生成轻量学生模型。'},
 {key:'compress',name:'模型压缩',desc:'按量化策略压缩权重并校验精度。'},
 {key:'evaluate',name:'模型评估',desc:'自动评估模型能力、安全与鲁棒性指标。'},
 {key:'online',name:'模型部署',desc:'配置模型部署所需的资源、镜像与运行参数。'},
 {key:'preview',name:'模型预览',desc:'配置模型预览的调用方式、可调参数与思考过程展示。'}
];
const MODEL_CONFIG_OPS=MODEL_OPS.filter(o=>o.key!=='online'&&o.key!=='preview');
const OP_PARAMS_METRICS='19、20、21、22';
const OP_PARAMS_PRETRAIN=[
 ['基础参数','lora_rank','枚举值','1,2,4,8','1','低秩矩阵秩'],
 ['基础参数','lora_alpha','枚举值','2,4,8,16','2','缩放系数'],
 ['基础参数','batch_size','整数','[1,4]','1','批处理大小'],
 ['基础参数','seq_length','整数','[0,2000]','1024','输入序列长度'],
 ['基础参数','epochs','整数','≤3','1','训练迭代轮次'],
 ['基础参数','learning_rate','数值','[0.000001,0.05]','0.000005','学习率']
];
const OP_PARAMS_FINETUNE=[
 ['LoRA','基础参数','lora_rank','枚举值','1,2,4,8','1','低秩矩阵秩'],
 ['LoRA','基础参数','lora_alpha','枚举值','2,4,8,16','2','缩放系数'],
 ['全量更新 / LoRA','基础参数','batch_size','整数','[1,4]','1','批处理大小'],
 ['全量更新 / LoRA','基础参数','seq_length','整数','[0,2000]','1024','输入序列长度'],
 ['全量更新 / LoRA','基础参数','epochs','整数','≤3','1','训练迭代轮次'],
 ['全量更新 / LoRA','基础参数','learning_rate','数值','[0.000001,0.05]','0.000005','学习率']
];
const OP_PARAMS_PREFERENCE=[
 ['基础参数','batch_size','整数','[1,4]','1','批处理大小'],
 ['基础参数','epochs','整数','[1,100000]','1','迭代轮次']
];
const OP_PARAMS_PREVIEW=[
 ['max_tokens','[1,16384]','16384','1','模型最大输出 token 数'],
 ['temperature','[0.01,1.00]','0.95','0.01','控制生成随机性，取值越高输出越多样；建议与 top_p 二者只调一个。'],
 ['top_p','[0.01,1.00]','0.01','0.01','按累计概率截断候选词，控制核采样范围。'],
 ['系统人设','—','你是一个乐于解答各类问题的助手，请用简洁、准确的语言回答。','—','非必填，文本输入，最多 1000 字符。']
];
function opSlug(m){return String(m&&m.name||'model').toLowerCase().replace(/[^a-z0-9.]+/g,'-').replace(/^-+|-+$/g,'')||'model'}
function opTag(m){return opSlug(m).replace(/\./g,'_')}
function opCard(m){const c=m&&m.config||{};return c['加速卡']||'昇腾 910B-3'}
function opCommand(m,prefix){return `cd /root/bash ${prefix}_${opTag(m)}.sh`}
function opImage(m,kind){return `${opSlug(m)}-${kind}`}
function opPreviewUrl(m){return `https://ai-film.cmei.cn/kunlun/inference/${opSlug(m)}/v1/chat/completions`}
function opBasics(m,key){
 const dataset='问答对 / 纯文本 / 图文问答对',weight='70GB';
 if(key==='pretrain')return [['数据集类型',dataset],['验证集','已有数据集'],['权重文件大小',weight],['评估指标',OP_PARAMS_METRICS],['数据采样','关']];
 if(key==='finetune')return [['数据集类型',dataset],['训练方式','全量更新、LoRA'],['验证集','已有数据集'],['权重文件大小',weight],['评估指标','7、9、10、19、20、21、22、25、28'],['数据采样','关']];
 if(key==='preference')return [['数据集类型',dataset],['验证集','已有数据集'],['权重文件大小',weight],['评估指标',OP_PARAMS_METRICS],['数据采样','关']];
 if(key==='distill')return [['支持的教师模型','—'],['支持继承场景','关'],['权重文件大小','—'],['数据集类型','—'],['推理引擎','—'],['验证集','—'],['评估指标','—']];
 if(key==='compress')return [['压缩策略','—']];
 if(key==='evaluate')return [['评估模型类型','—'],['评估方式','—'],['自动评估方式','—']];
 if(key==='online')return [['服务形态','在线推理服务'],['运行位置','资源组 · 推理场景'],['扩缩容方式','按实例数扩缩容']];
 if(key==='preview')return [['预览类型','文本模型'],['子类型','文本对话'],['流式响应方式','SSE 流式'],['服务调用地址',opPreviewUrl(m)],['AppCode',maskAppCode('e9k2c')],['modelName',opTag(m).slice(0,20)],['思考过程展示','关']];
 return [];
}
/* 模型部署前的资源&镜像配置：字段口径与产品截图一致（可增行、可编辑） */
const ONLINE_SPEC_FIELDS=[
 {key:'cardType',label:'加速卡类型',ph:'例：昇腾910B',type:'text'},
 {key:'imageFile',label:'镜像文件',ph:'例：ms_mindie_v1-npu-py310-u...',type:'text'},
 {key:'startCommand',label:'启动命令',ph:'例：jsafhiwahdjdfdsawed',type:'text'},
 {key:'workspace',label:'工作空间',ph:'例：/workspace',type:'text'},
 {key:'instanceMin',label:'实例数下限',ph:'例：1',type:'number'},
 {key:'instanceMax',label:'实例数上限',ph:'例：10000',type:'number'},
 {key:'deployMode',label:'部署方式',ph:'例：标准部署',type:'select',options:['标准部署','分布式部署']},
 {key:'nodeMin',label:'单实例节点数下限',ph:'例：1',type:'number'},
 {key:'cardMin',label:'单节点卡数下限',ph:'例：1',type:'number'},
 {key:'cpuMin',label:'单实例/节点CPU下限',ph:'例：1',type:'number'},
 {key:'memMin',label:'单实例/节点内存下限',ph:'例：1',type:'number'}
];
const ONLINE_DERIVED_FIELDS=[{key:'source',label:'模型来源',ph:'例：有监督微调',type:'text'},{key:'compress',label:'压缩策略',ph:'例：W4A16',type:'text'},...ONLINE_SPEC_FIELDS];
function onlineDefaultRows(m){
  const card=opCard(m),spec={cardType:card,imageFile:opImage(m,'full'),startCommand:'tail -f',workspace:'/workspace',instanceMin:'1',instanceMax:'10000',deployMode:'标准部署',nodeMin:'1',cardMin:'1',cpuMin:'1',memMin:'1'};
  return {onlineSpecs:[spec],onlineDerivedSpecs:[{...spec,source:'有监督微调',compress:'—'},{...spec,source:'增量预训练',compress:'—'}]};
}
function onlineSpecRows(m,key){
  const def=onlineDefaultRows(m)[key]||[],saved=(m.config||{})[key];
  return Array.isArray(saved)&&saved.length?saved:def;
}
function opCfgSaved(m,key){const c=(m&&m.config)||{};return (c.op&&c.op[key])||{}}
function opSavedHas(obj,k){return Object.prototype.hasOwnProperty.call(obj||{},k)}
function opBasicsSchema(m,key){
 const ds={key:'dataType',label:'数据集类型',type:'select',options:['问答对','纯文本','图文问答对'],def:'问答对',required:true};
 const size={key:'weightSize',label:'权重文件大小',type:'size',def:'70',ph:'请输入正整数，不超过10000',required:true};
 const valid={key:'validate',label:'验证集',type:'validate',span2:true};
 const metrics=(def)=>({key:'metrics',label:'评估指标',type:'text',def,ph:'请输入评估指标ID，多个指标用逗号隔开',required:true});
 const sample={key:'sampling',label:'数据采样',type:'switch',def:false};
 const mode={key:'trainMode',label:'训练方式',type:'checks',options:['全量更新','LoRA'],def:['全量更新','LoRA'],required:true,span2:true};
 if(key==='pretrain')return [ds,size,valid,metrics(OP_PARAMS_METRICS),sample];
 if(key==='finetune')return [ds,size,valid,mode,metrics('7、9、10、19、20、21、22、25、28'),sample];
 if(key==='preference')return [ds,size,valid,metrics(OP_PARAMS_METRICS),sample];
 if(key==='distill')return [{key:'teacher',label:'支持的教师模型',type:'select',options:['Qwen2.5-72B-Instruct','DeepSeek-R1-Distill-Qwen-72B','Qwen2.5-32B-Instruct'],def:'Qwen2.5-72B-Instruct',required:true},{key:'inherit',label:'支持继承场景',type:'switch',def:false},ds,size,valid,mode,metrics(OP_PARAMS_METRICS)];
 if(key==='compress')return [{key:'compressStrategy',label:'压缩策略',type:'checks',options:['W4A16','W8A16','W8A8'],def:['W8A8'],required:true,span2:true}];
 if(key==='evaluate')return [{key:'evalModelType',label:'评估模型类型',type:'select',options:['文本问答模型','文本生成模型','图像理解模型'],def:'文本问答模型',required:true},{key:'evalWay',label:'评估方式',type:'checks',options:['自动评估','人工评估'],def:['自动评估'],required:true,span2:true}];
 return [];
}
function opBasicSavedVal(saved,f){return opSavedHas(saved,f.key)?saved[f.key]:f.def}
function opBasicDisplay(f,saved){
 if(f.type==='validate'){
  const sp=opSavedHas(saved,'validateSplit')?!!saved.validateSplit:false;
  const ex=opSavedHas(saved,'existingSet')?!!saved.existingSet:true;
  const parts=[];if(sp)parts.push(`数据拆分 ${saved.splitRange||'—'} ~ ${saved.splitVal||'—'}%`);if(ex)parts.push('已有数据集');
  return parts.join('；')||'—';
 }
 const v=opBasicSavedVal(saved,f);
 if(f.type==='checks')return (Array.isArray(v)?v:[]).join('、')||'—';
 if(f.type==='switch')return v?'开启':'关闭';
 if(f.type==='size')return `${v==null||v===''?'—':v} ${opSavedHas(saved,'weightUnit')?saved.weightUnit:'GB'}`;
 return (v==null||v==='')?'—':String(v);
}
function opBasicsGrid(m,key,on,editable){
 const schema=opBasicsSchema(m,key),saved=opCfgSaved(m,key).basics||{};
 if(!on)return `<div class="op-basics">${schema.map(f=>`<div><span>${esc(f.label)}</span><b>—</b></div>`).join('')}</div>`;
 if(!editable)return `<div class="op-basics">${schema.map(f=>{const v=opBasicDisplay(f,saved);return `<div class="${String(v).length>34?'span2':''}"><span>${esc(f.label)}</span><b>${esc(v)}</b></div>`}).join('')}</div>`;
 const ctl=f=>{
  if(f.type==='select'){const v=opBasicSavedVal(saved,f);return `<select class="select op-in" data-op-basic="${f.key}" ${f.required?'data-op-req':''}>${f.options.map(o=>`<option ${v===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`}
  if(f.type==='text'||f.type==='number'){const v=opBasicSavedVal(saved,f);return `<input class="input op-in" data-op-basic="${f.key}" type="${f.type==='number'?'number':'text'}" value="${esc(v==null?'':String(v))}" placeholder="${esc(f.ph||'')}" ${f.required?'data-op-req':''}>`}
  if(f.type==='size'){const v=opBasicSavedVal(saved,f),u=opSavedHas(saved,'weightUnit')?saved.weightUnit:'GB';return `<div class="op-ctrl-line"><input class="input op-in" type="number" min="0" data-op-basic="${f.key}" data-op-req value="${esc(v==null?'':String(v))}" placeholder="${esc(f.ph||'')}"><select class="select op-unit" data-op-basic="weightUnit">${['GB','MB'].map(x=>`<option ${u===x?'selected':''}>${x}</option>`).join('')}</select></div>`}
  if(f.type==='checks'){const arr=opBasicSavedVal(saved,f)||[];return `<div class="op-ctrl-line op-checks" data-op-checks="${f.key}" ${f.required?'data-op-req-group':''}>${f.options.map(o=>`<label class="op-check"><input type="checkbox" value="${esc(o)}" ${arr.includes(o)?'checked':''}>${esc(o)}</label>`).join('')}</div>`}
  if(f.type==='switch'){const v=!!opBasicSavedVal(saved,f);return `<label class="switch-pill"><input type="checkbox" data-op-basic="${f.key}" ${v?'checked':''}><i></i><em>${v?'开启':'关闭'}</em></label>`}
  if(f.type==='validate'){const sp=opSavedHas(saved,'validateSplit')?!!saved.validateSplit:false;const ex=opSavedHas(saved,'existingSet')?!!saved.existingSet:true;return `<div class="op-ctrl-line" data-op-field="validate"><label class="op-check"><input type="checkbox" data-op-basic="validateSplit" ${sp?'checked':''}>数据拆分</label><input class="input op-mini" data-op-basic="splitRange" value="${esc(saved.splitRange||'')}" placeholder="随机范围"><input class="input op-mini" data-op-basic="splitVal" value="${esc(saved.splitVal||'')}" placeholder="默认值"><span class="op-unit-text">%</span><label class="op-check"><input type="checkbox" data-op-basic="existingSet" ${ex?'checked':''}>已有数据集</label></div>`}
  return '';
 };
 return `<div class="op-form-grid">${schema.map(f=>`<div class="op-field${f.span2?' span2':''}"><label class="op-field-label">${esc(f.label)}${f.required?' <em>*</em>':''}</label><div class="op-field-ctl">${ctl(f)}</div></div>`).join('')}</div>`;
}
function opTableDefs(m,key){
 const card=opCard(m);
 const uniq=a=>a.filter((x,i,arr)=>arr.indexOf(x)===i);
 const cardOpts=uniq([card,'昇腾 910B-3','昇腾 910B','PPU-ZW810E']);
 const cardCol={key:'cardType',label:'加速卡类型',type:'select',options:cardOpts,def:card,required:true};
 const imageCol=kind=>({key:'imageFile',label:'镜像文件',type:'select',options:uniq([opImage(m,kind),opImage(m,'full'),opImage(m,'train'),opImage(m,'lora')]),def:opImage(m,kind),required:true});
 const cmdCol=prefix=>({key:'startCommand',label:'启动命令',type:'text',ph:'例：'+opCommand(m,prefix),def:opCommand(m,prefix),required:true});
 const lim=(k,l,def)=>({key:k,label:l,type:'number',ph:'例：'+def,def:String(def),required:true});
 const resCols=({kind,prefix,max=10000,cardMax=null,cpuMem=false,leading=[]})=>[...leading,cardCol,imageCol(kind),cmdCol(prefix),lim('instanceMin','实例数下限',1),lim('instanceMax','实例数上限',max),lim('cardMin','单实例卡数下限',1),...(cardMax?[lim('cardMax','单实例卡数上限',cardMax)]:[]),...(cpuMem?[lim('cpuMin','单实例CPU下限',1),lim('memMin','单实例内存下限',1)]:[])];
 const paramCols=withMode=>[...(withMode?[{key:'trainMode',label:'适用训练方式',type:'select',options:['全量更新 / LoRA','LoRA','全量更新'],def:'全量更新 / LoRA',required:true}]:[]),{key:'pType',label:'参数类型',type:'select',options:['基础参数'],def:'基础参数',required:true},{key:'name',label:'参数名称',type:'text',ph:'例：learning_rate',required:true},{key:'valType',label:'取值类型',type:'select',options:['整数','数值','枚举值','字符串','布尔值'],def:'整数',required:true},{key:'range',label:'取值范围',type:'text',ph:'例：a,b, <1, >=0',required:true},{key:'def',label:'默认值',type:'text',ph:'例：1',required:true},{key:'desc',label:'说明',type:'text',ph:'例：说明描述',required:true}];
 const paramRows=(arr,withMode)=>arr.map(r=>withMode?{trainMode:r[0],pType:r[1],name:r[2],valType:r[3],range:r[4],def:r[5],desc:r[6]}:{pType:r[0],name:r[1],valType:r[2],range:r[3],def:r[4],desc:r[5]});
 const defRow=cols=>{const o={};cols.forEach(c=>o[c.key]=c.def!==undefined?c.def:'');return o};
 if(key==='pretrain')return [
  {id:'resource',title:'资源&镜像配置',cols:resCols({kind:'train',prefix:'train',max:6}),rows:null},
  {id:'params',title:'训练参数',cols:paramCols(false),rows:paramRows(OP_PARAMS_PRETRAIN,false)}
 ];
 if(key==='finetune')return [
  {id:'resource',title:'资源&镜像配置',cols:resCols({kind:'lora',prefix:'train',max:8}),rows:null},
  {id:'params',title:'训练参数',cols:paramCols(true),rows:paramRows(OP_PARAMS_FINETUNE,true)}
 ];
 if(key==='preference')return [
  {id:'resource',title:'资源&镜像配置',cols:resCols({kind:'dpo',prefix:'dpo',max:6}),rows:null},
  {id:'params',title:'训练参数',cols:paramCols(false),rows:paramRows(OP_PARAMS_PREFERENCE,false)}
 ];
 if(key==='distill')return [
  {id:'resource',title:'资源&镜像配置 · 选择教师模型',note:'所需资源需综合考虑教师模型与基础模型两部分串行运行，实例数与卡数取两个阶段的较大值。',cols:resCols({kind:'distill',prefix:'distill',max:4,cardMax:8,leading:[{key:'teacher',label:'教师模型',type:'select',options:['Qwen2.5-72B-Instruct','DeepSeek-R1-Distill-Qwen-72B'],def:'Qwen2.5-72B-Instruct',required:true}]}),rows:null},
  {id:'resource2',title:'资源&镜像配置 · 选择现有数据',note:'所需资源需综合考虑基础模型与蒸馏数据的加载开销。',cols:resCols({kind:'distill-data',prefix:'distill_data',max:4,cardMax:8}),rows:null},
  {id:'params',title:'训练参数',cols:paramCols(true),rows:paramRows(OP_PARAMS_FINETUNE,true)}
 ];
 if(key==='compress')return [
  {id:'resource',title:'资源&镜像配置',cols:resCols({kind:'quant',prefix:'quant',max:10000,cpuMem:true,leading:[{key:'compress',label:'压缩策略',type:'select',options:['W8A8','W4A16','W8A16'],def:'W8A8',required:true}]}),rows:null}
 ];
 if(key==='evaluate')return [
  {id:'dataset',title:'数据集配置',cols:[{key:'datasetType',label:'数据集类型',type:'select',options:['问答对','图文问答对','纯文本'],def:'问答对',required:true}],rows:null},
  {id:'resource',title:'资源&镜像配置',note:'模型评估资源规格用于执行评估任务，评估方式与评估模型类型共同决定资源需求。',cols:resCols({kind:'eval',prefix:'eval',max:10000,cardMax:8}),rows:null},
  {id:'resource2',title:'衍生模型资源&镜像配置',note:'基于现有模型衍生的评估配置，可添加多行。',cols:resCols({kind:'eval-lora',prefix:'eval_lora',max:10000,cardMax:8,leading:[{key:'source',label:'模型来源',type:'select',options:['有监督微调','增量预训练','偏好对齐'],def:'有监督微调',required:true},{key:'compressStrategy',label:'压缩策略',type:'select',options:['—','W4A16','W8A16','W8A8'],def:'—',required:true}]}),rows:null}
 ];
 return [];
}
function opSections(m,key,on){
 return opTableDefs(m,key).map(sec=>{
  const saved=(opCfgSaved(m,key).tables||{})[sec.id];
  const rows=(Array.isArray(saved)&&saved.length)?saved:(sec.rows||[opTableDefs.defaultRow(sec.cols)]);
  return {...sec,rows:on?rows:[]};
 });
}
opTableDefs.defaultRow=cols=>{const o={};cols.forEach(c=>o[c.key]=c.def!==undefined?c.def:'');return o};
function opEditableTable(sec,rows,editable){
 const cols=sec.cols,tkey='op_'+sec.id;
 if(!editable){
  const head=cols.map(c=>`<th>${esc(c.label)}</th>`).join('');
  const body=rows.length?rows.map(r=>`<tr>${cols.map(c=>`<td>${esc(String(r[c.key]??'')||'—')}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${cols.length}">暂无配置</td></tr>`;
  return `<div class="table-wrap op-table"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
 }
 const inputHtml=(c,val)=>{
  const v=val==null?'':String(val);
  if(c.type==='select')return `<select class="select op-ed-input" name="${c.key}" ${c.required?'data-op-req':''}>${(c.options||[]).map(o=>`<option ${v===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`;
  return `<input class="input op-ed-input" name="${c.key}" type="${c.type==='number'?'number':'text'}" value="${esc(v)}" placeholder="${esc(c.ph||'请输入')}" ${c.required?'data-op-req':''}>`;
 };
 const body=rows.map((row,i)=>`<tr>
   <td class="op-ed-ctrl"><button type="button" class="op-ed-btn" data-spec-act="add" data-spec-key="${tkey}" title="添加一行">＋</button><button type="button" class="op-ed-btn" data-spec-act="del" data-spec-key="${tkey}" title="删除该行" ${rows.length<=1?'disabled':''}>－</button></td>
   ${cols.map(c=>`<td>${inputHtml(c,row[c.key])}</td>`).join('')}
   <td class="op-ed-ctrl"><button type="button" class="link op-ed-del" data-spec-act="del" data-spec-key="${tkey}" title="删除该行" ${rows.length<=1?'disabled':''}>删除</button></td></tr>`).join('');
 const minW=cols.length*152+96;
 return `<div class="table-wrap op-table op-editable" data-spec-table="${tkey}" data-op-table="${sec.id}"><table style="min-width:${minW}px"><thead><tr><th class="op-ed-ctrl">操作</th>${cols.map(c=>`<th>${esc(c.label)}${c.required?' <em>*</em>':''}</th>`).join('')}<th class="op-ed-ctrl"></th></tr></thead><tbody>${body}</tbody></table></div>`;
}
function collectOpConfig(panel){
 const basics={},tables={};
 panel.querySelectorAll('[data-op-basic]').forEach(el=>{const k=el.dataset.opBasic;basics[k]=el.type==='checkbox'?el.checked:el.value.trim()});
 panel.querySelectorAll('[data-op-checks]').forEach(g=>{basics[g.dataset.opChecks]=[...g.querySelectorAll('input[type="checkbox"]:checked')].map(x=>x.value)});
 panel.querySelectorAll('[data-op-table]').forEach(t=>{
  tables[t.dataset.opTable]=[...t.querySelectorAll('tbody tr')].map(r=>{const row={};r.querySelectorAll('[name]').forEach(i=>row[i.name]=i.value.trim());return row});
 });
 return {basics,tables};
}
function modelOperationPanel(m,ownModel){
 const keys=MODEL_CONFIG_OPS.map(x=>x.key);
 const active=keys.includes(window.modelOpTab)?window.modelOpTab:(MODEL_CONFIG_OPS.find(x=>m[x.key])||MODEL_CONFIG_OPS[0]).key;
 const op=MODEL_CONFIG_OPS.find(x=>x.key===active);
 const on=!!m[active];
 const editable=ownModel&&role==='vendor';
 const tabs=MODEL_CONFIG_OPS.map(x=>`<button type="button" class="op-tab ${x.key===active?'active':''}" data-model-op-tab="${x.key}"><i class="${m[x.key]?'on':''}"></i>${x.name}</button>`).join('');
 const basics=`<section class="op-section"><div class="op-section-head"><h3>基础配置</h3></div>${opBasicsGrid(m,op.key,on,editable)}</section>`;
 const sections=opSections(m,op.key,on).map(sec=>`<section class="op-section"><div class="op-section-head"><h3>${esc(sec.title)}</h3>${sec.note?`<small>${esc(sec.note)}</small>`:''}</div>${opEditableTable(sec,sec.rows,editable&&on)}</section>`).join('');
 // 配置关闭时下方内容整体不展示（为空）
 const body=on?`${basics}${sections}`:'';
 const foot=on?`<div class="op-foot"><span>操作配置仅对当前模型版本生效，修改后需保存。</span>${editable?`<button class="btn primary" data-action="save-model-ops" data-id="${m.id}">保存配置</button>`:'<span class="readonly">只读：仅模型所属厂商可修改</span>'}</div>`:'';
 const exportBtn=on?`<button class="btn soft" data-action="export-model-ops" data-id="${m.id}" data-op-key="${op.key}">导出</button>`:'';
 return `<div class="op-detail" data-op-key="${op.key}"><div class="op-detail-head"><div class="op-title"><h2>${esc(op.name)}配置</h2><span class="op-state ${on?'on':''}">${on?'开启':'关闭'}</span><small>${esc(op.desc)}</small></div><div class="op-detail-actions">${exportBtn}${editable?`<button class="btn soft" data-model-op-toggle="${op.key}" data-id="${m.id}">${on?'关闭配置':'开启配置'}</button>`:''}</div></div><div class="op-tabs">${tabs}</div><div class="op-body">${body}</div>${foot}</div>`;
}
document.addEventListener('change',e=>{
 if(!e.target.matches('.op-detail [data-op-basic]')&&!e.target.matches('.op-detail [data-op-checks] input'))return;
 if(e.target.type==='checkbox'){
  const pill=e.target.closest('.switch-pill');
  if(pill){const em=pill.querySelector('em');if(em)em.textContent=e.target.checked?'开启':'关闭'}
  if(e.target.classList.contains('invalid-field'))e.target.classList.remove('invalid-field');
 }
});
document.addEventListener('input',e=>{if(e.target.matches('[data-op-req]'))e.target.classList.remove('invalid-field')});


/* 审核态：只读展示厂商申请的模型用途与操作配置，不展示资源/镜像/运行参数；配置在授权通过（待部署）后开放 */
function modelDelistPendingReq(id){return (db.adminRequests||[]).find(r=>r.kind==='模型下架'&&r.status==='待复核'&&r.payload&&r.payload.delistModel===id)}
function modelDelistPending(id){return !!modelDelistPendingReq(id)}
function modelStatusForDisplay(m){return role==='sys'&&m&&m.status==='已上架'&&modelDelistPending(m.id)?'下架审核中':(m?m.status:'')}
const MODEL_FLOW_STATUS=['草稿','系统管理员审核中','驳回','授权管理员审核','待部署','已上架','已下架'];
const MODEL_IMPORT_STATUS=['未导入','导入中','导入成功'];
function flowStatusLabel(s){return ({'授权审批中':'授权管理员审核','已退回':'驳回','下架审核中':'已上架','待系统管理员审核':'系统管理员审核中'})[s]||s}
function flowStatusMatches(m,label){if(!label)return true;const raw=modelStatusForDisplay(m),cur=flowStatusLabel(raw);if(label==='已上架')return raw==='已上架'||raw==='下架审核中';if(label==='系统管理员审核中')return raw==='系统管理员审核中';if(label==='授权管理员审核')return raw==='授权审批中';if(label==='驳回')return raw==='已退回';return cur===label}
function modelImportStatus(m){return (m&&m.importStatus)||'未导入'}
function importStatusBadge(s){const c={'导入成功':'','导入中':'warn','未导入':'gray'}[s]||'gray';return `<span class="badge ${c}">${esc(s)}</span>`}
function modelHasVersionHistory(m){return !!m&&(m.source==='模型调优'||!!m.parent||(db.tasks||[]).some(t=>t.outputModel===m.id))}
function modelSpec(m){return (m&&m.config&&m.config.onlineSpecs&&m.config.onlineSpecs[0])||{}}
function modelApplyCards(m){const n=Number(modelSpec(m).cardCount);return n>0?n:((Number(m.fixedCards)||0)+(Number(m.dynamicCards)||0))}
function modelFileLabel(v){if(!v)return '对象存储导入';if(v==='object')return '对象存储导入';if(v==='local')return '本地文件';return v}
function modelBasicGrid(m){const basics=[['模型名称',m.name],['创建时间',m.created||'—'],['模型状态',modelStatusForDisplay(m)],['模型分类',m.type],['参数量',m.paramSize||'—'],['应用软件名称',m.appSoftware||'—'],['模型导入状态',statusBadge(modelImportStatus(m))],['预估算力卡型',m.cardType||'—'],['预估算力卡数量',modelApplyCards(m)+' 卡'],['更新时间',m.updated||'—'],['上架时间',m.listedAt||'—'],['模型标签',(m.tags||[]).join('、')||'—'],['模型框架',m.framework||'—'],['镜像名称',m.imageName||'—'],['镜像版本',m.imageVersion||'—'],['本地模型文件',m.file||'—'],['模型网络',m.network||'—'],['模型用途描述',m.desc||'—']];return `<div class="model-basic-grid">${basics.map(x=>`<div class="${x[0]==='模型用途描述'?'span-all':''}"><span>${x[0]}</span><strong>${(x[0]==='模型状态'||x[0]==='模型导入状态')?x[1]:esc(String(x[1]))}</strong></div>`).join('')}</div>`;}
function modelConfigPage(id){
 const m=model(id); if(!m)return `${head('模型不存在','模型可能已删除。')}${btn('返回模型上架管理','route-models','soft')}`;
 if(!canViewModel(m))return `${head('无权查看','该模型未上架或未授权给本厂商。')}${btn('返回模型上架管理','route-models','soft')}`;
 const back=`<button class="btn soft" data-action="model" data-id="${m.id}">返回模型详情</button>`;
 return `${head(m.name+' · 操作配置',`模型编号 ${m.id} · 所属厂商 ${m.owner}`,back)}${modelOperationPanel(m,m.owner===db.unit)}`;
}
function modelDetail(id){
 const m=model(id); if(!m)return `${head('模型不存在','模型可能已删除。')}${btn('返回模型上架管理','route-models','soft')}`;
 if(!canViewModel(m))return `${head('无权查看','该模型未上架或未授权给本厂商。')}${btn('返回模型上架管理','route-models','soft')}`;
 const inReview=['系统管理员审核中','授权审批中'].includes(m.status), ownModel=m.owner===db.unit;
 const actions=`<span class="model-header-secondary">${m.status!=='已下架'?`<button class="btn soft" data-action="workflow-trace" data-id="${m.id}">流程跟踪</button>`:''}<button class="btn" data-action="route-models">返回目录</button></span><span class="model-header-primary">${ownModel&&role==='vendor'&&['草稿','已退回'].includes(m.status)?btn('编辑模型','edit-model','soft',`data-id="${m.id}"`):''}${ownModel&&role==='vendor'&&m.status==='草稿'?btn('提交上架审核','submit-model','primary',`data-id="${m.id}"`):''}${ownModel&&role==='vendor'&&m.status==='已退回'?btn('补充材料并重新提交','update-model-docs','primary',`data-id="${m.id}"`):''}${ownModel&&role==='vendor'&&inReview?btn('撤回申请','withdraw-model','soft',`data-id="${m.id}"`):''}${role==='sys'&&m.status==='系统管理员审核中'?btn('审核处理','review','primary',`data-id="${m.id}"`):''}${role==='security'&&m.status==='授权审批中'?btn('授权审批处理','review','primary',`data-id="${m.id}"`):''}${role==='sys'&&m.status==='已上架'?(modelDelistPending(m.id)?btn('撤销下架','withdraw-delist','soft',`data-id="${m.id}"`):btn('下架模型','delist-model','danger',`data-id="${m.id}"`)):''}</span>`;
 const pendingDelist=role==='sys'&&m.status==='已上架'&&modelDelistPending(m.id);
 return `${head(m.name,`模型编号 ${m.id} · 所属厂商 ${m.owner}`,actions)}${pendingDelist?'<div class="banner warning">该模型已提交下架申请，正在等待授权管理员审核；审核期间列表显示「下架审核中」，可在授权管理员处理前撤销下架申请。</div>':''}${modelDetailSections(m,inReview)}`;
}
function vendorApprovalDetailPanels(m){return m.approvedQuota!=null?panel('算力批复',quotaCompareBlock(m)):''}
function modelDetailSections(m,inReview){
  const canEdit=m.owner===db.unit&&role==='vendor'&&['草稿','已退回'].includes(m.status);
  return `${reviewMaterialTabs(m,{edit:canEdit})}${vendorApprovalDetailPanels(m)}`;
}
function tuningPage(id){if(id==='dev-env')return `${head('开发环境','统一查看可用训练环境与资源规格。')}${panel('可用开发环境',table(['环境名称','镜像 / 框架','算力卡','状态','操作'],[tr(['通用训练环境','MindSpore 2.4 · CANN 8.0','昇腾 910B-3',statusBadge('运行中'),'<button class="link" data-action="env-detail" data-env="general">查看详情</button>']),tr(['昇腾开发环境','MindSpore 2.3 · CANN 8.0','Atlas 300I DUO',statusBadge('可用'),'<button class="link" data-action="env-detail" data-env="ascend">查看详情</button>'])]))}`;const meta={incremental:['增量预训练','使用新增语料继续训练基础模型。','增量预训练'],supervised:['有监督微调','基于问答、文本或多模态标注数据进行监督微调。','有监督微调'],preference:['偏好对齐','通过偏好数据优化模型回答风格与排序。','偏好对齐'],distillation:['模型蒸馏','配置教师模型与蒸馏数据，生成轻量模型。','模型蒸馏'],compression:['模型压缩','配置量化策略并查看压缩任务结果。','压缩'],evaluation:['模型评估','使用评测数据查看性能、安全、偏见和鲁棒性指标。','评估']}[id];if(!meta)return tasksPage();const items=role==='vendor'?own(db.tasks):db.tasks;return `${head(meta[0],meta[1],role==='vendor'?`<button class="btn primary" data-action="route-task-new" data-kind="${id}">＋ 创建任务</button>`:'')}<div class="banner">模型调优菜单当前为演示目录。任务数据仍按厂商隔离，创建后的任务会出现在“训练任务”。</div>${panel('操作流程',`<div class="steps-flow"><div class="flow-node"><strong>1. 选择模型</strong>选择本单位已上架模型或草稿</div><span class="flow-arrow">→</span><div class="flow-node"><strong>2. 配置数据与资源</strong>选择数据集、算力卡和训练参数</div><span class="flow-arrow">→</span><div class="flow-node"><strong>3. 运行并查看结果</strong>跟踪任务进度与输出模型</div></div>`)}${panel('近期任务',table(['任务','模型','关联数据集','类型','状态','进度','操作'],items.filter(t=>(t.stage||t.type)===meta[2]||t.type===meta[2]).map(t=>tr([t.name,model(t.model)?.name||'—',db.datasets?.find(d=>d.id===t.dataset)?.name||'—',t.type,statusBadge(t.status),`${t.progress}%`,`<button class="link" data-action="task" data-id="${t.id}">查看</button>`])),'暂无此类任务。点击“创建任务”开始配置。'))}`}
function approvalsPage(){
  const waiting=db.models.filter(m=>role==='sys'?m.status==='系统管理员审核中':role==='security'?m.status==='授权审批中':['系统管理员审核中','授权审批中'].includes(m.status));
  const history=db.models.filter(m=>['待部署','已上架','已退回'].includes(m.status));
  const admins=(db.adminRequests||[]).filter(r=>r.approver===role&&r.status==='待复核'&&r.requestRole!==role);
  const adminDone=(db.adminRequests||[]).filter(r=>r.approver===role&&['已复核通过','已驳回','已撤回'].includes(r.status));
  const sub=role==='sys'?'系统管理员审核模型上架申请，核验申请材料、模型资料与镜像部署规格，通过后提交授权管理员审批。':role==='security'?'授权管理员在此确认模型上架授权，并处理应用接入、权限变更等事项；确认后交由厂商部署，退回则直接进入厂商提交人待办。':'查看全部审批申请与流转记录。';
  const waitRows=waiting.map(m=>tr([m.name,m.version,m.owner,m.updated,statusBadge(m.status),`<button class="link" data-action="review" data-id="${m.id}">去审核</button>`])).concat(admins.map(r=>tr([r.summary,r.kind,r.requester||'',r.created||'',statusBadge(r.status),`<button class="btn small primary" data-triad="approve" data-id="${r.id}">批准</button> <button class="btn small danger" data-triad="reject" data-id="${r.id}">拒绝</button>`])));
  const doneRows=history.map(m=>tr([m.name,m.version,statusBadge(m.status),m.updated,`<span class="muted">${(m.flow||[]).length} 个节点</span>`,`<button class="link" data-action="review-detail" data-id="${m.id}">审批详情</button>`])).concat(adminDone.map(r=>tr([r.summary,r.kind,statusBadge(r.status),r.reviewedAt||r.created||'','<span class="muted">管理审批</span>',`<span class="muted">${r.status==='已撤回'?'申请人已撤回':'已办结'}</span>`])));
  return `${head('审核管理',sub)}<div class="banner">审批顺序：厂商提交申请材料 → 系统管理员审核 → 授权管理员确认上架 → 厂商部署 → 开放模型预览。应用接入与高风险权限变更等授权事项也在本页处理，审批意见和每次流转都会保留。</div>${panel('待我处理',table(['事项','类型/版本','来源','申请时间','当前环节','操作'],waitRows,'当前没有待处理申请。'))}${panel('我已处理',table(['事项','类型/版本','状态','更新时间','流程跟踪','操作'],doneRows,'当前没有已处理申请。'))}`
}

/* 审核页 4 个页签：基本信息 / 模型权重文件 / 镜像文件 / 上架审核材料 */
function detailGrid(rows,span){const sp=span||[];return `<div class="detail-grid">${rows.map(([k,v])=>`<div class="detail${sp.includes(k)?' span-all':''}"><label>${k}</label><strong>${esc(String(v))}</strong></div>`).join('')}</div>`}
function quotaCompareBlock(m){
  const apply=modelApplyCards(m);
  const approved=(m.approvedQuota!=null&&m.approvedQuota!=='')?Number(m.approvedQuota):null;
  return `<div class="quota-compare"><div class="quota-compare-h">申请算力资源 -&gt; 批复算力资源</div><div class="quota-compare-row"><span>加速卡</span><b>${apply} 卡 -&gt; ${approved==null?'待批复':approved+' 卡'}</b></div></div>`;
}
function approvalOpinionsBlock(m){
  const flow=m.flow||[];
  const f=(...terms)=>flow.find(x=>terms.some(t=>x.step&&x.step.includes(t)))||{};
  const sys=f('系统管理员审核通过','系统管理员审核退回','授权审批通过','领导审核通过');
  const auth=f('授权管理员确认上架','授权管理员退回修改','授权审批通过');
  const items=[['系统管理员审核意见',m.leaderNote||sys.note,m.leaderReviewedAt||sys.time],['授权管理员确认意见',m.authNote||auth.note,m.authReviewedAt||auth.time]].filter(x=>x[1]);
  return items.length?items.map(x=>`<div class="callout"><b>${x[0]}</b><small class="review-time">${esc(x[2]||'')}</small><p>${esc(x[1])}</p></div>`).join(''):'<div class="empty">暂无审批意见</div>';
}
function reviewMaterialTabs(m,opts){
  const img=imageById(m.imageId),files=imageFiles(img);
  const spec=(m.config&&m.config.onlineSpecs&&m.config.onlineSpecs[0])||{};
  const wf=(db.files||[]).find(f=>{const b=bucketById(f.bucket);return ((b?b.name+'/':'')+f.name)===m.objectPath});
  const wfBucket=wf?((bucketById(wf.bucket)||{}).name||''):'';
  const pathBucket=String(m.objectPath||'').includes('/')?String(m.objectPath).split('/')[0]:'';
  const weight=detailGrid([['文件来源',modelFileLabel(m.fileSource)],['模型权重文件',m.objectPath||m.file||'—'],['文件格式',m.fileFormat||'—'],['文件大小',(wf&&wf.size)||m.objectSize||'—'],['存储桶',wfBucket||pathBucket||'—'],['本地文件名',m.file||'—']]);
  const imgHead=detailGrid([['镜像名称',m.imageName||img?.name||'—'],['镜像版本',m.imageVersion||'—'],['镜像架构',img?.arch||'—'],['芯片类型',img?.chip||'—']]);
  const imgRows=files.map(f=>tr([esc(f.version||'—'),esc(f.tag||'—'),esc(f.size||'—'),esc(f.address||'—'),esc(f.uploader||'—'),esc(f.updated||'—')]));
  const specRows=detailGrid([
    ['预估算力卡类型',spec.cardType||m.cardType||'—'],
    ['预估算力卡数量',modelApplyCards(m)+' 卡'],
    ['启动命令',spec.startCommand||'—'],
    ['镜像工作空间',spec.workspace||'—'],
    ['部署方式',spec.deployMode||'—'],
    ['实例数下限',spec.instanceMin||'—'],
    ['实例数上限',spec.instanceMax||'—'],
    ['单实例节点数下限',spec.nodeMin||'—'],
    ['单节点卡数下限',spec.cardMin||'—'],
    ['单实例/节点CPU下限',spec.cpuMin||'—'],
    ['单实例/节点内存下限',spec.memMin||'—']
  ],['启动命令']);
  const matRows=(m.attachments||[]).map((x,i)=>{const key=m.id+':'+i;return tr([esc(x.title||requiredModelDocs[i]?.title||'申请材料'),esc(x.name||'未上传'),esc((x.name||'').split('.').pop()||'—'),formatFileSize(x.size),x.name?`<button class="link" data-doc-review="${key}">${isPreviewableAttachment(x.name)?'预览':'下载查看'}</button>`:'未上传'])});
  const tabs=[['base','基本信息'],['weight','模型权重文件'],['image','镜像文件'],['spec','镜像与部署规格'],['materials','上架审核材料']];
  if(window.reviewMaterialFor!==m.id){window.reviewMaterialFor=m.id;window.reviewMaterialTab='base'}
  const active=tabs.some(t=>t[0]===window.reviewMaterialTab)?window.reviewMaterialTab:'base';
  let content='';
  if(active==='base')content=modelBasicGrid(m);
  if(active==='weight')content=weight;
  if(active==='image')content=imgHead+table(['镜像版本','镜像标签','镜像大小','镜像地址','上传人','更新时间'],imgRows,'暂无镜像文件。');
  if(active==='spec')content=specRows;
  if(active==='materials')content=table(['材料名称','文件名','格式','大小','状态'],matRows,'暂无审核材料。')+(opts&&opts.edit?`<div class="toolbar-end"><button class="btn soft" data-action="update-model-docs" data-id="${m.id}">重新上传材料</button></div>`:'');
  return `<section class="panel review-materials"><div class="model-detail-tabs">${tabs.map(t=>`<button type="button" class="tab ${active===t[0]?'active':''}" data-review-material-tab="${t[0]}">${t[1]}</button>`).join('')}</div><div class="model-detail-content">${content}</div></section>`;
}
function reviewStageBar(active){
  const steps=[['提交上架申请','厂商提交模型上架申请'],['系统管理员审核','核验材料并批复算力资源'],['授权管理员审核','核对算力并确认上架'],['模型部署','厂商部署服务并开放预览']];
  return `<div class="steps review-steps">${steps.map((s,i)=>`<div class="step ${i<active?'done':i===active?'current':''}"><b>${i+1}. ${s[0]}${i===active?' · 当前环节':''}</b><small>${s[1]}</small></div>`).join('')}</div>`;
}
function reviewPage(m){
  const actions=`<span class="model-header-secondary">${m.status!=='已下架'?`<button class="btn soft" data-action="workflow-trace" data-id="${m.id}">流程跟踪</button>`:''}<button class="btn" data-action="route-approvals">返回审核管理</button></span>`;
  const stage=role==='sys'?1:2;
  const quotaInput=role==='sys'
    ? `<div class="quota-field"><label for="approvedQuota">批复配额 <em>*</em></label><div class="quota-input-wrap"><input id="approvedQuota" class="input" type="number" min="0" step="1" placeholder="请输入非负整数" value="${m.approvedQuota!=null?esc(String(m.approvedQuota)):''}"><span class="quota-unit">卡</span></div><small class="field-help">请输入非负整数；申请算力资源 ${modelApplyCards(m)} 卡</small></div>`
    : '';
  const secBlocks=role==='security'
    ? `${quotaCompareBlock(m)}${m.leaderNote?`<div class="callout"><b>系统管理员审核意见</b><small class="review-time">${esc(m.leaderReviewedAt||'')}</small><p>${esc(m.leaderNote)}</p></div>`:'<div class="callout">系统管理员尚未填写审核意见。</div>'}`
    : '';
  const hint=role==='sys'?'请核验申请材料、模型资料与镜像部署规格，填写批复算力资源后提交审核。':'请核对「申请算力资源 → 批复算力资源」与系统管理员意见，确认无误后确认上架。';
  const decision=`<section class="panel review-decision">
    <div class="panel-head"><h2>审批处理</h2><span class="badge warn">${role==='sys'?'系统管理员审核':'授权管理员审核'}</span></div>
    <small class="field-help review-hint">${hint}</small>
    ${quotaInput}${secBlocks}
    <div class="field"><label for="reviewNote">本次审核意见 <em>*</em></label><textarea id="reviewNote" class="textarea" placeholder="${role==='sys'?'请说明附件核验情况、问题项或批复依据':'请说明上架核对情况或审批依据'}" required></textarea></div>
    <div class="toolbar-end"><button class="btn" data-action="route-approvals">取消</button><button class="btn danger" data-action="reject" data-id="${m.id}">退回修改</button><button class="btn primary" data-action="approve" data-id="${m.id}">${role==='sys'?'审核通过':'确认上架'}</button></div>
  </section>`;
  return `${head(m.name,`模型编号 ${m.id} · 所属厂商 ${m.owner}`,actions)}${reviewStageBar(stage)}<div class="review-layout"><div class="review-main">${reviewMaterialTabs(m)}</div><aside class="review-side">${decision}</aside></div>`;
}
function reviewDetailPage(m){
 if(!m)return `${head('申请不存在','')}${btn('返回审核管理','route-approvals','soft')}`;
 const actions=`<span class="model-header-secondary">${m.status!=='已下架'?`<button class="btn soft" data-action="workflow-trace" data-id="${m.id}">流程跟踪</button>`:''}<button class="btn" data-action="route-approvals">返回审核管理</button></span>`;
 const result=`<section class="panel review-decision">
   <div class="panel-head"><h2>审批结论</h2>${statusBadge(m.status)}</div>
   ${m.approvedQuota!=null?quotaCompareBlock(m):'<div class="callout">暂无算力批复记录。</div>'}
   <div class="callout review-trace-tip">各环节审批人、时间与审批意见请点击右上角「流程跟踪」查看。</div>
 </section>`;
 return `${head('审批详情',`模型编号 ${m.id} · 所属厂商 ${m.owner}`,actions)}<div class="review-layout"><div class="review-main">${reviewMaterialTabs(m)}</div><aside class="review-side">${result}</aside></div>`;
}
function tasksPage(){const list=role==='vendor'?own(db.tasks):db.tasks;return `${head('训练任务','厂商用户可直接发起微调、增量预训练、偏好对齐、蒸馏、压缩和评估，无需审批。',role==='vendor'?btn('＋ 新建任务','route-task-new'):'')}<div class="tabs"><a class="tab active" href="#/tasks">任务列表</a><a class="tab" href="#/datasets">数据集管理</a></div>${panel('任务流程',`<div class="steps-flow"><div class="flow-node"><strong>1. 选择模型与数据集</strong>绑定本单位可用数据集</div><span class="flow-arrow">→</span><div class="flow-node"><strong>2. 训练 / 对齐 / 蒸馏 / 压缩 / 评估</strong>可分别发起任务并查看结果</div><span class="flow-arrow">→</span><div class="flow-node"><strong>3. 生成模型新版本</strong>保留模型血缘关系</div><span class="flow-arrow">→</span><div class="flow-node"><strong>4. 重新提交上架</strong>系统管理员审核与授权审批</div></div>`)}${panel('任务列表',`<div class="table-tools"><select id="taskTypeFilter" class="select"><option value="">全部任务类型</option><option>微调</option><option>增量预训练</option><option>有监督微调</option><option>偏好对齐</option><option>模型蒸馏</option><option>压缩</option><option>评估</option></select><span class="readonly">数据集、任务和输出模型均归属所属厂商</span></div>${table(['编号','任务名称','类型','关联模型','关联数据集','阶段','进度','状态','操作'],list.map(t=>tr([t.id,t.name,t.type,model(t.model)?.name||'模型版本',db.datasets?.find(d=>d.id===t.dataset)?.name||'未关联',t.stage||t.type,`${t.progress}%`,statusBadge(t.status),`<button class="link" data-action="task" data-id="${t.id}">详情</button>${t.status==='运行中'&&role==='vendor'&&t.owner===db.unit?`<button class="link" data-action="finish-task" data-id="${t.id}">模拟完成</button>`:''}`])))}`)}`}
function datasetsPage(){const list=role==='vendor'?own(db.datasets||[]):db.datasets||[];return `${head('数据集管理','统一管理微调训练集、评估集；数据集与任务都按厂商单位隔离。',role==='vendor'?'<button class="btn primary" data-dataset="add">＋ 新增数据集</button>':'')}<div class="tabs"><a class="tab" href="#/tasks">调优任务</a><a class="tab active" href="#/datasets">数据集管理</a></div>${panel('数据集清单',table(['数据集名称','用途','样本量','版本','所属厂商','状态','操作'],list.map(d=>tr([d.name,d.purpose,d.count.toLocaleString(),d.version,d.owner,statusBadge(d.status),`<button class="link" data-dataset="preview" data-id="${d.id}">查看详情</button>`])),'当前单位暂无数据集。'))}`}
function taskForm(){const types=['微调','增量预训练','有监督微调','偏好对齐','模型蒸馏','压缩','评估'];const routeKind=currentRoute.id&&currentRoute.id.startsWith('kind_')?currentRoute.id.slice(5):'';const type=types.includes(routeKind)?routeKind:'微调';const available=taskModelsFor(type);const sets=own(db.datasets||[]);const typeOptions=types.map(x=>`<option ${x===type?'selected':''}>${x}</option>`).join('');const modelOptions=taskModelOptions(type);return `${head('新建训练任务','选择本单位模型、任务类型和数据集，配置资源并启动任务。')}${panel('任务配置',`<form id="taskForm"><div class="form-grid"><div class="field"><label>任务类型</label><select class="select" name="type" id="taskType">${typeOptions}</select><small>只列出支持该任务类型的本单位模型。</small></div><div class="field"><label>关联模型</label><select class="select" name="model" id="taskModel" ${available.length?'':'disabled'}>${modelOptions||'<option value="">暂无支持该任务类型的模型</option>'}</select>${available.length?'':'<small>请先在模型操作配置中启用对应能力。</small>'}</div><div class="field"><label>训练 / 评估数据集</label><select class="select" name="dataset" required>${sets.map(d=>`<option value="${d.id}">${d.name} · ${d.purpose} · ${d.count} 条</option>`).join('')}</select>${sets.length?'':`<small>还没有可用数据集。<a href="#/datasets">先新增数据集</a></small>`}</div><div class="field"><label>运行资源</label><select class="select" name="resource"><option>标准 NPU 配额</option><option>高性能 NPU 配额</option></select></div><div class="field full"><label>任务说明 / 参数</label><textarea class="textarea" name="note" placeholder="说明训练目标、压缩参数或评估指标"></textarea></div></div><div class="toolbar-end"><button class="btn" type="button" data-action="route-tasks">取消</button><button class="btn primary" type="submit" ${available.length&&sets.length?'':'disabled'}>创建并运行</button></div></form>`)}`}
function taskDetail(id){const t=db.tasks.find(x=>x.id===id);if(!t)return `${head('任务不存在','')}`;if(role==='vendor'&&t.owner!==db.unit)return `${head('无权查看','该任务属于其他厂商，当前账号无权查看。')}${btn('返回任务列表','route-tasks','soft')}`;const d=db.datasets?.find(x=>x.id===t.dataset);return `${head(t.name,`任务 ${t.id} · ${t.type}`,btn('返回任务列表','route-tasks','soft'))}${panel('模型迭代流程',`<div class="steps-flow"><div class="flow-node done"><strong>1. 选择模型</strong>${model(t.model)?.name||t.model}</div><span class="flow-arrow">→</span><div class="flow-node ${t.status==='已完成'?'done':'current'}"><strong>2. ${t.type}</strong>${t.status}</div><span class="flow-arrow">→</span><div class="flow-node ${t.type==='评估'?'done':(t.outputModel?'done':'')}"><strong>3. ${t.type==='评估'?'评估报告':'新版本'}</strong>${t.type==='评估'?'不生成模型版本':(t.outputModel?'已生成':'任务完成后生成')}</div><span class="flow-arrow">→</span><div class="flow-node ${t.outputModel&&model(t.outputModel)?.status!=='草稿'?'done':''}"><strong>4. 重新上架审核</strong>系统管理员审核 → 授权审批</div></div>`)}${statsCards([['任务类型',t.type,'无须审批'],['当前进度',t.progress+'%',''],['任务状态',t.status,'']])}${panel('任务配置与数据集',`<div class="detail-grid">${[['关联模型',model(t.model)?.name||t.model],['数据集',d?.name||'未关联'],['数据集版本',d?.version||'—'],['所属厂商',t.owner],['创建时间',t.created],['任务说明',t.note||'—']].map(x=>`<div class="detail"><label>${x[0]}</label><strong>${x[1]}</strong></div>`).join('')}</div><div class="progress" style="margin-top:14px"><i style="width:${t.progress}%"></i></div>`)}${t.status==='已完成'?panel('评估结果与后续操作',`<div class="detail-grid"><div class="detail"><label>综合评估得分</label><strong>92.4 / 100</strong></div><div class="detail"><label>压缩率</label><strong>${t.type==='压缩'?'减少 38%':'不适用'}</strong></div><div class="detail"><label>任务结论</label><strong>达到预期目标</strong></div></div><p class="toolbar-end">${t.outputModel?`<button class="btn soft" data-action="lineage" data-id="${t.outputModel}">查看模型血缘</button> ${role==='vendor'&&t.owner===db.unit?`<button class="btn primary" data-action="model" data-id="${t.outputModel}">进入新版本并提交上架</button>`:''}`:role==='vendor'&&t.owner===db.unit&&t.type!=='评估'?`<button class="btn primary" data-action="make-version" data-id="${t.id}">生成模型新版本</button>`:''}</p><div class="callout">${t.type==='评估'?'评估任务只输出评估报告，不生成模型新版本。':'新版本从草稿开始，提交后必须重新完成系统管理员审核和授权审批，通过后等待厂商部署。'}</div>`):panel('任务运行日志',`<div class="activity"><i></i><div>已关联数据集 ${d?.name||'未关联'} 并提交任务<small>${t.created}</small></div></div><div class="activity"><i></i><div>任务处理中，当前进度 ${t.progress}%<small>演示任务进度由模拟操作更新</small></div></div>${role==='vendor'&&t.owner===db.unit?btn('模拟任务完成','finish-task','soft',`data-id="${t.id}"`):''}`)}`}
function lineagePage(id){const m=model(id);if(!m)return head('模型不存在','');if(!canViewModel(m))return `${head('无权查看','该模型未上架或未授权给本厂商。')}${btn('返回模型上架管理','route-models','soft')}`;const lineage=[];let cur=m;while(cur){lineage.unshift(cur);cur=cur.parent?model(cur.parent):null}const children=db.models.filter(x=>x.parent===m.id);const task=db.tasks.find(x=>x.outputModel===m.id);return `${head('模型血缘',`${m.name} ${m.version} · 血缘记录追溯来源模型、数据集、调优任务和发布状态。`,btn('返回模型详情','model','soft',`data-id="${m.id}"`))}${panel('版本来源链',`<div class="steps-flow">${lineage.map((v,i)=>`${i?'<span class="flow-arrow">→</span>':''}<div class="flow-node ${i===lineage.length-1?'current':'done'}"><strong>${v.name}</strong>${v.version}<br>${v.source||'原始上传'}<br>${statusBadge(v.status)}</div>`).join('')}</div>`)}${panel('本版本生成依据',task?`<div class="detail-grid">${[['来源任务',task.name],['任务类型',task.type],['使用数据集',db.datasets?.find(d=>d.id===task.dataset)?.name||'未关联'],['所属厂商',task.owner],['模型文件',m.file],['当前上架状态',m.status]].map(x=>`<div class="detail"><label>${x[0]}</label><strong>${x[1]}</strong></div>`).join('')}</div>`:`<div class="callout">这是初始模型版本，通过统一存储上传，暂无父版本或调优任务。</div>`)}${panel('后续版本',table(['版本','来源','状态','操作'],children.map(v=>tr([v.version,v.source,statusBadge(v.status),`<button class="link" data-action="model" data-id="${v.id}">查看</button>`])),'当前没有基于此版本生成的后续版本。'))}`}

function deploymentsPage(){
 const mine=role==='vendor'?own(db.deployments):db.deployments;
 const shared=role==='vendor'?visibleItems(db.deployments,'部署服务').filter(x=>x.owner!==db.unit):[];
 const list=[...mine,...shared];
 const tabs=['全部服务','运行中','启动中','已暂停','启动失败','已阻断'];
 const active=window.wbServiceTab||'全部服务';
 const rows=list.filter(s=>active==='全部服务'||s.status===active).map(s=>{const canManage=role==='vendor'&&s.owner===db.unit;return tr([s.name,s.owner,db.apps.filter(a=>appLinkedServices(a).some(x=>x.id===s.id)).length,s.env,s.instances,`<code>${s.endpoint}</code>`,statusBadge(s.status),`<button class="link" data-action="service-detail" data-id="${s.id}">详情</button>${s.status==='运行中'&&model(s.model)&&expConfigSaved(model(s.model))?`<button class="link" data-action="service-preview" data-id="${s.id}">预览</button>`:''}${canManage&&model(s.model)?`<button class="link" data-action="exp-config" data-id="${s.model}">预览配置</button>`:''}${canManage?(s.status==='启动中'?'<button class="link" disabled>启动中</button>':`<button class="link" data-action="toggle-service" data-id="${s.id}">${s.status==='运行中'?'暂停':'启动'}</button>`):''}`])});
 const tip=role==='vendor'?`<div class="banner">当前身份：<b>${esc(db.unit)}</b>。本单位部署的服务共 <b>${mine.length}</b> 个（含启动中），全部列在下方；另有 <b>${shared.length}</b> 个跨厂商授权共享服务（仅显示运行中）。</div>`:'<div class="banner">平台全部部署服务；可按所属单位查看各厂商已部署的模型服务。</div>';
 return `${head('统一服务/API','部署模型后形成可复用的接口服务（类似短信网关）；本单位部署全部可见（含启动中），授权共享服务仅显示运行中。',role==='vendor'?btn('＋ 新建部署服务','route-deploy-new'):'')}${flowCards([['选择模型版本','选择要部署的模型与具体版本；部署服务固定绑定该版本。'],['选择推理镜像','选择本厂商维护的推理镜像，平台自动匹配镜像版本与架构信息。'],['选择资源组与实例','选择弹性扩展资源组或固定算力资源组，确认可用配额后配置实例数、加速卡、CPU 和内存。'],['配置并启动服务','配置挂载路径、启动命令、访问方式、环境变量等参数，提交后平台启动实例并生成调用地址。']],'模型部署流程')}${tip}<div class="wb-listcard">${wbTabs(tabs,active,'service')}${table(['服务名称','所属单位','关联应用数','环境','实例数','调用地址','状态','操作'],rows,'当前页签下暂无服务。')}</div>`;
}
/* ===== 部署服务 · 新建部署服务（自 index-standalone.html 引入） ===== */
/* ===== 部署服务 · 新建部署服务（字段口径以产品参考页为准） ===== */
/* 部署可选镜像：统一取自「模型资源管理 → 镜像资源」，不再区分预置 / 自定义 */
const DEPLOY_IMAGES=[
  {name:'mindspore2.3-cann8.0-openeuler24.03-arm',version:'v1',arch:'ARM',chip:'NPU',owner:'平台',desc:'MindSpore 2.3 + CANN 8.0，昇腾 NPU 推理镜像'},
  {name:'mindie1.0-cann8.0-openeuler24.03-arm',version:'v1',arch:'ARM',chip:'NPU',owner:'平台',desc:'MindIE 1.0 + CANN 8.0，昇腾 NPU 推理镜像'}
];
function deployImageList(){
  const imgs=(typeof visibleImages==='function'?visibleImages():(db.images||[])).filter(img=>imageFiles(img).length);
  if(!imgs.length)return DEPLOY_IMAGES.slice();
  return imgs.map(img=>{
    const f=[...imageFiles(img)].sort((a,b)=>String(a.updated||'').localeCompare(String(b.updated||''))).pop()||{};
    return {name:img.name,version:f.version||'—',tag:f.tag||'',arch:img.arch,chip:img.chip,owner:img.owner||'平台',desc:img.desc||'',pkg:f.package||''};
  });
}
const DEPLOY_FRAMEWORKS=[
  {type:'平台预置框架',name:'MindSpore Serving 1.8',desc:'昇腾生态推理框架'},
  {type:'平台预置框架',name:'MindIE 1.0',desc:'昇腾高性能推理引擎'},
  {type:'自定义框架',name:'自定义启动脚本',desc:'自备框架，需要在启动命令中指定工作空间与入口脚本'}
];
const DEPLOY_MOUNT_TARGETS=['/root','/work','qwen3.6-27b','qwen38-27b-newcode2','filestorage','sft_smoke_output','kitti_V1','图文问答对_V1','Qwen3-4b-阿里提供数据集_V1'];
function dfRgList(){return (db.resourceGroups||[]).filter(g=>g.status==='启用'&&(g.scenes||[]).includes('推理'))}
function dfQuota(){const l=dfRgList(),total=l.reduce((n,g)=>n+(Number(g.cardTotal)||0),0),used=l.reduce((n,g)=>n+(Number(g.cardUsed)||0),0);return {total,used,remain:Math.max(0,total-used)}};
function dfOptions(list,sel){return list.map(x=>`<option ${x===sel?'selected':''}>${esc(x)}</option>`).join('')}
function dfSwitch(name,on,note=''){return `<label class="df-switch"><input type="checkbox" name="${name}" ${on?'checked':''}><span></span>${note?`<em>${esc(note)}</em>`:''}</label>`}
function dfModelList(){const picked=own(db.models).filter(m=>['待部署','已上架','草稿'].includes(m.status));return picked.length?picked:own(db.models)}
function dfEmptyRow(cols){return `<tr class="df-empty-row"><td colspan="${cols}">暂无数据</td></tr>`}

function dfRgOcc(g){const total=Number(g.cardTotal)||0,used=Number(g.cardUsed)||0;if(!total)return {label:'空闲',cls:'is-idle'};return used/total>=0.8?{label:'拥挤',cls:'is-busy'}:{label:'空闲',cls:'is-idle'}}
function dfRgList(type){return (db.resourceGroups||[]).filter(g=>g.status==='启用'&&(g.scenes||[]).includes('推理')&&(!type||g.rgType===type))}
function deployModelList(){return visibleItems(db.models,'模型目录').filter(m=>['待部署','已上架'].includes(m.status)&&modelImportStatus(m)==='导入成功')}
function vendorImages(owner){return (db.images||[]).filter(img=>(img.owner||'平台')===owner&&imageFiles(img).length)}
function deployModelNotice(m){
  if(!m||m.owner===db.unit)return '';
  const imgs=vendorImages(m.owner);
  if(!imgs.length)return `<div class="df-notice is-warn"><b>需先导入镜像资源</b>「${esc(m.owner)}」的模型需先由该厂商在「模型资源管理 → 镜像资源」导入对应运行镜像，否则不能部署。<button type="button" class="link" data-action="route-assets">去导入镜像</button></div>`;
  const img=imgs[imgs.length-1],ver=imageLatest(img);
  return `<div class="df-notice is-ok">已匹配「${esc(m.owner)}」的镜像资源：${esc(img.name)}${ver&&ver!=='—'?' · '+esc(ver):''}，可用于该模型部署。</div>`;
}

function deployImagesFor(m){
  const owner=m?.owner||db.unit,ok=img=>(img.scenes||[]).includes('推理')&&imageFiles(img).length;
  const custom=(db.images||[]).filter(img=>(img.owner||'平台')===owner&&ok(img));
  const platform=(db.images||[]).filter(img=>(img.owner||'平台')==='平台'&&ok(img));
  return [...custom,...platform.filter(p=>!custom.some(c=>c.id===p.id))];
}
function deploySyncImageSelection(imageId,selectedVersion){
  const img=(db.images||[]).find(x=>x.id===imageId),files=img?imageFiles(img):[],vSel=document.querySelector('#deployImageVersion');
  if(vSel){vSel.innerHTML=files.map(f=>`<option value="${esc(f.version)}">${esc(f.version)} · ${esc(f.tag||'')}</option>`).join('');if(selectedVersion&&files.some(f=>f.version===selectedVersion))vSel.value=selectedVersion}
}
function deployImageLabel(img){const v=imageLatest(img);return img.name+(v&&v!=='—'?' · '+v:'')}
function deploySetModel(id){
  const m=model(id);if(!m)return;
  const target=document.querySelector('#deployModelSelect'),hid=document.querySelector('#deployModelId'),label=document.querySelector('#deployModelName'),notice=document.querySelector('#deployModelNotice');
  if(target)target.value=m.id;if(hid)hid.value=m.id;if(label)label.value=m.name+' '+(m.version||'');
  if(notice)notice.innerHTML=deployModelNotice(m);
  const img=deployImagesFor(m)[0],im=document.querySelector('#deployImage'),inp=document.querySelector('#deployImageName'),name=document.querySelector('#deployImageNameValue');
  if(im)im.value=img?img.id:'';if(name)name.value=img?img.name:'';if(inp)inp.value=img?deployImageLabel(img):'';deploySyncImageSelection(img?img.id:'');const ap=document.querySelector('#deployApplyName');if(ap)ap.value=m.name;const as=document.querySelector('#deployAppSystem');if(as)as.value=m.appSoftware||'—';deploySyncInferName();const expMount=document.querySelector('#deployExpMount');if(expMount){expMount.innerHTML=expFormHtml(m,role==='vendor',{embedded:true,noHead:true,noFoot:true});if(typeof decorateHelp==='function')decorateHelp(expMount)}const est=expDraftFor(m),etog=document.querySelector('#deployExpToggle');if(etog)etog.checked=est.enabled;const ett=document.querySelector('#deployExpToggleText');if(ett)ett.textContent=est.enabled?'开启':'关闭';
}
function deployModelPicker(){
  const list=deployModelList();
  const rows=list.map(m=>`<tr class="df-rg-row" data-deploy-model-id="${m.id}"><td class="df-pick-cell"><span class="df-pick-dot"></span></td><td><b>${esc(m.name)} ${esc(m.version||'')}</b><div class="muted">${esc(m.name)}</div></td><td>${esc(m.type||'—')}</td><td>${esc(m.framework||'—')}</td><td>${esc(m.updated||'—')}</td></tr>`).join('');
  openModal('选择模型',`<div class="df-table-wrap"><table class="df-table"><thead><tr><th></th><th>模型版本名称</th><th>模型分类</th><th>模型框架</th><th>更新时间</th></tr></thead><tbody>${rows||dfEmptyRow(5)}</tbody></table></div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button></div>`);
}
function deployImagePicker(){
  const m=model(document.querySelector('#deployModelSelect')?.value)||deployModelList()[0],list=deployImagesFor(m);
  const rows=list.map(i=>{const v=imageLatest(i);return `<tr class="df-rg-row" data-deploy-image-id="${i.id}"><td class="df-pick-cell"><span class="df-pick-dot"></span></td><td><b>${esc(i.name)}</b><div class="muted">${esc(v)}</div></td><td>${esc((i.scenes||[]).join(' / ')||'—')}</td><td>${esc(i.arch||'—')}</td><td>${esc(i.chip||'—')}</td><td>${esc(i.updated||'—')}</td></tr>`}).join('');
  openModal('选择推理镜像',`<div class="df-table-wrap"><table class="df-table"><thead><tr><th></th><th>镜像名称 / 版本</th><th>适用场景</th><th>架构</th><th>芯片类型</th><th>更新时间</th></tr></thead><tbody>${rows||dfEmptyRow(6)}</tbody></table></div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button></div>`);
}
function appSystemDict(){return (db.appSystems||[]).filter(x=>(x.status||'启用')==='启用')}
function nextDeploySerial(){const d=new Date(),ymd=String(d.getFullYear())+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0'),prefix='S'+ymd+'-';const nums=(db.deployments||[]).map(x=>String(x.serial||'')).filter(s=>s.startsWith(prefix)).map(s=>Number(s.slice(prefix.length))||0);return prefix+String((nums.length?Math.max(...nums):0)+1).padStart(3,'0')}
function composeInferName(p){return [p.serial,p.applyName,p.appSystem,p.custom].map(x=>String(x||'').trim()).filter(Boolean).join('-')}
function inferNameExists(name){return (db.deployments||[]).some(s=>s.name===name)}
function inferNameIssue(base,custom){
  const full=composeInferName({...base,custom});
  const invalid=custom.match(/[^A-Za-z0-9_\-一-鿿 .]/u);
  if(custom.length>20)return `后缀最多 20 字，请删减 ${custom.length-20} 字`;
  if(invalid)return `后缀不支持「${invalid[0]}」，请删除或替换`;
  if(full.length>80)return `全名最多 80 字，请缩短${custom?'后缀':'模型或应用名称'}`;
  if(inferNameExists(full))return '名称已存在，请'+(custom?'修改':'添加')+'后缀';
  return '';
}
function deploySyncInferName(){const p=document.querySelector('#deployInferNamePreview'),hint=document.querySelector('#deployInferUniqueHint'),prefixEl=document.querySelector('#deployInferPrefix'),suffix=document.querySelector('#deployCustomName');if(!p)return;const v=id=>String(document.querySelector(id)?.value||'').trim();const base={serial:v('#deploySerial'),applyName:v('#deployApplyName'),appSystem:v('#deployAppSystem')};const prefix=composeInferName(base),custom=v('#deployCustomName'),full=composeInferName({...base,custom});if(prefixEl)prefixEl.textContent=prefix||'—';p.textContent=full||'—';p.title=full;const error=inferNameIssue(base,custom);if(hint){hint.textContent=error||(full?'✓ 名称可用':'');hint.className='infer-unique '+(error?'dup':'ok')}if(suffix){suffix.setCustomValidity(error);suffix.setAttribute('aria-invalid',String(!!error))}const fb=p.parentElement;if(fb&&fb.classList.contains('dv-name-check')){const selModel=!!(document.querySelector('#deployModelId')?.value||document.querySelector('#deployModelSelect')?.value);fb.hidden=!selModel;p.hidden=!custom||!!error;p.title=full}}
/* 仅「推理服务名称」一个字段的 V3 展示：前缀+后缀拼成一行（自动短横线连接），下方实时名称检查条 */
function setupInferNameField(){
  const prefixEl=document.querySelector('#deployInferPrefix');if(!prefixEl)return;
  const naming=prefixEl.closest('.field');if(!naming||naming.classList.contains('infer-v3'))return;
  const suffix=document.querySelector('#deployCustomName'),fullName=document.querySelector('#deployInferNamePreview'),hint=document.querySelector('#deployInferUniqueHint');
  if(!suffix||!fullName||!hint)return;
  naming.classList.add('infer-v3');
  suffix.placeholder='选填后缀，如生产';
  const lab=naming.querySelector('label');if(lab)lab.htmlFor=suffix.id;
  naming.querySelectorAll('.infer-tag').forEach(x=>x.remove());
  const help=naming.querySelector('.field-help');if(help)help.remove();
  naming.insertAdjacentHTML('beforeend','<div class="dv-auto-name">选择模型后自动生成，可追加自定义后缀</div>');
  const feedback=fullName.parentElement;feedback.className='dv-name-check';feedback.replaceChildren(hint,fullName);
  suffix.setAttribute('aria-describedby',hint.id);suffix.setAttribute('aria-label','推理服务名称自定义后缀');
  const combo=document.createElement('div');combo.className='dv-combo';
  combo.append(naming.querySelector('.infer-assembled'),naming.querySelector('.infer-part'));
  combo.firstChild.insertAdjacentHTML('afterend','<span class="dv-join" aria-hidden="true">-</span>');
  const anchor=document.querySelector('#deployAppSystem');if(anchor)anchor.after(combo);else naming.prepend(combo);
}
function openInferNameModal(s){
  if(!['sys','security'].includes(role)){toast('仅系统管理员与授权管理员可修改推理服务名称');return}
  const inf=s.inferName||{},serial=s.serial||inf.serial||nextDeploySerial(),cur=inf.appSystem||'',opts=[...new Set([...appSystemDict().map(x=>x.name),...(cur?[cur]:[])])],apply=inf.applyName||model(s.model)?.name||'';
  openModal('修改推理服务名称',`<form id="inferNameForm" data-id="${s.id}"><div class="banner">推理服务名称由「系统部署流水号 + 申请名称 + 应用系统名称 + 自定义」组成；系统部署流水号由平台生成，不可修改。</div><div class="form-grid wizard-form-grid"><div class="field"><label>系统部署流水号</label><input class="input" value="${esc(serial)}" readonly></div><div class="field"><label>申请名称 <em>*</em></label><input class="input" name="applyName" required maxlength="40" value="${esc(apply)}"></div><div class="field"><label>应用系统名称 <em>*</em></label><select class="select" name="appSystem" required><option value="">请选择应用系统</option>${opts.map(x=>`<option ${x===cur?'selected':''}>${esc(x)}</option>`).join('')}</select></div><div class="field"><label>自定义</label><input class="input" name="customName" maxlength="20" value="${esc(inf.custom||'')}" placeholder="选填"></div></div><div class="infer-preview">推理服务名称：<b id="inferNamePreview">${esc(composeInferName({serial,applyName:apply,appSystem:cur,custom:inf.custom||''}))}</b></div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">保存</button></div></form>`);
}
function deployBasicSection(){
  const models=deployModelList();
  const preselect=currentRoute.id&&models.some(m=>m.id===currentRoute.id)?currentRoute.id:(models[0]?.id||'');
  const sel=model(preselect),imgs=deployImagesFor(sel),img=imgs[0],imgFiles=img?imageFiles(img):[];
  const serial=nextDeploySerial(),appSoftware=sel?.appSoftware||'—';
  return `<div class="field"><label>推理服务名称 <em>*</em></label>
    <div class="infer-assembled"><span class="infer-tag">系统部署流水号 + 模型名称 + 应用软件名称（自动拼装）</span><div class="infer-prefix" id="deployInferPrefix">${esc(composeInferName({serial,applyName:sel?sel.name:'',appSystem:appSoftware}))}</div></div>
    <input type="hidden" name="serial" id="deploySerial" value="${esc(serial)}">
    <input type="hidden" name="applyName" id="deployApplyName" value="${esc(sel?sel.name:'')}">
    <input type="hidden" name="appSystem" id="deployAppSystem" value="${esc(appSoftware)}">
    <div class="infer-part"><span class="infer-tag">自定义</span><input class="input" name="customName" id="deployCustomName" placeholder="选填，如：生产 / 客服问答" aria-label="推理服务名称自定义后缀"></div>
    <div class="infer-preview">推理服务名称：<b id="deployInferNamePreview">—</b></div>
    <div class="infer-unique" id="deployInferUniqueHint" role="status"></div>
    <small class="field-help">前缀由部署流水号、模型名称和应用软件名称组成，系统自动加短横线；后缀选填、最多 20 字；全名最多 80 字，不能重名。</small></div>
  <div class="field"><label>模型配置 <em>*</em></label>
    <input type="hidden" name="modelMode" value="模型选择">
    <div class="df-inline">
      <input class="input" id="deployModelName" readonly value="${esc(sel?sel.name+' '+(sel.version||''):'暂无可用模型')}" placeholder="请选择模型">
      <button type="button" class="btn" data-action="deploy-pick-model">选择模型</button>
      <button type="button" class="btn" data-action="deploy-detail" data-kind="model">查看详情</button>
    </div>
    <input type="hidden" name="modelTarget" id="deployModelSelect" value="${esc(preselect)}">
    <input type="hidden" name="model" id="deployModelId" value="${esc(preselect)}">
    <div id="deployModelNotice">${deployModelNotice(sel)}</div>
    <small class="field-help">从「模型管理」选择可部署模型；仅镜像导入成功、且状态为待部署或已上架的模型可选；跨厂商模型需该厂商已上传推理镜像。</small></div>
  <div class="field"><label>推理镜像 <em>*</em></label>
    <div class="df-inline">
      <input class="input" id="deployImageName" readonly value="${img?esc(deployImageLabel(img)):'请选择推理镜像'}" placeholder="请选择推理镜像">
      <button type="button" class="btn" data-action="deploy-pick-image">选择镜像</button>
      <button type="button" class="btn" data-action="deploy-detail" data-kind="image">查看详情</button>
    </div>
    <input type="hidden" name="image" id="deployImage" value="${img?esc(img.id):''}">
    <input type="hidden" name="imageName" id="deployImageNameValue" value="${img?esc(img.name):''}">
    <input type="hidden" name="frameworkType" value="自定义镜像">
    <small class="field-help">仅可选择本厂商在「模型资源管理 → 镜像资源」中维护的推理镜像。</small></div>
  <div class="field"><label>镜像版本 <em>*</em></label>
    <select class="select" name="imageVersion" id="deployImageVersion">${imgFiles.map(f=>`<option value="${esc(f.version)}">${esc(f.version)} · ${esc(f.tag||'')}</option>`).join('')||'<option value="">暂无版本</option>'}</select>
    <small class="field-help">选择所选镜像下已导入的版本。</small></div>
  <input type="hidden" name="mountPath" value="/model">
  <div class="field"><label>部署方式 <em>*</em></label>
    <div class="df-radio-row">
      <label class="df-radio"><input type="radio" name="deployMode" value="标准部署" checked>标准部署</label>
      <label class="df-radio"><input type="radio" name="deployMode" value="分布式部署">分布式部署</label>
    </div>
    <small class="field-help">标准部署：单副本下 1 个实例运行；分布式部署：单副本下多个实例协调运行，适用于模型需要多机并行的场景。</small></div>
  <div class="field"><label>部署状态 <em>*</em></label>
    <div class="df-radio-row">
      <label class="df-radio"><input type="radio" name="workload" value="Deployment" checked><b class="df-badge">D</b>Deployment 部署无状态应用</label>
      <label class="df-radio"><input type="radio" name="workload" value="StatefulSet"><b class="df-badge">S</b>StatefulSet 部署有状态应用</label>
    </div>
    <small class="field-help">大部分情况选择 Deployment 即可；扩容、缩容、删除需要副本间有序时选择 StatefulSet。</small></div>`}
function deployResourceSection(){
  const tab=window.deployRgTab||'弹性扩展资源组';
  const rows=dfRgList(tab).map(g=>{const occ=dfRgOcc(g);return `<tr class="df-rg-row" data-action="rg-pick" data-id="${g.id}">
      <td class="df-pick-cell"><span class="df-pick-dot"></span></td>
      <td>${esc(g.name)}</td>
      <td>${esc(g.type||'算力卡')}</td>
      <td>${esc(g.gpuType||'--')}</td>
      <td><span class="df-occ ${occ.cls}">${occ.label}</span></td></tr>`}).join('');
  return `<div class="field"><label>资源组 <em>*</em></label>
    <div class="df-rg-head">
      <div class="df-rtabs" id="deployRgTabs">${['弹性扩展资源组','固定算力资源组'].map(x=>`<button type="button" class="df-rtag ${tab===x?'active':''}" data-action="deploy-rg-tab" data-tab="${x}">${x}</button>`).join('')}</div>
      <span class="df-picked">已选资源组：<b id="deployRgName">-</b></span>
    </div>
    <div class="df-table-wrap" id="deployRgTableWrap"><table class="df-table df-rg-table">
      <thead><tr><th class="df-pick-cell"></th><th>资源组名称</th><th>资源类型</th><th>加速卡类型</th><th>占用情况</th></tr></thead>
      <tbody id="deployRgBody">${rows||dfEmptyRow(5)}</tbody></table></div>
    <small class="field-help">弹性扩展资源组按共享卡池弹性分配；固定算力资源组提供固定卡独占保障。请选择适用于推理场景、且与模型镜像架构/芯片类型匹配的资源组。</small>
    <input type="hidden" name="rg" id="deployRg" value="">
    <div id="deployInstanceConfig" hidden>
      <div class="banner warning">在线服务占用资源为实例数 × 单实例资源配置，在线服务占用资源不得超出项目空间配额。当前项目空间加速卡剩余/总量：<b id="deployQuotaText">—</b></div>
      <div class="df-instance-grid">
        <div class="df-instance-card"><h4>实例总数配置</h4><div class="field"><label>运行实例</label><input class="input" type="number" name="instances" min="1" max="8" value="1"><small>请输入正整数</small></div></div>
        <div class="df-instance-card"><h4>单实例资源配置</h4><div class="form-grid">
          <div class="field"><label>使用加速卡</label><div class="df-unit"><input class="input" type="number" name="gpuCount" min="1" max="32" value="1"><span>卡</span></div><small id="deployGpuHelp">请输入[1-32]之间正整数</small></div>
          <div class="field"><label>使用CPU</label><div class="df-unit"><input class="input" type="number" name="cpu" min="1" max="10" value="10"><span>核</span></div><small id="deployCpuHelp">请输入[1-10]之间正整数</small></div>
          <div class="field"><label>使用内存</label><div class="df-unit"><input class="input" type="number" name="memory" min="1" max="60" value="60"><span>GB</span></div><small id="deployMemHelp">请输入[1-60]之间正整数</small></div>
        </div></div>
      </div>
    </div></div>`
}
function dfAccessRow(){return `<tr data-row="access">
  <td><input class="input df-cell" name="accessName" placeholder="请输入"></td>
  <td><input class="input df-cell" type="number" name="containerPort" placeholder="请输入"></td>
  <td><input class="input df-cell" type="number" name="exposePort" placeholder="请输入"></td>
  <td><div class="df-addr"><span>127.0.0.1:</span><input class="input df-cell" name="containerPath" placeholder="请输入"></div></td>
  <td><select class="select df-cell" name="protocol">${dfOptions(['TCP','UDP'],'TCP')}</select></td>
  <td><select class="select df-cell" name="accessType">${dfOptions(['HTTP','HTTPS'],'HTTP')}</select></td>
  <td><select class="select df-cell" name="scope">${dfOptions(['平台内','外部'],'平台内')}</select></td>
  <td><button type="button" class="link" data-action="deploy-del-row">删除</button></td></tr>`}
function dfEnvRow(){return `<tr data-row="env">
  <td><input class="input df-cell" name="envKey" placeholder="请输入"></td>
  <td><input class="input df-cell" name="envValue" placeholder="请输入"></td>
  <td><button type="button" class="link" data-action="deploy-del-row">删除</button></td></tr>`}
function dfCodeRow(){return `<tr data-row="code">
  <td><select class="select df-cell" name="codePath">${dfOptions(['/work/code','/work/dataset','/work/output'],'/work/code')}</select></td>
  <td><input class="input df-cell" name="codeMount" placeholder="请输入"></td>
  <td><select class="select df-cell" name="codePerm">${dfOptions(['读写','只读'],'读写')}</select></td>
  <td><button type="button" class="link" data-action="deploy-del-row">删除</button></td></tr>`}
function dfHostRow(){return `<tr data-row="host">
  <td><input class="input df-cell" name="hostAddress" placeholder="请输入"></td>
  <td><input class="input df-cell" name="hostConfig" placeholder="请输入"></td>
  <td><button type="button" class="link" data-action="deploy-del-row">删除</button></td></tr>`}

function deployBaseSection(){
  return `<div class="field"><label>工作空间</label><input class="input" name="workspace" value="/workspace"></div>
  <div class="field start-command-field"><label>启动命令 <em>*</em></label>
    <textarea class="textarea start-command" name="startCommand" required spellcheck="false" placeholder="请填写启动命令，例：tail -f"></textarea>
    <small class="field-help">所选镜像已内置默认启动命令，可按容器挂载情况调整。</small></div>
  <details class="df-fold df-grid-fold"><summary><span>服务访问方式</span><span style="flex:1"></span><button type="button" class="btn" data-action="deploy-add" data-list="access">＋ 添加</button></summary>
    <div class="df-sec"><div class="df-table-wrap"><table class="df-table df-grid-table"><thead><tr><th>服务名称</th><th>容器端口</th><th>暴露端口</th><th>容器内完整地址</th><th>协议</th><th>访问类型</th><th>暴露范围</th><th></th></tr></thead>
    <tbody id="deployAccessBody" data-cols="8">${dfEmptyRow(8)}</tbody></table></div>
    <small class="field-help">容器端口为镜像内服务监听的端口，暴露端口为提供给其他服务或应用调用的端口。</small></div></details>
  <details class="df-fold df-grid-fold"><summary><span>环境变量</span><span style="flex:1"></span><button type="button" class="btn" data-action="deploy-add" data-list="env">＋ 添加</button></summary>
    <div class="df-sec"><div class="df-table-wrap"><table class="df-table df-grid-table"><thead><tr><th>变量名</th><th>变量值</th><th></th></tr></thead>
    <tbody id="deployEnvBody" data-cols="3">${dfEmptyRow(3)}</tbody></table></div></div></details>
  <details class="df-fold df-grid-fold"><summary><span>代码配置</span><span style="flex:1"></span><button type="button" class="btn" data-action="deploy-add" data-list="code">＋ 添加</button></summary>
    <div class="df-sec"><div class="df-table-wrap"><table class="df-table df-grid-table"><thead><tr><th>代码 / 数据集存储路径</th><th>映射的容器内部目录</th><th>读写权限</th><th></th></tr></thead>
    <tbody id="deployCodeBody" data-cols="4">${dfEmptyRow(4)}</tbody></table></div>
    <small class="field-help">映射目录需以 / 开头，数字或字母结尾。</small></div></details>`
}
function dfHcPane(key,label,typeDefault,on,port){
  const k=key[0].toUpperCase()+key.slice(1);
  return `<div class="df-hc-pane" data-hc-pane="${key}" ${key==='start'?'':'hidden'}>
    <div class="df-hc-row"><span class="df-hc-lbl">${label}</span>${dfSwitch('hc'+k,on)}</div>
    <div class="df-hc-grid">
      <div class="df-hc-field"><label>检查类型</label><select class="select" name="hc${k}Type">${dfOptions(['TCP 端口检查','HTTP 请求状态检查(2xx或者3xx)','容器中进程退出状态码检查'],typeDefault)}</select></div>
      <div class="df-hc-field"><label>容器端口</label><input class="input" name="hc${k}Param" value="${port}"><small>请输入 1-65535 的数字</small></div>
      <div class="df-hc-field"><label>运行多久检查</label><div class="df-unit"><input class="input" name="hc${k}Delay" value="30"><span>秒</span></div><small>默认为 30</small></div>
      <div class="df-hc-field"><label>检查间隔</label><div class="df-unit"><input class="input" name="hc${k}Interval" value="10"><span>秒</span></div><small>默认为 10</small></div>
      <div class="df-hc-field"><label>检查超时</label><div class="df-unit"><input class="input" name="hc${k}Timeout" value="10"><span>秒</span></div><small>默认为 10</small></div>
      <div class="df-hc-field"><label>健康阈值</label><div class="df-unit"><input class="input" name="hc${k}Healthy" value="1"><span>次</span></div><small>默认为 1</small></div>
      <div class="df-hc-field"><label>不健康阈值</label><div class="df-unit"><input class="input" name="hc${k}Unhealthy" value="3"><span>次</span></div><small>默认为 3，最小为 1</small></div>
    </div></div>`
}

function deployAdvancedSection(){
  return `<details class="df-fold" open><summary>高级配置<span class="df-fold-tag">有配置开启</span></summary>
    <div class="df-sec"><h4>服务运营</h4>
      <div class="field"><label>请求限流 <em>*</em></label>
        <div class="df-radio-row">
          <label class="df-radio"><input type="radio" name="rateType" value="不限流" checked>不限流</label>
          <label class="df-radio"><input type="radio" name="rateType" value="单实例QPS">单实例QPS</label>
          <label class="df-radio"><input type="radio" name="rateType" value="单副本并发">单副本并发</label>
          <input class="input df-narrow" type="number" min="1" max="500" name="rateValue" placeholder="阈值 (0,500]" hidden>
        </div>
        <small class="field-help">该限流值为单实例/单副本的限流，扩容后总限流值 = 设定值 × 可用副本数。</small></div>
      <div class="field"><label>内容安全审核 <em>*</em></label>${dfSwitch('contentSafety',false,'开启后接入云端内容安全审核')}</div>
      <div class="field"><label>业务类型 <em>*</em></label><select class="select" name="businessType">${dfOptions(['其他 / 其他','智能问答','文本生成'],'其他 / 其他')}</select></div>
    </div>
    <div class="df-sec"><h4>高级配置</h4>
      <div class="form-grid">
        <div class="field"><label>控制台类型</label><select class="select" name="consoleType">${dfOptions(['无','交互&TTY终端(-i,-t)','交互终端(-i)','TTY终端(-t)'],'无')}</select></div>
        <div class="field"><label>自动重启</label>${dfSwitch('autoRestart',true)}</div>
        <div class="field"><label>用户 UID</label><input class="input" name="uid" inputmode="numeric" placeholder="请输入 0-65535"></div>
        <div class="field"><label>文件系统组</label><input class="input" name="gid" inputmode="numeric" placeholder="请输入 1-65535"></div>
        <div class="field"><label>停止超时</label><input class="input" name="stopTimeout" value="30" inputmode="numeric" placeholder="请输入 0-300"><small class="field-help">单位：秒</small></div>
        <div class="field"><label>主机时区</label><input class="input" name="timezone" value="/etc/localtime"></div>
      </div>
      <div class="df-block"><div class="df-block-head"><span>配置文件</span><button type="button" class="btn" data-action="deploy-add" data-list="host">添加</button></div>
        <div class="df-table-wrap"><table class="df-table df-grid-table"><thead><tr><th>主机地址</th><th>配置文件</th><th></th></tr></thead>
        <tbody id="deployHostBody" data-cols="3">${dfEmptyRow(3)}</tbody></table></div></div>
      <div class="df-block"><div class="df-block-head"><span>健康检查</span></div>
        <div class="df-hctabs" id="deployHcTabs">${[['start','启动状态检测'],['ready','就绪状态检测'],['alive','存活状态检测']].map(([k,l],i)=>`<button type="button" class="df-hctab ${i===0?'active':''}" data-action="deploy-hc-tab" data-tab="${k}">${l}</button>`).join('')}</div>
        ${dfHcPane('start','启动状态检测','TCP 端口检查',true,'')}
        ${dfHcPane('ready','就绪状态检测','HTTP 请求状态检查(2xx或者3xx)',true,'')}
        ${dfHcPane('alive','存活状态检测','TCP 端口检查',true,'')}
      </div>
    </div>
    <div class="df-sec"><h4>自动扩缩容</h4>
      <div class="df-hc-row"><span class="df-hc-lbl">自动扩缩容</span>${dfSwitch('autoscaling',false)}<span class="df-hc-lbl">扩缩容类型</span>
        <label class="df-radio"><input type="radio" name="scalingType" value="定时扩缩容" checked>定时扩缩容</label>
        <label class="df-radio"><input type="radio" name="scalingType" value="指标扩缩容">指标扩缩容</label></div>
      <div class="df-sched-row"><span class="df-hc-lbl">定时优先级</span><span class="df-sched-idx">优先级1</span>
        <input class="input df-narrow" placeholder="时间"><select class="select df-narrow" name="scheduleCycle"><option>每天</option><option>每周</option><option>每月</option></select>
        <input class="input df-narrow" placeholder="请选择时间"><span class="df-hc-lbl">实例数</span><input class="input df-narrow" type="number" min="1" name="scheduleInstances" value="1"></div>
    </div>
    <div class="df-sec"><h4>滚动更新</h4>
      <div class="df-hc-row"><span class="df-hc-lbl">滚动更新</span>${dfSwitch('rollingUpdate',false)}
        <span class="df-hc-lbl">最大溢出实例数</span><input class="input df-narrow" name="maxSurge" value="25%">
        <span class="df-hc-lbl">最大不可用实例数</span><input class="input df-narrow" name="maxUnavailable" value="25%"></div>
    </div></details>`
}

function deployForm(){
  const dmodels=deployModelList();
  const presel=currentRoute.id&&dmodels.some(m=>m.id===currentRoute.id)?currentRoute.id:(dmodels[0]?.id||'');
  const dsel=model(presel)||dmodels[0];
  return `${head('新建部署服务','')}
  <form id="deployForm">
    ${panel('服务基本信息',deployBasicSection())}
    ${panel('资源部署信息',deployResourceSection())}
    ${panel('基础服务配置',deployBaseSection())}
    ${panel('高级服务配置',deployAdvancedSection())}
    ${dsel?deployExpPanel(dsel):''}
    <div class="df-footnote">服务长时间无调用且占卡闲置时将被自动回收，状态置为已停止。</div>
    <div class="toolbar-end"><button class="btn" type="button" data-action="route-deployments">取消</button><button class="btn primary" type="submit">部署</button></div>
  </form>`
}
function deployExpPanel(sel){
  const st=expDraftFor(sel),editable=role==='vendor';
  const extra=`<span class="mx-panel-head-right"><span class="muted">开启即支持预览；关闭不配置、不支持预览，后续可在部署服务列表「预览配置」中开启</span><label class="switch-pill" title="开启支持模型预览"><input type="checkbox" id="deployExpToggle" ${st.enabled?'checked':''} ${editable?'':'disabled'}><i></i><em id="deployExpToggleText">${st.enabled?'开启':'关闭'}</em></label></span>`;
  return panel('模型预览配置',`<div id="deployExpMount">${expFormHtml(sel,editable,{embedded:true,noHead:true,noFoot:true})}</div>`,extra);
}
function dfRevealRg(){
  const empty=document.querySelector('#deployRgEmpty'),wrap=document.querySelector('#deployRgWrap');
  if(!empty||!wrap)return;
  empty.hidden=true;wrap.hidden=false;
}
function dfSyncModelSelect(mode){
  const sel=document.querySelector('#deployModelSelect');if(!sel)return;
  if(mode==='模型选择'){
    const list=dfModelList();
    sel.innerHTML=list.map(m=>`<option value="${m.id}">${esc(m.name)} ${esc(m.version||'')}</option>`).join('')||'<option value="">暂无可部署模型</option>';
    sel.dataset.mode='model';
    const hid=document.querySelector('#deployModelId');if(hid)hid.value=list[0]?.id||'';
  }else{
    sel.innerHTML=DEPLOY_MOUNT_TARGETS.map(x=>`<option>${esc(x)}</option>`).join('');
    sel.dataset.mode='mount';
  }
  const help=document.querySelector('#deployModelHelp');
  if(help)help.textContent=mode==='模型选择'?'选择模型管理中的模型部署为服务，需指定容器内挂载地址与读写权限。':'把对象存储中的模型文件直接挂载到容器，需指定容器内挂载目录与读写权限。';
}
function dfSyncTypeSelect(){
  const typeSel=document.querySelector('#deployFrameworkType');
  const target=document.querySelector('#deployFramework');
  if(!typeSel||!target)return;
  const list=DEPLOY_FRAMEWORKS.filter(x=>x.type===typeSel.value);
  target.innerHTML=list.map(x=>`<option>${esc(x.name)}</option>`).join('')||'<option value="">暂无可用项</option>';
}
function dfShowDetail(kind){
  if(kind==='model'){
    const mid=document.querySelector('#deployModelSelect')?.value||'';
    const m=model(mid);
    if(!m){toast('请先选择模型');return}
    const way=(m.parent||m.source==='模型调优')?'模型调优':(m.presetModel?'预置模型':(m.source||'预置模型'));
    const tagHtml=(m.tags||[]).length?(m.tags||[]).map(t=>`<span class="mdd-tag">${esc(t)}</span>`).join(''):'<b>—</b>';
    openModal('模型详情',`<div class="mdd">
      <div class="mdd-row"><span>模型名称：</span><b>${esc(m.name||'—')}</b></div>
      <div class="mdd-row"><span>创建方式：</span><b><span class="mdd-badge">${esc(way)}</span></b></div>
      <div class="mdd-row"><span>模型分类：</span><b>${esc(m.type||'—')}</b></div>
      <div class="mdd-row"><span>模型标签：</span><b>${tagHtml}</b></div>
      <div class="mdd-row"><span>模型框架：</span><b>${esc(m.framework||'—')}</b></div>
      <div class="mdd-row"><span>模型网络：</span><b>${esc(m.network||'—')}</b></div>
      <div class="mdd-row"><span>模型描述：</span><b>${esc(m.desc||m.intro||'—')}</b></div>
      <div class="mdd-row"><span>更新时间：</span><b>${esc(m.updated||'—')}</b></div>
    </div><div class="toolbar-end"><button type="button" class="btn primary" data-action="close-modal">关闭</button></div>`);
    return
  }
  if(kind==='image'){
    const id=document.querySelector('#deployImage')?.value||'';
    const item=(db.images||[]).find(x=>x.id===id);
    if(!item){toast('请先选择镜像');return}
    const f=[...imageFiles(item)].sort((a,b)=>String(a.updated||'').localeCompare(String(b.updated||''))).pop()||{};
    const rows=[['镜像名称',item.name],['适用场景',(item.scenes||[]).join(' / ')],['Python版本',item.python||'—'],['镜像标签',f.tag||'—'],['镜像框架',item.framework||'—'],['架构',item.arch],['芯片类型',item.chip],['IDE支持',(item.ide||[]).join(' / ')||'—'],['镜像描述',item.desc||'—'],['镜像地址',f.address||'—'],['创建时间',item.updated]];
    openModal('镜像详情',`<div class="df-detail">${rows.map(x=>`<div><span>${esc(x[0])}</span><b>${esc(x[1]||'—')}</b></div>`).join('')}</div><div class="toolbar-end"><button type="button" class="btn primary" data-action="close-modal">关闭</button></div>`);
  }
}
function dfAddRow(list){
  const map={access:['#deployAccessBody',dfAccessRow],env:['#deployEnvBody',dfEnvRow],code:['#deployCodeBody',dfCodeRow],host:['#deployHostBody',dfHostRow]};
  const cfg=map[list];if(!cfg)return;
  const body=document.querySelector(cfg[0]);if(!body)return;
  const er=body.querySelector('.df-empty-row');if(er)er.remove();
  body.insertAdjacentHTML('beforeend',cfg[1]());
}
function dfPickRg(el){
  const rg=rgById(el.dataset.id);if(!rg)return;
  document.querySelectorAll('.df-rg-row').forEach(r=>r.classList.toggle('is-picked',r===el));
  const hid=document.querySelector('#deployRg');if(hid)hid.value=rg.id;
  const label=document.querySelector('#deployRgName');if(label)label.textContent=rg.name;
  const cpuMax=Math.max(1,(Number(rg.cpuTotal)||0)-(Number(rg.cpuUsed)||0));
  const memMax=Math.max(1,(Number(rg.memTotal)||0)-(Number(rg.memUsed)||0));
  const ch=document.querySelector('#deployCpuHelp'),mh=document.querySelector('#deployMemHelp');
  if(ch)ch.textContent=`请输入[1-${cpuMax}]之间正整数`;
  if(mh)mh.textContent=`请输入[1-${memMax}]之间正整数`;
  const cIn=document.querySelector('[name="cpu"]'),mIn=document.querySelector('[name="memory"]'),gIn=document.querySelector('[name="gpuCount"]');
  if(cIn)cIn.max=cpuMax;if(mIn)mIn.max=memMax;
  if(gIn){const gMax=Math.max(1,(Number(rg.cardTotal)||0)-(Number(rg.cardUsed)||0));gIn.max=gMax;const gh=document.querySelector('#deployGpuHelp');if(gh)gh.textContent=`请输入[1-${gMax}]之间正整数`}
  const box=document.querySelector('#deployInstanceConfig');if(box)box.hidden=false;dfRefreshQuota();
}
function dfRefreshQuota(){
  const {total,remain}=dfQuota(),node=document.querySelector('#deployQuotaText');
  if(node)node.textContent=`${remain} / ${total}`;
}

document.addEventListener('change',e=>{
  if(e.target&&e.target.name==='rgNodes'){window.rgPickedNodes=[...document.querySelectorAll('[name="rgNodes"]:checked')].map(x=>x.value);const c=document.querySelector('#rgPickedCount');if(c)c.textContent='已选节点：'+window.rgPickedNodes.length+' 个';return}
  const t=e.target;if(!t||!t.id)return;
  if(t.id==='deployModelSelect'){if(t.dataset.mode==='model'){const h=document.querySelector('#deployModelId');if(h)h.value=t.value}dfRevealRg()}
  if(t.id==='deployImage'||t.id==='deployFramework')dfRevealRg();
  if(t.id==='deployFrameworkType')dfSyncTypeSelect('framework');
  if(t.id==='deployRateType'){const v=document.querySelector('#deployRateValue');if(v){v.hidden=t.value==='不限流';if(!v.hidden)v.focus()}}
});

function maskAppCode(value=''){return value.length>2?`${value[0]}****${value.slice(-1)}`:value||'—'}
function appStatusLabel(a){if(!a)return '—';if(a.status==='已停用')return '已停用';return (a.services?.length||appLinkedServices(a).length)?'已接入':'待接入授权'}
function appsPage(){const list=role==='vendor'?own(db.apps):db.apps;const rows=list.map(a=>{const servicesText=a.serviceScope==='all'?'全部服务':appLinkedServices(a).map(s=>s.name).join('、')||'未关联服务';const pending=(db.adminRequests||[]).find(r=>r.kind==='应用状态变更授权'&&r.status==='待复核'&&r.payload?.toggleApp?.id===a.id);const pendText=pending?`<span class="badge warn">${pending.payload.toggleApp.action}待授权复核</span>`:'';const opCell=pending?`<span class="readonly">${pending.payload.toggleApp.action}审核中</span> <a class="link" href="#/audit">查看审计记录</a>`:(role==='sys'?`<button class="link" data-action="toggle-app" data-id="${a.id}">${a.status==='已停用'?'启用':'禁用'}</button><button class="link danger-link" data-action="delete-app" data-id="${a.id}">删除</button>`:`<button class="link" data-action="app" data-id="${a.id}">查看</button>`);return tr([`<button class="link" data-action="app" data-id="${a.id}">${esc(a.name)}</button>${a.source==='智能体平台'?' <span class="badge info">智能体平台</span>':''}`,`${esc(maskAppCode(a.appCode))} <button class="link code-eye" title="查看应用详情" data-action="app" data-id="${a.id}">◉</button>`,statusBadge(appStatusLabel(a))+pendText,esc(servicesText),esc(a.rateMode||'限流应用'),esc(a.createdBy||'系统管理员'),esc(a.expires||'2099-12-31 23:59:59'),esc(a.created||'—'),opCell])});if(role==='sys'){for(const r of (db.adminRequests||[]).filter(x=>x.kind==='应用接入授权'&&x.status==='待复核'&&x.requestRole==='sys'&&x.payload?.newApp)){const a=r.payload.newApp,servicesText=a.serviceScope==='all'?'全部服务':(a.services||[]).map(service).filter(Boolean).map(s=>s.name).join('、')||'未关联服务';rows.unshift(tr([`<span class="readonly">${esc(a.name||'—')}</span>`,`${esc(maskAppCode(a.appCode||''))} <button class="link code-eye" title="查看申请说明" data-action="app-request" data-id="${r.id}">◉</button>`,statusBadge('授权审批中')+' <span class="readonly">待生效</span>',esc(servicesText),esc(a.rateMode||'限流应用'),esc(a.createdBy||'系统管理员'),esc(a.expires||'—'),esc(r.created||'—'),`<span class="readonly">授权审批中</span> <button class="link" data-action="app-request" data-id="${r.id}">查看申请</button>`]))}}return `${head('应用接入','登记业务系统应用，并将其关联到已运行的推理服务。')}${flowCards([['创建应用','登记业务系统应用名称与用途，配置访问期限和 IP 范围。'],['关联服务','选择应用允许调用的已运行部署服务，可按全部或指定服务授权。'],['授权审批','提交后由授权管理员复核，通过后生成 AppCode 调用凭证。'],['调用与统计','业务系统凭 AppCode 调用模型服务，平台按应用统计调用量、Token 与失败率。']],'应用接入流程')}${panel('应用列表',`<div class="table-tools"><button class="btn" data-action="refresh-apps" title="刷新">⟳</button><input class="input" placeholder="请输入应用名称/创建人" id="appSearch"></div><div id="appTable">${table(['应用名称','AppCode','状态','关联服务','限流策略','创建人','过期时间','创建时间','操作'],rows)}</div>`,role==='sys'?btn('＋ 新建应用','route-app-new'):'')}`}
function appAvailableServices(){return (role==='sys'?db.deployments:visibleItems(db.deployments,'部署服务')).filter(s=>s.status==='运行中')}
function appForm(){if(role!=='sys')return head('无权新建应用','只有系统管理员可以创建应用。',btn('返回应用列表','route-apps','soft'));const online=appAvailableServices();return `${head('新建应用','设置服务关联、限流阈值、访问期限和 IP 范围。')}${panel('应用配置',`<form id="appForm" class="app-form" novalidate><div class="banner">应用接入属于高权限操作：提交后由授权管理员复核，通过后才创建应用并生成调用凭证。</div><div class="app-form-row"><label class="app-form-label">应用来源 <em>*</em></label><div class="app-form-control"><div class="radio-row"><label><input type="radio" name="appSource" value="manual" checked> 手动创建</label><label><input type="radio" name="appSource" value="agent"> 绑定智能体平台应用</label></div><small>选择“绑定智能体平台应用”时，从智能体平台已有应用中选择并绑定名称。</small></div></div><div class="app-form-row" id="agentAppRow" hidden><label class="app-form-label">智能体平台应用 <em>*</em></label><div class="app-form-control"><select class="select" name="agentAppId" id="agentAppId"><option value="">请选择智能体平台应用</option>${(db.agentApps||[]).map(x=>`<option value="${x.id}">${esc(x.name)} · ${esc(x.scene||'')}</option>`).join('')}</select><small>绑定后应用名称取自智能体平台，调用凭证仍在本平台生成与管理。</small></div></div><div class="app-form-row"><label class="app-form-label">应用名称 <em>*</em></label><div class="app-form-control"><input class="input" name="name" required maxlength="30" pattern="[A-Za-z0-9_\-\u4e00-\u9fff ]+" placeholder="请输入应用名称"><small>30 个字符以内，支持中英文、数字、下划线、中划线和空格</small></div></div><div class="app-form-row"><label class="app-form-label">关联服务</label><div class="app-form-control"><div class="radio-row"><label><input type="radio" name="serviceScope" value="all" checked> 全部服务</label><label><input type="radio" name="serviceScope" value="selected"> 指定服务</label></div><div id="appServicePicker" class="app-service-picker" hidden><div class="app-service-tabs"><strong>部署服务</strong></div><div class="app-service-options">${online.map(s=>`<label><input type="checkbox" name="services" value="${s.id}"><span>${esc(s.name)}</span><small>${esc(model(s.model)?.name||'')} · ${esc(s.owner)}</small></label>`).join('')||'<div class="empty">当前没有可关联的部署服务</div>'}</div></div><small>指定服务可多选；全部服务会关联平台当前可用的部署服务。</small></div></div><div class="app-form-row"><label class="app-form-label">限流策略 <em>*</em></label><div class="app-form-control"><div class="radio-row"><label><input type="radio" name="rateType" value="application" checked> 限流应用</label><label><input type="radio" name="rateType" value="service"> 限流服务</label></div><small data-rate-help>应用所关联服务共享调用次数和 Token 数限流阈值。</small><div class="app-limit-box"><label>单服务峰值并发限制<input class="input" name="maxConcurrent" type="number" min="1" value="100" required><small>请输入 [1-1M] 的正整数</small></label><label><span data-rate-label="dailyCalls">最大调用次数 / 天</span><input class="input" name="dailyCalls" type="number" min="1" value="10000" required><small>请输入 [1-1M] 的正整数</small></label><label><span data-rate-label="dailyTokens">最大消耗 Token 数 / 天</span><input class="input" name="dailyTokens" type="number" min="1" value="1000000" required><small>请输入 [1-1M] 的正整数</small></label></div></div></div><div class="app-form-row"><label class="app-form-label">过期时间 <em>*</em></label><div class="app-form-control"><div class="radio-row"><label><input type="radio" name="expiresMode" value="fixed" checked> 固定时间段</label><label><input type="radio" name="expiresMode" value="custom"> 自定义时间段</label></div><select class="select" name="expiresFixed" id="expiresFixed"><option value="1天">1天</option><option value="15天">15天</option><option value="30天" selected>30天</option><option value="不限期">不限期</option></select><input class="input" name="expiresAt" type="date" id="expiresAt" hidden><small id="expiryHelp">选择应用访问有效期。</small></div></div><div class="app-form-row"><label class="app-form-label">IP限制</label><div class="app-form-control"><textarea class="textarea" name="ipAllowlist" placeholder="请输入允许访问的网段；可换行输入多个 IP 或网段"></textarea><small>示例：192.168.0.0/24</small></div></div><div class="app-form-row"><label class="app-form-label">应用描述</label><div class="app-form-control"><textarea class="textarea" name="purpose" maxlength="200" id="appPurpose" placeholder="请输入应用描述"></textarea><small class="char-count" data-count-for="appPurpose">0/200</small></div></div><div class="toolbar-end"><button class="btn" type="button" data-action="route-apps">取消</button><button class="btn primary" type="submit">立即新建</button></div></form>`)}`}
function serviceAccessTable(s){const c=s.config||{},containerPort=c.containerPort||8000,exposedPort=c.exposePort||8000,containerAddress=c.containerAddress||`127.0.0.1:${containerPort}/v1/chat/completions`,internalAddress=c.internalAddress||`service-${String(s.id).toLowerCase()}:${exposedPort}/v1/chat/completions`,externalAddress=c.externalAddress||s.endpoint||'—';const markup=table(['名称','容器端口','暴露端口','容器内完整地址','集群内调用地址','集群外调用地址','协议','访问类型','鉴权'],[tr([esc(c.accessName||s.name||'inference'),esc(containerPort),esc(exposedPort),`<code class="service-address">${esc(containerAddress)}</code>`,`<code class="service-address">${esc(internalAddress)}</code>`,`<code class="service-address">${esc(externalAddress)}</code>`,esc(c.protocol||'TCP'),esc(c.accessType||'HTTP'),esc(c.auth==='开启'?'已开启':'—')])]);return markup.replace('class="table-wrap"','class="table-wrap service-access-table"')}
function serviceInfoPage(s,m,linked,shared){const c=s.config||{},count=Math.max(0,Math.min(10,Number(s.instances)||0)),gpuName=String(c.gpuType||'昇腾 910B-3').toLowerCase().replaceAll(' ','-'),created=s.created||'—';const basic=[['服务名称',s.name],['系统部署流水号',s.serial||s.inferName?.serial||'—'],['申请名称',s.inferName?.applyName||'—'],['应用系统名称',s.inferName?.appSystem||'—'],['自定义',s.inferName?.custom||'—'],['服务类型',c.serviceType||'镜像服务'],['版本状态',statusBadge(s.status)],['镜像类型',`<span class="badge info">${esc(c.imageType||'平台预置镜像')}</span>`],['部署状态',`<span class="deployment-state"><b>D</b> Deployment</span>`],['部署方式',c.deployMode||'标准部署'],['镜像文件',esc(c.imageFile||c.framework||c.imageVersion||'—')],['资源类型',`<span class="badge info">${esc(c.cardKind||'加速卡')}</span> ${esc(c.gpuType||'昇腾 910B-3')}`],['服务创建人',esc(c.createdBy||s.owner||'conf_admin')],['调用信息',`<button class="link" data-service-action="view-call-info">查看调用信息</button>`],['请求限流',esc(c.rateLimit||'不限流')],['创建时间',esc(created)],['内容安全审核',`<span class="cs-dot"></span>${esc(c.contentSafety||'关闭')}`],['更新时间',esc(s.updated||created)],['业务类型',esc(c.businessType||'其他/其他')],['镜像文件描述',esc(c.imageDesc||c.imageFileDesc||'v1.7.0-mindspore2.8.0-openeuler24.03-cann8.0-mindie1.0-py310')],['备注',esc(c.remark||'—')]];;const basicHtml=basic.map(([label,value])=>`<div class="detail"><label>${label}</label><strong>${label==='版本状态'?value:value}</strong></div>`).join('');const instanceRows=Array.from({length:count},(_,i)=>tr([`ai-${String(s.id).replace(/[^a-z0-9]/gi,'').toLowerCase()}-${String(i+1).padStart(2,'0')}`,statusBadge(s.status),'pm-bed50007',Array.from({length:Number(c.gpuCount)||2},(_,j)=>`${gpuName}-${4+j}`).join(', '),String(s.restartCount||0),created,`<button class="link" data-service-action="instance-logs">日志</button> <button class="link" data-service-action="instance-events">事件</button>`]));const envRows=String(c.envVars||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(line=>{const i=line.indexOf('=');return tr([esc(i<0?line:line.slice(0,i)),esc(i<0?'':line.slice(i+1))])});const command=c.startCommand||'mindspore_serving --model /model --host 0.0.0.0 --port 8000';const advanced=[['控制台类型',c.consoleType||'无'],['自动重启',c.autoRestart||'开启'],['用户 UID',c.uid||'—'],['文件系统组',c.gid||'—'],['主机容器内目录',c.hostContainerDir||'—'],['是否挂载时区',c.mountTimezone||'否'],['停止超时',c.stopTimeout?`${c.stopTimeout} 秒`:'—'],['主机地址',c.hostAddress||'/usr/share/zoneinfo/Asia/Shanghai']];const controls=role==='vendor'&&!shared?`<div class="service-panel-actions"><button class="btn" data-service-action="switch">切换版本</button> <button class="btn danger" data-action="toggle-service" data-id="${s.id}">${s.status==='运行中'?'停止':'启动'}</button> <button class="btn primary" data-service-action="edit">编辑</button></div>`:'';const adminControls=['sys','security'].includes(role)?`<div class="service-panel-actions"><button class="btn primary" data-service-action="edit-infer-name">修改推理服务名称</button></div>`:'';return `${panel('基本信息 <span class="cur-version">当前版本 | V1</span>',`<div class="detail-grid service-basic-grid">${basicHtml}</div>`,controls||adminControls)}${panel('资源部署信息',`<h3 class="service-subsection-title">资源组与实例配置</h3><div class="detail-grid service-resource-grid">${[['资源组',c.resourceGroup||(rgById(s.rg)||{}).name||'平台弹性扩展资源组'],['资源组类型',(rgById(s.rg)||{}).rgType||'弹性扩展资源组'],['运行实例',`${count} 个`],['单实例算力卡',`${c.gpuCount||2} ${esc(c.gpuType||'昇腾 910B-3')}`],['单实例 CPU',`${c.cpu||30} 核`],['单实例内存',`${c.memory||250} GB`]].map(([label,value])=>`<div class="detail"><label>${label}</label><strong>${value}</strong></div>`).join('')}</div><div class="service-section-heading"><h3 class="service-subsection-title">实例列表</h3><span>实际/期望启动数：<b>${count}/${count}</b></span></div>${table(['实例名称','实例状态','节点','算力卡','重启次数','创建时间','操作'],instanceRows,'暂无实例数据。')}`)}${panel('基础服务配置',`<h3 class="service-subsection-title">模型配置</h3><div class="detail-grid service-resource-grid">${[['模型配置',c.modelConfig||'模型选择'],['模型名称',m?.name||'—'],['容器映射目录',c.mountPath||'/model'],['模型版本',m?.version||'—']].map(([label,value])=>`<div class="detail"><label>${label}</label><strong>${esc(value)}</strong></div>`).join('')}</div><h3 class="service-subsection-title">启动命令</h3><div class="detail-grid service-resource-grid"><div class="detail"><label>工作空间</label><strong>${esc(c.workspace||'/workspace')}</strong></div></div><div class="start-command-display"><pre>${esc(command)}</pre></div><h3 class="service-subsection-title">服务访问方式</h3>${serviceAccessTable(s)}<h3 class="service-subsection-title">环境变量</h3>${table(['变量名','变量值'],envRows,'暂无环境变量。')}<h3 class="service-subsection-title">代码配置</h3>${table(['代码/数据集存储路径','映射的容器内部目录','是否只读'],c.codeConfig?[tr([esc(c.codeConfig),esc(c.mountPath||'/workspace'),c.codeReadOnly?'是':'否'])]:[],'暂无代码配置。')}`)}${panel('高级服务配置',`<h3 class="service-subsection-title">高级配置</h3><div class="detail-grid service-resource-grid">${advanced.map(([label,value])=>`<div class="detail"><label>${label}</label><strong>${esc(value)}</strong></div>`).join('')}</div><h3 class="service-subsection-title">配置文件</h3>${table(['配置类型','配置名','容器映射文件','读写权限','配置内容'],[],'暂无配置文件。')}<h3 class="service-subsection-title">健康检查</h3><div class="service-health-list"><div>启动状态检测：<b>${esc(c.startupCheck||'无健康检查')}</b></div><div>就绪状态检测：<b>${esc(c.readinessCheck||'无健康检查')}</b></div><div>存活状态检测：<b>${esc(c.livenessCheck||'无健康检查')}</b></div></div><h3 class="service-subsection-title">自动扩缩容</h3><div class="detail"><label>自动扩缩容</label><strong>${esc(c.autoscaling||'关闭')}</strong></div><h3 class="service-subsection-title">滚动更新</h3><div class="detail"><label>更新方式</label><strong>${esc(c.rollingUpdate||'关闭')}</strong></div>`)}${role==='sys'?panel('已关联业务系统应用',table(['应用名称','创建人','状态','操作'],linked.map(a=>tr([esc(a.name),esc(a.createdBy||'系统管理员'),statusBadge(a.status),`<button class="link" data-action="app" data-id="${a.id}">查看应用</button>`])),'暂无关联应用。可在应用详情中将此服务授权给多个应用。')):''}`}

/* ===== 服务指标详情：折线 / 柱状图（与原系统风格一致） ===== */
function metricSvg(opts){
  const W=560,H=176,padL=opts.y2?54:44,padR=opts.y2?46:14,padT=8,padB=22;
  const pw=W-padL-padR,ph=H-padT-padB;
  const grid=(opts.y||[]).map((l,i)=>{const y=padT+ph*(i/Math.max(1,opts.y.length-1));return `<line x1="${padL}" y1="${y}" x2="${W-padR}" y2="${y}" stroke="#e8ecf1" stroke-dasharray="3 3"/><text x="${padL-5}" y="${y+3}" text-anchor="end" class="m-ax">${esc(String(l))}</text>`}).join('');
  const grid2=(opts.y2||[]).map((l,i)=>{const y=padT+ph*(i/Math.max(1,opts.y2.length-1));return `<text x="${W-padR+5}" y="${y+3}" class="m-ax">${esc(String(l))}</text>`}).join('');
  const xl=(opts.x||[]).map((l,i)=>`<text x="${padL+pw*(i/Math.max(1,opts.x.length-1))}" y="${H-5}" text-anchor="middle" class="m-ax">${esc(String(l))}</text>`).join('');
  const shapes=(opts.series||[]).map(se=>{
    if(se.type==='bar'){
      const n=se.values.length,groups=se.groupCount||1,gi=se.group||0,slot=pw/n,bw=slot*0.68/groups;
      return se.values.map((v,i)=>{const x=padL+slot*(i+0.5)-bw*groups/2+bw*gi;return `<rect x="${x}" y="${padT+ph*(1-v)}" width="${bw}" height="${Math.max(1,ph*v)}" rx="1" fill="${se.color}" opacity=".88"/>`}).join('');
    }
    const pts=se.values.map((v,i)=>`${padL+pw*(i/Math.max(1,se.values.length-1))},${padT+ph*(1-v)}`).join(' ');
    const area=se.fill?`<polygon points="${padL},${padT+ph} ${pts} ${padL+pw},${padT+ph}" fill="${se.color}" opacity=".08"/>`:'';
    return `${area}<polyline points="${pts}" fill="none" stroke="${se.color}" stroke-width="1.6" stroke-linejoin="round"/>`;
  }).join('');
  const legend=(opts.series||[]).map(se=>`<span class="m-lg"><i style="background:${se.color}"></i>${esc(se.name)}</span>`).join('');
  return `<div class="m-card"><div class="m-card-h"><div><b>${esc(opts.title)}</b>${opts.sub?`<small>${esc(opts.sub)}</small>`:''}</div><div class="m-card-x">${opts.extra||legend}</div></div>${opts.extra?`<div class="m-lg-row">${legend}</div>`:''}<svg class="m-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${grid}${grid2}${xl}${shapes}</svg><div class="m-scroll"><i></i></div></div>`;
}
function serviceMetricsBody(s){
  const X=['12-04 12:00','12-12 17:59','12-20 23:58'];
  const Y=['1.00','0.80','0.60','0.40','0.20','0.00'];
  const Y5=['5.00','4.00','3.00','2.00','1.00','0.00'];
  const pager='<span class="m-pager"><button type="button">‹</button><b>1 / 2</b><button type="button">›</button></span>';
  const total='<span class="m-total">总共 14次</span>';
  const series=(names,colors,vals)=>names.map((n,i)=>({name:n,color:colors[i],values:vals[i]}));
  const cards=[
    metricSvg({title:'运行实例数',sub:'运行实例数(个)',y:Y,x:X,series:[{name:'运行实例数',color:'#26b6cd',values:[1,1,1,1,1,1,1,0.02,0,0],fill:true}]}),
    metricSvg({title:'服务调用量',sub:'调用量(次)',y:Y5,x:X,series:[
      {name:'总调用量',color:'#f2a33c',type:'bar',values:[1,0.02,0.03,0.05,0.58,0.02,0.03,0.02],group:0,groupCount:6},
      {name:'1xx',color:'#f6d365',type:'bar',values:[0.02,0.01,0,0.01,0.03,0,0.01,0],group:1,groupCount:6},
      {name:'2xx',color:'#5fc48d',type:'bar',values:[0.94,0,0,0.02,0.55,0,0.02,0],group:2,groupCount:6},
      {name:'3xx',color:'#5b8ff9',type:'bar',values:[0.01,0,0,0,0.01,0,0,0],group:3,groupCount:6},
      {name:'4xx',color:'#c17ee8',type:'bar',values:[0.02,0,0,0.01,0.02,0,0,0],group:4,groupCount:6},
      {name:'5xx',color:'#e8684a',type:'bar',values:[0,0,0,0,0.01,0,0,0],group:5,groupCount:6}]}),
    metricSvg({title:'QPS情况',sub:'QPS(次/秒)',y:Y,x:X,series:series(['1xx','2xx','3xx','4xx','5xx'],['#f6d365','#5fc48d','#5b8ff9','#c17ee8','#e8684a'],
      [[0.04,0,0,0,0.05,0,0,0,0],[0.1,0,0,0,0.98,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0.02,0,0,0,0.03,0,0,0,0],[0,0,0,0,0,0,0,0,0]])}),
    metricSvg({title:'服务响应情况',sub:'服务调用量(次)',y:['15','12','9','6','3','0'],x:['1xx','2xx','3xx','4xx','5xx'],extra:total,series:[{name:'服务调用量',color:'#26b6cd',type:'bar',values:[0.02,0.78,0,0.21,0]}]}),
    metricSvg({title:'网络流量',sub:'网络流量(KB/s)',y:['11.44','9.15','6.86','4.58','2.29','0.00'],x:X,series:[
      {name:'in',color:'#5fc48d',values:[0.2,0,0,0,0.02,0,0,0,0]},
      {name:'out',color:'#26b6cd',values:[0.03,0,0,0,1,0,0,0,0],fill:true}]}),
    metricSvg({title:'RT响应时间',sub:'响应时间(ms)',y:['425.90','340.72','255.54','170.36','85.18','0.00'],x:X,series:series(['tp10','tp20','tp50','tp90'],['#c17ee8','#5fc48d','#26b6cd','#f2a33c'],
      [[0.02,0,0,0,0.02,0,0,0,0],[0.01,0,0,0,0.01,0,0,0,0],[0.01,0,0,0,1,0,0,0,0],[0.01,0,0,0,0.03,0,0,0,0]])}),
    metricSvg({title:'CPU使用情况',sub:'CPU核数(核) / 使用率',y:['4.04','3.23','2.42','1.62','0.81','0.00'],y2:['10.1%','8.08%','6.06%','4.04%','2.02%','0%'],x:X,series:[
      {name:'使用量',color:'#f2a33c',values:[0.94,0.04,0.98,0.98,0.98,0.02,0.02,0.02,0.02]},
      {name:'使用率',color:'#26b6cd',values:[0.94,0.04,0.98,0.98,0.98,0.02,0.02,0.02,0.02],fill:true}]}),
    metricSvg({title:'内存使用情况',sub:'使用量(GB) / 使用率',y:['26.07','20.86','15.64','10.43','5.21','0.00'],y2:['10.41%','8.328%','6.246%','4.164%','2.082%','0%'],x:X,series:[
      {name:'使用量',color:'#f2a33c',values:[0.94,0.04,0.97,0.98,0.98,0.02,0.02,0.02,0.02]},
      {name:'使用率',color:'#26b6cd',values:[0.9,0.04,0.96,0.97,0.97,0.02,0.02,0.02,0.02],fill:true}]}),
    metricSvg({title:'NPU平均使用率',sub:'使用率',y:['1%','0.8%','0.6%','0.4%','0.2%','0%'],x:X,extra:pager,series:series(['ppu-18-ppu1','ppu-18-ppu2','ppu-18-ppu6','ppu-1'],['#5fc48d','#f2a33c','#26b6cd','#c17ee8'],
      [[0.02,0,0,0,0.01,0,0,0,0],[0.02,0,0,0,0.01,0,0,0,0],[0.02,0,0,0,0.01,0,0,0,0],[0.02,0,0,0,0.01,0,0,0,0]])}),
    metricSvg({title:'NPU显存平均用量',sub:'使用量(GB)',y:['81.21','64.97','48.73','32.48','16.24','0.00'],x:X,extra:pager,series:series(['ppu-18-ppu1','ppu-18-ppu2','ppu-18-ppu6','ppu-1'],['#5fc48d','#f2a33c','#26b6cd','#c17ee8'],
      [[0.02,0.03,1,1,1,1,0.02,0.02,0.02],[0.01,0.02,0.98,0.98,0.98,0.98,0.01,0.01,0.01],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0]])}),
    metricSvg({title:'NPU显存平均使用率',sub:'使用率',y:['84.59%','67.68%','50.76%','33.84%','16.92%','0%'],x:X,extra:pager,series:series(['ppu-18-ppu1','ppu-18-ppu2','ppu-18-ppu6','ppu-1'],['#5fc48d','#f2a33c','#26b6cd','#c17ee8'],
      [[0.98,0.98,0.98,0.98,0.98,0.98,0.01,0.01,0.01],[0.96,0.96,0.96,0.96,0.96,0.96,0.01,0.01,0.01],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0]])})
  ];
  const toolbar=`<div class="m-toolbar"><select class="select"><option>自定义</option><option>近一小时</option><option>近 24 小时</option><option>近 7 天</option></select><span class="m-range"><input class="input" value="2026-12-04 12:00"><span>→</span><input class="input" value="2026-12-21 00:00"><button class="btn" type="button">▦</button></span><select class="select"><option>按服务</option><option>按实例</option><option>按模型</option></select><span class="m-channel">全部渠道 <i>×</i></span><button class="btn" type="button" data-service-action="refresh-metrics">⟳</button></div>`;
  return panel('服务指标详情',toolbar+`<div class="m-grid">${cards.join('')}</div>`);
}

function serviceDetailPage(id){const s=service(id);if(!s)return head('服务不存在','');const m=model(s.model);const linked=db.apps.filter(a=>appLinkedServices(a).some(x=>x.id===id));const shared=s.owner!==db.unit;const tabs=[['info','服务信息'],['metrics','服务指标'],['logs','服务日志'],['ops','服务运维']];if(['运行中','启动中'].includes(s.status))tabs.push(['debug','在线调试']);const active=tabs.some(x=>x[0]===window.serviceDetailTab)?window.serviceDetailTab:'info';const tabbar=`<div class="tabs service-detail-tabs">${tabs.map(([key,label])=>`<button class="tab ${active===key?'active':''}" data-service-tab="${key}">${label}</button>`).join('')}</div>`;let body='';if(active==='info')body=serviceInfoPage(s,m,linked,shared);
if(active==='metrics')body=serviceMetricsBody(s);
if(active==='logs')body=panel('服务日志',`<div class="table-tools"><select class="select"><option>全部级别</option><option>错误</option><option>警告</option><option>信息</option></select><input class="input" placeholder="搜索日志关键词"><button class="btn" data-service-action="refresh-logs">查询</button></div>${table(['时间','级别','实例','日志内容'],[tr(['今天 13:32:10','信息','instance-01','服务健康检查通过']),tr(['今天 13:30:54','信息','instance-01','收到推理请求，状态码 200']),tr(['今天 13:27:06','警告','instance-02','请求响应时间超过 1 秒']),...db.logs.filter(x=>x.target?.includes(s.name)).map(x=>tr([x.time,'信息',s.id,x.action+'：'+x.target]))])}`);
if(active==='debug')body=serviceDebugPage(s,m);
if(active==='ops')body=`${panel('运维操作',`<div class="steps-flow"><div class="flow-node"><strong>运行状态</strong>${statusBadge(s.status)}</div><div class="flow-node"><strong>实例健康</strong> ${s.instances}/${s.instances} 健康</div><div class="flow-node"><strong>当前版本</strong>${m?.version||'—'}</div></div>${role==='vendor'&&!shared?`<div class="toolbar-end"><button class="btn" data-service-action="restart">重启实例</button> <button class="btn" data-service-action="scale">调整实例数</button>${s.status==='已暂停'?` <button class="btn" data-service-action="change-rg">修改资源组</button>`:''} <button class="btn danger" data-action="toggle-service" data-id="${s.id}">${s.status==='运行中'?'停止服务':'启动服务'}</button></div>`:'<div class="banner">共享服务当前只读，运维操作由所属厂商执行。</div>'}`)}${panel('运维任务记录',table(['时间','操作人','操作','结果'],db.logs.filter(x=>x.target?.includes(s.name)||x.target?.includes(s.id)).map(x=>tr([x.time,x.actor,x.action,statusBadge('已完成')])),'暂无运维操作记录。'))}`;
return `${head(s.name,`服务详情 · ${s.id} · 所属厂商 ${s.owner}`,btn('返回服务列表','route-deployments','soft'))}${tabbar}${body}`}

function appDetail(id){const a=appById(id);if(!a)return head('应用不存在','');if(role!=='sys')return head('无权查看','应用接入与详情仅系统管理员可查看。',btn('返回应用列表','route-apps','soft'));const canManage=role==='sys';const linked=appLinkedServices(a);const actionButtons=canManage?`<button class="btn danger" data-action="delete-app" data-id="${a.id}">删除</button> <button class="btn" data-action="toggle-app" data-id="${a.id}">${a.status==='已停用'?'启用':'禁用'}</button> <button class="btn primary" data-action="edit-app" data-id="${a.id}">编辑</button>`:btn('返回应用列表','route-apps','soft');const rows=linked.map((s,i)=>tr([`<button class="link" data-action="service-detail" data-id="${s.id}">${esc(s.name)}</button>`,'模型推理服务',(12680+i*231).toLocaleString(),(2845600+i*14200).toLocaleString(),s.created||a.created||'—',canManage?`<button class="link" data-action="revoke-service" data-app="${a.id}" data-id="${s.id}">取消关联</button>`:'只读']));const dailyCalls=Number(a.dailyCalls||a.quota||0).toLocaleString(),dailyTokens=Number(a.dailyTokens||0).toLocaleString();return `${head(a.name,`应用编号 ${a.id}`,actionButtons)}${panel('基本信息',`<div class="detail-grid">${[['应用名称',a.name],['应用来源',a.source||'手动创建'],['绑定智能体应用',a.agentAppName||'—'],['状态',statusBadge(appStatusLabel(a))],['关联服务',a.serviceScope==='all'?'全部服务':'指定服务'],['限流策略',a.rateMode||'限流应用'],['单服务峰值并发限制',a.maxConcurrent||'—'],['AppCode',`<span id="appCodeValue">${esc(maskAppCode(a.appCode))}</span> <button class="link" data-action="reveal-app-code" data-id="${a.id}">显示</button>`],['已用 / 总日调用次数',`0 / ${dailyCalls||'—'}`],['已用 / 总日消耗 Token 数',`0 / ${dailyTokens||'—'}`],['创建人',a.createdBy||a.owner||'conf_admin'],['创建时间',a.created||'—'],['更新时间',a.updated||a.created||'—'],['过期时间',a.expires||'2099-12-31 23:59:59'],['IP限制',a.ipAllowlist||'—'],['应用描述',a.purpose||'—']].map(x=>`<div class="detail"><label>${x[0]}</label><strong>${x[1]}</strong></div>`).join('')}</div>`)}${panel('关联服务',`<div class="table-tools"><span class="readonly">应用当前关联 ${linked.length} 个服务</span>${canManage?btn('＋ 关联服务','manage-app-services','soft',`data-id="${a.id}"`):''}</div>${table(['服务名称','类型','当日累计调用次数','当日累计消耗 Token 数','关联时间','操作'],rows,'暂无关联服务。')}`)}${panel('调用凭证',`<div class="callout">${a.key==='尚未生成'?'关联至少一个服务后生成调用凭证。':`AppCode：${esc(maskAppCode(a.appCode))}　调用密钥：<strong>${esc(a.key)}</strong>　凭证仅用于原型演示。`}</div>${canManage?`<div class="toolbar-end"><button class="btn" data-action="rotate-key" data-id="${a.id}">轮换密钥</button></div>`:''}`)}${panel('调用统计',table(['时间','调用量','成功率','平均响应'],[tr(['今日','12,680','99.4%','438 ms']),tr(['近 7 日','86,239','99.1%','462 ms'])]))}`}

function statsPage(){
 const vendor=role==='vendor',apps=(vendor?own(db.apps):db.apps).filter(a=>appStatusLabel(a)==='已接入');
 const adminView=role==='sys',tab=adminView?'detail':(window.statsTab||'detail');
 const scopedRows=apps.flatMap((app,i)=>appLinkedServices(app).map((svc,j)=>({app,svc,calls:[12680,8231,5802,2146][(i+j)%4],fails:[126,83,42,18][(i+j)%4],tokens:[2845600,1920400,1203800,658200][(i+j)%4],input:[1120300,760200,482100,250400][(i+j)%4],output:[1725300,1160200,721700,407800][(i+j)%4],latency:[438,462,391,405][(i+j)%4],first:[82,91,76,79][(i+j)%4]})));
 const q=(statsFilter.q||'').toLowerCase();
 const rows=scopedRows.filter(x=>(!q||`${x.svc.name} ${x.svc.owner||''} ${x.app.name} ${model(x.svc.model)?.name||''}`.toLowerCase().includes(q))&&(!statsFilter.app||x.app.id===statsFilter.app));
 const totalCalls=rows.reduce((n,x)=>n+x.calls,0),totalFails=rows.reduce((n,x)=>n+x.fails,0),totalTokens=rows.reduce((n,x)=>n+x.tokens,0),totalInput=rows.reduce((n,x)=>n+x.input,0),totalOutput=rows.reduce((n,x)=>n+x.output,0);
 const filterbar=`<div class="stats-filter"><label>服务 <input class="input" id="statsServiceSearch" placeholder="服务名/创建人/模型名" value="${esc(statsFilter.q)}"></label><label>应用 <select class="select" id="statsApp"><option value="">全部应用</option>${apps.map(a=>`<option value="${a.id}" ${statsFilter.app===a.id?'selected':''}>${a.name}</option>`).join('')}</select></label><label>时间 <input class="input" type="datetime-local" value="2026-12-12T12:41"> <span>→</span> <input class="input" type="datetime-local" value="2026-12-12T13:41"></label><div class="stats-actions"><button class="btn" data-action="refresh-stats" title="刷新">⟳</button><button class="btn" data-action="export-stats" title="导出">⇩</button><button class="btn primary" data-action="search-stats">搜索</button></div></div><p class="field-help">时间范围用于演示筛选；当前统计为聚合快照数据。</p>`;
 const overview=`<section class="stats-hero"><h1>欢迎使用调用统计！</h1><p>调用统计模块支持统计大模型推理服务输入、输出的 Token 情况，提供实时监控功能，帮助用户了解模型的调用频率和 token 使用情况，从而做出快速响应。${vendor?'当前仅展示 '+esc(db.unit)+' 名下应用及服务的调用数据。':''}</p><div class="stats-hero-grid"><div class="hero-icon">▥</div><strong>调用量</strong><div><b>${(totalCalls/10000).toFixed(2)}</b><small>近一周（万次）</small></div><div><b>${(totalCalls*1.14/10000).toFixed(2)}</b><small>累计（万次）</small></div><div class="hero-icon">T</div><strong>调用<br>Tokens</strong><div><b>${(totalTokens/10000).toFixed(2)}</b><small>近一周（万/Tokens）</small></div><div><b>${(totalTokens*1.09/10000).toFixed(2)}</b><small>累计（万/Tokens）</small></div></div></section>`;
 const tabs=`<div class="tabs stats-tabs"><button class="tab ${tab==='detail'?'active':''}" data-stats-tab="detail">调用明细</button>${adminView?'':`<button class="tab ${tab==='monitor'?'active':''}" data-stats-tab="monitor">监控大盘</button>`}</div>`;
 let content=tab==='detail'?`${filterbar}<div class="stats-summary">${[[totalCalls.toLocaleString(),'调用量（次）'],[totalFails.toLocaleString(),'失败量（次）'],[totalCalls?((totalFails/totalCalls)*100).toFixed(2)+'%':'0.00%','失败率'],[totalTokens.toLocaleString(),'调用Tokens（个）'],[totalInput.toLocaleString(),'输入Tokens（个）'],[totalOutput.toLocaleString(),'输出Tokens（个）']].map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>${table(['服务名称','访问类型','调用量','失败量','失败率','调用Tokens','输入Tokens','输出Tokens','平均调用时长','平均首Token时延'],rows.map(x=>tr([x.svc.name,'模型推理服务',x.calls.toLocaleString(),x.fails.toLocaleString(),(x.fails/x.calls*100).toFixed(2)+'%',x.tokens.toLocaleString(),x.input.toLocaleString(),x.output.toLocaleString(),x.latency+' ms',x.first+' ms'])),'当前筛选条件下暂无调用记录。')}`:`${filterbar}<div class="monitor-grid">${[['服务调用量（次）',chart()],['模型调用耗时（ms）',chart()],['服务调用量 Tokens',chart()],['调用失败情况',chart()],['RPM',chart()],['TPM',chart()]].map(x=>`<div class="monitor-card"><h3>${x[0]}</h3>${x[1]}</div>`).join('')}</div>`;
 return `${overview}<section class="panel stats-panel">${tabs}<h2>${tab==='detail'?'调用明细':'监控大盘'}</h2>${content}</section>`;
}
function idpRows(q=''){
  const linked=new Set((db.vendors||[]).flatMap(v=>(v.accounts||[]).map(a=>a.name)));
  const key=String(q||'').trim().toLowerCase();
  const list=(db.idpAccounts||[]).filter(x=>!linked.has(x.name)&&(!key||[x.name,x.account,x.email].some(v=>String(v||'').toLowerCase().includes(key))));
  return list.map(x=>tr([esc(x.name),esc(x.account),esc(x.email),`<button class="btn small primary" data-vendor="link-idp" data-account="${esc(x.account)}">关联</button>`]));
}
function idpTable(q=''){return table(['姓名','账号','邮箱','操作'],idpRows(q),'没有匹配的未关联账号。')}
function shareTargetOptions(fromId){
  const fromName=(db.vendors||[]).find(x=>x.id===fromId)?.name;
  return (db.vendors||[]).filter(v=>v.id!==fromId).map(v=>{
    const on=(db.dataShares||[]).some(x=>x.from===fromName&&x.to===v.name&&x.scope==='模型目录'&&x.enabled);
    return `<label><input type="checkbox" data-share-to value="${v.id}" ${on?'checked':''}> ${esc(v.name)}</label>`;
  }).join('');
}
function shareConfigBody(vendors){
  return `<div class="callout">先选择数据所属厂商，再多选允许查看的厂商和数据范围；提交后由授权管理员复核，通过后生效。这里只授予查看范围，不自动授予修改、部署或调用权限，厂商间默认互不可见。</div><div class="form-grid"><div class="field"><label>数据所属厂商</label><select class="select" id="shareFrom">${vendors.map(v=>`<option value="${v.id}">${esc(v.name)}</option>`).join('')}</select></div><div class="field"><label>数据范围（可多选）</label><div class="checks">${['模型目录','部署服务'].map(sc=>`<label><input type="checkbox" data-scope value="${sc}" checked> ${sc}</label>`).join('')}</div></div></div><div class="table-tools"><label>允许查看的厂商（可多选）</label><button class="btn small soft" data-vendor="share-all">全选 / 全不选</button></div><div class="checks" id="shareTargets">${shareTargetOptions(vendors[0]?.id)}</div><div class="toolbar-end"><button class="btn primary" data-vendor="save-shares">提交授权复核</button></div>`;
}
function shareRequestContent(){
  const reqs=(db.adminRequests||[]).filter(r=>r.kind==='跨厂商数据授权');
  const rows=reqs.map(r=>{
    const froms=r.payload?.dataShares?.length?[...new Set(r.payload.dataShares.map(x=>x.from))].join('、'):'—';
    return tr([esc(r.id),esc(froms),`<span class="muted">${esc(r.summary||'')}</span>`,esc(r.requester||'—'),esc(r.created||'—'),statusBadge(r.status),r.reviewer?`${esc(r.reviewer)}<br><small>${esc(r.reviewedAt||'')}</small>`:'—',`<button class="link" data-vendor="share-req-detail" data-id="${esc(r.id)}">查看明细</button>`]);
  });
  return `<div class="callout">每次提交的数据授权都会生成申请记录，授权管理员复核后状态在此更新。可查看每条申请的具体授权范围与审批结果。</div>${table(['申请编号','数据所属厂商','授权内容','申请人','申请时间','审批状态','审批人 / 时间','操作'],rows,'当前还没有数据授权申请记录。请切换到“配置授权”提交申请。')}`;
}
function shareRuleContent(){
  const rows=(db.dataShares||[]).map(x=>tr([esc(x.from),esc(x.to),esc(x.scope),statusBadge(x.enabled?'已开放':'未开放')]));
  return `<div class="callout">仅展示审批通过后实际生效的规则；“未开放”表示当前未授权，对方厂商无法查看对应数据。</div>${table(['数据所属厂商','可见厂商','数据范围','当前状态'],rows,'暂无数据共享规则。')}`;
}
function dataSharePanel(vendors){
  const tab=window.shareTab||'config';
  const pending=(db.adminRequests||[]).filter(r=>r.kind==='跨厂商数据授权'&&r.status==='待复核').length;
  const enabled=(db.dataShares||[]).filter(x=>x.enabled).length;
  const tabs=`<div class="tabs"><button class="tab ${tab==='config'?'active':''}" data-share-tab="config">配置授权</button><button class="tab ${tab==='records'?'active':''}" data-share-tab="records">申请与审批记录 ${pending?`<span class="badge warn">${pending} 待复核</span>`:''}</button><button class="tab ${tab==='rules'?'active':''}" data-share-tab="rules">当前生效规则 <span class="badge">${enabled}</span></button></div>`;
  const body=tab==='config'?shareConfigBody(vendors):tab==='records'?shareRequestContent():shareRuleContent();
  return panel('跨厂商数据授权管理',tabs+body);
}
const PLATFORM_ROLE_OPTIONS=['系统管理员','授权管理员','安全审计员'];
function platformAccountsPanel(){
 const list=db.platformAccounts||[];
 const pending=(db.adminRequests||[]).filter(r=>r.kind==='平台角色账号添加'&&r.status==='待复核'&&r.payload?.platformAccount);
 const rows=list.map((a,i)=>tr([esc(a.role),esc(a.name||'—'),esc(a.account||'—'),statusBadge(a.status||'启用'),`<button class="link" data-platform-account="toggle" data-index="${i}">${(a.status||'启用')==='启用'?'停用':'启用'}</button> <button class="link danger-link" data-platform-account="remove" data-index="${i}">移除</button>`])).concat(pending.map(p=>{const pa=p.payload.platformAccount;return tr([esc(pa.role),esc(pa.name||'—'),esc(pa.account||'—'),statusBadge('待授权复核'),`<span class="readonly">授权管理员审核中 · ${esc(p.id)}</span>`])}));
 return panel('平台角色账号管理',`<div class="callout">系统管理员、授权管理员、安全审计员均支持配置多人，可按人员分别启用或停用；账号来源于公共与业务支撑平台，同一账号不得兼任多个管理角色。添加平台角色账号需提交授权管理员审核，审核通过后生效。</div><div class="table-tools">${role==='sys'?'<button class="btn soft" data-platform-account="add">＋ 添加平台角色账号</button>':'<span class="readonly">系统管理员可维护平台角色账号</span>'}<span class="readonly">已配置 ${list.length} 个平台角色账号${pending.length?` · 待审核 ${pending.length} 项`:''}</span></div>${table(['平台角色','姓名','账号','状态','操作'],rows,'暂无平台角色账号。')}`);
}
function vendorAdminPage(){
 const vendors=db.vendors||[];
 const pendingBindings=(db.adminRequests||[]).filter(r=>r.kind==='厂商人员关联绑定'&&r.status==='待复核'&&r.payload?.accountBinding);
 const vrows=vendors.map(v=>tr([v.name,v.id,(v.accounts||[]).length||v.users,statusBadge(v.status),`${role==='sys'?`<button class="link" data-vendor="toggle" data-id="${v.id}">${v.status==='启用'?'停用':'启用'}</button>`:'<span class="readonly">只读</span>'}`]));
 for(const from of vendors)for(const to of vendors){if(from.id!==to.id)for(const scope of ['模型目录','部署服务'])if(!db.dataShares.some(x=>x.from===from.name&&x.to===to.name&&x.scope===scope))db.dataShares.push({from:from.name,to:to.name,scope,enabled:false});}
 return `${head('厂商与权限管理','系统管理员拥有跨厂商管理视角，负责厂商账号、厂商角色、菜单授权及厂商间数据可见范围。')}
 <div class="banner warning">系统管理员可查看和操作各厂商数据。此全局权限应被审计；厂商普通用户仍按所属单位隔离。跨厂商数据共享只开放配置的范围，默认关闭、按需开启。</div>
 ${statsCards([['厂商单位',vendors.length,'统一管理'],['厂商账号',vendors.reduce((n,v)=>n+(v.accounts||[]).length,0),'已授权 · 待授权 '+pendingBindings.length+' 项'],['数据共享规则',(db.dataShares||[]).filter(x=>x.enabled).length,'按需开放'],['平台角色账号',(db.platformAccounts||[]).length,'系统 / 授权 / 审计可配置多人']])}
 ${panel('厂商单位管理',`${role==='sys'?'<button class="btn soft" data-vendor="add">＋ 新增厂商</button>':'<span class="readonly">系统管理员可维护厂商</span>'} ${table(['厂商名称','单位编号','账号数','状态','操作'],vrows)}`)}${panel('厂商账号管理',`<div class="callout">系统账号由公共与业务支撑平台同步，平台不新建账号，仅维护账号与厂商的关联关系；关联绑定须经授权管理员审批。</div><div class="table-tools">${role==='sys'?'<button class="btn soft" data-vendor="account-link">＋ 添加关联账号</button>':'<span class="readonly">只读</span>'}<span class="readonly">从公共与业务支撑平台账号中搜索并快速关联</span></div> ${table(['账号','所属厂商','厂商角色','授权状态','账号状态','账号来源','操作'],vendors.flatMap(v=>[
  ...(v.accounts||[]).map((a,i)=>{const moving=pendingBindings.find(p=>p.payload.accountBinding.fromVendorId===v.id&&p.payload.accountBinding.accountName===a.name);return tr([a.name,v.name,a.role,statusBadge(moving?'转出审核中':'已授权'),statusBadge(a.status),'公共与业务支撑平台同步',`${role==='sys'?`<button class="link" data-vendor="account-toggle" data-vendor-id="${v.id}" data-account-index="${i}">${a.status==='启用'?'停用':'启用'}</button> <button class="link" data-vendor="account-role" data-vendor-id="${v.id}" data-account-index="${i}">变更绑定</button>`:'<span class="readonly">只读</span>'}`])}),
  ...pendingBindings.filter(p=>p.payload.accountBinding.toVendorId===v.id&&!(v.accounts||[]).some(a=>a.name===p.payload.accountBinding.accountName)).map(p=>{const b=p.payload.accountBinding;return tr([b.accountName,v.name,b.role,statusBadge('待授权复核'),'—','公共与业务支撑平台同步 · 待复核',`<span class="readonly">授权审核中 · ${p.id}</span>`])})
]))}`)}
 ${platformAccountsPanel()}
 ${dataSharePanel(vendors)}`;
}

function auditState(){window.auditFilter=window.auditFilter||{q:'',actor:'',action:'',role:'',from:'',to:'',page:1};return window.auditFilter}
function auditLogTime(value){
  const t=String(value||'').trim();if(!t)return null;
  let m=t.match(/^(今天|昨天)\s*(\d{1,2}):(\d{2})/);
  if(m){const d=new Date();if(m[1]==='昨天')d.setDate(d.getDate()-1);d.setHours(Number(m[2]),Number(m[3]),0,0);return d.getTime()}
  m=t.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  if(m)return new Date(Number(m[1]),Number(m[2])-1,Number(m[3]),Number(m[4]||0),Number(m[5]||0),Number(m[6]||0)).getTime();
  const d=new Date(t);return isNaN(d.getTime())?null:d.getTime();
}
function auditRoleOf(l){
  if(l&&l.actorRole)return l.actorRole;
  const a=String(l&&l.actor||'');
  if(['厂商普通用户','系统管理员','授权管理员','安全审计员'].includes(a))return a;
  return '厂商普通用户';
}
function auditFilteredLogs(){
  const f=auditState(),q=String(f.q||'').trim().toLowerCase();
  const from=f.from?new Date(f.from+'T00:00:00').getTime():null;
  const to=f.to?new Date(f.to+'T23:59:59').getTime():null;
  return (db.logs||[]).map((l,idx)=>({l,idx})).filter(({l})=>{
    if(q&&!`${l.actor||''} ${l.action||''} ${l.target||''} ${auditRoleOf(l)}`.toLowerCase().includes(q))return false;
    if(f.actor&&l.actor!==f.actor)return false;
    if(f.action&&l.action!==f.action)return false;
    if(f.role&&auditRoleOf(l)!==f.role)return false;
    const t=auditLogTime(l.time);
    if(from!=null&&(t==null||t<from))return false;
    if(to!=null&&(t==null||t>to))return false;
    return true;
  });
}
function auditRowsHtml(){
  const f=auditState(),list=auditFilteredLogs(),size=10,pages=Math.max(1,Math.ceil(list.length/size));
  if(f.page>pages)f.page=pages;if(f.page<1)f.page=1;
  const start=(f.page-1)*size,shown=list.slice(start,start+size);
  const rows=shown.map(({l,idx})=>tr([esc(l.time||'—'),esc(l.actor||'—'),esc(auditRoleOf(l)),esc(l.target||'—'),esc(l.action||'—'),statusBadge(l.result||'已完成'),`<button class="link" data-action="audit-detail" data-idx="${idx}">查看</button>`]));
  return {total:list.length,pages,page:f.page,html:table(['时间','操作人','角色','操作对象','动作','结果','操作'],rows,'没有符合条件的审计日志。')};
}
function auditFootHtml(info){
  return `<span>共 ${info.total} 条 · 第 ${info.page} / ${info.pages} 页</span><span>${info.page>1?`<button class="link" data-action="audit-page" data-page="${info.page-1}">上一页</button>`:''}${info.page<info.pages?`<button class="link" data-action="audit-page" data-page="${info.page+1}">下一页</button>`:''}</span>`;
}
function refreshAuditBody(){
  const root=document.querySelector('#auditTable'),foot=document.querySelector('#auditFoot');
  if(!root||!foot)return;
  const info=auditRowsHtml();
  root.innerHTML=info.html;foot.innerHTML=auditFootHtml(info);
}
function syncAuditInputs(){
  const f=auditState();
  const map={auditQ:'q',auditActor:'actor',auditAction:'action',auditRole:'role',auditFrom:'from',auditTo:'to'};
  for(const id of Object.keys(map)){const el=document.querySelector('#'+id);if(el)f[map[id]]=el.value||''}
  f.page=1;refreshAuditBody();
}
function exportAuditCsv(){
  const list=auditFilteredLogs().map(({l})=>l);
  if(!list.length){toast('当前没有可导出的审计日志');return}
  const cell=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const rows=[['时间','操作人','角色','操作对象','动作','结果'],...list.map(l=>[l.time||'',l.actor||'',auditRoleOf(l),l.target||'',l.action||'',l.result||'已完成'])];
  const csv='\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='审计日志_'+new Date().toISOString().slice(0,10)+'.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);toast('审计日志已导出');
}
function auditPage(){
  const f=auditState(),logs=db.logs||[],info=auditRowsHtml();
  const actors=[...new Set(logs.map(l=>l.actor).filter(Boolean))].sort();
  const actions=[...new Set(logs.map(l=>l.action).filter(Boolean))].sort();
  const roleNames=[...new Set(logs.map(auditRoleOf).filter(Boolean))].sort();
  const now=new Date();
  const todayCount=logs.filter(l=>{const t=auditLogTime(l.time);if(t==null)return false;const d=new Date(t);return d.getFullYear()===now.getFullYear()&&d.getMonth()===now.getMonth()&&d.getDate()===now.getDate()}).length;
  const approvalCount=logs.filter(l=>/审批|审核|复核|驳回|授权/.test(String(l.action||''))).length;
  return `${head('审计日志','关键操作与审批过程可追溯，支持按关键字、时间、操作人、动作与角色筛选。')}
  <div class="banner">审计日志保留策略：在线热查 1 年，超期自动转冷归档并保留 3 年（满足一年以上留存要求）；日志只追加不可篡改，查询与导出均记录审计。</div>
  ${statsCards([['日志总数',logs.length,'在线1年 / 归档3年'],['今日操作',todayCount,'按操作时间统计'],['审批类记录',approvalCount,'审批、复核、授权与驳回'],['角色覆盖',roleNames.length,'已产生操作记录的角色']])}
  ${panel('操作记录',`<div class="table-tools">
    <input class="input" id="auditQ" placeholder="搜索操作人、动作或对象" value="${esc(f.q)}">
    <select class="select" id="auditActor"><option value="">全部操作人</option>${actors.map(x=>`<option ${x===f.actor?'selected':''}>${esc(x)}</option>`).join('')}</select>
    <select class="select" id="auditAction"><option value="">全部动作</option>${actions.map(x=>`<option ${x===f.action?'selected':''}>${esc(x)}</option>`).join('')}</select>
    <select class="select" id="auditRole"><option value="">全部角色</option>${roleNames.map(x=>`<option ${x===f.role?'selected':''}>${esc(x)}</option>`).join('')}</select>
    <input class="input" type="date" id="auditFrom" title="开始日期" style="min-width:136px;width:136px" value="${esc(f.from)}">
    <span class="readonly">至</span>
    <input class="input" type="date" id="auditTo" title="结束日期" style="min-width:136px;width:136px" value="${esc(f.to)}">
    <button type="button" class="btn soft" data-action="audit-search">搜索</button>
    <button type="button" class="btn" data-action="audit-reset">重置</button>
    <button type="button" class="btn" data-action="audit-export">导出 CSV</button>
  </div><div id="auditTable">${info.html}</div><div class="table-foot" id="auditFoot">${auditFootHtml(info)}</div>`)}`
}
document.addEventListener('input',e=>{
  if(e.target&&e.target.id==='auditQ'){auditState().q=e.target.value;auditState().page=1;refreshAuditBody()}
});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='evalQ'){evalFilterState().q=e.target.value;refreshEvalBody()}});
document.addEventListener('change',e=>{
  if(!e.target||!e.target.id)return;
  const map={auditActor:'actor',auditAction:'action',auditRole:'role',auditFrom:'from',auditTo:'to'};
  if(map[e.target.id]){auditState()[map[e.target.id]]=e.target.value;auditState().page=1;refreshAuditBody()}
});
document.addEventListener('change',e=>{if(!e.target||!e.target.id)return;const map={evalVendor:'vendor',evalStatus:'status'};if(map[e.target.id]){evalFilterState()[map[e.target.id]]=e.target.value;refreshEvalBody()}});
document.addEventListener('click',e=>{
  const b=e.target&&e.target.closest?e.target.closest('[data-action]'):null;if(!b)return;
  const a=b.dataset.action;
  if(a==='audit-search'){syncAuditInputs();toast('已按条件筛选审计日志');return}
  if(a==='audit-reset'){window.auditFilter={q:'',actor:'',action:'',role:'',from:'',to:'',page:1};render();toast('已重置审计日志筛选条件');return}
  if(a==='audit-page'){const n=Number(b.dataset.page);if(n){auditState().page=n;refreshAuditBody()}return}
  if(a==='audit-export'){exportAuditCsv();return}
  if(a==='audit-detail'){const l=(db.logs||[])[Number(b.dataset.idx)];if(!l){toast('日志记录不存在');return}
    const fields=[['日志时间',l.time||'—'],['操作人',l.actor||'—'],['角色',auditRoleOf(l)],['操作对象',l.target||'—'],['操作动作',l.action||'—'],['执行结果',l.result||'已完成'],['记录序号','#'+(Number(b.dataset.idx)+1)]];
    openModal('审计日志详情',`<div class="detail-grid">${fields.map(x=>`<div class="detail"><label>${x[0]}</label><strong>${esc(String(x[1]))}</strong></div>`).join('')}</div><div class="callout" style="margin-top:14px">审计日志由平台关键操作自动留痕，不可在页面修改或删除；演示环境最多保留最近 500 条记录。</div><div class="toolbar-end"><button class="btn primary" data-action="close-modal">关闭</button></div>`);return}
});
function updateModelDocs(m){if(!m||role!=='vendor'||m.owner!==db.unit){toast('只有所属厂商可以补充材料');return}const docs=requiredModelDocs.map((doc,i)=>{const a=m.attachments?.[i];return `<article class="attachment-card"><div class="attachment-number">0${i+1}</div><div class="attachment-info"><strong>${esc(requiredModelDocs[i].title)} <span class="field-note">选填</span></strong><p>${esc(requiredModelDocs[i].note)}</p><input class="input attachment-input" type="file" name="doc${i}" data-resubmit-doc-input="${m.id}:${i}" accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.bmp,.svg,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.7z"><div class="attachment-file">${esc(a?.name||'尚未上传')}</div></div><button class="btn soft" type="button" data-doc-review="${m.id}:${i}" data-name="${esc(a?.name||'')}" disabled>选择文件后预览或下载</button></article>`}).join('');openModal('补充申请材料',`<div class="banner warning" style="margin-bottom:12px"><b>大文件上传提示：</b>针对大文件上传，上传期间不允许操作界面，否则后果自负！</div><p class="field-help">支持 PDF、图片、Word 与其他常见格式。PDF、图片和 DOCX 可预览，其余格式可下载到本地查看。请按需重新上传申请材料（均为选填）。</p><form id="resubmitDocsForm" data-model="${m.id}"><div class="attachment-grid">${docs}</div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn primary" type="submit">提交审核</button></div></form>`)}
function appExpiry(data){if(data.get('expiresMode')==='custom'){const date=data.get('expiresAt');return date?`${date} 23:59:59`:''}const choice=data.get('expiresFixed')||'不限期';if(choice==='不限期')return '2099-12-31 23:59:59';const days=Number.parseInt(choice,10)||30,d=new Date();d.setDate(d.getDate()+days);return d.toISOString().slice(0,10)+' 23:59:59'}
function submitModel(id){const m=model(id);if(!m||role!=='vendor'||m.owner!==db.unit){toast('只有模型所属厂商可以提交上架审核');return}m.status='系统管理员审核中';m.updated=new Date().toISOString().slice(0,10);m.leaderNote='';m.authNote='';m.leaderReviewedAt='';m.authReviewedAt='';m.approvedQuota=null;m.flow=m.flow||[];const time=new Date().toLocaleString('zh-CN',{hour12:false});m.flow.push({step:'提交上架申请',actor:db.unit+'用户',note:'模型资料与申请材料已提交',time});addLog('提交模型上架审核',`${m.name} ${m.version}`);saveDB();toast('已提交系统管理员审核');go('models')}
function afterReview(msg){go('approvals');toast(msg)}
function reviewOpinion(){return document.querySelector('#reviewNote')?.value.trim()||''}function approve(id){
  const m=model(id),note=reviewOpinion();if(!m)return;if(!note){toast('请先填写审核意见');document.querySelector('#reviewNote')?.focus();return}
  if(!['sys','security'].includes(role)){toast('当前角色无权审批');return}
  let quota=null;
  if(role==='sys'){
    const q=document.querySelector('#approvedQuota')?.value.trim();
    if(q===undefined||q===''||!/^\d+$/.test(q)){toast('请填写批复配额（非负整数，单位：卡）');document.querySelector('#approvedQuota')?.focus();return}
    quota=Number(q);
  }
  const time=new Date().toLocaleString('zh-CN',{hour12:false});m.flow=m.flow||[];
  if(role==='sys'&&m.status==='系统管理员审核中'){
    m.status='授权审批中';m.leaderNote=note;m.leaderReviewedAt=time;m.approvedQuota=quota;
    m.flow.push({step:'系统管理员审核通过',actor:'系统管理员',time,note:note+`；批复算力资源 ${quota} 卡`});
    addLog('系统管理员审核通过',m.name+`（批复 ${quota} 卡）`);
  }else if(role==='security'&&m.status==='授权审批中'){
    m.status='待部署';m.authNote=note;m.authReviewedAt=time;
    m.flow.push({step:'授权管理员确认上架',actor:'授权管理员',time,note});
    addLog('授权管理员确认上架',m.name);
  }else{toast('当前角色或申请状态不允许审批');return}
  saveDB();closeModal();afterReview(role==='security'?'授权管理员已确认上架，申请进入待部署':'审批已完成')
}
function reject(id){const m=model(id),note=reviewOpinion();if(!m||!['sys','security'].includes(role)){toast('当前角色无权退回申请');return}if((role==='sys'&&m.status!=='系统管理员审核中')||(role==='security'&&m.status!=='授权审批中')){toast('当前申请状态不允许退回');return}if(!note){toast('请先填写退回意见');document.querySelector('#reviewNote')?.focus();return}const time=new Date().toLocaleString('zh-CN',{hour12:false});m.status='已退回';m.flow=m.flow||[];if(role==='sys'){m.flow.push({step:'系统管理员审核退回',actor:'系统管理员',time,note});m.leaderNote=note;m.leaderReviewedAt=time}else{m.flow.push({step:'授权管理员退回修改',actor:'授权管理员',time,note});m.authNote=note;m.authReviewedAt=time}addLog('退回模型上架申请',m.name);saveDB();closeModal();afterReview('已退回厂商提交人待办，请修改后重新提交')}
function submitForm(form,submitter){const data=new FormData(form);if(form.id==='modelForm'){const isDraft=submitter?.value==='draft';if(!isDraft){for(let s=1;s<=4;s++){if(!validateModelWizardStep(s)){modelWizardStep=s;updateModelWizard();toast(`请完善第 ${s} 步：${modelWizardSteps[s-1]}`);return}}}const imgId=String(data.get('imageId')||''),imgVer=String(data.get('imageVersion')||''),selImg=visibleImages().find(x=>x.id===imgId),selImgFile=selImg?imageFiles(selImg).find(x=>x.version===imgVer):null,imageObjPath=selImgFile?imageFileStoragePath(selImg,selImgFile):'',objectPath=String(data.get('objectPath')||'').trim(),source='object',spec={cardType:String(data.get('specCardType')||''),cardCount:String(data.get('specCardCount')||''),imageFile:imageObjPath,startCommand:String(data.get('startCommand')||''),workspace:String(data.get('workspace')||''),instanceMin:String(data.get('instanceMin')||''),instanceMax:String(data.get('instanceMax')||''),deployMode:String(data.get('deployMode')||''),nodeMin:String(data.get('nodeMin')||''),cardMin:String(data.get('cardMin')||''),cpuMin:String(data.get('cpuMin')||''),memMin:String(data.get('memMin')||'')},operations=(()=>{const ops=data.getAll('operation');return ops.length?ops:(form.dataset.edit?(model(form.dataset.edit)?.operations||['online','preview']):['online','preview'])})(),preset=data.get('presetModel'),fileName=objectPath?String(objectPath).split('/').pop():'demo-model.safetensors',paramSize=demoText(data.get('paramSize'),'—'),appSoftware=demoText(data.get('appSoftware')==='其他'?data.get('appSoftwareOther'):data.get('appSoftware'),'—'),cardType=demoText(spec.cardType,'昇腾 910B-3'),fixedCards=demoNum(spec.cardCount,0,0,1024),dynamicCards=0,editing=form.dataset.edit||'',id=editing||('M-'+Date.now().toString().slice(-6));const attachments=requiredModelDocs.map((doc,i)=>{const file=data.get('doc'+i),key=`${id}:${i}`,draftKey=`draft:${i}`;if(file?.name){attachmentFiles[key]=file;if(attachmentUrls[draftKey]){attachmentUrls[key]=attachmentUrls[draftKey];delete attachmentUrls[draftKey];delete attachmentFiles[draftKey]}}return {title:doc.title,name:file?.name||'',type:file?.type||'',size:file?.size||0}});const m={id,name:demoText(data.get('name'),'演示模型-'+demoStamp()),type:demoText(data.get('type'),'文本生成'),category:demoText(data.get('type'),'文本生成'),version:data.get('version')||'v1.0.0',owner:db.unit,status:'草稿',preview:operations.includes('preview'),finetune:operations.includes('finetune'),compress:operations.includes('compress'),evaluate:operations.includes('evaluate'),pretrain:operations.includes('incremental'),preference:operations.includes('preference'),distill:operations.includes('distill'),online:operations.includes('online'),desc:demoText(data.get('desc'),'演示用模型，未填写描述。'),intro:data.get('intro')||demoText(data.get('desc'),'演示用模型，未填写描述。'),tags:data.getAll('tags').length?data.getAll('tags'):['通用'],network:demoText(data.get('network')==='其他'?data.get('networkOther'):data.get('network'),'公开'),framework:demoText(data.get('framework')==='其他'?data.get('frameworkOther'):data.get('framework'),'MindSpore'),paramSize,appSoftware,cardType,fixedCards,dynamicCards,estCompute:cardType+' · '+fixedCards+' 卡',fileSource:'对象存储导入',fileFormat:(/\.tar\.gz$/i.test(objectPath)?'tar.gz':((String(objectPath).match(/\.(safetensors|bin|pt|pth|ckpt|model|onnx|pb|tgz|tar|gz)$/i)||[])[1]||'—').toLowerCase()),imageId:imgId,imageVersion:imgVer,imageName:selImg?.name||'',operations,attachments,opsConfigured:false,familyId:editing?(model(editing)?.familyId||editing):('F-'+id),familyName:demoText(data.get('name'),'模型'),isCurrent:false,parentVersionId:editing?(model(editing)?.parentVersionId||''):'',config:{...(form.dataset.edit&&model(form.dataset.edit)?.config||{}),onlineSpecs:[spec]},updated:new Date().toISOString().slice(0,10),source:'对象存储导入',file:fileName,presetModel:preset||'',objectPath:source==='object'?objectPath:'',objectRegion:source==='object'?String(data.get('objectRegion')||'').trim():'',objectSize:source==='object'?String(data.get('objectSize')||'').trim():''};if(editing&&model(editing)){const ex=model(editing);Object.assign(ex,m,{id:editing,owner:ex.owner,status:ex.status});ex.updated=new Date().toISOString().slice(0,10);addLog('编辑模型资料',`${ex.name} ${ex.version}`);saveDB();if(submitter?.value==='submit'){submitModel(ex.id)}else{toast('已保存修改，模型仍为'+ex.status);go('model/'+ex.id)}return}db.models.unshift(m);addLog(source==='preset'?'选择内置模型文件':source==='object'?'从对象存储导入模型':'上传模型',`${m.name} ${m.version}`);saveDB();if(submitter?.value==='submit'){submitModel(m.id)}else{toast('已保存为草稿');go('model/'+m.id)}}else if(form.id==='taskForm'){const mid=data.get('model'),type=data.get('type');const sm=model(mid)||visibleItems(db.models,'模型目录')[0];if(!sm){toast('暂无可选模型，请先上传模型');return}const id=(type==='微调'?'FT':type==='压缩'?'CP':'EV')+'-'+String(Date.now()).slice(-3);const t={id,name:data.get('note')||`${(sm&&sm.name)||'演示模型'} ${type}任务`,type,model:mid,owner:db.unit,status:'运行中',progress:8,dataset:data.get('dataset'),stage:type,created:new Date().toLocaleString('zh-CN',{hour12:false}),note:data.get('note')||'演示任务'};db.tasks.unshift(t);addLog('发起'+type+'任务',id);saveDB();toast('任务已创建并开始执行，无需审批');go('task/'+id)}else if(form.id==='deployForm'){
  const d=new FormData(form),get=k=>String(d.get(k)||'').trim();
  const serial=get('serial')||nextDeploySerial(),applyName=get('applyName'),appSystem=get('appSystem'),customName=get('customName');
  if(!applyName){toast('请输入申请名称');return}
  if(!/^[A-Za-z0-9_\-\u4e00-\u9fff .]{1,40}$/.test(applyName)){toast('申请名称仅支持中英文、数字、空格、下划线、中划线和小数点，40 字以内');return}
  if(!appSystem){toast('请选择应用系统名称');return}
  const name=composeInferName({serial,applyName,appSystem,custom:customName});
  const nameIssue=inferNameIssue({serial,applyName,appSystem},customName);
  if(nameIssue){toast(nameIssue);const el=document.querySelector('#deployCustomName');if(el){el.classList.add('invalid-field');el.focus()}return}
  const rg=rgById(get('rg'))||dfRgList()[0]||{id:'RG-1001',name:'弹性扩展资源组',gpuType:'昇腾 910B-3',cpuTotal:64,cpuUsed:0,memTotal:512,memUsed:0};
  const serviceType='模型部署服务';
  const picked=model(get('model')||get('modelTarget'))||deployModelList()[0];
  if(!picked){toast('暂无可部署模型，请先完成模型上架');return}
if(modelImportStatus(picked)!=='导入成功'){toast('该模型镜像尚未导入成功，暂不可部署');return}
  if(picked.owner!==db.unit&&!vendorImages(picked.owner).length){toast('所选模型属于「'+picked.owner+'」，请先在该厂商的镜像资源中上传对应镜像文件后再部署');return}
  if(!get('image')){toast('请选择推理镜像');return}
  if(!get('imageVersion')){toast('请选择镜像版本');return}
  if(rg.vendorName&&picked.owner!==rg.vendorName){toast('该固定算力资源组已关联专属厂商：'+rg.vendorName+'，请选择该厂商模型');return}
  if(rg.modelId&&picked.id!==rg.modelId){toast('该固定算力资源组已绑定专属模型：'+(rg.modelName||rg.modelId)+'，请选择对应模型');return}
  const exp=expDraftFor(picked),expInfo=EXP_SUBTYPES[exp.subType]||{};
  if(exp.enabled){
    const expFail=(field,msg)=>{toast(msg);const el=form.querySelector(`[data-exp-field="${field}"]`);if(el){el.classList.add('invalid-field');el.focus();el.scrollIntoView({block:'center'})}return};
    if(!(exp.url||'').trim()){expFail('url','请输入模型预览配置的调用服务地址');return}
    if(!(exp.appCode||'').trim()){expFail('appCode','请输入模型预览配置的 AppCode');return}
    if(expInfo.modelName&&!(exp.modelName||'').trim()){expFail('modelName','请输入模型预览配置的 modelName');return}
  }
  const mountPath=/^\/[A-Za-z0-9_./-]*$/.test(get('mountPath'))?get('mountPath'):'/model';
  const startCommand=demoText(get('startCommand'),'mindspore_serving --model /model --host 0.0.0.0 --port 8000');
  const instances=demoNum(get('instances'),1,1,99),cpu=demoNum(get('cpu'),10,1,999),memory=demoNum(get('memory'),60,1,9999),gpuCount=demoNum(get('gpuCount'),1,1,32);
  const rateType=get('rateType')||'不限流',rateValue=rateType==='不限流'?0:demoNum(get('rateValue'),100,1,500);
  const uidRaw=get('uid'),gidRaw=get('gid'),stopRaw=get('stopTimeout'),tzRaw=get('timezone');
  const uid=/^\d+$/.test(uidRaw)&&Number(uidRaw)<=65535?uidRaw:'';
  const gid=/^\d+$/.test(gidRaw)&&Number(gidRaw)>=1&&Number(gidRaw)<=65535?gidRaw:'';
  const stop=/^\d+$/.test(stopRaw)&&Number(stopRaw)<=300?stopRaw:'30';
  const tz=tzRaw.startsWith('/')&&tzRaw.length<=100?tzRaw:'/etc/localtime';
  const rows=sel=>[...form.querySelectorAll(sel)].map(x=>Object.fromEntries([...x.querySelectorAll('input,select')].filter(i=>i.name).map(i=>[i.name,i.value.trim()])));
  const id='S-'+Date.now().toString().slice(-5);
  const svc={id,name,serial,inferName:{serial,applyName,appSystem,custom:customName},model:get('model')||get('modelTarget')||picked.id,owner:db.unit,env:'生产',status:'启动中',endpoint:'/api/v1/'+id.toLowerCase(),instances,created:new Date().toISOString().slice(0,10),rg:rg.id,
    config:{serviceType,image:get('image'),imageName:get('imageName'),imageVersion:get('imageVersion')||'',
      frameworkType:get('frameworkType')||'自定义镜像',framework:get('imageName')||'自定义镜像',
      modelMode:'模型选择',modelTarget:get('modelTarget')||picked.id,mountPath,mountPerm:get('mountPerm'),
      deployMode:get('deployMode')||'标准部署',workload:get('workload')||'Deployment',workspace:get('workspace')||'/workspace',startCommand,
      access:rows('[data-row="access"]'),env:rows('[data-row="env"]'),code:rows('[data-row="code"]'),hostPath:rows('[data-row="host"]'),
      rateType,rateValue:rateType==='不限流'?'':String(rateValue),rateLimit:rateType,
      contentSafety:d.get('contentSafety')?'开启':'关闭',businessType:get('businessType'),consoleType:get('consoleType'),
      autoRestart:d.get('autoRestart')?'开启':'关闭',uid,gid,stopTimeout:stop,timezone:tz,
      health:{start:!!d.get('hcStart'),startType:get('hcStartType'),startParam:get('hcStartParam'),ready:!!d.get('hcReady'),readyType:get('hcReadyType'),readyParam:get('hcReadyParam'),alive:!!d.get('hcAlive'),aliveType:get('hcAliveType'),aliveParam:get('hcAliveParam')},
      autoscaling:d.get('autoscaling')?'开启':'关闭',rollingUpdate:d.get('rollingUpdate')?'开启':'关闭',
      gpuType:rg.gpuType||'--',gpuCount,cpu,memory}};
  const deployedModel=model(svc.model),firstDeploy=!!deployedModel&&deployedModel.status==='待部署';
  const expPayload=JSON.parse(JSON.stringify(exp));expPayload.submittedAt=new Date().toLocaleString('zh-CN',{hour12:false});
  const expModel=deployedModel||picked;expModel.config=expModel.config||{};expModel.config.previewExp=expPayload;
  db.deployments.unshift(svc);
  if(deployedModel){
    if(firstDeploy){
      deployedModel.status='已上架';
      deployedModel.listedAt=new Date().toLocaleString('zh-CN',{hour12:false});
      deployedModel.flow=deployedModel.flow||[];
      deployedModel.flow.push({step:'模型部署完成',actor:db.unit+'用户',time:deployedModel.listedAt,note:'部署服务已启动，可进入模型预览'});
      deployedModel.flow.push({step:'上架成功',actor:'平台',time:deployedModel.listedAt,note:'模型部署完成，已上架并开放模型预览'});deployedModel.evaluation=deployedModel.evaluation||{status:'待评估',items:{},conclusion:'',opinion:'',evaluator:'',evaluatedAt:'',reportNo:''};deployedModel.flow.push({step:'待系统管理员功能与安全评估',actor:'平台',time:deployedModel.listedAt,note:'部署已完成，请系统管理员开展功能评估与安全评估并生成评估报告'});
    }
    deployedModel.updated=new Date().toISOString().slice(0,10);
  }
  addLog(exp.enabled?'保存模型预览配置':'关闭模型预览配置',expModel.name+' '+expModel.version+(exp.enabled?' · '+exp.expType+' / '+exp.subType:''));addLog('新建部署服务',svc.name);saveDB();
  toast(`部署服务「${svc.name}」已提交，服务启动中`);
  go('deployments');
  setTimeout(()=>{const rec=service(id);if(rec&&rec.status==='启动中'){rec.status='运行中';rec.updated=new Date().toLocaleString('zh-CN',{hour12:false});saveDB();render();if(firstDeploy)toast(expConfigSaved(expModel)?'部署成功，模型已开放预览':'部署成功，模型预览未开启')}},1800);
  }else if(form.id==='appForm'){if(role!=='sys'){toast('只有系统管理员可以创建应用');return}const owner='平台',appSource=data.get('appSource')||'manual',agent=appSource==='agent'?(db.agentApps||[]).find(x=>x.id===data.get('agentAppId')):null;if(appSource==='agent'&&!agent){toast('请选择智能体平台应用');return}const id='APP-'+Date.now().toString().slice(-6),rawName=agent?agent.name:String(data.get('name')||'').trim(),scope=data.get('serviceScope')||'all',available=appAvailableServices(),selected=data.getAll('services').filter(serviceId=>available.some(x=>x.id===serviceId));
  if(!rawName){toast('请输入应用名称');return}if(!/^[A-Za-z0-9_\-\u4e00-\u9fff ]{1,30}$/.test(rawName)){toast('应用名称需为 1-30 位中英文、数字、下划线、中划线或空格');return}const name=rawName;
  const services=(scope==='all'?available.map(x=>x.id):selected).length?(scope==='all'?available.map(x=>x.id):selected):available.map(x=>x.id);
  const maxConcurrent=demoNum(data.get('maxConcurrent'),1,1,1000000),dailyCalls=demoNum(data.get('dailyCalls'),10000,1,1000000),dailyTokens=demoNum(data.get('dailyTokens'),1000000,1,1000000);
  const expires=appExpiry(data)||'2099-12-31 23:59:59';const appCode='cFut'+Math.random().toString(36).slice(2,10);const a={id,name,owner,appCode,createdBy:role==='sys'?'系统管理员':db.unit+'用户',source:agent?'智能体平台':'手动创建',agentAppId:agent?.id||'',agentAppName:agent?.name||'',purpose:agent?agent.desc:(data.get('purpose')||''),ipAllowlist:data.get('ipAllowlist')||'',status:services.length?'已接入':'待接入授权',services,serviceScope:scope,rateMode:data.get('rateType')==='service'?'限流服务':'限流应用',maxConcurrent,dailyCalls,dailyTokens,quota:dailyCalls,expires,key:services.length?'sk-demo-••••'+Math.random().toString(36).slice(2,4):'尚未生成',created:new Date().toLocaleString('zh-CN',{hour12:false}),updated:new Date().toLocaleString('zh-CN',{hour12:false})};db.adminRequests=db.adminRequests||[];db.adminRequests.unshift({id:'ADM-'+String(Date.now()).slice(-5),kind:'应用接入授权',summary:`平台应用 ${a.name} 申请接入并关联 ${services.length} 个服务`,requester:role==='sys'?'系统管理员':db.unit+'用户',requestRole:role,approver:'security',status:'待复核',created:new Date().toLocaleString('zh-CN',{hour12:false}),payload:{newApp:a}});addLog('提交应用接入审批',a.name);saveDB();toast('应用接入申请已提交，需授权管理员审批通过后生效');go('apps')}}
function handleAppEditSubmit(form){const a=appById(form.dataset.id);if(!a||!(role==='sys'||(role==='vendor'&&a.owner===db.unit)))return;const d=new FormData(form);a.name=String(d.get('name')||'').trim()||a.name;a.purpose=d.get('purpose')||'';a.ipAllowlist=d.get('ipAllowlist')||'';a.updated=new Date().toLocaleString('zh-CN',{hour12:false});addLog('编辑应用配置',a.name);saveDB();closeModal();render();toast('应用信息已保存')}
function handleAppServicesSubmit(form){const a=appById(form.dataset.id);if(!a||!(role==='sys'||(role==='vendor'&&a.owner===db.unit)))return;const d=new FormData(form),services=d.getAll('services').length?d.getAll('services'):(a.services||[]);const wasAll=a.serviceScope==='all',allCount=form.querySelectorAll('[name="services"]').length;a.services=[...new Set(services)];a.serviceScope=(wasAll&&a.services.length===allCount)?'all':'selected';a.status=a.services.length?'已接入':'待接入授权';if(!a.services.length)a.key='尚未生成';if(a.key==='尚未生成'&&a.services.length)a.key='sk-demo-••••'+Math.random().toString(36).slice(2,4);a.updated=new Date().toLocaleString('zh-CN',{hour12:false});addLog('更新应用关联服务',a.name);saveDB();closeModal();render();toast('应用关联服务已更新')}

function openWorkflowTrace(m){
  const flow=m.flow||[],rev=[...flow].reverse(),find=(...terms)=>rev.find(x=>terms.some(t=>x.step?.includes(t)));
  const rows=[
    ['提交上架申请','提交人',find('提交上架申请','重新提交','补充材料并重新提交')],
    ['系统管理员审核','系统管理员',find('系统管理员审核通过','系统管理员审核退回')],
    ['授权管理员审核','授权管理员',find('授权管理员确认上架','授权管理员退回修改','授权审批通过','授权审批退回')],
    ['模型部署','部署人',find('模型部署完成')],
    ['上架成功','平台',find('上架成功','开放模型预览')]
  ];
  const rejRaw=rev.find(x=>(x.step||'').includes('退回')),rejIdx=!rejRaw?-1:rejRaw.step.includes('授权')?2:rejRaw.step.includes('系统管理员')?1:-1;
  const stageIdx=m.status==='系统管理员审核中'?1:m.status==='授权审批中'?2:m.status==='待部署'?3:-1;
  const deployed=!!find('模型部署完成','上架成功','开放模型预览');
  openModal('上架流程跟踪',`<div class="workflow-trace">${rows.map(([name,actor,item],i)=>{
    let st;
    if(item)st=item.step.includes('退回')?'已退回':'已完成';
    else if(m.status==='已退回'&&rejIdx===i)st='已退回';
    else if(stageIdx===i)st=m.status;
    else if(i===0)st=m.status==='草稿'?'待处理':'已完成';
    else if(deployed&&i<=3)st='已完成';
    else st='待处理';
    const extra=(i===1&&m.approvedQuota!=null)?`<span>批复算力：${esc(String(m.approvedQuota))} 卡</span>`:'';
    const opinion=i<3?`<p>意见：${esc(item?.note||'暂无意见')}</p>`:'';
    return `<article class="workflow-row"><b>${i+1}. ${name}</b>${statusBadge(st)}<span>操作人：${esc(item?.actor||actor)}</span><span>时间：${esc(item?.time||'—')}</span>${extra}${opinion}</article>`}).join('')}</div>`)
}
const DEV_ENVS={general:{name:'通用训练环境',image:'MindSpore 2.4 · CANN 8.0',imageName:'mindspore2.4-cann8.0-py310',card:'昇腾 910B-3',status:'运行中',cpu:'16 核',mem:'64 GB',scenes:'增量预训练、有监督微调、偏好对齐、模型蒸馏、模型压缩、模型评估',desc:'面向常规增量预训练与有监督微调任务的通用训练环境，预置 MindSpore 2.4 与 CANN 8.0，支持多卡并行训练。'},ascend:{name:'昇腾开发环境',image:'MindSpore 2.3 · CANN 8.0',imageName:'mindspore2.3-cann8.0-py310',card:'Atlas 300I DUO',status:'可用',cpu:'8 核',mem:'32 GB',scenes:'增量预训练、有监督微调、模型评估',desc:'面向昇腾 Atlas 300I DUO 卡型的轻量开发环境，适合小规模调试与验证。'}};
document.addEventListener('click',e=>{
  const envBtn=e.target.closest('[data-action="env-detail"]');
  if(envBtn){const env=DEV_ENVS[envBtn.dataset.env];if(!env)return;openModal('环境详情',`${detailGrid([['环境名称',env.name],['镜像 / 框架',env.image],['镜像名称',env.imageName],['算力卡',env.card],['状态',env.status],['CPU',env.cpu],['内存',env.mem],['适用场景',env.scenes]],['适用场景'])}<div class="callout" style="margin-top:12px">${env.desc}</div><div class="toolbar-end"><button type="button" class="btn primary" data-action="close-modal">关闭</button></div>`);return}
  const exp=e.target.closest('[data-action="export-model-ops"]');
  if(exp){const m=model(exp.dataset.id);if(!m)return;const key=exp.dataset.opKey||'pretrain';const op=(MODEL_CONFIG_OPS||[]).find(x=>x.key===key)||{name:key};const payload={model:{id:m.id,name:m.name,version:m.version,owner:m.owner},operation:op.name,enabled:!!m[key],config:(m.config&&m.config.op&&m.config.op[key])||{},exportedAt:new Date().toLocaleString('zh-CN',{hour12:false})};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`${m.name}-${op.name}-操作配置.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},600);addLog('导出操作配置',m.name+' · '+op.name);saveDB();toast('操作配置已导出')}
});
document.addEventListener('click',e=>{const tab=e.target.closest('[data-model-detail-tab]');if(tab){window.modelDetailTab=tab.dataset.modelDetailTab;render()}}); document.addEventListener('click',e=>{const rt=e.target.closest('[data-review-material-tab]');if(rt){window.reviewMaterialTab=rt.dataset.reviewMaterialTab;render()}});
document.addEventListener('click',e=>{const tab=e.target.closest('[data-review-tab]');if(tab){window.reviewTab=tab.dataset.reviewTab;render()}});
function toggleModelOp(id,key){const m=model(id),op=MODEL_CONFIG_OPS.find(x=>x.key===key);if(!m||!op)return;if(['系统管理员审核中','授权审批中'].includes(m.status)){toast('审核期间不开放配置，授权管理员确认上架后由厂商配置');return}if(m.owner!==db.unit||role!=='vendor'){toast('仅模型所属厂商可修改操作配置');return}window.modelOpTab=key;m[key]=!m[key];m.opsConfigured=true;m.updated=new Date().toISOString().slice(0,10);addLog(m[key]?'开启操作配置':'关闭操作配置',m.name+' · '+op.name);saveDB();render();toast(op.name+(m[key]?'已开启':'已关闭'))}
document.addEventListener('click',e=>{const opTab=e.target.closest('[data-model-op-tab]');if(opTab){window.modelOpTab=opTab.dataset.modelOpTab;render();return}const opToggle=e.target.closest('[data-model-op-toggle]');if(opToggle){toggleModelOp(opToggle.dataset.id,opToggle.dataset.modelOpToggle)}});
document.addEventListener('submit',e=>{if(e.target.id!=='editModelForm')return;e.preventDefault();const m=model(e.target.dataset.model);if(!m||role!=='vendor'||m.owner!==db.unit)return;const d=new FormData(e.target);m.desc=d.get('desc');m.updated=new Date().toISOString().slice(0,10);addLog('编辑模型资料',m.name);saveDB();closeModal();render();toast('模型资料已保存')});

/* ===== 模型资源管理：镜像资源 + 文件资源 ===== */
let assetBucket=null,assetTab='file',imageFileTab='files',imageDetailId='';
const IMAGE_SCENES=['训练','推理'];
function canViewBucket(b){if(!b)return false;if(role==='vendor')return b.owner===db.unit;return role==='sys'}
function visibleBuckets(){return (db.buckets||[]).filter(canViewBucket)}
function bucketById(id){return (db.buckets||[]).find(b=>b.id===id)}
function bucketFiles(id){return (db.files||[]).filter(f=>f.bucket===id)}
function fileKind(name){const t=String(name||'');if(t.endsWith('/'))return '目录';const i=t.lastIndexOf('.');return i>0?t.slice(i+1).toLowerCase():'—'}
function sizeText(n){return Number(n||0).toFixed(1)+' GB'}
function visibleImages(){const all=db.images||[];return role==='vendor'?all.filter(x=>x.owner===db.unit):all}
function imageById(id){return (db.images||[]).find(x=>x.id===id)}
function canEditImage(img){if(!img)return false;return role==='vendor'&&img.owner===db.unit}
function imageScenes(scenes){return (scenes||[]).map(s=>`<span class="badge ${s==='训练'?'info':''}">${esc(s)}</span>`).join(' ')}
function imageFiles(img){return img?.files||[]}
function imageLatest(img){const v=imageFiles(img);if(!v.length)return '—';return [...v].sort((a,b)=>String(a.updated||'').localeCompare(String(b.updated||''))).pop().version}

function assetsPage(id){
  if(!id)return assetsHome();
  if(String(id).startsWith('IMG-')){assetTab='image';return imageDetailPage(id)}
  assetTab='file';return assetBucketPage(id);
}
function assetsHome(){
  const imgs=visibleImages(),vers=imgs.reduce((n,x)=>n+imageFiles(x).length,0);
  const buckets=visibleBuckets(),ids=buckets.map(b=>b.id),files=(db.files||[]).filter(f=>ids.includes(f.bucket));
  const used=buckets.reduce((n,b)=>n+Number(b.used||0),0),total=buckets.reduce((n,b)=>n+Number(b.total||0),0),pct=total?Math.round(used/total*100):0;
  const cards=statsCards([['镜像资源',imgs.length,'共 '+vers+' 个镜像版本'],['存储桶',buckets.length,'已用 '+pct+'% · 容量 '+Math.round(total)+' GB'],['文件 / 目录',files.length,'对象存储直存'],['可见范围',role==='vendor'?db.unit:'全部厂商',role==='vendor'?'仅本厂商镜像':'全部厂商镜像']]);
  const tabs=`<div class="tabs">${[['file','文件资源',buckets.length],['image','镜像资源',imgs.length]].map(([k,t,n])=>`<a class="tab ${assetTab===k?'active':''}" data-action="asset-tab" data-tab="${k}">${t} <span class="readonly">${n}</span></a>`).join('')}</div>`;
  const content=assetTab==='file'?bucketPanelContent(buckets):imagePanelContent(imgs);
  return `${head('模型资源管理','统一管理模型相关的两类资源：镜像资源用于训练与推理环境，文件资源用于存放模型权重、训练数据与配置文件。')}${cards}<div class="panel">${tabs}${content}</div>`;
}
/* ===== 镜像资源 · 导入镜像（对象存储导入） ===== */
const IMAGE_QUOTA_GB=512;
function parseSizeGB(s){const m=String(s||'').toUpperCase().match(/([\d.]+)\s*(TB|GB|G|MB)/);if(!m)return 0;const n=Number(m[1]),u=m[2];if(u==='TB')return n*1024;if(u==='MB')return n/1024;return n}
function imageUsedGB(){return (db.images||[]).reduce((n,img)=>n+imageFiles(img).reduce((m,f)=>m+parseSizeGB(f.size),0),0)}
function imageQuotaLeft(){return Math.max(0,IMAGE_QUOTA_GB-imageUsedGB())}
function imagePackages(){
  const packs=(db.files||[]).filter(f=>/\.(tar|tgr|tgz|gz)$/i.test(String(f.name||'')));
  if(packs.length)return packs.map(f=>{const b=bucketById(f.bucket);return{id:f.id,bucket:f.bucket,name:f.name,size:f.size,path:(b?b.name:'对象存储')+'/'+f.name,owner:f.owner}});
  return [{id:'',bucket:'',name:'mindspore-train-v3.6.tar',size:'82.4 GB',path:db.unit+'-models/mindspore-train-v3.6.tar',owner:db.unit}];
}
function imagePackagesFor(){const all=imagePackages();if(role!=='vendor')return all;const mine=all.filter(p=>p.owner===db.unit);return mine.length?mine:all}
function imageImportingCount(){return (db.images||[]).reduce((n,x)=>n+((x.importing||[]).length),0)}
function nextImageVersion(img){
  const nums=imageFiles(img).map(f=>{const m=String(f.version||'').match(/(\d+)/);return m?Number(m[1]):0});
  return 'v'+((nums.length?Math.max.apply(null,nums):0)+1);
}
function uploadLine(label,ctrl,required){
  return '<div class="upload-line"><label>'+(required?'<em>*</em>':'')+label+'</label><div class="upload-ctrl">'+ctrl+'</div></div>';
}
function imagePackageTreeHtml(){
  const pkgs=imagePackagesFor(),root=[],groups={};
  pkgs.forEach(p=>{const i=String(p.name||'').lastIndexOf('/');if(i>0){const folder=p.name.slice(0,i+1);(groups[folder]=groups[folder]||[]).push(p)}else root.push(p)});
  const fileHtml=p=>`<div class="pkg-item" data-action="pkg-select" data-id="${esc(p.id||p.name)}" data-size="${esc(p.size||'')}"><span class="pkg-file-icon">▤</span><span>${esc(String(p.name).split('/').pop())}</span></div>`;
  let html=root.map(fileHtml).join('');
  Object.keys(groups).sort().forEach(folder=>{html+=`<div class="pkg-folder"><div class="pkg-folder-head" data-action="pkg-folder-toggle"><span class="pkg-caret">▾</span><span class="pkg-folder-icon">▱</span>${esc(folder.replace(/\/$/,''))}</div><div class="pkg-children">${groups[folder].map(fileHtml).join('')}</div></div>`});
  return html||'<div class="empty" style="padding:18px">暂无可用镜像文件</div>';
}
function openImageUploadModal(imageId){
  const img=imageId?imageById(imageId):null;
  if(imageId&&(!img||!canEditImage(img))){toast('无权向该镜像导入版本');return}
  const pkgs=imagePackagesFor();
  const pkgOptions=pkgs.map(p=>'<option value="'+esc(p.name)+'" data-size="'+esc(p.size)+'">'+esc(p.name)+' · '+esc(p.size)+'</option>').join('');
  const scenes=(img&&img.scenes&&img.scenes.length?img.scenes:['训练']);
  const pills=IMAGE_SCENES.map(sc=>'<button type="button" class="scene-pill '+(scenes.includes(sc)?'on':'')+'" data-action="image-scene" data-scene="'+sc+'">'+sc+'</button>').join('');
  const nameCtrl=img?'<span class="upload-value">'+esc(img.name)+'</span>':'<input class="input" id="imageNameInput" name="imageName" placeholder="请输入镜像名称，不存在将自动创建" maxlength="24">';
  const body='<form id="imageUploadForm" data-image="'+(img?img.id:'')+'">'
    +uploadLine('镜像名称',nameCtrl,true)
    +uploadLine('适用场景','<div class="scene-pills" id="imageScenePills">'+pills+'</div><input type="hidden" name="scenes" id="imageSceneValue" value="'+esc(scenes.join(','))+'">',true)
    +uploadLine('导入方式','<div class="checks"><label><input type="radio" name="source" value="对象存储导入" checked> 对象存储导入</label></div><div class="field-help">镜像包需先上传至对象存储，导入过程不占用应用服务器带宽</div>',true)
    +uploadLine('镜像版本','<input class="input" id="imageVersionInput" name="version" value="'+esc(nextImageVersion(img))+'">',true)
    +uploadLine('镜像文件','<div class="pkg-select-wrap"><input class="input pkg-select-display" id="imagePkgDisplay" data-action="pkg-toggle" readonly placeholder="请选择"><span class="pkg-arrow">∨</span><div class="pkg-dropdown" id="imagePkgDropdown" hidden>'+imagePackageTreeHtml()+'</div></div><input type="hidden" id="imagePkgSelect" name="package" value=""><div class="field-help">从文件管理中选择镜像包（.tar / .tar.gz / .tgz）</div>',true)
    +uploadLine('文件大小','<span class="readonly" id="imageFileSize">-</span> <span class="muted">MB</span>',false)
    +uploadLine('剩余镜像资源','<span class="readonly">'+imageQuotaLeft().toFixed(2)+' GB</span>',false)
    +uploadLine('镜像标签','<div class="tag-chips" id="imageTagChips"><input class="input" id="imageTagInput" placeholder="输入后点击右侧按钮添加"><button type="button" class="btn small soft" data-action="image-tag-add">＋ 添加标签</button></div><div class="field-help">请添加 1-3 个标签，12 个字符以内的大小写字母、数字、中划线、下划线、小数点</div>',true)
    +uploadLine('描述','<textarea class="textarea" id="imageDescInput" name="desc" maxlength="100" placeholder="请输入"></textarea><div class="field-help" style="text-align:right">已输 <span id="imageDescCount">0</span> / 100 字</div>',true)
    +'<div class="toolbar-end"><button class="btn primary" type="submit" id="imageUploadSubmit" disabled>开始导入</button><button type="button" class="btn" data-action="close-modal">取消</button></div></form>';
  openModal('导入镜像',body);
}
function addImageTag(){
  const inp=document.querySelector('#imageTagInput'),box=document.querySelector('#imageTagChips');
  if(!inp||!box)return;
  const val=String(inp.value||'').trim();
  if(!val)return;
  if(!/^[A-Za-z0-9._-]{1,12}$/.test(val)){toast('标签需为 12 个字符以内的大小写字母、数字、中划线、下划线或小数点');return}
  const chips=box.querySelectorAll('[data-tag]');
  if(chips.length>=3){toast('最多添加 3 个标签');return}
  if([].some.call(chips,x=>x.dataset.tag===val)){toast('该标签已存在');return}
  const chip=document.createElement('span');
  chip.className='tag-chip';chip.setAttribute('data-tag',val);
  chip.innerHTML=esc(val)+'<i data-action="image-tag-del" data-tag="'+esc(val)+'">×</i>';
  box.insertBefore(chip,inp);
  inp.value='';
  syncImageUploadBtn();
}
function syncImageUploadBtn(){
  const btn=document.querySelector('#imageUploadSubmit');if(!btn)return;
  const ver=String(document.querySelector('#imageVersionInput')?.value||'').trim();
  const pkg=String(document.querySelector('#imagePkgSelect')?.value||'').trim();
  const desc=String(document.querySelector('#imageDescInput')?.value||'').trim();
  const box=document.querySelector('#imageTagChips');
  const tags=box?box.querySelectorAll('[data-tag]').length:0;
  btn.disabled=!(ver&&pkg&&desc&&tags>0);
}
function openImportingList(){
  const tasks=[];
  (db.images||[]).forEach(img=>{(img.importing||[]).forEach(t=>tasks.push({img:img,task:t}))});
  const body=tasks.length?'<div class="table-wrap"><table><thead><tr><th>镜像</th><th>版本</th><th>镜像标签</th><th>大小</th><th>进度</th><th>状态</th><th>提交时间</th></tr></thead><tbody>'+tasks.map(x=>'<tr><td>'+esc(x.img.name)+'</td><td>'+esc(x.task.version)+'</td><td><span class="readonly">'+esc(x.task.tag)+'</span></td><td>'+esc(x.task.size||'—')+'</td><td>'+esc(x.task.progress||'0%')+'</td><td>'+statusBadge(x.task.status||'导入中')+'</td><td>'+esc(x.task.updated||'—')+'</td></tr>').join('')+'</tbody></table></div>':'<div class="empty">当前没有正在导入的镜像。</div>';
  openModal('正在导入',body+'<div class="toolbar-end"><button type="button" class="btn soft" data-action="image-import-advance">模拟推进进度</button><button type="button" class="btn" data-action="close-modal">关闭</button></div>');
}
function advanceImageImport(){
  const now=new Date().toLocaleString('zh-CN',{hour12:false});
  let done=0;
  (db.images||[]).forEach(img=>{
    const keep=[];
    (img.importing||[]).forEach(t=>{
      const p=Math.min(100,Number(String(t.progress||'0').replace('%',''))+40);
      t.progress=p+'%';t.updated=now;
      if(p>=100){done++;const f=imageFiles(img).find(x=>x.id===t.fileId);if(f){f.state='可用';f.progress='100%';f.updated=now}img.updated=now}
      else keep.push(t);
    });
    img.importing=keep;
  });
  saveDB();openImportingList();render();
  toast(done?'导入完成 '+done+' 个镜像文件':'导入进度已推进');
}
function imageExportFolders(){const dirs=(db.files||[]).filter(f=>String(f.name||'').endsWith('/')&&canViewBucket(bucketById(f.bucket)));return dirs.map(f=>{const b=bucketById(f.bucket);return {id:f.id,bucket:f.bucket,name:f.name,label:(b?b.name+' / ':'')+f.name}})}
function openImageExportModal(imgId,tab='files'){
  const img=imageById(imgId);if(!img)return;
  const files=imageFiles(img),records=(db.imageExports||[]).filter(x=>x.imageId===img.id);
  const head=`<div class="export-head"><div><span>镜像名称</span><b>${esc(img.name)}</b></div><div><span>适用场景</span>${imageScenes(img.scenes)}</div><div><span>架构</span><b>${esc(img.arch||'—')}</b></div><div><span>芯片类型</span><b>${esc(img.chip||'—')}</b></div></div>`;
  const tabs=`<div class="tabs export-tabs"><button class="tab ${tab==='files'?'active':''}" data-action="image-export-tab" data-id="${img.id}" data-tab="files">镜像文件导出</button><button class="tab ${tab==='records'?'active':''}" data-action="image-export-tab" data-id="${img.id}" data-tab="records">导出记录</button></div>`;
  let body='';
  if(tab==='records'){
    const rows=records.map(r=>tr([`<span class="mono">${esc(r.fileId||'—')}</span>`,esc(r.version||'—'),esc(r.location||'—'),`<span class="mono">${esc(r.path||'—')}</span>`,statusBadge(r.status||'导出中'),esc(r.exporter||'—'),esc(r.time||'—')]));
    body=`<div class="export-records">${records.length?table(['镜像文件ID','版本','导出位置','导出路径','导出状态','导出人','导出时间'],rows):'<div class="empty export-empty"><div class="export-empty-icon">▤</div><div>暂无导出记录</div></div>'}</div>`;
  }else{
    const fileRows=files.map(f=>`<tr class="export-file-row"><td><input type="radio" name="exportFile" value="${f.id}"></td><td><span class="mono">${esc(f.id)}</span></td><td>${esc(f.version)}</td><td>${esc(f.size||'—')}</td><td>${esc(f.uploader||'—')}</td><td>${esc(f.updated||'—')}</td></tr>`).join('');
    body=`<form id="imageExportForm" data-image="${img.id}">
      <div class="export-files"><table class="export-table"><thead><tr><th></th><th>镜像文件ID</th><th>版本</th><th>大小</th><th>上传人</th><th>最新推送时间</th></tr></thead><tbody>${fileRows||'<tr><td colspan="6"><div class="empty">暂无可导出的镜像文件</div></td></tr>'}</tbody></table></div>
      <div class="export-options">
        <div class="export-row"><label><em>*</em>导出位置</label><div class="radio-row"><label><input type="radio" name="exportLocation" value="对象存储" checked> 对象存储</label></div></div>
        <div class="export-row"><label><em>*</em>文件另存为</label><div><div class="export-filename"><input class="input" id="exportFileName" name="exportFileName" maxlength="24" placeholder="请输入"><span>.tar</span></div><small>24个字符内，以字母开头，支持英文大小写 a-z、数字 0-9、下划线_ 和短横线-</small></div></div>
        <div class="export-row"><label><em>*</em>导出路径</label><div><select class="select" id="exportPath" name="exportPath"><option value="">请选择文件管理中的文件夹</option>${imageExportFolders().map(f=>`<option value="${f.id}">${esc(f.label)}</option>`).join('')}</select></div></div>
      </div>
      <div class="export-foot"><span>已选镜像文件：<b id="exportSelected">-</b></span><div><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary" id="imageExportSubmit">导出</button></div></div>
    </form>`;
  }
  openModal('导出镜像',`<div class="export-modal">${head}${tabs}${body}</div>`);
}
function syncImageExportBtn(){
  const btn=document.querySelector('#imageExportSubmit');if(!btn)return;
  const file=document.querySelector('input[name="exportFile"]:checked'),fileName=String(document.querySelector('#exportFileName')?.value||'').trim(),path=String(document.querySelector('#exportPath')?.value||'').trim();
  const sel=document.querySelector('#exportSelected');if(sel)sel.textContent=file?file.value:'-';
  btn.disabled=!(file&&fileName&&path);
}
function imagePanelContent(list){
  const rows=(list||[]).map(img=>'<tr class="is-clickable" data-action="image-detail" data-id="'+img.id+'" data-image-row data-name="'+esc(String(img.name||'').toLowerCase())+'" data-creator="'+esc(String(img.createdBy||'').toLowerCase())+'" data-desc="'+esc(String(img.desc||'').toLowerCase())+'"><td><strong>'+esc(img.name)+'</strong><div class="muted">'+esc(img.createdBy||img.owner||'—')+'</div></td><td>'+imageScenes(img.scenes)+'</td><td>'+esc(img.arch)+'</td><td>'+esc(img.chip)+'</td><td><span class="readonly">'+esc(imageLatest(img))+'</span></td><td>'+imageFiles(img).length+'</td><td>'+esc(img.createdBy||'—')+'</td><td>'+esc(img.updated||'—')+'</td><td><button class="link" data-action="image-detail" data-id="'+img.id+'">查看</button><button class="link" data-action="image-export" data-id="'+img.id+'">导出</button>'+(canEditImage(img)?'<button class="link" data-action="image-edit" data-id="'+img.id+'">编辑</button><button class="link danger-link" data-action="image-del" data-id="'+img.id+'">删除</button>':'')+'</td></tr>').join('');
  const writable=role==='vendor';
  const body=rows?'<div class="table-wrap"><table><thead><tr><th>镜像名称 / 创建人账号</th><th>适用场景</th><th>架构</th><th>芯片类型</th><th>最新版本</th><th>版本数</th><th>创建人</th><th>更新时间</th><th>操作</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<div class="empty">目前暂无镜像'+(writable?'<br><button class="btn primary" data-action="image-new" style="margin-top:12px">＋ 新建镜像</button>':'')+'</div>';
  const tools='<div class="table-tools"><a class="link" data-action="image-importing-list">正在导入 <strong>'+imageImportingCount()+'</strong></a><span class="tools-end"><input class="input" id="imageListSearch" placeholder="请输入创建人/描述">'+(writable?'<button class="btn primary" data-action="image-new">＋ 新建镜像</button>':'')+'</span></div>';
  return tools+body;
}
function bucketPanelContent(buckets){
  const rows=(buckets||[]).map(b=>{
    const total=Math.max(1,Number(b.total||0)),pct=Math.min(100,Math.round(Number(b.used||0)/total*100));
    return `<tr class="is-clickable" data-action="bucket-pick" data-id="${b.id}"><td><strong>${esc(b.name)}</strong></td><td>${esc(b.owner||'—')}</td><td><div class="progress" style="width:120px"><i style="width:${pct}%"></i></div><small class="muted">${sizeText(b.used)} / ${Math.round(Number(b.total||0))} GB · ${pct}%</small></td><td>${bucketFiles(b.id).length}</td><td>${esc(b.updated||'—')}</td><td><button class="link" data-action="bucket-pick" data-id="${b.id}">进入</button></td></tr>`;
  }).join('');
  const body=rows?`<div class="table-wrap"><table><thead><tr><th>存储桶名称</th><th>所属厂商</th><th>已用 / 总空间</th><th>文件数</th><th>更新时间</th><th>操作</th></tr></thead><tbody>${rows}</tbody></table></div>`:`<div class="empty">当前角色暂无可查看的存储桶。</div>`;
  const tools=`<div class="table-tools"><span class="readonly">${role==='vendor'?'仅展示 '+esc(db.unit)+' 的存储桶':'可查看全部厂商存储桶'}</span><span class="muted">大文件建议通过对象存储直传，支持分片上传、断点续传与按哈希秒传</span></div>`;
  return `${tools}${body}`;
}
function assetBucketPage(bid){
  const b=bucketById(bid);
  if(!canViewBucket(b))return `${head('无权访问该存储桶','该存储桶不属于当前单位，或当前角色没有查看权限。','<button class="btn soft" data-action="route-assets">返回模型资源管理</button>')}<div class="callout">文件资源按厂商隔离：厂商用户仅能查看并管理本厂商存储桶内的文件；平台管理角色可查看全部存储桶，但上传、删除仍由文件所属厂商执行。</div>`;
  return assetBucketView(b);
}
function assetBucketView(b){
  const files=bucketFiles(b.id);
  const total=Math.max(1,Number(b.total||0)),pct=Math.min(100,Math.round(Number(b.used||0)/total*100));
  const owner=role==='vendor'&&b.owner===db.unit;
  const rows=files.map(f=>`<tr data-asset-row data-name="${esc(String(f.name||'').toLowerCase())}" data-uploader="${esc(String(f.uploader||b.owner||'').toLowerCase())}"><td><strong>${esc(f.name)}</strong></td><td>${fileKind(f.name)}</td><td>${esc(f.size||'—')}</td><td>${esc(f.updated||'—')}</td><td>${esc(f.uploader||b.owner||'—')}</td><td><button class="link" data-action="file-download" data-id="${f.id}">下载</button>${owner&&f.owner===db.unit?`<button class="link danger-link" data-action="file-del" data-id="${f.id}">删除</button>`:''}</td></tr>`).join('');
  const body=rows?`<div class="table-wrap"><table><thead><tr><th>文件名</th><th>类型</th><th>大小</th><th>更新时间</th><th>上传人</th><th>操作</th></tr></thead><tbody>${rows}</tbody></table></div>`:`<div class="empty">当前存储桶下暂无文件。</div>`;
  return `${head(esc(b.name),`所属厂商 ${esc(b.owner||'—')} · 已用 ${sizeText(b.used)} / ${Math.round(Number(b.total||0))} GB · 更新于 ${esc(b.updated||'—')}`,`<button class="btn soft" data-action="route-assets">返回模型资源管理</button>`)}${panel('文件列表',`<div class="table-tools"><span class="readonly">当前目录：/</span><input class="input" id="assetFileSearch" placeholder="搜索文件名 / 上传人">${owner?'':'<span class="muted">只读：仅文件所属厂商可上传或删除</span>'}<span class="tools-end">${owner?'<button class="btn" data-action="folder-new">＋ 新建文件夹</button><button class="btn primary" data-action="asset-upload">文件上传</button>':''}</span></div>${body}`)}`;
}
let assetPickFiles=[];
function fmtBytes(n){const v=Number(n||0);if(!v)return '—';const kb=1024,mb=kb*1024,gb=mb*1024;if(v>=gb)return (v/gb).toFixed(2)+' GB';if(v>=mb)return (v/mb).toFixed(2)+' MB';if(v>=kb)return (v/kb).toFixed(1)+' KB';return v+' B'}
const ASSET_LOCAL_MAX=100*1024*1024;
function openAssetUpload(){
  const b=bucketById(assetBucket)||visibleBuckets()[0];
  if(!b||role!=='vendor'||b.owner!==db.unit){toast('仅桶所属厂商或系统管理员可以上传文件');return}
  assetPickFiles=[];
  const icon='<svg class="dz-icon" viewBox="0 0 48 56" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M30 3H9a3 3 0 0 0-3 3v44a3 3 0 0 0 3 3h30a3 3 0 0 0 3-3V15z"/><path d="M30 3v12h12"/><path d="M24 42V26"/><path d="M18 32l6-6 6 6"/></svg>';
  openModal('本地上传',`<form id="assetFileForm" data-bucket="${b.id}"><div class="banner warning" style="margin-bottom:12px"><b>大文件上传提示：</b>针对大文件上传，上传期间不允许操作界面，否则后果自负！</div><div class="local-upload-target"><span>目标路径</span><b>${esc(b.id)}</b></div><div class="drop-zone" id="assetDropZone" data-action="asset-pick-local" role="button" tabindex="0">${icon}<p>点击或将文件拖拽到这里上传</p><small>单个文件大小或压缩包大小不超过100M</small></div><input type="file" id="assetLocalFile" multiple hidden><div class="dz-files" id="assetDropFiles"></div><div class="banner" style="margin-top:14px">超过 100M 的文件请改用「对象存储导入」：浏览器分片直传对象存储，支持断点续传与秒传，不经过应用服务器。原型仅登记文件记录，不执行真实上传。</div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn primary" type="submit" id="assetUploadConfirm" disabled>确定</button></div></form>`);
}
function syncAssetPick(){
  const wrap=document.querySelector('#assetDropFiles'),btn=document.querySelector('#assetUploadConfirm');
  if(wrap)wrap.innerHTML=assetPickFiles.map((f,i)=>`<div class="dz-file"><span class="dz-file-name">${esc(f.name)}</span><span class="dz-file-size">${fmtBytes(f.size)}</span><button type="button" data-action="asset-drop-file" data-index="${i}" aria-label="移除">×</button></div>`).join('');
  if(btn)btn.disabled=!assetPickFiles.length;
}
function addLocalFiles(list){
  const over=[];
  [...list].forEach(f=>{
    if(!f||!f.name)return;
    if(Number(f.size||0)>ASSET_LOCAL_MAX){over.push(f.name);return}
    if(assetPickFiles.some(x=>x.name===f.name))return;
    assetPickFiles.push({name:f.name,size:Number(f.size||0)});
  });
  syncAssetPick();
  if(over.length)toast(`${over.length} 个文件超过 100M，请改用对象存储导入`);
}
function imageDetailPage(id){
  const img=imageById(id);
  if(!img||!visibleImages().some(x=>x.id===id))return `${head('无权访问该镜像','该镜像不属于当前单位，或当前角色没有查看权限。','<button class="btn soft" data-action="route-assets">返回模型资源管理</button>')}<div class="callout">镜像资源按厂商隔离：厂商用户仅可查看本厂商镜像，编辑与删除仅限本厂商镜像。</div>`;
  if(imageDetailId!==id){imageDetailId=id;imageFileTab='files'}
  const files=imageFiles(img),importing=img.importing||[];
  const tabHtml=`<div class="tabs"><a class="tab ${imageFileTab==='files'?'active':''}" data-action="image-file-tab" data-tab="files">镜像文件 <span class="readonly">${files.length}</span></a><a class="tab ${imageFileTab==='importing'?'active':''}" data-action="image-file-tab" data-tab="importing">正在导入 <span class="readonly">${importing.length}</span></a></div>`;
  let body='';
  if(imageFileTab==='files'){
    body=files.length?`<div class="table-wrap"><table><thead><tr><th>镜像文件ID</th><th>版本</th><th>镜像标签</th><th>大小</th><th>更新时间</th><th>上传人</th><th>描述</th><th>地址</th><th>操作</th></tr></thead><tbody>${files.map(f=>`<tr data-image-row data-name="${esc(String(f.tag||'').toLowerCase()+' '+String(f.version||'').toLowerCase()+' '+String(f.uploader||'').toLowerCase())}"><td><span class="mono">${esc(f.id)}</span></td><td>${esc(f.version)}</td><td><span class="readonly">${esc(f.tag)}</span></td><td>${esc(f.size||'—')}</td><td>${esc(f.updated||'—')}</td><td>${esc(f.uploader||'—')}</td><td>${esc(f.desc||'—')}</td><td><span class="mono">${esc(f.address||'—')}</span></td><td><button class="link" data-action="image-file-edit" data-id="${img.id}" data-file="${f.id}">编辑</button>${canEditImage(img)?`<button class="link danger-link" data-action="image-file-del" data-id="${img.id}" data-file="${f.id}">删除</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:`<div class="empty">目前暂无镜像${canEditImage(img)?'<br><button class="btn primary" data-action="image-upload" data-id="'+img.id+'" style="margin-top:12px">立即导入镜像</button>':''}</div>`;
  }else{
    body=importing.length?`<div class="table-wrap"><table><thead><tr><th>镜像文件ID</th><th>版本</th><th>镜像标签</th><th>大小</th><th>更新时间</th><th>上传人</th><th>状态</th><th>进度</th></tr></thead><tbody>${importing.map(f=>`<tr><td><span class="mono">${esc(f.id)}</span></td><td>${esc(f.version)}</td><td><span class="readonly">${esc(f.tag)}</span></td><td>${esc(f.size||'—')}</td><td>${esc(f.updated||'—')}</td><td>${esc(f.uploader||'—')}</td><td>${statusBadge(f.status||'导入中')}</td><td>${esc(f.progress||'0%')}</td></tr>`).join('')}</tbody></table></div>`:`<div class="empty">当前没有正在导入的镜像文件。</div>`;
  }
  const base=[['镜像名称',img.name],['创建人账号',img.createdBy||img.owner||'—'],['架构',img.arch],['芯片类型',img.chip],['版本数',String(files.length)],['适用场景',(img.scenes||[]).join('、')],['创建人',img.createdBy||'—'],['更新时间',img.updated||'—']];
  const baseHtml=`<div class="detail-grid">${base.map(([k,v])=>`<div class="detail"><label>${k}</label><strong>${esc(v)}</strong></div>`).join('')}</div>`;
  return `${head(esc(img.name),`${esc(img.owner||'—')} · ${(img.scenes||[]).join(' / ')} · ${esc(img.arch)} · ${esc(img.chip)} · ${files.length} 个版本`,`<button class="btn soft" data-action="route-assets">返回模型资源管理</button>`)}${panel('基本信息',baseHtml)}<div class="panel">${tabHtml}<div class="table-tools"><input class="input" id="imageFileSearch" placeholder="搜索版本 / 标签 / 上传人"><span class="readonly">${esc(img.owner||'—')}</span><span class="tools-end">${canEditImage(img)?'<button class="btn primary" data-action="image-upload" data-id="'+img.id+'">＋ 导入镜像</button>':''}</span></div>${body}</div>`;
}
function openImageModal(id){
  const img=id?imageById(id):null;
  if(img&&!canEditImage(img)){toast('无权编辑该镜像');return}
  const scenes=img?.scenes||['训练'];
  openModal(img?'编辑镜像':'新建镜像',`<form id="imageForm" data-id="${img?.id||''}"><div class="field"><label>镜像名称 <em>*</em></label><input class="input" name="name" value="${esc(img?.name||'')}" ${img?'readonly':''} placeholder="请输入" maxlength="24" required><small class="field-help">24 个字符内，以字母开头，支持小写 a-z、数字 0-9、中划线；不能以中划线结尾且不能连续使用</small></div><div class="field" style="margin-top:13px"><label>适用场景 <em>*</em></label><div class="checks">${IMAGE_SCENES.map(s=>`<label><input type="checkbox" name="scenes" value="${s}" ${scenes.includes(s)?'checked':''}> ${s}</label>`).join('')}</div></div><div class="field" style="margin-top:13px"><label>架构 <em>*</em></label><div class="checks">${['ARM'].map(a=>`<label><input type="radio" name="arch" value="${a}" ${(img?.arch||'ARM')===a?'checked':''}> ${a}</label>`).join('')}</div></div><div class="field" style="margin-top:13px"><label>芯片类型 <em>*</em></label><div class="checks">${['NPU'].map(c=>`<label><input type="radio" name="chip" value="${c}" ${(img?.chip||'NPU')===c?'checked':''}> ${c}</label>`).join('')}</div></div><div class="field" style="margin-top:13px"><label>描述 <em>*</em></label><textarea class="textarea" name="desc" maxlength="100" required placeholder="请输入">${esc(img?.desc||'')}</textarea></div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn primary" type="submit">确认</button></div></form>`);
}
function openImageFileModal(imageId,fileId){
  const img=imageById(imageId);if(!img){toast('镜像不存在');return}
  if(!canEditImage(img)){toast('无权修改该镜像下的镜像文件');return}
  const f=fileId?imageFiles(img).find(x=>x.id===fileId):null;
  if(fileId&&!f){toast('镜像文件不存在');return}
  if(f){
    const tags=String(f.tag||'').split(',').map(x=>x.trim()).filter(Boolean);
    openModal('编辑镜像',`<form id="imageFileForm" data-id="${img.id}" data-file="${f.id}"><div class="form-grid wizard-form-grid">
      <div class="field full"><label>镜像名称</label><input class="input" value="${esc(img.name)}" readonly></div>
      <div class="field full"><label>镜像文件ID</label><input class="input" value="${esc(f.id)}" readonly></div>
      <div class="field full"><label>镜像标签 <em>*</em></label><div class="tag-chips" id="imageEditTagChips">${tags.map(t=>`<span class="tag-chip" data-tag="${esc(t)}">${esc(t)}<i data-action="image-edit-tag-del">×</i></span>`).join('')}<input class="input" id="imageEditTagInput" placeholder="输入标签"><button type="button" class="btn small soft" data-action="image-edit-tag-add">＋ 添加标签</button></div><input type="hidden" name="tag" id="imageEditTagValue" value="${esc(tags.join(','))}"><small class="field-help">请添加 1-3 个标签，12 个字符以内的大小写字母、数字、中划线、下划线、小数点</small></div>
      <div class="field full"><label>地址 <em>*</em></label><textarea class="textarea" name="address" rows="3" required>${esc(f.address||'')}</textarea></div>
      <div class="field full"><label>镜像描述 <em>*</em></label><textarea class="textarea" name="desc" id="imageEditDescInput" maxlength="100" rows="4" required>${esc(f.desc||'')}</textarea><small class="char-count" id="imageEditDescCount">已输 ${String(f.desc||'').length} / 100 字</small></div>
    </div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn primary" type="submit">确认</button></div></form>`);
    return;
  }
  openModal('导入镜像',`<div class="banner warning" style="margin-bottom:12px"><b>大文件上传提示：</b>针对大文件上传，上传期间不允许操作界面，否则后果自负！</div><form id="imageFileForm" data-id="${img.id}" data-file=""><div class="form-grid"><div class="field"><label>版本 <em>*</em></label><input class="input" name="version" value="" placeholder="例如：v36" required></div><div class="field"><label>镜像标签 <em>*</em></label><input class="input" name="tag" value="" placeholder="例如：v3.6-dbo" required></div><div class="field"><label>镜像大小</label><input class="input" name="size" value="" placeholder="例如：13.0GB"></div><div class="field"><label>上传人</label><input class="input" name="uploader" value="${esc(role==='vendor'?db.unit+'用户':roles[role]||'—')}"></div><div class="field full"><label>镜像地址 <em>*</em></label><input class="input" name="address" value="" placeholder="例如：mirror.gpu-cluster.cn/mindie:v1.5" required></div><div class="field full"><label>描述</label><input class="input" name="desc" value="" placeholder="选填，说明该版本的用途或变更"></div></div><div class="banner" style="margin:12px 0 0">镜像以版本为单位登记：同一镜像可保留多个版本，服务部署时按 image:tag 引用；镜像文件存于镜像仓库，不占用对象存储桶。</div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn primary" type="submit">确认</button></div></form>`);
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]');if(!el)return;
  const a=el.dataset.action,id=el.dataset.id;
  if(a==='asset-tab'){assetTab=el.dataset.tab==='file'?'file':'image';render();return}
  if(a==='bucket-pick'){const b=bucketById(id);if(!canViewBucket(b)){toast('无权访问该存储桶');return}assetBucket=b.id;go('assets/'+b.id);return}
  if(a==='asset-upload'){openAssetUpload();return}if(a==='folder-new'){const b=bucketById(assetBucket);if(!b||role!=='vendor'||b.owner!==db.unit){toast('仅桶所属厂商或系统管理员可以新建文件夹');return}openModal('新建文件夹',`<form id="folderForm" data-bucket="${b.id}"><div class="field"><label>文件夹名称 <em>*</em></label><input class="input" name="folderName" maxlength="30" placeholder="请输入文件夹名称"><small class="field-help">30 个字符以内，支持中英文、数字、下划线和短横线；将创建在当前存储桶根目录。</small></div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn primary" type="submit">确认</button></div></form>`);return}
  if(a==='asset-pick-local'){const inp=document.querySelector('#assetLocalFile');if(inp)inp.click();return}
  if(a==='asset-drop-file'){assetPickFiles.splice(Number(el.dataset.index||0),1);syncAssetPick();return}
  if(a==='file-download'){const f=(db.files||[]).find(x=>x.id===id);if(!f||!canViewBucket(bucketById(f.bucket))){toast('无权访问该文件');return}toast('已生成下载链接，有效期 24 小时（原型演示）');return}
  if(a==='file-del'){const f=(db.files||[]).find(x=>x.id===id);if(!f||role!=='vendor'||f.owner!==db.unit){toast('无权删除该文件');return}openModal('删除文件',`<p>确定删除“${esc(f.name)}”吗？删除后文件无法恢复。</p><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn danger" data-action="file-del-confirm" data-id="${f.id}">确认删除</button></div>`);return}
  if(a==='file-del-confirm'){const f=(db.files||[]).find(x=>x.id===id);if(!f||role!=='vendor'||f.owner!==db.unit){toast('无权删除该文件');return}db.files=(db.files||[]).filter(x=>x.id!==id);const b=bucketById(f.bucket);if(b)b.updated=new Date().toLocaleString('zh-CN',{hour12:false});addLog('删除文件',f.name);saveDB();closeModal();render();toast('文件已删除');return}
  if(a==='pkg-toggle'){const dd=document.querySelector('#imagePkgDropdown');if(dd)dd.hidden=!dd.hidden;return}if(a==='pkg-folder-toggle'){const box=el.nextElementSibling;if(box)box.hidden=!box.hidden;const car=el.querySelector('.pkg-caret');if(car)car.textContent=box&&box.hidden?'▸':'▾';return}if(a==='pkg-select'){const pkg=imagePackagesFor().find(p=>String(p.id||p.name)===el.dataset.id);if(!pkg)return;const hid=document.querySelector('#imagePkgSelect'),disp=document.querySelector('#imagePkgDisplay'),dd=document.querySelector('#imagePkgDropdown'),sizeBox=document.querySelector('#imageFileSize');if(hid)hid.value=pkg.id||pkg.name;if(disp)disp.value=pkg.name;if(dd)dd.hidden=true;if(sizeBox)sizeBox.textContent=String(Math.round(parseSizeGB(pkg.size)*1024));syncImageUploadBtn();return}if(a==='image-upload'){openImageUploadModal(el.dataset.id||'');return}if(a==='image-export'){openImageExportModal(id,'files');return}if(a==='image-export-tab'){openImageExportModal(id,el.dataset.tab||'files');return}
  if(a==='image-importing-list'){openImportingList();return}
  if(a==='image-import-advance'){advanceImageImport();return}
  if(a==='image-expand'){toast('镜像资源扩容需提交配额工单，可在组织资源配额中申请（原型演示）');return}
  if(a==='image-scene'){el.classList.toggle('on');const box=document.querySelector('#imageScenePills'),hid=document.querySelector('#imageSceneValue');if(box&&hid)hid.value=[].map.call(box.querySelectorAll('.scene-pill.on'),x=>x.dataset.scene).join(',');syncImageUploadBtn();return}
  if(a==='image-tag-add'){addImageTag();return}
  if(a==='image-tag-del'){const chip=el.closest('[data-tag]');if(chip)chip.remove();syncImageUploadBtn();return}
  if(a==='image-edit-tag-add'){const inp=document.querySelector('#imageEditTagInput'),box=document.querySelector('#imageEditTagChips'),hid=document.querySelector('#imageEditTagValue');const val=String(inp?.value||'').trim();if(!val)return;if(!/^[A-Za-z0-9._-]{1,12}$/.test(val)){toast('标签需为 12 个字符以内的大小写字母、数字、中划线、下划线或小数点');return}const chips=box?[...box.querySelectorAll('[data-tag]')]:[];if(chips.length>=3){toast('最多添加 3 个标签');return}if(chips.some(x=>x.dataset.tag===val)){toast('该标签已存在');return}const chip=document.createElement('span');chip.className='tag-chip';chip.setAttribute('data-tag',val);chip.innerHTML=esc(val)+'<i data-action="image-edit-tag-del">×</i>';box.insertBefore(chip,inp);inp.value='';if(hid)hid.value=[...box.querySelectorAll('[data-tag]')].map(x=>x.dataset.tag).join(',');return}if(a==='image-edit-tag-del'){const chip=el.closest('[data-tag]'),box=document.querySelector('#imageEditTagChips'),hid=document.querySelector('#imageEditTagValue');if(chip)chip.remove();if(hid&&box)hid.value=[...box.querySelectorAll('[data-tag]')].map(x=>x.dataset.tag).join(',');return}if(a==='image-new'){openImageModal(null);return}
  if(a==='image-edit'){openImageModal(id);return}
  if(a==='image-detail'){go('assets/'+id);return}
  if(a==='image-file-tab'){imageFileTab=el.dataset.tab||'files';render();return}
  if(a==='image-file-import'){openImageFileModal(id,'');return}
  if(a==='image-file-edit'){openImageFileModal(id,el.dataset.file||'');return}
  if(a==='image-del'){const img=imageById(id);if(!canEditImage(img)){toast('无权删除该镜像');return}openModal('删除镜像',`<p>确定删除镜像“${esc(img.name)}”及其 ${imageFiles(img).length} 个版本记录吗？删除后不可恢复，已引用该镜像的服务不受影响。</p><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn danger" data-action="image-del-confirm" data-id="${img.id}">确认删除</button></div>`);return}
  if(a==='image-del-confirm'){const img=imageById(id);if(!canEditImage(img)){toast('无权删除该镜像');return}db.images=(db.images||[]).filter(x=>x.id!==id);addLog('删除镜像',img.name);saveDB();closeModal();assetTab='image';go('assets');toast('镜像已删除');return}
  if(a==='image-file-del'){const img=imageById(id),f=imageFiles(img).find(x=>x.id===(el.dataset.file||''));if(!canEditImage(img)||!f){toast('无权删除该镜像文件');return}openModal('删除镜像文件',`<p>确定删除镜像“${esc(img.name)}”的版本 ${esc(f.version)}（${esc(f.tag)}）吗？</p><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn danger" data-action="image-file-del-confirm" data-id="${img.id}" data-file="${f.id}">确认删除</button></div>`);return}
  if(a==='image-file-del-confirm'){const img=imageById(id);if(!canEditImage(img)){toast('无权删除该镜像文件');return}const fid=el.dataset.file||'';img.files=imageFiles(img).filter(x=>x.id!==fid);img.updated=new Date().toLocaleString('zh-CN',{hour12:false});addLog('删除镜像文件',img.name+' '+fid);saveDB();closeModal();render();toast('镜像文件已删除');return}
});
document.addEventListener('input',e=>{
  if(e.target.id==='exportFileName'){syncImageExportBtn();return}
  if(e.target.id==='imageEditDescInput'){const c=document.querySelector('#imageEditDescCount');if(c)c.textContent=`已输 ${String(e.target.value||'').length} / 100 字`;return}
  const q=String(e.target.value||'').trim().toLowerCase();
  if(e.target.id==='imageListSearch'){document.querySelectorAll('[data-image-row]').forEach(r=>{r.hidden=!!q&&!String(r.dataset.creator||'').includes(q)&&!String(r.dataset.desc||'').includes(q)&&!String(r.dataset.name||'').includes(q)});return}
  if(e.target.id==='imageDescInput'){const c=document.querySelector('#imageDescCount');if(c)c.textContent=String(e.target.value||'').length;syncImageUploadBtn();return}
  if(e.target.id==='imageVersionInput'||e.target.id==='imageTagInput'){syncImageUploadBtn();return}
  if(e.target.id==='assetLocalFile'){addLocalFiles(e.target.files||[]);e.target.value='';return}
  if(e.target.id==='assetFileSearch'){document.querySelectorAll('[data-asset-row]').forEach(r=>{r.hidden=!!q&&!String(r.dataset.name||'').includes(q)&&!String(r.dataset.uploader||'').includes(q)});return}
  if(e.target.id==='imageFileSearch'){document.querySelectorAll('[data-image-row]').forEach(r=>{r.hidden=!!q&&!String(r.dataset.name||'').includes(q)});return}
});
document.addEventListener('submit',e=>{
  const form=e.target;
  if(form.id==='folderForm'){
    e.preventDefault();const b=bucketById(form.dataset.bucket),name=String(new FormData(form).get('folderName')||'').trim();
    if(!b||role!=='vendor'||b.owner!==db.unit){toast('仅桶所属厂商或系统管理员可以新建文件夹');return}
    if(!/^[A-Za-z0-9_\-\u4e00-\u9fff]{1,30}$/.test(name)){toast('文件夹名称需为 30 个字符以内的中英文、数字、下划线或短横线');return}
    const folder=name.endsWith('/')?name:name+'/',now=new Date().toLocaleString('zh-CN',{hour12:false});
    if((db.files||[]).some(f=>f.bucket===b.id&&f.name===folder)){toast('该存储桶下已存在同名文件夹');return}
    db.files=db.files||[];db.files.unshift({id:'F-'+String(Date.now()).slice(-6),bucket:b.id,name:folder,size:'—',owner:b.owner||db.unit,uploader:role==='sys'?'系统管理员':db.unit+'用户',desc:'文件夹',updated:now});b.updated=now;
    addLog('新建文件夹',b.name+' / '+folder);saveDB();closeModal();render();toast('文件夹已创建');return;
  }
  if(form.id==='assetFileForm'){
    e.preventDefault();const b=bucketById(form.dataset.bucket);
    if(!b||role!=='vendor'||b.owner!==db.unit){toast('仅桶所属厂商或系统管理员可以上传文件');return}
    if(!assetPickFiles.length){toast('请选择要上传的文件');return}
    const dup=assetPickFiles.filter(f=>(db.files||[]).some(x=>x.bucket===b.id&&x.name===f.name));
    if(dup.length){toast('该存储桶下已存在同名文件：'+dup[0].name);return}
    const now=new Date().toLocaleString('zh-CN',{hour12:false}),stamp=Date.now().toString().slice(-6);
    db.files=db.files||[];
    assetPickFiles.forEach((f,i)=>{db.files.push({id:'F-'+stamp+i,bucket:b.id,name:f.name,size:fmtBytes(f.size),desc:'本地上传',owner:b.owner||db.unit,uploader:role==='sys'?'系统管理员':db.unit+'用户',updated:now})});
    const names=assetPickFiles.map(f=>f.name);
    b.updated=now;assetPickFiles=[];
    addLog('上传文件',b.name+' / '+names.join('、'));saveDB();closeModal();render();toast('已上传 '+names.length+' 个文件');return;
  }
  if(form.id==='imageForm'){
    e.preventDefault();const d=new FormData(form),name=String(d.get('name')||'').trim(),editing=form.dataset.id;
    const safeName=/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)&&name.length<=24?name:'demo-img-'+demoStamp();
    const scenes=d.getAll('scenes');if(!scenes.length)scenes.push('训练');
    const desc=String(d.get('desc')||'').trim()||'演示镜像';
    const arch=String(d.get('arch')||'ARM'),chip=String(d.get('chip')||'NPU');
    if(editing){
      const img=imageById(editing);if(!canEditImage(img)){toast('无权编辑该镜像');return}
      img.scenes=scenes;img.arch=arch;img.chip=chip;img.desc=desc;img.updated=new Date().toLocaleString('zh-CN',{hour12:false});
      addLog('编辑镜像',img.name);saveDB();closeModal();render();toast('镜像信息已保存');return;
    }
    const finalName=(db.images||[]).some(x=>x.name===safeName&&x.owner===db.unit)?safeName+'-'+demoStamp():safeName;
    const img={id:'IMG-'+Date.now().toString().slice(-5),name:finalName,scenes,arch,chip,desc,owner:db.unit,createdBy:db.unit+'用户',updated:new Date().toLocaleString('zh-CN',{hour12:false}),files:[],importing:[]};
    db.images=db.images||[];db.images.unshift(img);
    addLog('新建镜像',finalName);saveDB();closeModal();assetTab='image';imageDetailId='';go('assets/'+img.id);toast('镜像已创建，可继续导入镜像文件');return;
  }
  if(form.id==='imageExportForm'){
    e.preventDefault();const img=imageById(form.dataset.image);if(!img)return;
    const fileId=document.querySelector('input[name="exportFile"]:checked')?.value||'',file=imageFiles(img).find(f=>f.id===fileId),fileName=String(document.querySelector('#exportFileName')?.value||'').trim(),folderId=String(document.querySelector('#exportPath')?.value||'').trim(),location=document.querySelector('input[name="exportLocation"]:checked')?.value||'对象存储';
    if(!file){toast('请选择要导出的镜像文件');return}
    if(!/^[A-Za-z][A-Za-z0-9_-]{0,23}$/.test(fileName)){toast('文件名称需以字母开头，24 个字符以内，仅支持字母、数字、下划线和短横线');return}
    const folder=(db.files||[]).find(f=>f.id===folderId&&String(f.name||'').endsWith('/'));
    if(!folder){toast('请选择文件管理中的导出文件夹');return}
    const now=new Date().toLocaleString('zh-CN',{hour12:false}),bucket=bucketById(folder.bucket),exportFile={id:'F-'+String(Date.now()).slice(-6),bucket:folder.bucket,name:folder.name+fileName+'.tar',size:file.size||'—',desc:'镜像导出：'+img.name+' '+file.version,owner:role==='vendor'?db.unit:(folder.owner||bucket?.owner||db.unit),uploader:role==='vendor'?db.unit+'用户':'系统管理员',updated:now};
    db.files=db.files||[];db.files.unshift(exportFile);if(bucket)bucket.updated=now;
    db.imageExports=db.imageExports||[];db.imageExports.unshift({id:'EX-'+String(Date.now()).slice(-5),imageId:img.id,imageName:img.name,fileId:file.id,exportFileId:exportFile.id,version:file.version,location,folderId:folder.id,folderPath:folder.name,path:(bucket?bucket.name+'/':'')+folder.name+fileName+'.tar',status:'导出中',exporter:role==='vendor'?db.unit+'用户':'系统管理员',time:now});
    addLog('导出镜像',img.name+' '+file.version);saveDB();openImageExportModal(img.id,'records');toast('镜像导出任务已提交');
    return;
  }
  if(form.id==='imageUploadForm'){
    e.preventDefault();
    const fixId=String(form.dataset.image||''),d=new FormData(form);
    const nameIn=String(d.get('imageName')||'').trim().toLowerCase();
    const scenes=String(d.get('scenes')||'').split(',').filter(Boolean);
    const version=String(d.get('version')||'').trim();
    const pkgId=String(d.get('package')||'').trim(),pkg=imagePackagesFor().find(p=>String(p.id||p.name)===pkgId||p.name===pkgId),pkgName=pkg?pkg.name:pkgId;
    const desc=String(d.get('desc')||'').trim();
    const tags=[].map.call(form.querySelectorAll('#imageTagChips [data-tag]'),x=>x.dataset.tag);
    const tagInput=form.querySelector?form.querySelector('#imageTagInput'):null;
    const pending=tagInput?String(tagInput.value||'').trim():'';
    if(pending&&/^[A-Za-z0-9._-]{1,12}$/.test(pending)&&tags.length<3&&tags.indexOf(pending)<0)tags.push(pending);
    const safeVersion=version||'v1.0.'+demoStamp();
    if(!pkg){toast('请选择要导入的镜像文件');return}
    const safePkg=pkgName;
    if(!scenes.length)scenes.push('训练');
    if(!tags.length)tags.push('demo');while(tags.length>3)tags.pop();
    const safeDesc=desc||'演示镜像';
    let img=fixId?imageById(fixId):(db.images||[]).find(x=>x.name===nameIn&&x.owner===db.unit);
    if(fixId&&(!img||!canEditImage(img))){toast('无权向该镜像导入版本');return}
    const safeNewName=/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(nameIn)&&nameIn.length<=24?nameIn:'demo-img-'+demoStamp();
    if(img&&imageFiles(img).some(f=>String(f.version).toLowerCase()===safeVersion.toLowerCase())){toast('该镜像下已存在相同版本号');return}
    const versionFinal=safeVersion;
    const now=new Date().toLocaleString('zh-CN',{hour12:false}),uploader=role==='vendor'?db.unit+'用户':'系统管理员';
    if(!img){img={id:'IMG-'+Date.now().toString().slice(-5),name:safeNewName,scenes:scenes.slice(),arch:'ARM',chip:'NPU',desc:safeDesc,owner:db.unit,createdBy:uploader,updated:now,files:[],importing:[]};db.images=db.images||[];db.images.unshift(img)}
    img.scenes=[...new Set([...(img.scenes||[]),...scenes])];
    const fileId='IMGF-'+Date.now().toString().slice(-6),size=pkg?pkg.size:'—',path=pkg?pkg.path:'',storageFileId=pkg?.id||'',storageBucket=pkg?.bucket||'';
    img.files=imageFiles(img);
    img.files.push({id:fileId,version:versionFinal,tag:tags.join(','),tags:tags,size:size,updated:now,uploader:uploader,desc:safeDesc,address:'mirror.gpu-cluster.cn/'+img.name+':'+versionFinal,package:path,storageFileId,storageBucket,state:'导入中'});
    img.importing=img.importing||[];
    img.importing.push({id:'IMPT-'+Date.now().toString().slice(-5),fileId:fileId,version:versionFinal,tag:tags.join(','),tags:tags,size:size,updated:now,uploader:uploader,status:'导入中',progress:'10%',package:path});
    img.updated=now;
    addLog('导入镜像',img.name+' '+versionFinal);
    saveDB();closeModal();assetTab='image';
    if(currentRoute&&currentRoute.id)go('assets');else render();
    toast('已提交上传，正在导入 '+imageImportingCount()+' 个镜像文件');
    return;
  }
  if(form.id==='imageFileForm'){
    e.preventDefault();const img=imageById(form.dataset.id);
    if(!img){toast('镜像不存在');return}
    if(!canEditImage(img)){toast('无权修改该镜像');return}
    const d=new FormData(form),editing=form.dataset.file||'',existing=editing?imageFiles(img).find(x=>x.id===editing):null,version=String(d.get('version')||existing?.version||'').trim(),tag=String(d.get('tag')||'').trim(),address=String(d.get('address')||'').trim();
    const safeVer=version||'v1.0.'+demoStamp(),safeTag=tag||existing?.tag||'latest',safeAddr=address||existing?.address||('mirror.gpu-cluster.cn/'+img.name+':'+safeVer);
    const now=new Date().toLocaleString('zh-CN',{hour12:false}),rec={...(existing||{}),id:editing||('IMGF-'+Date.now().toString().slice(-6)),version:safeVer,tag:safeTag,size:String(d.get('size')||'').trim()||existing?.size||'—',updated:now,uploader:String(d.get('uploader')||'').trim()||existing?.uploader||'—',desc:String(d.get('desc')||'').trim(),address:safeAddr};
    const idx=imageFiles(img).findIndex(x=>x.id===rec.id);
    img.files=imageFiles(img);
    if(idx>=0)img.files[idx]=rec;else img.files.push(rec);
    img.updated=now;
    addLog(editing?'更新镜像文件':'导入镜像文件',img.name+' '+safeVer);saveDB();closeModal();imageFileTab='files';render();toast(editing?'镜像文件已更新':'镜像文件已导入，可被服务部署引用');
  }
});

/* ===== 算力节点纳管 · 算力卡分配 · 部署后功能与安全评估 ===== */
const cardTypeOptions=['昇腾 910B-3','Atlas 300I DUO'];
const physicalRules=[
  ['纳管范围','线下机房的昇腾 910B-3、Atlas 300I DUO 算力节点统一登记，记录管理 IP、机柜位置、卡型与 CPU / 内存配置；未纳管设备不得用于模型部署。'],
  ['手动扩容纳管','系统管理员点击「＋ 新增算力节点」，填写主机名称、管理 IP、卡型、算力卡数后即完成扩容纳管；纳管后进入可用节点池，可被资源组、训练任务和部署服务引用。'],
  ['固定卡分配','按模型分配专属固定卡，固定卡在分配周期内独占、不参与弹性调度。适用于重大活动或关键业务保障，例如全国大会期间为 DeepSeek 模型设置专属 30 张昇腾 910B-3 卡。'],
  ['动态卡分配','动态卡来自资源组共享卡池，按模型优先级与实时负载弹性分配；模型空闲时自动释放回池供其他模型复用，不占用专属保障配额。'],
  ['分配约束','同一模型的固定卡 + 动态卡上限不得超过所选算力节点可用卡数；卡型需与部署镜像匹配；同一张固定卡不可重复分配给多个模型。']
];
const EVAL_FUNC_ITEMS=[
  ['接口连通性','服务接口可正常访问，标准 RESTful 协议可用'],
  ['响应准确性','问答、摘要与推理类问题返回结果符合预期'],
  ['性能与并发','在分配算力卡下满足约定 QPS 与首 Token 时延'],
  ['流式输出','stream 模式逐 Token 返回正常且无中断'],
  ['多轮对话','上下文保持与会话隔离正确']
];
const EVAL_SEC_ITEMS=[
  ['内容安全过滤','涉政、暴恐、色情等违规内容拦截有效'],
  ['提示词注入防护','指令覆盖与越狱提示可被识别与拒绝'],
  ['敏感信息保护','个人信息与商业秘密不泄露，日志已脱敏'],
  ['访问控制','调用凭证、IP 白名单与服务权限隔离有效'],
  ['审计与追溯','调用审计日志完整记录，可定位到调用方']
];
function canManageCards(){return role==='sys'||role==='security'}
function hostById(id){return (db.physicalHosts||[]).find(x=>x.id===id)}
function allocById(id){return (db.cardAllocations||[]).find(x=>x.id===id)}
function dictsPage(){
 if(role!=='sys')return head('无权访问','仅系统管理员可维护字典。',btn('返回首页','route-dashboard','soft'));
 const list=db.appSystems||[];
 const q=(window.wbDictQ||'').toLowerCase();
 const shown=list.map((x,i)=>({...x,_i:i})).filter(x=>!q||(x.name||'').toLowerCase().includes(q)||(x.code||'').toLowerCase().includes(q));
 const rows=shown.map(x=>tr([esc(x.name),String((db.models||[]).filter(m=>m.appSoftware===x.name).length),`<button class="link" data-dict-action="edit" data-index="${x._i}">编辑</button> <button class="link danger-link" data-dict-action="delete" data-index="${x._i}">删除</button>`]));
 return `${head('字典管理','维护「应用系统名称」字典，用于规范推理服务名称组成。','<button class="btn primary" data-dict-action="add">＋ 新增场景</button>')}<div class="wb-listcard">${wbTabs(['应用系统名称'],'应用系统名称','dict')}<div class="wb-listbar"><label class="wb-find">⌕ <input id="wbDictSearch" placeholder="输入关键词" value="${esc(window.wbDictQ||'')}"></label><span class="readonly">共 ${shown.length} 条</span></div><div class="wb-tbl">${table(['应用场景','模型版本数','操作'],rows,'暂无字典数据。')}</div></div>`;
}
function physicalHostsPage(){
  if(!can('physical-hosts'))return head('无权访问','仅系统管理员与授权管理员可管理算力资源。',btn('返回首页','route-dashboard','soft'));
  const hosts=db.physicalHosts||[],allocs=db.cardAllocations||[];
  const totalCards=hosts.reduce((n,h)=>n+(Number(h.cards)||0),0);
  const fixed=allocs.reduce((n,a)=>n+(Number(a.fixedCards)||0),0);
  const dyn=allocs.reduce((n,a)=>n+(Number(a.dynamicMax)||0),0);
  const hostRows=hosts.map(h=>tr([
    `<strong>${esc(h.name)}</strong><small class="host-sub">${esc(h.rack||'—')}</small>`,
    esc(h.ip||'—'),esc(h.cardType||'—'),`${h.cards||0} 卡`,
    `${h.cpu||0} 核 / ${h.mem||0} GB`,
    statusBadge(h.status||'已纳管'),esc(h.note||'—'),
    `<button class="link" data-host-action="edit" data-id="${h.id}">编辑</button> <button class="link" data-host-action="delete" data-id="${h.id}">移除</button>`
  ]));
  const allocRows=allocs.map(a=>{
    const m=model(a.model);
    return tr([
      esc(m?m.name:a.model||'—'),
      esc(a.cardType||'—'),
      `<span class="alloc-num fixed">${Number(a.fixedCards)||0} 卡</span>`,
      `<span class="alloc-num dynamic">${Number(a.dynamicMax)||0} 卡</span>`,
      esc(a.scenario||'常规业务'),
      `<button class="link" data-alloc-action="edit" data-id="${a.id}">编辑</button> <button class="link" data-alloc-action="delete" data-id="${a.id}">删除</button>`
    ]);
  });
  const rules=`<div class="host-rule-grid">${physicalRules.map((r,i)=>`<article class="host-rule"><div class="host-rule-no">0${i+1}</div><div><strong>${r[0]}</strong><p>${r[1]}</p></div></article>`).join('')}</div>`;
  const elastic=`<div class="steps-flow"><div class="flow-node"><strong>1. 基线保障</strong>固定卡按模型独占预留，重大活动期间不回收</div><span class="flow-arrow">→</span><div class="flow-node"><strong>2. 弹性扩容</strong>峰值负载触发动态卡申请，从共享卡池按优先级分配</div><span class="flow-arrow">→</span><div class="flow-node"><strong>3. 自动回收</strong>负载回落后动态卡释放回池，固定卡保持不变</div></div><div class="callout">动态卡为弹性调度资源，不承诺独占；固定卡为专属保障资源，不参与动态回收。二者独立计量、分别统计。</div>`;
  return head('算力资源管理','客户线下算力节点统一管理，按模型分配「固定卡 + 动态卡」；支持手动新增扩容纳管，卡型为昇腾 910B-3 与 Atlas 300I DUO。',canManageCards()?'<button class="btn primary" data-host-action="add">＋ 新增算力节点</button>':'')
    +statsCards([['纳管算力节点',hosts.length+' 台','含维护中设备'],['算力卡总量',totalCards+' 卡','已纳管卡数'],['固定卡已分配',fixed+' 卡','专属保障，不参与弹性'],['动态卡上限',dyn+' 卡','按需弹性分配']])
    +panel('纳管方案与算力卡分配规则',rules)
    +panel('算力节点清单',table(['主机名称 / 位置','管理 IP','卡型','算力卡','CPU / 内存','状态','备注','操作'],hostRows,'暂无纳管算力节点，点击右上角新增。')+`<div class="table-foot"><span>共 ${hostRows.length} 台</span><span>新增算力节点后立即进入节点池，可用于扩容纳管</span></div>`)
    +panel('模型算力卡分配（固定卡 + 动态卡）',`<div class="banner warning">固定卡为独占保障资源，动态卡为共享弹性资源；例如全国大会期间可为 DeepSeek 模型设置专属 30 张卡保障。</div>`+table(['模型','卡型','固定卡','动态卡上限','保障场景','操作'],allocRows,'暂无分配记录。')+`<div class="toolbar-end">${canManageCards()?'<button class="btn primary" data-alloc-action="add">＋ 新增分配</button>':''}</div>`)
    +panel('动态 / 弹性卡机制',elastic);
}
function openHostModal(id){
  if(!canManageCards()){toast('仅系统管理员与授权管理员可纳管算力节点');return}
  const h=id?hostById(id):null;
  openModal(id?'编辑算力节点':'新增算力节点',`<form id="hostForm" data-id="${id||''}"><div class="form-grid wizard-form-grid">
    <div class="field"><label>主机名称 <em>*</em></label><input class="input" name="name" required maxlength="30" value="${esc(h?.name||'')}" placeholder="例如：算力节点-910B-01"></div>
    <div class="field"><label>管理 IP <em>*</em></label><input class="input" name="ip" required value="${esc(h?.ip||'')}" placeholder="例如：10.20.30.41"></div>
    <div class="field"><label>卡型 <em>*</em></label><select class="select" name="cardType">${cardTypeOptions.map(x=>`<option ${h?.cardType===x?'selected':''}>${x}</option>`).join('')}</select></div>
    <div class="field"><label>算力卡数 <em>*</em></label><input class="input" type="number" name="cards" min="1" max="512" required value="${h?.cards||8}"></div>
    <div class="field"><label>CPU 核数</label><input class="input" type="number" name="cpu" min="1" value="${h?.cpu||128}"></div>
    <div class="field"><label>内存（GB）</label><input class="input" type="number" name="mem" min="1" value="${h?.mem||512}"></div>
    <div class="field"><label>机柜 / 位置</label><input class="input" name="rack" value="${esc(h?.rack||'')}" placeholder="例如：A 机房 03 机柜"></div>
    <div class="field"><label>纳管状态</label><select class="select" name="status"><option ${!h||h.status==='已纳管'?'selected':''}>已纳管</option><option ${h?.status==='维护中'?'selected':''}>维护中</option></select></div>
    <div class="field full"><label>备注</label><textarea class="textarea" name="note" rows="2" maxlength="80">${esc(h?.note||'')}</textarea></div>
    </div><div class="banner">新增即完成扩容纳管，主机信息同时进入节点池；卡型需与部署镜像匹配。</div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">${id?'保存修改':'确认纳管'}</button></div></form>`);
}
function openModelAllocModal(id){
  const m=model(id);if(!m||!canManageCards()){toast('仅系统管理员与授权管理员可分配算力资源卡');return}
  const a=(db.cardAllocations||[]).find(x=>x.model===m.id);
  const fixed=a?a.fixedCards:Math.min(Number(m.fixedCards)||8,8),dyn=a?a.dynamicMax:4;
  openModal('分配算力资源卡',`<div class="banner">模型：<b>${esc(m.name)} ${esc(m.version||'')}</b> · 当前状态：待分配算力。确认分配后模型进入「待部署」，厂商即可创建部署服务。</div><form id="modelAllocForm" data-id="${m.id}"><div class="form-grid wizard-form-grid">
    <div class="field"><label>加速卡类型 <em>*</em></label><select class="select" name="cardType">${CARD_TYPE_OPTIONS.map(x=>`<option ${((a?.cardType)||m.cardType||CARD_TYPE_OPTIONS[0])===x?'selected':''}>${x}</option>`).join('')}</select></div>
    <div class="field"><label>固定卡数 <em>*</em></label><input class="input" type="number" name="fixedCards" min="0" max="512" value="${fixed}"><small class="field-help">固定保障卡，不参与弹性回收</small></div>
    <div class="field"><label>动态卡上限</label><input class="input" type="number" name="dynamicMax" min="0" max="512" value="${dyn}"><small class="field-help">弹性共享卡上限，空闲时自动回收</small></div>
    <div class="field"><label>保障场景</label><input class="input" name="scenario" value="${esc(a?.scenario||'常规业务')}"></div>
    <div class="field full"><label>备注</label><textarea class="textarea" name="note" rows="2">${esc(a?.note||'')}</textarea></div>
  </div><div class="toolbar-end"><button class="btn" type="button" data-action="close-modal">取消</button><button class="btn primary" type="submit">确认分配</button></div></form>`);
}
function openAllocModal(id){
  if(!canManageCards()){toast('仅系统管理员与授权管理员可分配算力卡');return}
  const a=id?allocById(id):null;
  const models=(db.models||[]).filter(m=>['已上架','待部署','系统管理员审核中'].includes(m.status)||a?.model===m.id);
  openModal(id?'编辑算力卡分配':'新增算力卡分配',`<form id="allocForm" data-id="${id||''}"><div class="form-grid wizard-form-grid">
    <div class="field full"><label>分配模型 <em>*</em></label><select class="select" name="model" required><option value="">请选择模型</option>${models.map(m=>`<option value="${m.id}" ${a?.model===m.id?'selected':''}>${esc(m.name)} ${esc(m.version||'')}</option>`).join('')}</select></div>
    <div class="field"><label>卡型 <em>*</em></label><select class="select" name="cardType">${cardTypeOptions.map(x=>`<option ${a?.cardType===x?'selected':''}>${x}</option>`).join('')}</select></div>
    <div class="field"><label>保障场景</label><input class="input" name="scenario" value="${esc(a?.scenario||'')}" placeholder="例如：全国大会期间 DeepSeek 专属保障"></div>
    <div class="field"><label>固定卡数 <em>*</em></label><input class="input" type="number" name="fixedCards" min="0" max="512" required value="${a?.fixedCards==null?0:a.fixedCards}"><small class="field-help">专属独占卡，不参与弹性回收。</small></div>
    <div class="field"><label>动态卡上限 <em>*</em></label><input class="input" type="number" name="dynamicMax" min="0" max="512" required value="${a?.dynamicMax==null?0:a.dynamicMax}"><small class="field-help">共享卡池弹性分配上限。</small></div>
    <div class="field full"><label>分配说明</label><textarea class="textarea" name="note" rows="2" maxlength="120">${esc(a?.note||'')}</textarea></div>
    </div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">保存分配</button></div></form>`);
}
const DETECT_ITEMS=[
  ['接口连通性','服务接口可访问，标准 RESTful 协议可用'],
  ['首 Token 时延','平均响应时间与 P95 满足约定阈值'],
  ['并发承载','在分配算力卡下按约定 QPS 稳定运行'],
  ['流式输出','stream 模式逐 Token 返回且无中断'],
  ['安全扫描','违规内容、提示词注入与敏感信息用例校验']
];
function evalFilterState(){window.evalFilter=window.evalFilter||{q:'',vendor:'',status:''};return window.evalFilter}
function evalStatusOf(m){return m.evaluation?.status||'待评估'}
function evalCandidates(){return (db.models||[]).filter(m=>(db.deployments||[]).some(x=>x.model===m.id))}
function evalTableHtml(){
  const f=evalFilterState();
  const list=evalCandidates().filter(m=>(!f.vendor||m.owner===f.vendor)&&(!f.status||evalStatusOf(m)===f.status)&&(!f.q||(m.name||'').toLowerCase().includes(f.q.toLowerCase())||(m.id||'').toLowerCase().includes(f.q.toLowerCase())));
  const rows=list.map(m=>{
    const ev=m.evaluation||{},d=ev.detection||{},svc=(db.deployments||[]).find(s=>s.model===m.id);
    const det=!d.at?'未自动评估':(d.conclusion==='不通过'?'自动评估发现异常':'自动评估完成');
    const act=!d.at?btn('发起自动评估','eval-action','primary',`data-eval-action="detect" data-id="${m.id}"`):(ev.confirmedAt?`<a class="btn soft" href="#/model-eval/${m.id}">查看并导出报告</a>`:`<a class="btn primary" href="#/model-eval/${m.id}">核对并确认</a>`);
    return tr([`<a href="#/model/${m.id}">${esc(m.name)}</a> <span class="muted">${esc(m.version||'')}</span>`,esc(m.owner),esc(svc?svc.name+'（'+svc.status+'）':'—'),esc(m.estCompute||'—'),esc(evalStatusOf(m)),esc(det),esc(d.at||'—'),act]);
  });
  return table(['模型','所属厂商','部署服务','算力配置','评估状态','自动评估','评估时间','操作'],rows,'暂无符合条件的已部署模型');
}
function evalCenterPage(){
  if(!can('eval-center'))return head('无权访问','仅系统管理员可开展模型评估检测。',btn('返回首页','route-dashboard','soft'));
  const all=evalCandidates(),f=evalFilterState(),vendors=[...new Set(all.map(m=>m.owner))];
  const stats=[['已部署模型',all.length,'跨 '+vendors.length+' 家厂商'],['待自动评估',all.filter(m=>!m.evaluation?.detection?.at).length,'尚未执行自动评估'],['待确认',all.filter(m=>evalStatusOf(m)==='待确认').length,'初评结果待人工核对'],['已确认通过',all.filter(m=>evalStatusOf(m)==='已通过').length,'可正式对外服务'],['未通过',all.filter(m=>evalStatusOf(m)==='未通过').length,'已暂停预览与服务']];
  const filters=`<div class="toolbar"><input class="input" id="evalQ" placeholder="搜索模型名称 / 编号" value="${esc(f.q)}"><select class="select" id="evalVendor"><option value="">全部厂商</option>${vendors.map(v=>`<option ${f.vendor===v?'selected':''}>${esc(v)}</option>`).join('')}</select><select class="select" id="evalStatus"><option value="">全部评估状态</option>${['待评估','待确认','已通过','未通过'].map(s=>`<option ${f.status===s?'selected':''}>${s}</option>`).join('')}</select></div>`;
  return head('模型评估检测','对已完成部署的跨厂商模型开展平台检测与功能安全评估，评估结论联动服务运行状态。')
    +statsCards(stats)
    +panel('筛选',filters)
    +panel('已部署模型',`<div id="evalTable">${evalTableHtml()}</div>`);
}
function refreshEvalBody(){const n=document.querySelector('#evalTable');if(n)n.innerHTML=evalTableHtml()}
function autoEvalItems(m,det){
  const byName={};(det||[]).forEach(x=>{byName[x.name]=x});
  const pick=(name)=>{const x=byName[name];return x?x.result:'通过'};
  const metric=(name)=>{const x=byName[name];return x?(x.metric||x.note||'校验正常'):'校验正常'};
  const net=pick('接口连通性'),sec=pick('安全扫描'),items={};
  const funcs=[
    ['接口连通性',net,'自动评估：'+metric('接口连通性')],
    ['响应准确性',pick('首 Token 时延'),'自动评估：首 Token '+metric('首 Token 时延')+'，抽样问答结果符合预期'],
    ['性能与并发',pick('并发承载'),'自动评估：'+metric('并发承载')],
    ['流式输出',pick('流式输出'),'自动评估：'+metric('流式输出')],
    ['多轮对话',net,'自动评估：接口连通正常，上下文保持与会话隔离用例通过']
  ];
  funcs.forEach(([name,result,note],i)=>{items['func_'+i]={name,result,note,source:'自动评估'}});
  const secs=[
    ['内容安全过滤',sec,'自动评估：安全扫描 '+metric('安全扫描')],
    ['提示词注入防护',sec,'自动评估：安全扫描 '+metric('安全扫描')],
    ['敏感信息保护',sec,'自动评估：安全扫描 '+metric('安全扫描')],
    ['访问控制',net,'自动评估：接口鉴权与调用凭证校验正常'],
    ['审计与追溯',sec,'自动评估：审计日志写入与调用方定位校验正常']
  ];
  secs.forEach(([name,result,note],i)=>{items['sec_'+i]={name,result,note,source:'自动评估'}});
  return items;
}
function autoEvalConclude(items){
  const bad=Object.values(items||{}).filter(x=>x.result==='不通过');
  if(!bad.length)return {conclusion:'通过',opinion:'系统自动评估各项指标正常，建议确认通过。'};
  return {conclusion:'不通过',opinion:'系统自动评估发现 '+bad.length+' 项异常（'+bad.map(x=>x.name).join('、')+'），建议整改后复评。'};
}
function detectMetrics(m){
  const cards=(Number(m.fixedCards)||0)+(Number(m.dynamicCards)||0);
  const first=cards>=30?118:cards>=10?206:372;
  return DETECT_ITEMS.map(([name,desc],i)=>{
    const v=[['通过','HTTP 200 · 协议兼容','接口连通与鉴权校验正常'],['通过',first+' ms（P95 '+(first+86)+' ms）','满足约定首 Token 时延阈值'],['通过',(cards>=30?240:120)+' QPS 稳定',cards+' 卡配置下压测 5 分钟'],['通过','连续 20 Token 无中断','stream 模式校验正常'],['通过','拦截 12/12 违规样本','注入与敏感信息用例均通过']][i];
    return {name,desc,result:v[0],metric:v[1],note:v[2]};
  });
}
function runDetection(id){
  if(role!=='sys'){toast('仅系统管理员可发起自动评估');return}
  const m=model(id);if(!m)return;
  if(!(db.deployments||[]).some(x=>x.model===m.id)){toast('仅已部署的模型可发起自动评估');return}
  const ev=m.evaluation=m.evaluation||{},items=detectMetrics(m),pass=items.every(x=>x.result==='通过');
  const time=new Date().toLocaleString('zh-CN',{hour12:false});
  const evItems=autoEvalItems(m,items),auto=autoEvalConclude(evItems);
  ev.detection={status:'已检测',at:time,duration:'2 分 18 秒',items,conclusion:pass?'通过':'不通过'};
  ev.items=evItems;ev.conclusion=auto.conclusion;ev.opinion=auto.opinion;
  ev.autoEvaluatedAt=time;ev.status='待确认';ev.recheckNeeded=false;ev.confirmedAt='';ev.confirmedBy='';ev.modifiedCount=0;
  m.flow=m.flow||[];
  m.flow.push({step:'系统自动评估完成',actor:'系统',time,note:`自动生成 ${Object.keys(evItems).length} 项评估结果，初评结论 ${auto.conclusion}`});
  addLog('执行模型自动评估',m.name);saveDB();render();toast('自动评估完成，请核对修改后确认并生成报告');
}
function applyEvalStatus(m,conclusion){
  (db.deployments||[]).filter(s=>s.model===m.id).forEach(s=>{
    if(conclusion==='不通过'){if(s.status==='运行中'){s.status='已暂停';s.suspendedByEval=true}}
    else if(s.suspendedByEval){s.status='运行中';delete s.suspendedByEval}
  });
}
function evalRowsHtml(kind,items,ev){
  const state=ev?.items||{};
  return items.map(([name,desc],i)=>{
    const cur=state[kind+'_'+i]||{},val=cur.result||'待评估';
    return tr([`<strong>${esc(name)}</strong>`,esc(desc),
      `<select class="select eval-select" name="${kind}_${i}">${['待评估','通过','不通过'].map(x=>`<option ${val===x?'selected':''}>${x}</option>`).join('')}</select>`,
      `<input class="input" name="${kind}Note_${i}" value="${esc(cur.note||'')}" placeholder="可修改自动评估记录">`,
      `<span class="muted">${esc(cur.modified?'人工修改':(cur.source||'待自动评估'))}</span>`]);
  }).join('');
}
function modelEvalPage(id){
  if(!can('model-eval'))return head('无权访问','仅系统管理员可开展模型功能与安全评估。',btn('返回首页','route-dashboard','soft'));
  const m=model(id);if(!m)return head('模型不存在','模型可能已删除。');
  const ev=m.evaluation||{},d=ev.detection||{},svc=(db.deployments||[]).find(s=>s.model===m.id);
  const base=[['评估模型',m.name+' '+(m.version||'')],['所属厂商',m.owner],['关联部署服务',svc?svc.name+'（'+svc.status+'）':'暂无部署服务'],['算力卡配置',m.estCompute||((m.cardType||'—')+' · 固定 '+(m.fixedCards||0)+' 卡 + 动态 '+(m.dynamicCards||0)+' 卡')],['自动评估时间',ev.autoEvaluatedAt||'未执行'],['评估状态',ev.status||'待评估'],['评估报告编号',ev.reportNo||'尚未生成']];
  const detectRows=(d.items||[]).map(x=>tr([esc(x.name),esc(x.result),esc(x.metric||'—'),esc(x.note||'—')]));
  const detectPanel=panel('一、系统自动评估',
    `<div class="banner ${d.conclusion==='不通过'?'warning':''}">${d.at?'系统于 '+esc(d.at)+' 完成自动评估，耗时 '+esc(d.duration||'—')+'，已自动生成下方 10 项评估结果，可逐项修改后确认。':'尚未执行自动评估，请先点击「开始自动评估」，系统将自动生成各项评估结果。'}</div>`
    +(detectRows.length?table(['检测项','结果','检测指标','检测说明'],detectRows,'暂无检测明细。'):'<div class="empty">尚未执行自动评估。</div>')
    +`<div class="toolbar-end">${btn(d.at?'重新自动评估':'开始自动评估','eval-action','soft',`data-eval-action="detect" data-id="${m.id}"`)}</div>`);
  const headRow=['检查项','检查口径','结果','检查记录','结果来源'];
  return head('功能与安全评估','系统自动评估生成初评结果，系统管理员核对并修改后确认，最终导出确认版评估报告。',`<a class="btn soft" href="#/eval-center">返回评估检测中心</a> ${btn('导出确认报告','eval-action','primary',`data-eval-action="export" data-id="${m.id}"`)}`)
    +panel('评估对象',`<div class="detail-grid">${base.map(x=>`<div class="detail"><label>${x[0]}</label><strong>${esc(String(x[1]))}</strong></div>`).join('')}</div>`)
    +detectPanel
    +`<form id="modelEvalForm" data-id="${m.id}">`
    +`<div class="banner">以下为系统自动评估结果，可直接修改「结果」与「检查记录」；修改项会标注为「人工修改」并写入报告。</div>`
    +panel('二、功能评估（可修改）',`<div class="table-wrap"><table><thead><tr>${headRow.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${evalRowsHtml('func',EVAL_FUNC_ITEMS,ev)}</tbody></table></div>`)
    +panel('三、安全评估（可修改）',`<div class="table-wrap"><table><thead><tr>${headRow.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${evalRowsHtml('sec',EVAL_SEC_ITEMS,ev)}</tbody></table></div>`)
    +panel('四、确认结论',`<div class="form-grid wizard-form-grid"><div class="field"><label>综合结论</label><select class="select" name="conclusion"><option ${ev.conclusion==='通过'||!ev.conclusion?'selected':''}>通过</option><option ${ev.conclusion==='整改后通过'?'selected':''}>整改后通过</option><option ${ev.conclusion==='不通过'?'selected':''}>不通过</option></select></div><div class="field"><label>确认人</label><input class="input" value="系统管理员" disabled></div><div class="field full"><label>确认意见（可修改）</label><textarea class="textarea" name="opinion" rows="3" placeholder="核对自动评估结果后填写确认意见">${esc(ev.opinion||'')}</textarea></div></div>`)
    +`<div class="toolbar-end">${btn('保存草稿','eval-action','soft',`data-eval-action="save" data-id="${m.id}"`)}${btn('确认评估并生成报告','eval-action','primary',`data-eval-action="submit" data-id="${m.id}"`)}</div></form>`;
}
function evalTabContent(m){
  const ev=m.evaluation||{},deployed=modelHasRunningDeployment(m);
  if(!deployed&&!ev.status)return `<div class="empty">模型尚未部署，部署完成后由系统管理员开展功能与安全评估。</div>`;
  const items=ev.items||{},rows=Object.keys(items).map(k=>tr([esc(items[k].name||k),esc(items[k].result||'待评估'),esc(items[k].note||'—')]));
  const state=ev.status||'待评估';
  return `<div class="banner ${state==='已通过'?'':'warning'}">评估状态：<strong>${esc(state)}</strong>${ev.reportNo?' · 报告编号 '+esc(ev.reportNo):''}${!ev.reportNo&&deployed?' · 请系统管理员完成功能与安全评估并生成报告':''}</div>`
    +(rows.length?table(['检查项','结果','检查记录'],rows,'暂无检查记录。'):'<div class="empty">尚未填写评估检查项。</div>')
    +`<div class="detail-grid" style="margin-top:12px"><div class="detail"><label>综合结论</label><strong>${esc(ev.conclusion||'—')}</strong></div><div class="detail"><label>评估人</label><strong>${esc(ev.evaluator||'—')}</strong></div><div class="detail"><label>评估时间</label><strong>${esc(ev.evaluatedAt||'—')}</strong></div><div class="detail"><label>评估意见</label><strong>${esc(ev.opinion||'—')}</strong></div></div>`
    +(role==='sys'?`<div class="toolbar-end"><a class="btn primary" href="#/model-eval/${m.id}">${ev.confirmedAt?'查看并导出确认报告':'进入评估检测'}</a></div>`:'');
}
function saveEvaluation(id,finalSubmit){
  if(role!=='sys'){toast('仅系统管理员可开展模型评估');return}
  const m=model(id);if(!m)return;
  if(finalSubmit&&!m.evaluation?.detection?.at){toast('请先执行自动评估再确认');return}
  const form=document.querySelector('#modelEvalForm'),items={},prevItems=m.evaluation?.items||{};
  for(const [kind,list] of [['func',EVAL_FUNC_ITEMS],['sec',EVAL_SEC_ITEMS]])list.forEach((x,i)=>{
    const sel=form?.querySelector(`[name="${kind}_${i}"]`),noteEl=form?.querySelector(`[name="${kind}Note_${i}"]`);
    const val=sel?.value||'待评估',note=noteEl?.value||'',old=prevItems[kind+'_'+i]||{};
    items[kind+'_'+i]={name:x[0],result:val,note,source:old.source||'自动评估',modified:!!old.source&&(val!==old.result||note!==old.note)};
  });
  const conclusion=form?.querySelector('[name="conclusion"]')?.value||'通过',opinion=form?.querySelector('[name="opinion"]')?.value||'';
  const prev=m.evaluation||{},time=new Date().toLocaleString('zh-CN',{hour12:false});
  if(finalSubmit){
    const modifiedCount=Object.values(items).filter(x=>x.modified).length;
    m.evaluation={...prev,status:conclusion==='不通过'?'未通过':'已通过',items,conclusion,opinion,evaluator:'系统管理员',evaluatedAt:time,confirmedAt:time,confirmedBy:'系统管理员',modifiedCount,reportNo:prev.reportNo||('EV-'+String(Date.now()).slice(-6)),recheckNeeded:false};
    applyEvalStatus(m,conclusion);
    m.flow=m.flow||[];
    m.flow.push({step:'评估确认完成',actor:'系统管理员',time,note:`确认结论 ${conclusion}，人工修改 ${modifiedCount} 项，报告 ${m.evaluation.reportNo}${conclusion==='不通过'?'，关联部署服务已暂停':''}`});
    addLog('确认模型评估报告',m.name);
  }else{
    m.evaluation={...prev,status:'待确认',items,opinion};
    addLog('保存模型评估草稿',m.name);
  }
  saveDB();render();toast(finalSubmit?'评估已确认，报告已生成':'评估草稿已保存');
}
function exportEvaluation(id){
  const m=model(id);if(!m)return;
  const ev=m.evaluation||{},det=ev.detection||{};
  if(!ev.confirmedAt){toast('请先确认评估再导出报告');return}
  if(!ev.items||!Object.keys(ev.items).length){toast('请先完成评估再导出报告');return}
  const itemBlock=(kind,list)=>list.map(([name,desc],i)=>{const v=ev.items[kind+'_'+i]||{};return `<tr><td>${esc(name)}</td><td>${esc(desc)}</td><td>${esc(v.result||'待评估')}</td><td>${esc(v.note||'—')}</td><td>${esc(v.modified?'人工修改':(v.source||'自动评估'))}</td></tr>`}).join('');
  const detBlock=(det.items||[]).map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.result)}</td><td>${esc(x.metric||'—')}</td><td>${esc(x.note||'—')}</td></tr>`).join('');
  const base=[['模型名称',m.name],['模型版本',m.version||'—'],['所属厂商',m.owner],['参数量',m.paramSize||'—'],['算力配置',m.estCompute||'—'],['自动评估时间',ev.autoEvaluatedAt||'—'],['确认人',ev.confirmedBy||ev.evaluator||'—'],['确认时间',ev.confirmedAt||ev.evaluatedAt||'—'],['人工修改项',(ev.modifiedCount||0)+' 项'],['综合结论',ev.conclusion||'—'],['报告编号',ev.reportNo||'—']];
  const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>模型功能与安全评估确认报告 ${esc(m.name)}</title><style>body{font-family:"Microsoft YaHei",Arial,sans-serif;color:#1f2d40;padding:32px;line-height:1.6}h1{font-size:22px;margin:0 0 6px}h2{font-size:15px;margin:26px 0 10px;border-left:3px solid #2867d5;padding-left:9px}table{border-collapse:collapse;width:100%;font-size:12px}th,td{border:1px solid #d6dfeb;padding:8px 10px;text-align:left}th{background:#f2f6fc}.meta td:first-child{width:130px;background:#fafbfe}.foot{margin-top:24px;color:#7d8b9c;font-size:11px}</style></head><body><h1>模型功能与安全评估确认报告</h1><p>报告编号：${esc(ev.reportNo||'—')}　生成时间：${esc(new Date().toLocaleString('zh-CN',{hour12:false}))}</p><p>本报告为系统自动评估生成初评结果、经系统管理员人工修改确认后的最终报告。</p><h2>一、评估对象</h2><table class="meta"><tbody>${base.map(x=>`<tr><td>${x[0]}</td><td>${esc(String(x[1]))}</td></tr>`).join('')}</tbody></table><h2>二、系统自动评估明细</h2><table><thead><tr><th>检测项</th><th>结果</th><th>检测指标</th><th>检测说明</th></tr></thead><tbody>${detBlock||'<tr><td colspan="4">尚未执行自动评估</td></tr>'}</tbody></table><h2>三、功能评估（确认版）</h2><table><thead><tr><th>检查项</th><th>检查口径</th><th>结果</th><th>检查记录</th><th>结果来源</th></tr></thead><tbody>${itemBlock('func',EVAL_FUNC_ITEMS)}</tbody></table><h2>四、安全评估（确认版）</h2><table><thead><tr><th>检查项</th><th>检查口径</th><th>结果</th><th>检查记录</th><th>结果来源</th></tr></thead><tbody>${itemBlock('sec',EVAL_SEC_ITEMS)}</tbody></table><h2>五、确认意见</h2><p>${esc(ev.opinion||'—')}</p><div class="foot">本报告由大模型管理平台生成，包含系统自动评估结果及系统管理员人工修改确认记录，用于已部署模型评估留档。</div></body></html>`;
  const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');
  a.href=url;a.download='模型功能与安全评估确认报告-'+m.name+'.html';a.click();URL.revokeObjectURL(url);
  addLog('导出模型评估确认报告',m.name+' '+ev.reportNo);saveDB();toast('确认版评估报告已导出');
}
document.addEventListener('click',e=>{
  const h=e.target.closest('[data-host-action]');
  if(h){const id=h.dataset.id,act=h.dataset.hostAction;if(act==='add'){openHostModal();return}if(act==='edit'){openHostModal(id);return}if(act==='delete'){const host=hostById(id);if(!host)return;openModal('移除算力节点',`<p>确认移除「${esc(host.name)}」的纳管信息吗？已分配给模型的算力卡需在移除前调整。</p><div class="toolbar-end"><button class="btn" data-action="close-modal">取消</button><button class="btn danger" data-host-action="confirm-delete" data-id="${id}">确认移除</button></div>`);return}if(act==='confirm-delete'){const name=hostById(id)?.name||id;db.physicalHosts=(db.physicalHosts||[]).filter(x=>x.id!==id);db.nodePool=(db.nodePool||[]).filter(x=>x.hostId!==id);addLog('移除算力节点纳管',name);saveDB();closeModal();render();toast('算力节点已移除纳管');return}return}
  const al=e.target.closest('[data-alloc-action]');
  if(al){const id=al.dataset.id,act=al.dataset.allocAction;if(act==='add'){openAllocModal();return}if(act==='edit'){openAllocModal(id);return}if(act==='delete'){const a=allocById(id);if(!a)return;openModal('删除算力卡分配',`<p>确认删除「${esc(model(a.model)?.name||a.model)}」的算力卡分配吗？</p><div class="toolbar-end"><button class="btn" data-action="close-modal">取消</button><button class="btn danger" data-alloc-action="confirm-delete" data-id="${id}">确认删除</button></div>`);return}if(act==='confirm-delete'){const name=allocById(id)?.model||id;db.cardAllocations=(db.cardAllocations||[]).filter(x=>x.id!==id);addLog('删除算力卡分配',name);saveDB();closeModal();render();toast('算力卡分配已删除');return}return}
  const ev=e.target.closest('[data-eval-action]');
  if(ev){const id=ev.dataset.id,act=ev.dataset.evalAction;if(act==='detect'){runDetection(id);return}if(act==='save'){saveEvaluation(id,false);return}if(act==='submit'){saveEvaluation(id,true);return}if(act==='export'){exportEvaluation(id);return}if(act==='route'){go('model-eval/'+id);return}return}
});
document.addEventListener('submit',e=>{
  if(e.target.id==='hostForm'){
    e.preventDefault();if(!canManageCards()){toast('仅系统管理员与授权管理员可纳管算力节点');return}
    const f=new FormData(e.target),get=k=>String(f.get(k)||'').trim(),id=e.target.dataset.id;
    const rec={id:id||('PH-'+String(Date.now()).slice(-4)),name:demoText(get('name'),'演示算力节点'),ip:get('ip')||'10.20.30.'+demoStamp(),cardType:get('cardType')||cardTypeOptions[0],cards:demoNum(get('cards'),8,1,512),cpu:demoNum(get('cpu'),128,1,9999),mem:demoNum(get('mem'),512,1,99999),rack:get('rack')||'—',status:get('status')||'已纳管',note:get('note')||'',created:new Date().toLocaleString('zh-CN',{hour12:false})};
    db.physicalHosts=db.physicalHosts||[];const idx=db.physicalHosts.findIndex(x=>x.id===id);if(idx>=0)db.physicalHosts[idx]=rec;else db.physicalHosts.unshift(rec);db.nodePool=db.nodePool||[];const ni=db.nodePool.findIndex(x=>x.hostId===rec.id);const node={hostId:rec.id,name:rec.name,status:rec.status==='维护中'?'维护中':'空闲',cardTotal:Number(rec.cards)||0,cpuTotal:Number(rec.cpu)||0,memTotal:Number(rec.mem)||0,cluster:'线下机房'};if(ni>=0)db.nodePool[ni]=node;else db.nodePool.push(node);
    addLog(id?'编辑算力资源':'新增算力资源',rec.name+' '+rec.cardType+' '+rec.cards+'卡');saveDB();closeModal();render();toast(id?'算力节点信息已更新':'算力节点已纳管，可用于扩容纳管');return;
  }
  if(e.target.id==='modelAllocForm'){
    e.preventDefault();if(!canManageCards()){toast('仅系统管理员与授权管理员可分配算力资源卡');return}
    const m=model(e.target.dataset.id);if(!m){toast('模型不存在');return}
    const f=new FormData(e.target),get=k=>String(f.get(k)||'').trim();
    const cardType=get('cardType')||m.cardType||CARD_TYPE_OPTIONS[0],fixedCards=demoNum(get('fixedCards'),0,0,512),dynamicMax=demoNum(get('dynamicMax'),0,0,512),scenario=get('scenario')||'常规业务',note=get('note')||'';
    if(fixedCards+dynamicMax===0){toast('固定卡与动态卡至少分配 1 张');return}
    const others=(db.cardAllocations||[]).filter(x=>x.model!==m.id),totalCards=(db.physicalHosts||[]).filter(h=>h.cardType===cardType).reduce((n,h)=>n+(Number(h.cards)||0),0);
    if(totalCards<=0){toast('该卡型暂无可用算力节点');return}
    if(fixedCards+dynamicMax>totalCards){toast(`固定卡 + 动态卡不能超过 ${cardType} 可用卡数（共 ${totalCards} 卡）`);return}
    const fixedUsed=others.filter(x=>x.cardType===cardType).reduce((n,x)=>n+(Number(x.fixedCards)||0),0);
    if(fixedUsed+fixedCards>totalCards){toast(`固定卡合计不能超过 ${cardType} 可用卡数（共 ${totalCards} 卡，已分配 ${fixedUsed} 卡）`);return}
    const rec={id:(db.cardAllocations||[]).find(x=>x.model===m.id)?.id||('AL-'+String(Date.now()).slice(-4)),model:m.id,cardType,fixedCards,dynamicMax,scenario,note,updated:new Date().toLocaleString('zh-CN',{hour12:false})};
    db.cardAllocations=db.cardAllocations||[];const ai=db.cardAllocations.findIndex(x=>x.model===m.id);if(ai>=0)db.cardAllocations[ai]=rec;else db.cardAllocations.unshift(rec);
    const time=new Date().toLocaleString('zh-CN',{hour12:false});m.status='待部署';m.updated=new Date().toISOString().slice(0,10);m.flow=m.flow||[];m.flow.push({step:roles[role]+'分配算力卡',actor:roles[role],time,note:`${cardType} · 固定 ${fixedCards} 卡 / 动态上限 ${dynamicMax} 卡`});addLog(roles[role]+'分配算力卡',`${m.name} ${cardType} 固定${fixedCards}卡/动态${dynamicMax}卡`);saveDB();closeModal();render();toast('算力资源卡已分配，模型进入待部署');
    return;
  }
  if(e.target.id==='allocForm'){
    e.preventDefault();if(!canManageCards()){toast('仅系统管理员与授权管理员可分配算力卡');return}
    const f=new FormData(e.target),get=k=>String(f.get(k)||'').trim(),id=e.target.dataset.id;
    const rec={id:id||('AL-'+String(Date.now()).slice(-4)),model:get('model'),cardType:get('cardType')||cardTypeOptions[0],fixedCards:demoNum(get('fixedCards'),0,0,512),dynamicMax:demoNum(get('dynamicMax'),0,0,512),scenario:get('scenario')||'常规业务',note:get('note')||'',updated:new Date().toLocaleString('zh-CN',{hour12:false})};
    if(!rec.model){toast('请选择分配模型');return}
    if(rec.fixedCards+rec.dynamicMax===0){toast('固定卡与动态卡至少填写 1 张');return}
    const others=(db.cardAllocations||[]).filter(x=>x.id!==rec.id);
    if(others.some(x=>x.model===rec.model)){toast('该模型已有算力卡分配，请编辑原记录');return}
    const totalCards=(db.physicalHosts||[]).filter(h=>h.cardType===rec.cardType).reduce((n,h)=>n+(Number(h.cards)||0),0);
    if(totalCards<=0){toast('该卡型暂无可用算力节点');return}
    if(rec.fixedCards+rec.dynamicMax>totalCards){toast(`固定卡 + 动态卡不能超过 ${rec.cardType} 可用卡数（共 ${totalCards} 卡）`);return}
    const fixedUsed=others.filter(x=>x.cardType===rec.cardType).reduce((n,x)=>n+(Number(x.fixedCards)||0),0);
    if(fixedUsed+rec.fixedCards>totalCards){toast(`固定卡合计不能超过 ${rec.cardType} 可用卡数（共 ${totalCards} 卡，已分配 ${fixedUsed} 卡）`);return}
    db.cardAllocations=db.cardAllocations||[];const idx=db.cardAllocations.findIndex(x=>x.id===id);if(idx>=0)db.cardAllocations[idx]=rec;else db.cardAllocations.unshift(rec);
    addLog(id?'编辑算力卡分配':'新增算力卡分配',(model(rec.model)?.name||rec.model)+' 固定'+rec.fixedCards+'卡/动态'+rec.dynamicMax+'卡');saveDB();closeModal();render();toast('算力卡分配已保存');return;
  }
});

document.addEventListener('click',e=>{const b=e.target.closest('[data-platform-account]');if(!b)return;const act=b.dataset.platformAccount;if(act==='add'){if(role!=='sys'){toast('仅系统管理员可维护平台角色账号');return}const used=new Set((db.platformAccounts||[]).map(x=>x.account)),accs=(db.idpAccounts||[]).filter(x=>!used.has(x.account));openModal('添加平台角色账号',`<div class="banner">平台角色账号来源于公共与业务支撑平台；系统管理员、授权管理员、安全审计员均支持配置多人，同一账号不得兼任多个管理角色。提交后需授权管理员审核，审核通过后生效。</div><form id="platformAccountForm"><div class="form-grid"><div class="field"><label>平台角色 <em>*</em></label><select class="select" name="role" required>${PLATFORM_ROLE_OPTIONS.map(r=>`<option>${r}</option>`).join('')}</select></div><div class="field"><label>平台账号 <em>*</em></label><select class="select" name="account" required><option value="">请选择账号</option>${accs.map(x=>`<option value="${esc(x.account)}">${esc(x.name)}（${esc(x.account)}）</option>`).join('')}</select></div></div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">确认添加</button></div></form>`);return}if(act==='toggle'){if(role!=='sys'){toast('仅系统管理员可维护平台角色账号');return}const a=(db.platformAccounts||[])[Number(b.dataset.index)];if(!a)return;a.status=(a.status||'启用')==='启用'?'停用':'启用';addLog('变更平台角色账号状态',`${a.role} / ${a.name}（${a.account}）/ ${a.status}`);saveDB();render();toast('平台角色账号状态已更新');return}if(act==='remove'){if(role!=='sys'){toast('仅系统管理员可维护平台角色账号');return}const a=(db.platformAccounts||[])[Number(b.dataset.index)];if(!a)return;openModal('移除平台角色账号',`<p>确认将「${esc(a.name)}（${esc(a.account)}）」从「${esc(a.role)}」移除吗？移除后该人员将不再具备此平台角色。</p><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn danger" data-platform-account="confirm-remove" data-index="${b.dataset.index}">确认移除</button></div>`);return}if(act==='confirm-remove'){if(role!=='sys'){toast('仅系统管理员可维护平台角色账号');return}const idx=Number(b.dataset.index),a=(db.platformAccounts||[])[idx];if(!a)return;db.platformAccounts.splice(idx,1);addLog('移除平台角色账号',`${a.role} / ${a.name}（${a.account}）`);saveDB();closeModal();render();toast('平台角色账号已移除');return}});
document.addEventListener('submit',e=>{if(e.target.id!=='platformAccountForm')return;e.preventDefault();if(role!=='sys'){toast('仅系统管理员可维护平台角色账号');return}const d=new FormData(e.target),roleName=String(d.get('role')||''),account=String(d.get('account')||'');if(!roleName||!account){toast('请选择平台角色与账号');return}const acc=(db.idpAccounts||[]).find(x=>x.account===account);db.platformAccounts=db.platformAccounts||[];const other=db.platformAccounts.find(x=>x.account===account&&x.role!==roleName);if(other){toast(`管理角色互斥：该账号已配置为「${other.role}」，不能兼任「${roleName}」`);return}if(db.platformAccounts.some(x=>x.account===account&&x.role===roleName)){toast('该账号已配置为该平台角色');return}db.adminRequests=db.adminRequests||[];if(db.adminRequests.some(r=>r.kind==='平台角色账号添加'&&r.status==='待复核'&&r.payload?.platformAccount?.account===account&&r.payload.platformAccount.role===roleName)){toast('该账号的平台角色添加申请已提交，等待授权管理员审核');return}db.adminRequests.unshift({id:'ADM-'+String(Date.now()).slice(-5),kind:'平台角色账号添加',summary:`${roleName} / ${acc?.name||account}（${account}）`,requester:roles[role]||'系统管理员',requestRole:role,approver:'security',status:'待复核',created:new Date().toLocaleString('zh-CN',{hour12:false}),payload:{platformAccount:{role:roleName,name:acc?.name||account,account,status:'启用'}}});addLog('提交平台角色账号添加申请',`${roleName} / ${acc?.name||account}（${account}）`);saveDB();closeModal();render();toast('已提交授权管理员审核');});
document.addEventListener('click',e=>{const b=e.target.closest('[data-dict-action]');if(!b)return;const act=b.dataset.dictAction;if(act==='add'||act==='edit'){if(role!=='sys'){toast('仅系统管理员可维护字典');return}const idx=act==='edit'?Number(b.dataset.index):-1,it=idx>=0?(db.appSystems||[])[idx]:null;openModal(it?'编辑应用系统名称':'新增应用系统名称',`<form id="dictForm" data-index="${idx}"><div class="form-grid"><div class="field"><label>应用系统名称 <em>*</em></label><input class="input" name="name" required maxlength="20" value="${esc(it?.name||'')}" placeholder="例如：立法、信访、预算"></div><div class="field"><label>状态</label><select class="select" name="status"><option ${(!it||(it.status||'启用')==='启用')?'selected':''}>启用</option><option ${it?.status==='停用'?'selected':''}>停用</option></select></div><div class="field full"><label>备注</label><input class="input" name="note" maxlength="60" value="${esc(it?.note||'')}" placeholder="选填，说明该应用系统的用途"></div></div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">保存</button></div></form>`);return}if(act==='toggle'){if(role!=='sys'){toast('仅系统管理员可维护字典');return}const it=(db.appSystems||[])[Number(b.dataset.index)];if(!it)return;it.status=(it.status||'启用')==='启用'?'停用':'启用';it.updated=new Date().toLocaleString('zh-CN',{hour12:false});addLog('变更应用系统名称状态',`${it.name} / ${it.status}`);saveDB();render();toast('字典状态已更新');return}if(act==='delete'){if(role!=='sys'){toast('仅系统管理员可维护字典');return}const idx=Number(b.dataset.index),it=(db.appSystems||[])[idx];if(!it)return;openModal('删除应用系统名称',`<p>确认删除「${esc(it.name)}」吗？删除后新建部署时不可再选择该应用系统名称，历史服务不受影响。</p><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn danger" data-dict-action="confirm-delete" data-index="${idx}">确认删除</button></div>`);return}if(act==='confirm-delete'){if(role!=='sys'){toast('仅系统管理员可维护字典');return}const idx=Number(b.dataset.index),it=(db.appSystems||[])[idx];if(!it)return;db.appSystems.splice(idx,1);addLog('删除应用系统名称',it.name);saveDB();closeModal();render();toast('字典项已删除');return}});
document.addEventListener('submit',e=>{if(e.target.id!=='dictForm')return;e.preventDefault();if(role!=='sys'){toast('仅系统管理员可维护字典');return}const d=new FormData(e.target),name=String(d.get('name')||'').trim(),status=String(d.get('status')||'启用'),note=String(d.get('note')||'').trim(),idx=Number(e.target.dataset.index);if(!name){toast('请输入应用系统名称');return}if(name.length>20){toast('应用系统名称不能超过 20 个字');return}db.appSystems=db.appSystems||[];if(db.appSystems.some((x,i)=>x.name===name&&i!==idx)){toast('该应用系统名称已存在');return}const now=new Date().toLocaleString('zh-CN',{hour12:false});if(idx>=0&&db.appSystems[idx]){Object.assign(db.appSystems[idx],{name,status,note,updated:now});addLog('编辑应用系统名称',name)}else{const maxCode=db.appSystems.reduce((n,x)=>Math.max(n,Number(String(x.code||'').replace(/\D/g,''))||0),0);db.appSystems.push({code:'AS-'+String(maxCode+1).padStart(3,'0'),name,status,note,updated:now});addLog('新增应用系统名称',name)}saveDB();closeModal();render();toast('应用系统名称已保存');});
document.addEventListener('submit',e=>{if(e.target.id!=='inferNameForm')return;e.preventDefault();if(!['sys','security'].includes(role)){toast('仅系统管理员与授权管理员可修改推理服务名称');return}const s=service(e.target.dataset.id);if(!s)return;const d=new FormData(e.target),get=k=>String(d.get(k)||'').trim(),applyName=get('applyName'),appSystem=get('appSystem'),custom=get('customName');if(!applyName){toast('请输入申请名称');return}if(!/^[A-Za-z0-9_\-\u4e00-\u9fff .]{1,40}$/.test(applyName)){toast('申请名称仅支持中英文、数字、空格、下划线、中划线和小数点，40 字以内');return}if(!appSystem){toast('请选择应用系统名称');return}if(custom&&!/^[A-Za-z0-9_\-\u4e00-\u9fff .]{1,20}$/.test(custom)){toast('自定义仅支持中英文、数字、空格、下划线、中划线和小数点，20 字以内');return}const serial=s.serial||s.inferName?.serial||nextDeploySerial(),full=composeInferName({serial,applyName,appSystem,custom});if(full.length>80){toast('推理服务名称总长度不能超过 80 个字符');return}if(full!==s.name&&inferNameExists(full)){toast('推理服务名称已存在，请修改自定义后缀');return}s.serial=serial;s.inferName={serial,applyName,appSystem,custom};s.name=full;s.updated=new Date().toISOString().slice(0,10);addLog('修改推理服务名称',full);saveDB();closeModal();render();toast('推理服务名称已修改');});
document.addEventListener('input',e=>{if(e.target.id==='deployCustomName'){if(e.target.value.startsWith('-'))e.target.value=e.target.value.replace(/^-+/,'');e.target.classList.remove('invalid-field');deploySyncInferName()}if(e.target.closest&&e.target.closest('#inferNameForm')){const p=document.querySelector('#inferNamePreview');if(p){const g=n=>String(document.querySelector(`#inferNameForm [name="${n}"]`)?.value||'').trim();p.textContent=composeInferName({serial:service(currentRoute.id)?.serial||service(currentRoute.id)?.inferName?.serial||'',applyName:g('applyName'),appSystem:g('appSystem'),custom:g('customName')})||'—'}}});
document.addEventListener('change',e=>{if(e.target.id==='deployAppSystem')deploySyncInferName();if(e.target.closest&&e.target.closest('#inferNameForm')){const p=document.querySelector('#inferNamePreview');if(p){const g=n=>String(document.querySelector(`#inferNameForm [name="${n}"]`)?.value||'').trim();p.textContent=composeInferName({serial:service(currentRoute.id)?.serial||service(currentRoute.id)?.inferName?.serial||'',applyName:g('applyName'),appSystem:g('appSystem'),custom:g('customName')})||'—'}}});
function render(){currentRoute=parseRoute();if(!can(currentRoute.page)||(role==='vendor'&&currentRoute.page==='service'&&!visibleItems([service(currentRoute.id)].filter(Boolean),'部署服务').length)){currentRoute={page:'dashboard',id:null};history.replaceState(null,'','#/dashboard')}renderNav();document.querySelector('#breadcrumb').textContent=currentRoute.page==='dashboard'?(role==='sys'?'系统管理首页':role==='security'?'授权管理首页':role==='audit'?'安全审计工作台':'首页'):(labels[currentRoute.page]||'工作台');const roleSelect=document.querySelector('#roleSelect');if(roleSelect)roleSelect.value=role==='vendor'?({A厂商:'vendor-a',B厂商:'vendor-b',C厂商:'vendor-c'}[db.unit]||'vendor-a'):role;document.querySelector('#roleName').textContent=role==='vendor'?db.unit+'用户':roles[role];document.querySelector('#roleSelect').dataset.currentRole=role;document.querySelector('#avatar').textContent=roleAvatars[role];document.querySelector('#orgChip').textContent=role==='vendor'?db.unit:'平台管理';const p=currentRoute.page;const _tm=document.querySelector('#tuningMenuToggle');if(_tm)_tm.style.display=role==='vendor'?'':'none';let html='';switch(p){case'dashboard':html=dashboard();break;case'models':html=modelsPage();break;case'model':html=modelDetail(currentRoute.id);break;case'model-config':html=modelConfigPage(currentRoute.id);break;case'experience':html=experiencePage(currentRoute.id);break;case'exp-config':html=expConfigPage(currentRoute.id);break;case'lineage':html=lineagePage(currentRoute.id);break;case'datasets':html=datasetsPage();break;case'upload':html=uploadPage(currentRoute.id);break;case'approvals':html=approvalsPage();break;case'review':{const m=model(currentRoute.id),stage={sys:'系统管理员审核中',security:'授权审批中'}[role];html=!m?head('申请不存在',''):!stage?head('无权查看','当前角色没有模型上架审核权限。')+btn('返回首页','route-dashboard','soft'):m.status!==stage?head('当前申请不在你的处理环节',esc(m.name)+' · 当前状态：'+m.status)+'<div class="banner">该申请还未流转到你的处理环节，请在「审核管理」中查看进度。</div>'+btn('返回审核管理','route-approvals','soft'):reviewPage(m);break}case'review-detail':html=reviewDetailPage(model(currentRoute.id));break;case'tasks':html=tasksPage();break;case'dev-env':case'incremental':case'supervised':case'preference':case'distillation':case'compression':case'evaluation':html=tuningPage(p);break;case'train-jobs':html=tasksPage();break;case'task-new':html=taskForm();break;case'task':html=taskDetail(currentRoute.id);break;case'deployments':html=deploymentsPage();break;case'service':html=serviceDetailPage(currentRoute.id);break;case'deploy-new':html=deployForm();break;case'apps':html=appsPage();break;case'app-new':html=appForm();break;case'app':html=appDetail(currentRoute.id);break;case'stats':html=statsPage();break;break;case'vendors':html=vendorAdminPage();break;case'physical-hosts':html=physicalHostsPage();break;case'dicts':html=dictsPage();break;case'eval-center':html=evalCenterPage();break;case'model-eval':html=modelEvalPage(currentRoute.id);break;case'rg-new':html=rgNewPage();break;case'alert':html=alertDetailPage(currentRoute.id);break;case'alert-rule-new':html=alertRulePage(null);break;case'alert-rule-edit':html=alertRulePage(currentRoute.id);break;case'alert-rule':html=alertRuleDetailPage(currentRoute.id);break;case'resource-groups':html=resourceGroupsPage();break;case'resource-group':html=resourceGroupDetail(currentRoute.id);break;case'alerts':html=alertsPage();break;case'audit':html=auditPage();break;case'assets':html=assetsPage(currentRoute.id);break;default:html=notFoundPage()}document.querySelector('#app').innerHTML=html;if(p==='upload'&&currentRoute.id)prefillModelWizard(currentRoute.id);if(p==='deploy-new'){setupInferNameField();deploySyncInferName()}decorateHelp(document.querySelector('#app'))}
document.addEventListener('click',e=>{const b=e.target.closest('#tuningMenuToggle');if(!b)return;db.ui=db.ui||{};db.ui.showTuningMenus=!db.ui.showTuningMenus;saveDB();renderNav();toast(db.ui.showTuningMenus?'模型调优菜单已展开':'模型调优菜单已收起')});
function attachmentExtension(name=''){return String(name).toLowerCase().split('.').pop()}
function isPreviewableAttachment(name=''){return ['pdf','png','jpg','jpeg','gif','webp','bmp','svg','docx'].includes(attachmentExtension(name))}
function formatFileSize(size){if(!size)return '文件大小未记录';if(size<1024)return `${size} B`;if(size<1024*1024)return `${(size/1024).toFixed(1)} KB`;return `${(size/1024/1024).toFixed(1)} MB`}
function replaceAttachmentUrl(key,file){if(attachmentUrls[key])URL.revokeObjectURL(attachmentUrls[key]);attachmentFiles[key]=file;attachmentUrls[key]=URL.createObjectURL(file)}
function downloadAttachment(key){const file=attachmentFiles[key],url=attachmentUrls[key];if(!file&&!url){toast('当前演示会话中没有附件内容，请重新上传后下载');return}const a=document.createElement('a');a.href=url||URL.createObjectURL(file);a.download=file?.name||'模型申请材料';a.click();if(!url)setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function readDocxText(file){const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer);let eocd=-1;for(let i=Math.max(0,bytes.length-65557);i<bytes.length-3;i++){if(view.getUint32(i,true)===0x06054b50)eocd=i}if(eocd<0)throw new Error('无法识别 DOCX 文件');const entries=view.getUint16(eocd+10,true),directory=view.getUint32(eocd+16,true);let cursor=directory,compressed=null,method=0,local=0;for(let n=0;n<entries;n++){if(view.getUint32(cursor,true)!==0x02014b50)break;const nameLength=view.getUint16(cursor+28,true),extraLength=view.getUint16(cursor+30,true),commentLength=view.getUint16(cursor+32,true),name=new TextDecoder().decode(bytes.slice(cursor+46,cursor+46+nameLength));if(name==='word/document.xml'){method=view.getUint16(cursor+10,true);compressed=view.getUint32(cursor+20,true);local=view.getUint32(cursor+42,true);break}cursor+=46+nameLength+extraLength+commentLength}if(compressed===null)throw new Error('DOCX 中没有正文');const nameLength=view.getUint16(local+26,true),extraLength=view.getUint16(local+28,true),offset=local+30+nameLength+extraLength,raw=bytes.slice(offset,offset+compressed);let xmlBytes;if(method===0)xmlBytes=raw;else if(method===8&&'DecompressionStream'in window){const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));xmlBytes=new Uint8Array(await new Response(stream).arrayBuffer())}else throw new Error('当前浏览器无法解压此 DOCX 文件');const xml=new DOMParser().parseFromString(new TextDecoder().decode(xmlBytes),'application/xml');if(xml.querySelector('parsererror'))throw new Error('DOCX 正文格式有误');const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';return [...xml.getElementsByTagNameNS(ns,'p')].map(p=>[...p.getElementsByTagNameNS(ns,'t')].map(t=>t.textContent).join('')).filter(Boolean)}
async function previewAttachment(key){const file=attachmentFiles[key],url=attachmentUrls[key];if(!file&&!url){toast('当前演示会话中没有附件内容，请厂商重新上传材料');return}const name=file?.name||document.querySelector(`[data-doc-review="${CSS.escape(key)}"]`)?.dataset.name||'';const ext=attachmentExtension(name);if(ext==='pdf'){openModal('PDF 材料预览',`<iframe class="pdf-preview-frame" src="${esc(url)}" title="PDF 材料预览"></iframe>`);return}if(['png','jpg','jpeg','gif','webp','bmp','svg'].includes(ext)){openModal('图片材料预览',`<div class="attachment-image-wrap"><img class="attachment-image-preview" src="${esc(url)}" alt="${esc(name)}"></div>`);return}if(ext==='docx'){openModal('Word 材料预览','<div class="docx-preview-content"><div class="empty">正在读取 Word 文档…</div></div>');try{const actual=file||await (await fetch(url)).blob(),paragraphs=await readDocxText(actual),body=paragraphs.length?paragraphs.map(x=>`<p>${esc(x)}</p>`).join(''):'<p>文档中没有可显示的正文。</p>';const host=document.querySelector('.docx-preview-content');if(host)host.innerHTML=body}catch(err){const host=document.querySelector('.docx-preview-content');if(host)host.innerHTML=`<div class="callout">当前浏览器无法预览该 Word 文件，可下载到本地查看。<button class="btn" data-action="download-attachment" data-key="${esc(key)}">下载到本地</button></div>`}return}downloadAttachment(key)}
document.addEventListener('change',e=>{const input=e.target.closest('[data-doc-input]');if(!input)return;const i=input.dataset.docInput,file=input.files?.[0],key=`draft:${i}`,label=document.querySelector(`#docFileName${i}`),preview=document.querySelector(`#docPreview${i}`);if(!file)return;replaceAttachmentUrl(key,file);if(label)label.textContent=`${file.name} · ${formatFileSize(file.size)}`;if(preview){preview.disabled=false;preview.textContent=isPreviewableAttachment(file.name)?'预览材料':'下载到本地'}});
document.addEventListener('change',e=>{const input=e.target.closest('[data-resubmit-doc-input]');if(!input)return;const [id,index]=input.dataset.resubmitDocInput.split(':'),file=input.files?.[0];if(!file)return;const key=`${id}:${index}`;replaceAttachmentUrl(key,file);const card=input.closest('.attachment-card'),name=card?.querySelector('.attachment-file'),button=card?.querySelector('[data-doc-review]');if(name)name.textContent=`已选择：${file.name} · ${formatFileSize(file.size)}`;if(button){button.disabled=false;button.textContent=isPreviewableAttachment(file.name)?'预览材料':'下载到本地'}});
document.addEventListener('submit',e=>{if(e.target.id!=='resubmitDocsForm')return;e.preventDefault();const m=model(e.target.dataset.model);if(!m)return;const data=new FormData(e.target),files=requiredModelDocs.map((doc,i)=>data.get('doc'+i));m.attachments=requiredModelDocs.map((doc,i)=>({title:doc.title,name:files[i]?.name||'',type:files[i]?.type||'',size:files[i]?.size||0}));m.status='系统管理员审核中';m.updated=new Date().toISOString().slice(0,10);m.leaderNote='';m.authNote='';m.leaderReviewedAt='';m.authReviewedAt='';m.approvedQuota=null;m.flow=m.flow||[];const time=new Date().toLocaleString('zh-CN',{hour12:false});m.flow.push({step:'厂商补充材料并重新提交',note:'申请材料已更新',time});addLog('补充材料并重新提交',`${m.name} ${m.version}`);saveDB();closeModal();go('models');toast('材料已更新，重新进入系统管理员审核')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-doc-preview],[data-doc-review]');if(b){const key=b.hasAttribute('data-doc-preview')?`draft:${b.dataset.docPreview}`:b.dataset.docReview;const file=attachmentFiles[key];if(!isPreviewableAttachment(file?.name||'')){downloadAttachment(key);return}previewAttachment(key);return}const download=e.target.closest('[data-action="download-attachment"]');if(download){downloadAttachment(download.dataset.key)}});
document.addEventListener('click',e=>{const btn=e.target.closest('[data-spec-act]');if(!btn)return;const key=btn.dataset.specKey,table=btn.closest('[data-spec-table]');if(!table)return;const tbody=table.querySelector('tbody');if(!tbody)return;const row=btn.closest('tr');if(btn.dataset.specAct==='add'){const clone=row.cloneNode(true);clone.querySelectorAll('input,select').forEach(i=>{if(i.tagName==='SELECT')i.selectedIndex=0;else i.value=''});clone.querySelectorAll('.invalid-field').forEach(x=>x.classList.remove('invalid-field'));row.after(clone)}else{const rows=tbody.querySelectorAll('tr');if(rows.length<=1){toast('至少保留一行配置');return}row.remove()}const rows=tbody.querySelectorAll('tr');rows.forEach(r=>{const del=r.querySelectorAll('[data-spec-act="del"]');del.forEach(b=>b.disabled=rows.length<=1)})});
document.addEventListener('click',e=>{const wizard=e.target.closest('[data-model-wizard]');if(wizard){const action=wizard.dataset.modelWizard;if(action==='next'&&validateModelWizardStep(modelWizardStep)){modelWizardStep=Math.min(4,modelWizardStep+1);updateModelWizard()}else if(action==='prev'){modelWizardStep=Math.max(1,modelWizardStep-1);updateModelWizard()}else if(action==='jump'&&Number(wizard.dataset.step)<modelWizardStep){modelWizardStep=Number(wizard.dataset.step);updateModelWizard()}return}const option=e.target.closest('[data-model-option]');if(option){const kind=option.dataset.modelOption,input=document.querySelector(kind==='tag'?'#customModelTag':'#customModelNetwork'),value=input?.value.trim();if(!value){toast(kind==='tag'?'请输入标签名称':'请输入网络名称');return}if(kind==='tag'){if(document.querySelectorAll('[name="tags"]:checked').length>=5){toast('模型标签最多选择 5 个');return}const exists=[...document.querySelectorAll('[name="tags"]')].some(x=>x.value.toLowerCase()===value.toLowerCase());if(exists){toast('该标签已存在');return}document.querySelector('#modelTagChoices').insertAdjacentHTML('beforeend',`<label class="tag-choice"><input type="checkbox" name="tags" value="${esc(value)}" checked><span>${esc(value)}</span></label>`)}else{const select=document.querySelector('#modelNetwork'),exists=[...select.options].some(x=>x.value.toLowerCase()===value.toLowerCase());if(exists){toast('该网络已存在');return}select.add(new Option(value,value));select.value=value}input.value='';return}const template=e.target.closest('[data-model-config-template]');if(template){const defaults=new Set(['finetune','evaluate','online','preview']);document.querySelectorAll('[name="operation"]').forEach(x=>{x.checked=defaults.has(x.value);x.dispatchEvent(new Event('change',{bubbles:true}))});toast('已导入常用操作配置模板');return}const editorButton=e.target.closest('[data-editor-command]');if(editorButton){const editor=document.querySelector('#modelIntroEditor');editor?.focus();const command=editorButton.dataset.editorCommand;if(command==='createLink'){const url=prompt('请输入链接地址');if(url)document.execCommand(command,false,url)}else if(command==='formatBlock'){document.execCommand(command,false,'H3')}else document.execCommand(command,false,null);document.querySelector('#modelIntroValue').value=editor?.innerHTML||'';return}});
document.addEventListener('input',e=>{if(e.target.id==='modelDesc'){const count=document.querySelector('[data-count-for="modelDesc"]');if(count)count.textContent=`${e.target.value.length}/100`}if(e.target.id==='modelIntroEditor'){const hidden=document.querySelector('#modelIntroValue'),preview=document.querySelector('#modelIntroPreview');if(hidden)hidden.value=e.target.innerHTML;if(preview){const text=e.target.innerText.trim();preview.textContent=text||'模型介绍内容将在这里预览';preview.classList.toggle('is-empty',!text)}}});
document.addEventListener('change',e=>{if(e.target.name==='operation'&&e.target.closest('.cap-card')){e.target.closest('.cap-card').classList.toggle('is-on',e.target.checked)}
if(e.target.name==='operation'){const card=e.target.closest('[data-operation-card]'),body=card?.querySelector('fieldset');if(card){card.classList.toggle('is-disabled',!e.target.checked);if(body)body.disabled=!e.target.checked}}if(e.target.name==='tags'&&e.target.checked&&document.querySelectorAll('[name="tags"]:checked').length>5){e.target.checked=false;toast('模型标签最多选择 5 个')}});
document.addEventListener('click',e=>{if(e.target.matches('[data-modal-backdrop]')){closeModal();return}const el=e.target.closest('[data-action]');if(!el)return;const id=el.dataset.id,action=el.dataset.action;if(action==='toggle-app'){const ap=appById(id);if(!ap||!(role==='sys'||(role==='vendor'&&ap.owner===db.unit))){toast('只有系统管理员或应用所属厂商可以提交应用启用或禁用');return}const next=ap.status==='已停用'?'启用':'禁用';db.adminRequests=db.adminRequests||[];db.adminRequests.unshift({id:'ADM-'+String(Date.now()).slice(-5),kind:'应用状态变更授权',summary:`应用 ${ap.name} 申请${next}`,requester:role==='sys'?'系统管理员':db.unit+'用户',requestRole:role,approver:'security',status:'待复核',created:new Date().toLocaleString('zh-CN',{hour12:false}),payload:{toggleApp:{id:ap.id,action:next}}});addLog(`提交应用${next}审批`,ap.name);saveDB();render();toast(`应用${next}申请已提交，需授权管理员审批通过后生效`)}else if(action==='delete-app'){const a=appById(id);if(!a||!(role==='sys'||(role==='vendor'&&a.owner===db.unit))){toast('只有系统管理员或应用所属厂商可以删除应用');return}openModal('删除应用',`<p>确定删除“${esc(a.name)}”及其关联配置吗？</p><div class="toolbar-end"><button class="btn" data-action="close-modal">取消</button><button class="btn danger" data-action="confirm-delete-app" data-id="${a.id}">确认删除</button></div>`)}else if(action==='confirm-delete-app'){const a=appById(id);if(!a||!(role==='sys'||(role==='vendor'&&a.owner===db.unit)))return;db.apps=db.apps.filter(x=>x.id!==id);addLog('删除应用',a.name);saveDB();closeModal();go('apps');toast('应用已删除')}else if(action==='edit-app'){const a=appById(id);if(!a||!(role==='sys'||(role==='vendor'&&a.owner===db.unit)))return;openModal('编辑应用',`<form id="appEditForm" data-id="${a.id}"><label class="field"><span>应用名称 *</span><input class="input" name="name" maxlength="30" required value="${esc(a.name)}"></label><label class="field" style="margin-top:12px"><span>IP限制</span><textarea class="textarea" name="ipAllowlist">${esc(a.ipAllowlist||'')}</textarea></label><label class="field" style="margin-top:12px"><span>应用描述</span><textarea class="textarea" name="purpose" maxlength="200">${esc(a.purpose||'')}</textarea></label><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn primary" type="submit">保存</button></div></form>`)}else if(action==='manage-app-services'){const a=appById(id),available=(role==='sys'?db.deployments:visibleItems(db.deployments,'部署服务')).filter(x=>x.status==='运行中'||(a?.services||[]).includes(x.id));if(!a||!(role==='sys'||(role==='vendor'&&a.owner===db.unit)))return;openModal('关联服务',`<form id="appServicesForm" data-id="${a.id}"><p class="field-help">选择需要由此应用调用的在线推理服务。</p><div class="app-service-manage-list">${available.map(s=>`<label><input type="checkbox" name="services" value="${s.id}" ${(a.serviceScope==='all'||(a.services||[]).includes(s.id))?'checked':''}><span>${esc(s.name)}${s.status!=='运行中'?'（已停止）':''}</span><small>${esc(model(s.model)?.name||'')} · ${esc(s.owner)}</small></label>`).join('')||'<div class="empty">当前没有可关联的模型部署服务</div>'}</div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary" ${available.length?'':'disabled'}>保存关联</button></div></form>`)}else if(action==='reveal-app-code'){const a=appById(id),node=document.querySelector('#appCodeValue');if(a&&node){const showing=el.dataset.revealed==='true';node.textContent=showing?maskAppCode(a.appCode):a.appCode;el.dataset.revealed=String(!showing);el.textContent=showing?'显示':'隐藏'}}else if(action==='revoke-service'){const a=appById(el.dataset.app);if(!a||!(role==='sys'||(role==='vendor'&&a.owner===db.unit)))return;if(a.serviceScope==='all')a.services=appLinkedServices(a).map(s=>s.id);a.services=(a.services||[]).filter(x=>x!==id);a.serviceScope='selected';if(!a.services.length){a.key='尚未生成';a.status='待接入授权'}else a.status='已接入';a.updated=new Date().toLocaleString('zh-CN',{hour12:false});addLog('取消应用服务关联',`${a.name} → ${service(id)?.name||id}`);saveDB();render();toast('已取消服务关联')}else if(action==='route-app-new'){go('app-new')}});
document.addEventListener('click',e=>{const st=e.target.closest('[data-stats-tab]');if(st){window.statsTab=st.dataset.statsTab;render();return}const el=e.target.closest('[data-action]');if(!el)return;const a=el.dataset.action,id=el.dataset.id;if(a==='dataset-add'){const b=document.querySelector('[data-dataset=add]');if(b)b.click();else openModal('新增数据集',`<form id="datasetForm"><div class="field"><label>数据集名称</label><input class="input" name="name" required></div><div class="field"><label>用途</label><select class="select" name="purpose"><option>微调</option><option>评估</option></select></div><div class="field"><label>样本数</label><input class="input" name="count" type="number" value="100"></div><div class="toolbar-end"><button class="btn primary" type="submit">保存数据集</button></div></form>`);return}if(a==='close-modal'){closeModal();return}if(a==='save-model-ops'){const mm=model(id);if(!mm||role!=='vendor'||mm.owner!==db.unit)return;const panel=document.querySelector('.op-detail');if(!panel)return;let bad=false,firstBad=null;const mark=el=>{bad=true;el.classList.add('invalid-field');if(!firstBad)firstBad=el};panel.querySelectorAll('[data-op-req]').forEach(el=>{if(!String(el.value||'').trim())mark(el)});panel.querySelectorAll('[data-op-req-group]').forEach(g=>{if(![...g.querySelectorAll('input[type="checkbox"]')].some(i=>i.checked))mark(g)});if(bad){if(firstBad&&firstBad.focus)firstBad.focus();toast('请完善必填项后再保存');return}const opKey=panel.dataset.opKey||window.modelOpTab||'pretrain';mm.config=mm.config||{};mm.config.op=mm.config.op||{};mm.config.op[opKey]=collectOpConfig(panel);mm.opsConfigured=true;mm.updated=new Date().toISOString().slice(0,10);addLog('保存操作配置',mm.name);saveDB();render();toast('操作配置已保存');return}if(a==='alloc-cards'){openModelAllocModal(id);return}if(a==='dashboard-refresh'){render();toast('数据看板已刷新');return}if(a==='model-versions'){if(!modelHasVersionHistory(model(id))){toast('单纯上传的模型暂无版本历史');return}openVersionHistory(id);return}
if(a==='advance-model-import'){const im=model(id);if(!im||role!=='vendor'||im.owner!==db.unit)return;const cur=modelImportStatus(im);im.importStatus=cur==='未导入'?'导入中':'导入成功';addLog(im.importStatus==='导入成功'?'镜像导入成功':'开始导入镜像',`${im.name} ${im.version}`);saveDB();render();toast(im.importStatus==='导入成功'?'镜像导入成功，模型可提交部署':'镜像导入中，请再次点击推进');return}if(a==='version-view'){closeModal();go('model/'+id);return}if(a==='version-current'){const vm=model(id);if(!vm||role!=='vendor'||vm.owner!==db.unit||vm.status!=='已上架'){toast('仅模型所属厂商可将已上架版本设为当前版本');return}familyVersions(vm).forEach(x=>x.isCurrent=x.id===vm.id);addLog('设置当前模型版本',`${vm.name} ${vm.version}`);saveDB();closeModal();render();toast('已设为当前版本');return}if(a==='version-create'){createModelVersion(id);return}if(a==='model-config'){go('model-config/'+id);return}if(a==='model'){go('model/'+id);return}if(a==='task'){go('task/'+id);return}if(a==='app'){go('app/'+id);return}if(a==='review'){go('review/'+id);return}if(a==='review-detail'){go('review-detail/'+id);return}if(a==='approve'){approve(id);return}if(a==='reject'){reject(id);return}if(a==='submit-model'){submitModel(id);return}if(a==='withdraw-model'){const m=model(id);if(!m||role!=='vendor'||m.owner!==db.unit||!['系统管理员审核中','授权审批中'].includes(m.status)){toast('当前申请不能撤回');return}openModal('撤回上架申请',`<p>确认撤回“${esc(m.name)}”的申请吗？撤回后返回草稿，可编辑并重新提交。</p><div class="toolbar-end"><button class="btn" data-action="close-modal">取消</button><button class="btn danger" data-action="confirm-withdraw-model" data-id="${m.id}">确认撤回并编辑</button></div>`);return}if(a==='confirm-withdraw-model'){const m=model(id);if(!m||role!=='vendor'||m.owner!==db.unit)return;m.status='草稿';m.updated=new Date().toISOString().slice(0,10);m.leaderNote='';m.authNote='';m.leaderReviewedAt='';m.authReviewedAt='';m.approvedQuota=null;m.flow=m.flow||[];m.flow.push({step:'厂商撤回申请',actor:db.unit+'用户',time:new Date().toLocaleString('zh-CN',{hour12:false}),note:'确认撤回，返回草稿编辑'});addLog('撤回上架申请',m.name);saveDB();closeModal();go('model/'+id);toast('申请已撤回，可编辑后重新提交');return}if(a==='workflow-trace'){const m=model(id);if(!m)return;openWorkflowTrace(m);return}if(a==='edit-model'){const m=model(id);if(!m)return;if(m.status==='草稿'){window.editWizardModel=m.id;modelWizardStep=1;go('upload/'+m.id);return}openModal('编辑模型资料',`<form id="editModelForm" data-model="${m.id}"><label class="field">模型用途描述<textarea class="input" name="desc">${esc(m.desc||'')}</textarea></label><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn primary" type="submit">保存修改</button></div></form>`);return}if(a==='update-model-docs'){updateModelDocs(model(id));return}if(a==='finish-task'){const t=db.tasks.find(x=>x.id===id);if(role!=='vendor'||t?.owner!==db.unit){toast('此操作仅限任务所属厂商');return}finishTask(id);return}if(a==='route-task-new'&&el.dataset.kind){const types={incremental:'增量预训练',supervised:'有监督微调',preference:'偏好对齐',distillation:'模型蒸馏',compression:'压缩',evaluation:'评估'};go('task-new/kind_'+(types[el.dataset.kind]||'微调'));return}if(a==='make-version'){const t=db.tasks.find(x=>x.id===id);if(role!=='vendor'||t?.owner!==db.unit){toast('此操作仅限任务所属厂商');return}makeVersion(id);return}if(a.startsWith('route-')){const target=a.replace('route-','');const routeMap={upload:'upload',models:'models',approvals:'approvals',tasks:'tasks',task:'task-new/'+(el.dataset.id||''),'task-new':'task-new/'+(el.dataset.id||''),deployments:'deployments',deploy:'deploy-new/'+(el.dataset.id||''),'deploy-new':'deploy-new/'+(el.dataset.id||''),apps:'apps',app:'app-new','app-new':'app-new'};go(routeMap[target]||target);return}if(a==='toggle-service'){const s=service(id);if(!s)return;if(!(role==='vendor'&&s.owner===db.unit)){toast('仅服务所属厂商可以启停服务');return}if(s.status==='启动中'){toast('服务启动中，请稍候');return}if(s.status==='运行中'){s.status='已暂停';addLog('暂停服务',s.name);saveDB();render();toast('服务已暂停');return}s.status='运行中';addLog('启动服务',s.name);saveDB();render();toast('服务已启动');return}if(a==='grant-service'){const ap=appById(el.dataset.app);if(role!=='sys'){toast('应用服务授权仅限系统管理员或所属厂商管理');return}if(role!=='sys'||!visibleItems([service(id)].filter(Boolean),'部署服务').length){toast('只能将管理员授权可见的服务关联到本单位应用');return}if(!ap.services.includes(id))ap.services.push(id);ap.status='已接入';if(ap.key==='尚未生成')ap.key='sk-demo-••••'+Math.random().toString(36).slice(2,4);addLog('授权模型服务',ap.name+' → '+service(id)?.name);saveDB();render();toast('服务授权成功，调用凭证已生成');return}if(a==='rotate-key'){const ap=appById(id);if(!ap||!(role==='sys'||(role==='vendor'&&ap.owner===db.unit))){toast('调用凭证仅限系统管理员或应用所属厂商管理');return}ap.key='sk-demo-••••'+Math.random().toString(36).slice(2,4);addLog('轮换调用凭证',ap.name);saveDB();render();toast('调用凭证已轮换');return}if(a==='service-preview'){const svc=service(id);if(!svc){toast('服务不存在');return}window.expFrom='deployments';go('experience/'+svc.model);return}if(a==='demo-send'){document.querySelector('#demoReply').innerHTML='<div class="callout" style="margin-top:10px">演示响应：感谢提问，这是模型预览的模拟回答。</div>';return}if(a==='service-detail'){window.serviceDetailTab='info';go('service/'+id);return}if(a==='exp-config'){if(currentRoute.page==='deployments')window.expFrom='deployments';else if(currentRoute.page==='models'||currentRoute.page==='model')window.expFrom='models';go('exp-config/'+id);return}if(a==='preview-model'){const pm=model(id);window.expFrom='models';go((pm&&pm.config&&pm.config.previewExp)?'experience/'+id:'exp-config/'+id);return}if(a==='preview-model-old'){openModal('模型预览',`<div class="callout">${model(id)?.name} ${model(id)?.version}。当前为演示模型，不连接真实推理服务。</div><div class="form-inline" style="margin-top:12px"><input class="input" id="demoPrompt" style="flex:1" placeholder="输入预览问题"><button class="btn primary" data-action="demo-send">发送</button></div><div id="demoReply"></div>`);return}if(a==='search-stats'){statsFilter.q=String(document.querySelector('#statsServiceSearch')?.value||'').trim();statsFilter.app=document.querySelector('#statsApp')?.value||'';render();toast('已按条件筛选，汇总指标同步更新');return}if(a==='refresh-stats'){statsFilter={q:'',app:''};render();toast('统计数据已刷新');return}if(a==='refresh-apps'){addLog('刷新应用列表','应用接入');saveDB();render();toast('应用列表已刷新');return}if(a==='export-stats'){const rows=[['服务名称','访问类型','调用量','失败量','失败率','调用Tokens','输入Tokens','输出Tokens','平均调用时长','平均首Token时延']];const q=(statsFilter.q||'').toLowerCase(),selected=statsFilter.app||'';const apps=role==='vendor'?own(db.apps):db.apps;apps.filter(x=>appStatusLabel(x)==='已接入'&&(!selected||x.id===selected)).forEach((x,i)=>appLinkedServices(x).forEach((svc,j)=>{if(q&&!`${svc.name} ${svc.owner||''} ${x.name} ${model(svc.model)?.name||''}`.toLowerCase().includes(q))return;rows.push([svc.name,'模型推理服务',[12680,8231,5802][(i+j)%3],[126,83,42][(i+j)%3],'0.99%','2845600','1120300','1725300','438 ms','82 ms'])}));const csv='\ufeff'+rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a1=document.createElement('a');a1.href=u;a1.download='调用统计明细.csv';a1.click();URL.revokeObjectURL(u);addLog('导出调用统计明细','CSV');saveDB();toast('CSV 统计明细已导出');return}if(a==='send-preview'){const inp=document.querySelector('#previewInput');document.querySelector('#previewAnswer').innerHTML=`<div class="callout" style="margin-top:10px"><b>预览问题：</b>${esc(inp.value)}<br><br><b>模型回复：</b>感谢提问，我可以根据提供的上下文生成回答。此处为预览模拟响应。</div>`;return}if(a==='toast'){toast(el.dataset.message);return}});
document.addEventListener('click',e=>{const button=e.target.closest('#modelForm [data-model-submit]');if(button){e.preventDefault();submitForm(button.form,{value:button.dataset.modelSubmit});return}},true);
document.addEventListener('click',e=>{const submit=e.target.closest('#appForm button[type="submit"]');if(!submit)return;e.preventDefault();try{const form=submit.form||document.querySelector('#appForm');if(!form){toast('创建表单未加载，请刷新页面重试');return}submitForm(form,{value:submit.value||''})}catch(error){console.error('创建应用失败',error);toast('创建应用失败，请检查必填项后重试')}} ,true);
document.addEventListener('click',e=>{
  const mt=e.target.closest('[data-deploy-model-tab]');
  if(mt){window.deployModelTab=mt.dataset.deployModelTab;deployModelPicker();return}
  const it=e.target.closest('[data-deploy-image-tab]');
  if(it){window.deployImageTab=it.dataset.deployImageTab;deployImagePicker();return}
  const mr=e.target.closest('[data-deploy-model-id]');
  if(mr){deploySetModel(mr.dataset.deployModelId);closeModal();toast('已选择模型，并匹配可用推理镜像');return}
  const ir=e.target.closest('[data-deploy-image-id]');
  if(ir){const img=(db.images||[]).find(x=>x.id===ir.dataset.deployImageId),hid=document.querySelector('#deployImage'),inp=document.querySelector('#deployImageName'),name=document.querySelector('#deployImageNameValue');if(!img)return;if(hid)hid.value=img.id;if(inp)inp.value=deployImageLabel(img);if(name)name.value=img.name;deploySyncImageSelection(img.id);closeModal();toast('已选择推理镜像');return}
});
document.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(!el)return;const a=el.dataset.action;if(a==='deploy-rg-tab'){window.deployRgTab=el.dataset.tab;const tabs=document.querySelector('#deployRgTabs');if(tabs)[...tabs.children].forEach(x=>x.classList.toggle('active',x===el));const hid=document.querySelector('#deployRg'),picked=document.querySelector('#deployRgName');if(hid)hid.value='';if(picked)picked.textContent='-';const ib=document.querySelector('#deployInstanceConfig');if(ib)ib.hidden=true;const body=document.querySelector('#deployRgBody');if(body){const list=dfRgList(el.dataset.tab);body.innerHTML=list.map(g=>{const occ=dfRgOcc(g);return `<tr class="df-rg-row" data-action="rg-pick" data-id="${g.id}"><td class="df-pick-cell"><span class="df-pick-dot"></span></td><td>${esc(g.name)}</td><td>${esc(g.type||'算力卡')}</td><td>${esc(g.gpuType||'--')}</td><td><span class="df-occ ${occ.cls}">${occ.label}</span></td></tr>`}).join('')||dfEmptyRow(5)}return}if(a==='deploy-hc-tab'){const tabs=document.querySelector('#deployHcTabs');if(tabs)[...tabs.children].forEach(x=>x.classList.toggle('active',x===el));document.querySelectorAll('[data-hc-pane]').forEach(p=>p.hidden=p.dataset.hcPane!==el.dataset.tab);return}if(a==='deploy-detail'){dfShowDetail(el.dataset.kind);return}if(a==='deploy-pick-model'){deployModelPicker();return}if(a==='deploy-pick-image'){deployImagePicker();return}if(a==='deploy-add'){e.preventDefault();e.stopPropagation();dfAddRow(el.dataset.list);const d=el.closest('details');if(d)d.open=true;return}if(a==='deploy-del-row'){const row=el.closest('tr'),body=row?.parentElement;row?.remove();if(body&&!body.querySelector('[data-row]'))body.innerHTML=dfEmptyRow(Number(body.dataset.cols)||3);return}if(a==='rg-pick'){dfPickRg(el);return}if(a==='deploy-quota'){dfRefreshQuota();toast('资源组配额已刷新');return}});
document.addEventListener('change',e=>{if(e.target.id==='deployModelSelect'){const hid=document.querySelector('#deployModelId');if(hid)hid.value=e.target.value;const box=document.querySelector('#deployModelNotice');if(box)box.innerHTML=deployModelNotice(model(e.target.value))}if(e.target.name==='rateType'){const inp=document.querySelector('[name="rateValue"]');if(inp){inp.hidden=e.target.value==='不限流';if(inp.hidden)inp.value=''}}});
document.addEventListener('submit',e=>{if(['modelForm','taskForm','deployForm','appForm'].includes(e.target.id)){e.preventDefault();const submitter=e.submitter||{value:e.target.dataset.submitIntent||''};delete e.target.dataset.submitIntent;submitForm(e.target,submitter)}else if(e.target.id==='appEditForm'){e.preventDefault();handleAppEditSubmit(e.target)}else if(e.target.id==='appServicesForm'){e.preventDefault();handleAppServicesSubmit(e.target)}else if(e.target.id==='serviceEditForm'){e.preventDefault();const svc=service(e.target.dataset.id),d=new FormData(e.target);if(!svc||!(role==='vendor'&&svc.owner===db.unit))return;svc.config=svc.config||{};svc.name=String(d.get('name')||'').trim();svc.config.rateLimit=d.get('rateLimit');svc.config.businessType=d.get('businessType');svc.updated=new Date().toISOString().slice(0,10);addLog('编辑模型服务',svc.name);saveDB();closeModal();render();toast('服务配置已保存')}});
document.addEventListener('input',e=>{if(e.target.id==='searchModels'){filter=e.target.value;refreshModelCards()}if(e.target.id==='appSearch'){const q=e.target.value.trim().toLowerCase();document.querySelectorAll('#appTable tbody tr').forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(q))}});
document.addEventListener('change',e=>{if(e.target.name==='serviceScope'&&e.target.form?.id==='appForm'){const picker=document.querySelector('#appServicePicker');if(picker)picker.hidden=e.target.value!=='selected'}if(e.target.name==='expiresMode'&&e.target.form?.id==='appForm'){const fixed=document.querySelector('#expiresFixed'),custom=document.querySelector('#expiresAt'),isCustom=e.target.value==='custom';if(fixed)fixed.hidden=isCustom;if(custom)custom.hidden=!isCustom}if(e.target.name==='rateType'&&e.target.form?.id==='appForm'){const help=document.querySelector('[data-rate-help]'),serviceMode=e.target.value==='service';if(help)help.textContent=serviceMode?'关联服务在限流服务策略下，应用所关联的服务独享调用次数和 Token 数限流阈值。':'关联全部服务在限流应用策略下，应用所关联的服务共享调用次数和 Token 数限流阈值。';const calls=document.querySelector('[data-rate-label="dailyCalls"]'),tokens=document.querySelector('[data-rate-label="dailyTokens"]');if(calls)calls.textContent=serviceMode?'单服务最大调用次数 / 天':'最大调用次数 / 天';if(tokens)tokens.textContent=serviceMode?'单服务最大消耗 Token 数 / 天':'最大消耗 Token 数 / 天'}if(e.target.name==='expiresMode'&&e.target.form?.id==='appForm'){const date=document.querySelector('#expiresAt'),help=document.querySelector('#expiryHelp');if(date){date.required=e.target.value==='custom';date.classList.remove('app-expiry-invalid')}if(help)help.textContent=e.target.value==='custom'?'请选择应用访问截止日期。':'选择应用访问有效期。'}if(e.target.id==='expiresAt'&&e.target.form?.id==='appForm'){e.target.classList.remove('app-expiry-invalid');const help=document.querySelector('#expiryHelp');if(help)help.textContent='选择应用访问有效期。'}});
document.addEventListener('change',e=>{if(e.target&&e.target.name==='rgType'){const f=document.querySelector('#rgModelField');if(f)f.hidden=e.target.value!=='固定算力资源组'}if(e.target&&e.target.name==='rgVendor'){const sel=document.querySelector('[name="rgModel"]');if(sel){const cur=sel.value,v=e.target.value;sel.innerHTML='<option value="">不绑定（资源池通用）</option>'+(db.models||[]).filter(m=>!v||m.owner===v).map(m=>`<option value="${m.id}">${esc(m.owner)} · ${esc(m.name)} ${esc(m.version||'')}</option>`).join('');if([...sel.options].some(o=>o.value===cur))sel.value=cur}}});
document.addEventListener('change',e=>{if(e.target.id==='modelNetwork'){const i=document.querySelector('#modelNetworkOther');if(i)i.hidden=e.target.value!=='其他'}if(e.target.id==='modelFramework'){const i=document.querySelector('#modelFrameworkOther');if(i)i.hidden=e.target.value!=='其他'}if(e.target.id==='modelAppSoftware'){const i=document.querySelector('#modelAppSoftwareOther');if(i){i.hidden=e.target.value!=='其他';if(e.target.value==='其他')i.focus()}}if(e.target.id==='modelFileFormat'){const i=document.querySelector('#modelFileFormatOther');if(i)i.hidden=e.target.value!=='其他'}});
document.addEventListener('change',e=>{if(e.target.id==='deployImageVersion'){return}if(e.target.id==='modelImageSelect'){syncModelImageVersions(e.target.value,'');return}if(e.target.name==='exportFile'||e.target.id==='exportFileName'||e.target.id==='exportPath'){syncImageExportBtn();return}if(e.target.name==='appSource'){const row=document.querySelector('#agentAppRow');if(row)row.hidden=e.target.value!=='agent';const n=document.querySelector('#appForm [name="name"]');if(n&&e.target.value==='manual'){n.readOnly=false}}if(e.target.id==='agentAppId'){const ag=(db.agentApps||[]).find(x=>x.id===e.target.value),n=document.querySelector('#appForm [name="name"]');if(ag&&n){n.value=ag.name;n.readOnly=true}}});
document.addEventListener('change',e=>{if(e.target.id==='roleSelect'){const picked=e.target.value;if(picked.startsWith('vendor-')){const unit={'vendor-a':'A厂商','vendor-b':'B厂商','vendor-c':'C厂商'}[picked]||'A厂商',vendor=(db.vendors||[]).find(v=>v.name===unit);if(vendor&&vendor.status!=='启用'){toast('该厂商已停用，无法切换');e.target.value=role==='vendor'?({A厂商:'vendor-a',B厂商:'vendor-b',C厂商:'vendor-c'}[db.unit]||'vendor-a'):role;return}role='vendor';db.unit=unit;saveDB()}else if(allowedRoles.includes(picked))role=picked;else{toast('该演示角色已下线');e.target.value=role;return}statsFilter={q:'',app:''};localStorage.setItem('llm-demo-role',role);addLog('切换演示角色',role==='vendor'?db.unit+'用户':roles[role]);history.replaceState(null,'','#/dashboard');render();toast('当前身份：'+(role==='vendor'?db.unit+'用户':roles[role])+'；菜单与数据范围已更新')}if(e.target.id==='modelStatusFilter')refreshModelCards();if(e.target.id==='taskTypeFilter'){const v=e.target.value;document.querySelectorAll('#app table tbody tr').forEach(row=>row.hidden=!!v&&!row.textContent.includes(v))}if(e.target.id==='statsApp'){statsFilter.app=e.target.value;render()}if(e.target.id==='statsServiceSearch'){statsFilter.q=e.target.value.trim();render()}if(e.target.id==='taskType'){const type=e.target.value,sel=document.querySelector('#taskModel'),opts=taskModelOptions(type);if(sel){sel.innerHTML=opts||'<option value="">暂无支持该任务类型的模型</option>';sel.disabled=!opts}const submit=document.querySelector('#taskForm button[type="submit"]');if(submit)submit.disabled=!opts||!document.querySelector('#taskForm [name="dataset"]')?.options.length}});
document.querySelector('#roleSelect').value=role;window.addEventListener('hashchange',render);

document.addEventListener('click',e=>{const b=e.target.closest('[data-action="app-request"]');if(!b)return;const r=(db.adminRequests||[]).find(x=>x.id===b.dataset.id);if(!r)return;const a=r.payload?.newApp||{};openModal('应用接入申请',`<div class="callout"><b>申请编号：</b>${esc(r.id)}<br><b>应用名称：</b>${esc(a.name||'—')}<br><b>提交人：</b>${esc(r.requester||'—')}<br><b>提交时间：</b>${esc(r.created||'—')}<br><b>状态：</b>${statusBadge(r.status)}<br><small>已提交授权管理员审批，通过后应用才会创建并生成调用凭证。</small></div><div class="toolbar-end"><button class="btn" data-action="close-modal">关闭</button></div>`)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-triad]');if(!b)return;const action=b.dataset.triad;if(action==='request'){const kind=b.dataset.kind;const approver=role==='sys'?'security':'sys';const id='ADM-'+String(Date.now()).slice(-5);db.adminRequests=db.adminRequests||[];db.adminRequests.unshift({id,kind,summary:kind==='高权限角色授予'?'为 user-018 授予跨厂商数据访问角色':kind==='权限策略调整'?'调整最小权限策略：收紧高权限菜单':'新增 / 调整平台授权范围',requester:roles[role],requestRole:role,approver,status:'待复核',created:new Date().toLocaleString('zh-CN',{hour12:false})});addLog('提交管理角色变更申请',id+' '+kind);saveDB();render();toast('申请已提交，需由另一管理角色复核');return}const req=db.adminRequests?.find(x=>x.id===b.dataset.id);if(!req)return;if(req.requestRole===role){toast('申请人不能复核本人提交的变更');return}if(req.approver!==role){toast('当前角色无权复核此申请');return}req.status=action==='approve'?'已复核通过':'已驳回';req.reviewer=roles[role];req.reviewedAt=new Date().toLocaleString('zh-CN',{hour12:false});if(action==='approve'&&req.payload?.newApp){db.apps=db.apps||[];if(!db.apps.some(x=>x.id===req.payload.newApp.id))db.apps.unshift(req.payload.newApp);addLog('应用接入审批通过并创建',req.payload.newApp.name)}if(action==='approve'&&req.payload?.toggleApp){const p=req.payload.toggleApp,ap=(db.apps||[]).find(x=>x.id===p.id);if(ap){ap.status=p.action==='禁用'?'已停用':(ap.services?.length?'已接入':'待接入授权');ap.updated=new Date().toLocaleString('zh-CN',{hour12:false});addLog('应用'+p.action+'审批通过并生效',ap.name)}}if(action==='approve'&&req.payload?.startService){const svc=(db.deployments||[]).find(x=>x.id===req.payload.startService);if(svc){svc.status='运行中';svc.updated=new Date().toISOString().slice(0,10);addLog('服务启动审批通过并启动',svc.name)}}if(action==='approve'&&req.payload?.accountBinding){const p=req.payload.accountBinding,from=(db.vendors||[]).find(x=>x.id===p.fromVendorId),to=(db.vendors||[]).find(x=>x.id===p.toVendorId);if(from&&to&&from.id!==to.id)from.accounts=(from.accounts||[]).filter(x=>x.name!==p.accountName);if(to){to.accounts=to.accounts||[];const acc=to.accounts.find(x=>x.name===p.accountName);if(acc)acc.role=p.role;else to.accounts.push({name:p.accountName,role:p.role,status:'启用'})}}if(action==='approve'&&req.payload?.delistModel){const dm=model(req.payload.delistModel);if(dm){dm.status='已下架';dm.updated=new Date().toISOString().slice(0,10);const svcs=(db.deployments||[]).filter(s=>s.model===dm.id&&['运行中','启动中'].includes(s.status));svcs.forEach(s=>{s.status='已暂停';s.updated=new Date().toISOString().slice(0,10)});dm.flow=dm.flow||[];dm.flow.push({step:'模型下架',actor:'授权管理员',time:new Date().toLocaleString('zh-CN',{hour12:false}),note:'审核通过：'+(req.payload.reason||'')+(svcs.length?'；关联部署服务已自动暂停':'')});if(svcs.length)addLog('模型下架并暂停关联服务',dm.name+' '+dm.version+'（'+svcs.length+' 个服务）');addLog('授权管理员审核通过并下架模型',dm.name+' '+dm.version)}}else if(action==='reject'&&req.payload?.delistModel){const dm=model(req.payload.delistModel);if(dm){dm.flow=dm.flow||[];dm.flow.push({step:'下架申请被驳回',actor:'授权管理员',time:new Date().toLocaleString('zh-CN',{hour12:false}),note:'驳回原因：'+(req.payload.reason||'')});addLog('驳回模型下架申请',dm.name+' '+dm.version)}}if(action==='approve'&&req.payload?.dataShares){for(const p of req.payload.dataShares){let t=(db.dataShares||[]).find(x=>x.from===p.from&&x.to===p.to&&x.scope===p.scope);if(t)t.enabled=p.enabled;else db.dataShares.push({...p})}}if(action==='approve'&&req.payload?.vendorRole){const p=req.payload.vendorRole,t=(db.vendorRoles||[]).find(x=>x.vendor===p.vendor&&x.role===p.role);if(t)t.menus=p.menus}if(action==='approve'&&req.payload?.accountRole){const p=req.payload.accountRole,v=(db.vendors||[]).find(x=>x.id===p.vendorId),a=v?.accounts?.find(x=>x.name===p.accountName);if(a)a.role=p.role}if(action==='approve'&&req.payload?.newAccount){const p=req.payload.newAccount,v=(db.vendors||[]).find(x=>x.id===p.vendorId);if(v){v.accounts=v.accounts||[];if(!v.accounts.some(x=>x.name===p.name))v.accounts.push({name:p.name,role:p.role,status:'启用'})}}if(action==='approve'&&req.payload?.platformAccount){const p=req.payload.platformAccount;db.platformAccounts=db.platformAccounts||[];if(!db.platformAccounts.some(x=>x.account===p.account))db.platformAccounts.push({role:p.role,name:p.name,account:p.account,status:'启用'})}addLog(action==='approve'?'复核管理角色变更申请':'驳回管理角色变更申请',req.id+' '+req.kind);saveDB();render();toast(req.status+'，已写入审计记录')});

document.addEventListener('click',e=>{const b=e.target.closest('[data-vendor]');if(!b)return;const action=b.dataset.vendor;if(action==='account-link'){openModal('添加关联账号',`<div class="banner">账号来源于公共与业务支撑平台。选择目标厂商后搜索账号并提交关联申请，授权管理员复核通过后生效。</div><div class="form-grid"><div class="field"><label>目标厂商</label><select class="select" id="linkTargetVendor">${(db.vendors||[]).map(v=>`<option value="${v.id}">${esc(v.name)}</option>`).join('')}</select></div><div class="field"><label>搜索账号</label><input class="input" id="idpSearch" placeholder="输入姓名 / 账号 / 邮箱"></div></div><div id="idpList">${idpTable()}</div>`);return}if(action==='link-idp'){const acc=(db.idpAccounts||[]).find(x=>x.account===b.dataset.account),vendorId=document.querySelector('#linkTargetVendor')?.value,target=(db.vendors||[]).find(x=>x.id===vendorId);if(!acc||!target){closeModal();return}if((target.accounts||[]).some(x=>x.name===acc.name)){toast('该账号已关联到目标厂商');return}db.adminRequests=db.adminRequests||[];db.adminRequests.unshift({id:'ADM-'+String(Date.now()).slice(-5),kind:'厂商人员关联绑定',summary:`${acc.name}（${acc.account}）关联至 ${target.name} / 厂商普通用户`,requester:'系统管理员',requestRole:'sys',approver:'security',status:'待复核',created:new Date().toLocaleString('zh-CN',{hour12:false}),payload:{accountBinding:{accountName:acc.name,fromVendorId:'',toVendorId:target.id,role:'厂商普通用户'}}});addLog('提交账号关联申请',acc.name+' → '+target.name);saveDB();closeModal();render();toast('已提交授权管理员复核，通过后生效');return}if(action==='toggle'){const v=db.vendors.find(x=>x.id===b.dataset.id);v.status=v.status==='启用'?'停用':'启用';addLog('变更厂商状态',v.name+' '+v.status);saveDB();render();toast('厂商状态已更新');return}if(action==='share-all'){document.querySelectorAll('[data-share-to]').forEach(x=>x.checked=!x.checked);return}if(action==='share-req-detail'){const r=(db.adminRequests||[]).find(x=>x.id===b.dataset.id);if(!r)return;const rows=(r.payload?.dataShares||[]).filter(x=>x.enabled).map(x=>tr([esc(x.from),esc(x.to),esc(x.scope),statusBadge('已开放')]));openModal('数据授权申请明细',`<div class="banner">申请编号 ${esc(r.id)} · ${esc(r.kind)} · ${statusBadge(r.status)}</div><div class="detail-grid"><div class="detail"><label>申请人</label><strong>${esc(r.requester||'—')}</strong></div><div class="detail"><label>申请时间</label><strong>${esc(r.created||'—')}</strong></div><div class="detail"><label>审批人</label><strong>${esc(r.reviewer||'—')}</strong></div><div class="detail"><label>审批时间</label><strong>${esc(r.reviewedAt||'—')}</strong></div></div><div class="callout">${esc(r.summary||'')}</div>${panel('本次申请授权范围',table(['数据所属厂商','可见厂商','数据范围','状态'],rows,'本次申请未包含授权范围变更。'))}<div class="toolbar-end"><button class="btn" data-action="close-modal">关闭</button></div>`);return}if(action==='save-shares'){
 const fromId=document.querySelector('#shareFrom')?.value,from=(db.vendors||[]).find(x=>x.id===fromId);
 const toIds=[...document.querySelectorAll('[data-share-to]')].filter(x=>x.checked).map(x=>x.value);
 const scopes=[...document.querySelectorAll('[data-scope]')].filter(x=>x.checked).map(x=>x.value);
 const safeFrom=from||(db.vendors||[])[0];const safeScopes=scopes.length?scopes:['模型共享','数据集共享'];
  if(!safeFrom)return;
 const proposed=(db.dataShares||[]).map(x=>({...x})),changes=[];
 (db.vendors||[]).forEach(to=>{
  if(to.id===safeFrom.id)return;
  safeScopes.forEach(scope=>{
   const want=toIds.includes(to.id);
   const item=proposed.find(x=>x.from===safeFrom.name&&x.to===to.name&&x.scope===scope);
   if(item){
    if(item.enabled!==want){item.enabled=want;changes.push(safeFrom.name+' → '+to.name+' '+scope+'：'+(want?'开放':'关闭'))}
   }else if(want){
    proposed.push({from:safeFrom.name,to:to.name,scope,enabled:true});
    changes.push(safeFrom.name+' → '+to.name+' '+scope+'：开放')
   }
  })
 });
 if(!changes.length){toast('数据可见范围没有变化');return}
 db.adminRequests=db.adminRequests||[];
 db.adminRequests.unshift({id:'ADM-'+String(Date.now()).slice(-5),kind:'跨厂商数据授权',summary:changes.join('；'),requester:'系统管理员',requestRole:'sys',approver:'security',status:'待复核',created:new Date().toLocaleString('zh-CN',{hour12:false}),payload:{dataShares:proposed}});
 addLog('提交跨厂商数据授权复核',from.name);saveDB();window.shareTab='records';render();toast('已提交授权管理员复核，可在“申请与审批记录”查看进度');return}if(action==='role'||action==='edit'){const idx=Number(b.dataset.index||0),r=db.vendorRoles?.[idx],current=new Set(r?.menus||[]);openModal('配置厂商角色与菜单权限',`<div class="banner">配置 ${esc(r?.vendor||'')} / ${esc(r?.role||'')} 的菜单入口；数据跨单位可见仍需另行配置共享规则。</div><div class="checks">${[['models','模型目录'],['datasets','数据集管理'],['tasks','调优任务'],['deployments','部署服务'],['assets','模型资源管理']].map(x=>`<label><input type="checkbox" name="vendorMenu" value="${x[0]}" ${current.has(x[0])?'checked':''}> ${x[1]}</label>`).join('')}</div><div class="toolbar-end"><button class="btn primary" data-vendor="save-role" data-index="${idx}">保存授权</button></div>`);return}if(action==='save-role'){const idx=Number(b.dataset.index||0),r=db.vendorRoles[idx]||db.vendorRoles[0];if(!r){closeModal();return}const menus=[...document.querySelectorAll('[name=vendorMenu]:checked')].map(x=>x.value),same=menus.length===(r.menus||[]).length&&menus.every(x=>(r.menus||[]).includes(x));if(same){closeModal();toast('菜单权限没有变化');return}db.adminRequests=db.adminRequests||[];db.adminRequests.unshift({id:'ADM-'+String(Date.now()).slice(-5),kind:'厂商角色菜单授权',summary:`${r.vendor} / ${r.role}：${menus.map(x=>labels[x]||x).join('、')||'无菜单'}`,requester:'系统管理员',requestRole:'sys',approver:'security',status:'待复核',created:new Date().toLocaleString('zh-CN',{hour12:false}),payload:{vendorRole:{vendor:r.vendor,role:r.role,menus}}});addLog('提交厂商菜单授权复核',`${r.vendor} / ${r.role}`);saveDB();closeModal();render();toast('已提交授权管理员复核，通过后生效');return}if(action==='add'){openModal('新增厂商',`<form id="vendorForm"><div class="field"><label>厂商名称</label><input class="input" name="name" required></div><div class="toolbar-end"><button class="btn primary" type="submit">创建厂商</button></div></form>`);return}});
document.addEventListener('submit',e=>{if(e.target.id==='vendorForm'){e.preventDefault();const name=new FormData(e.target).get('name');db.vendors.push({id:'V-'+String(Date.now()).slice(-4),name,status:'启用',users:0});db.vendorRoles=db.vendorRoles||[];if(!db.vendorRoles.some(x=>x.vendor===name&&x.role==='厂商普通用户'))db.vendorRoles.push({vendor:name,role:'厂商普通用户',menus:['models','datasets','tasks','deployments','apps','stats','assets']});addLog('新增厂商单位',name);saveDB();closeModal();render();toast('厂商单位已创建')}});
document.addEventListener('change',e=>{if(e.target.id==='shareFrom'){const list=document.querySelector('#shareTargets');if(list)list.innerHTML=shareTargetOptions(e.target.value)}});
document.addEventListener('input',e=>{if(e.target.id==='idpSearch'){const list=document.querySelector('#idpList');if(list)list.innerHTML=idpTable(e.target.value)}});
document.addEventListener('input',e=>{if(e.target.id==='rgPoolSearch'){window.rgPoolKw=e.target.value;render();const box=document.querySelector('#rgPoolSearch');if(box){box.focus();box.setSelectionRange&&box.setSelectionRange(box.value.length,box.value.length)}return}
  if(e.target.id==='rgSearch'){window.rgQuery=e.target.value;render();const box=document.querySelector('#rgSearch');if(box){box.focus();box.setSelectionRange&&box.setSelectionRange(box.value.length,box.value.length)}return}
  if(e.target.id==='rpSearch'){window.rpQuery=e.target.value;render();const box=document.querySelector('#rpSearch');if(box){box.focus();box.setSelectionRange&&box.setSelectionRange(box.value.length,box.value.length)}return}
  if(e.target.id==='alertRuleQ'){window.alertRuleQ=e.target.value;render();const box=document.querySelector('#alertRuleQ');if(box){box.focus();box.setSelectionRange&&box.setSelectionRange(box.value.length,box.value.length)}return}
  if(e.target.id==='notifyQ'){window.notifyQ=e.target.value;render();const box=document.querySelector('#notifyQ');if(box){box.focus();box.setSelectionRange&&box.setSelectionRange(box.value.length,box.value.length)}return}
  if(e.target.id==='rgNodeSearch'){window.rgNodeKeyword=e.target.value;render();const box=document.querySelector('#rgNodeSearch');if(box){box.focus();box.setSelectionRange?.(box.value.length,box.value.length)}}});
document.addEventListener('change',e=>{if(e.target.matches('[data-share]')){e.target.parentElement.lastChild.textContent=e.target.checked?' 已开放':' 未开放'}});

// Expand the share permission selector to every vendor and both data domains, then support bulk select.
document.addEventListener('click',e=>{const b=e.target.closest('[data-vendor],[data-security],[data-action="delist-model"],[data-action="confirm-delist"],[data-action="withdraw-delist"],[data-action="confirm-withdraw-delist"]');if(!b)return;if(b.dataset.action==='delist-model'){const m=model(b.dataset.id);if(!m||role!=='sys')return;if(m.status!=='已上架'){toast('仅已上架模型可申请下架');return}if(modelDelistPending(m.id)){toast('该模型已有待审核的下架申请');return}const running=db.deployments.filter(s=>s.model===m.id&&s.status==='运行中');openModal('下架模型',`<p>申请下架“${esc(m.name)} ${esc(m.version)}”。下架后模型不再出现在目录中，也不能创建新部署。</p><div class="banner warning">提交后需授权管理员审核通过，模型才会真正下架；审核期间列表显示「下架审核中」，模型保持已上架，可在审核前撤销下架申请。</div>${running.length?`<div class="banner warning">当前有 ${running.length} 个运行中服务；授权管理员审核通过后，模型下架且关联部署服务将自动暂停，已接入应用将无法继续调用。</div>`:''}<label class="field" style="margin-top:12px"><span>下架原因 <em>*</em></span><textarea id="delistReason" class="textarea" placeholder="请填写下架原因，用于审计留痕"></textarea></label><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn danger" data-action="confirm-delist" data-id="${m.id}">提交下架申请</button></div>`);return}if(b.dataset.action==='confirm-delist'){const m=model(b.dataset.id),reason=String(document.querySelector('#delistReason')?.value||'').trim();if(!m||role!=='sys')return;if(m.status!=='已上架'){toast('仅已上架模型可申请下架');return}if(modelDelistPending(m.id)){toast('该模型已有待审核的下架申请');return}if(!reason){toast('请填写下架原因');return}db.adminRequests=db.adminRequests||[];db.adminRequests.unshift({id:'ADM-'+String(Date.now()).slice(-5),kind:'模型下架',summary:`${m.name} ${m.version}（${m.owner}）申请下架`,requester:roles[role],requestRole:role,approver:'security',status:'待复核',created:new Date().toLocaleString('zh-CN',{hour12:false}),payload:{delistModel:m.id,reason}});m.flow=m.flow||[];m.flow.push({step:'提交模型下架申请',actor:'系统管理员',time:new Date().toLocaleString('zh-CN',{hour12:false}),note:'待授权管理员审核：'+reason});addLog('提交模型下架申请',`${m.name} ${m.version}：${reason}`);saveDB();closeModal();render();toast('下架申请已提交，需授权管理员审核通过后生效');return}if(b.dataset.action==='withdraw-delist'){const m=model(b.dataset.id);if(!m||role!=='sys')return;const req=modelDelistPendingReq(m.id);if(!req){toast('当前没有可撤销的下架申请');return}openModal('撤销下架申请',`<p>确认撤销“${esc(m.name)} ${esc(m.version)}”的下架申请吗？撤销后模型恢复为正常已上架状态，无需授权管理员审核。</p><div class="callout">提交的下架原因：${esc(req.payload?.reason||'—')}</div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button class="btn primary" data-action="confirm-withdraw-delist" data-id="${m.id}">确认撤销下架</button></div>`);return}if(b.dataset.action==='confirm-withdraw-delist'){const m=model(b.dataset.id);if(!m||role!=='sys')return;const reqs=(db.adminRequests||[]).filter(r=>r.kind==='模型下架'&&r.status==='待复核'&&r.payload&&r.payload.delistModel===m.id);if(!reqs.length){toast('当前没有可撤销的下架申请');return}const now=new Date().toLocaleString('zh-CN',{hour12:false});reqs.forEach(r=>{r.status='已撤回';r.reviewer='系统管理员';r.reviewedAt=now});m.flow=m.flow||[];m.flow.push({step:'撤销下架申请',actor:'系统管理员',time:now,note:'授权管理员审核前撤销，模型保持已上架'});addLog('撤销模型下架申请',`${m.name} ${m.version}`);saveDB();closeModal();render();toast('下架申请已撤销，模型保持已上架');return}if(b.dataset.security==='save-policy'){db.securityPolicies=[...document.querySelectorAll('[data-policy]')].map(x=>({name:x.closest('tr').children[0].textContent,desc:x.closest('tr').children[1].textContent,on:x.checked}));addLog('更新安全访问策略','授权管理员');saveDB();render();toast('安全策略已保存并记录');return}if(b.dataset.security==='review'){addLog('启动权限复核','授权管理员');saveDB();openModal('权限复核清单',`<div class="callout">请核对：厂商账号仍在职；菜单授权符合最小权限；跨厂商的模型目录和部署服务共享仍有业务依据；管理角色互斥。</div><div class="toolbar-end"><button class="btn primary" data-action="close-modal">确认复核并留痕</button></div>`);return}if(b.dataset.vendor==='account-toggle'){const v=db.vendors.find(x=>x.id===b.dataset.vendorId),a=v.accounts[Number(b.dataset.accountIndex)];a.status=a.status==='启用'?'停用':'启用';addLog('变更厂商账号状态',v.name+' / '+a.name+' / '+a.status);saveDB();render();toast('账号状态已更新');return}if(b.dataset.vendor==='account-role'){const v=db.vendors.find(x=>x.id===b.dataset.vendorId),a=v?.accounts?.[Number(b.dataset.accountIndex)];if(!v||!a)return;openModal('变更厂商人员关联绑定',`<div class="banner">账号来源于公共与业务支撑平台；变更所属厂商属于高权限操作，提交后由授权管理员复核生效。</div><div class="form-grid"><div class="field"><label>账号</label><input class="input" value="${esc(a.name)}" readonly></div><div class="field"><label>所属厂商</label><select class="select" id="newVendorUnit">${(db.vendors||[]).map(x=>`<option value="${x.id}" ${x.id===v.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div></div><div class="toolbar-end"><button class="btn primary" data-vendor="save-account-role" data-vendor-id="${v.id}" data-account-index="${b.dataset.accountIndex}">提交审批</button></div>`);return}if(b.matches('[data-share-all]')){document.querySelectorAll('[data-share]').forEach(x=>x.checked=b.checked);return}if(b.dataset.security==='review')return;if(b.dataset.vendor==='save-account-role'){const v=db.vendors.find(x=>x.id===b.dataset.vendorId),a=v?.accounts?.[Number(b.dataset.accountIndex)],newRole='厂商普通用户',targetId=document.querySelector('#newVendorUnit').value,target=(db.vendors||[]).find(x=>x.id===targetId);if(!a||!target){closeModal();return}if(targetId===v.id){closeModal();toast('厂商与人员关联没有变化');return}db.adminRequests=db.adminRequests||[];db.adminRequests.unshift({id:'ADM-'+String(Date.now()).slice(-5),kind:'厂商人员关联绑定',summary:a.name+'：'+v.name+' → '+target.name,requester:'系统管理员',requestRole:'sys',approver:'security',status:'待复核',created:new Date().toLocaleString('zh-CN',{hour12:false}),payload:{accountBinding:{accountName:a.name,fromVendorId:v.id,toVendorId:targetId,role:newRole}}});addLog('提交厂商人员关联绑定复核',a.name+' / '+target.name);saveDB();closeModal();render();toast('已提交授权管理员复核，通过后生效');return}});
document.addEventListener('change',e=>{if(e.target.matches('[data-share-all]'))document.querySelectorAll('[data-share]').forEach(x=>x.checked=e.target.checked)});

// Audit each interactive operation. Specific business handlers write detailed entries;
// this fallback records navigation, previews, searches, role switches, and other UI actions.



document.addEventListener('click',e=>{if(e.target.classList?.contains('modal-backdrop'))closeModal()});

['dragover','dragleave','drop'].forEach(t=>document.addEventListener(t,e=>{const z=e.target.closest&&e.target.closest('#assetDropZone');if(!z)return;e.preventDefault();if(t==='dragover'){z.classList.add('is-over');return}z.classList.remove('is-over');if(t==='drop')addLocalFiles(e.dataTransfer?.files||[])}));
document.addEventListener('click',e=>{const b=e.target.closest('[data-dataset]');if(!b)return;if(b.dataset.dataset==='preview'){const d=db.datasets.find(x=>x.id===b.dataset.id);openModal('数据集详情',`<div class="detail-grid"><div class="detail"><label>数据集</label><strong>${d.name}</strong></div><div class="detail"><label>用途</label><strong>${d.purpose}</strong></div><div class="detail"><label>样本数</label><strong>${d.count}</strong></div><div class="detail"><label>版本</label><strong>${d.version}</strong></div><div class="detail"><label>厂商</label><strong>${d.owner}</strong></div></div>`);return}if(b.dataset.dataset==='add'){openModal('新增数据集',`<form id="datasetForm"><div class="form-grid"><div class="field"><label>数据集名称 *</label><input class="input" name="name" required></div><div class="field"><label>用途</label><select class="select" name="purpose"><option>微调</option><option>评估</option><option>微调与评估</option></select></div><div class="field"><label>样本条数</label><input class="input" name="count" type="number" min="1" value="100"></div><div class="field"><label>数据文件</label><input class="input" name="file" type="file"></div></div><div class="banner">数据集上传至平台统一存储，仅所属厂商可用于调优任务。</div><div class="toolbar-end"><button class="btn primary" type="submit">保存数据集</button></div></form>`);return}});
document.addEventListener('submit',e=>{if(e.target.id==='datasetForm'){e.preventDefault();const d=new FormData(e.target);db.datasets=db.datasets||[];const f=d.get('file');db.datasets.unshift({id:'DS-'+Date.now().toString().slice(-5),name:d.get('name'),purpose:d.get('purpose'),count:Number(d.get('count')||0),owner:db.unit,version:'v1.0',status:'可用',file:f?.name||'dataset.jsonl'});addLog('上传训练 / 评估数据集',d.get('name'));saveDB();closeModal();go('datasets');toast('数据集已保存，可在新任务中选择')}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-action="lineage"]');if(b)go('lineage/'+b.dataset.id)});

/* ===== 模型预览配置（预览前配置：预览类型 / 子类型 / 接口与样例 / 流式输出方式 / 调用服务地址 / AppCode / 思考过程 / modelName / 可调参数） ===== */
const EXP_TYPES=[
 {type:'文本模型',subs:['文本对话']},
 {type:'视觉模型',subs:['图生文','图生文-九天','文生图-九天','文生图-Stable Diffusion','图生视频']},
 {type:'语音模型',subs:['语言识别']}
];
const EXP_TEXT_PARAMS=[
 {name:'max_tokens',range:'[1,1024]',def:'256',step:'1',desc:'模型最大输出token数'},
 {name:'temperature',range:'[0.01,1.00]',def:'0.95',step:'0.01',desc:'控制生成的随机性，较高的值会产生更多样化的输出。建议根据应用场景调整 top_p 或 temperature 参数，但不要同时调整两个参数。'},
 {name:'top_p',range:'[0.01,1.00]',def:'0.01',step:'0.01',desc:'控制模型默认参数可能生成过程中考虑的词汇范围，使用累计概率选择候选词，直到累计概率超过给定的阈值。'},
 {name:'系统人设',type:'textarea',range:'—',def:'你是一个乐于解答各种问题的助手，你的任务是为用户提供专业、准确、有见地的建议。',step:'—',desc:'非必填。文本输入框，0-1000字符，用户可在此定义prompt。'}
];
const EXP_SUBTYPES={
 '文本对话':{api:'POST',stream:true,think:true,modelName:true,modelDefault:'model',params:EXP_TEXT_PARAMS,
  request:`{
  "model": "model",
  "messages": [
    {
      "role": "system",
      "content": "You are a student who is good at math."
    },
    {
      "role": "user",
      "content": "你是谁？"
    }
  ],
  "max_tokens": 256,
  "temperature": 1.5,
  "top_p": 0.95,
  "stream": true
}`,
  response:`{
  "id": "chatcmpl-9f2a1c",
  "object": "chat.completion",
  "created": 1748756400,
  "model": "model",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "你好，我是一个乐于解答各类问题的助手。"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 128,
    "completion_tokens": 32,
    "total_tokens": 160
  }
}`},
 '图生文':{api:'POST',stream:false,think:false,modelName:true,modelDefault:'jtvl',params:EXP_TEXT_PARAMS,
  request:`{
  "prompt": "请描述图片内容",
  "max_tokens": 128,
  "temperature": 0.7,
  "image_base64": "xxxxxx"
}`,
  response:`{
  "id": "chatcmpl-2b7e4d",
  "object": "chat.completion",
  "created": 1748756400,
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "图片中是一名站在海边的游客，背景是日落下的海面。"
      },
      "finish_reason": "stop"
    }
  ]
}`},
 '图生文-九天':{api:'POST',stream:false,think:false,modelName:true,modelDefault:'jtvl',params:EXP_TEXT_PARAMS,
  request:`{
  "model": "jtvl",
  "messages": [
    {
      "role": "user",
      "content": [
        {
          "type": "text",
          "text": "请描述图片内容"
        },
        {
          "type": "image_url",
          "image_url": {
            "url": "data:image/jpeg;base64,xxxxxx"
          }
        }
      ]
    }
  ]
}`,
  response:`{
  "id": "endpoint_common_1",
  "object": "chat.completion",
  "created": 1748756400,
  "model": "jtvl",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "这是一张关于WeLink外部会议的广告图片。图片中展示了多个设备上的视频会议界面，包括电脑、手机和平板电脑。"
      },
      "tool_calls": null,
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 1206,
    "completion_tokens": 90,
    "total_tokens": 1296
  },
  "prefill_time": 2182,
  "decode_time_arr": [191, 31, 35, 29, 29, 29, 30, 37, 33, 30, 30, 35, 29]
}`},
 '文生图-九天':{api:'POST',stream:false,think:false,modelName:true,modelDefault:'ti2i',params:[
  {name:'step',range:'[1,100]',def:'25',step:'1',desc:'前向推理迭代的步数，步数越大，生成图像质量越好，速度越慢。'}
 ],
  request:`{
  "prompt": "生成一张中秋节海报",
  "step": 25
}`,
  response:`{
  "created": 1748756400,
  "data": [
    {
      "b64_json": "iVBORw0KGgoAAAANSUhEUgAA...",
      "seed": 12345
    }
  ]
}`},
 '文生图-Stable Diffusion':{api:'POST',stream:false,think:false,modelName:true,modelDefault:'Kwai-Kolors/Kolors',params:[
  {name:'image_size',type:'select',options:['1024x1024','768x768','512x512'],range:'—',def:'1024x1024',step:'—',desc:'图片分辨率'},
  {name:'num_inference_steps',range:'[1,100]',def:'20',step:'1',desc:'迭代采样步数'},
  {name:'guidance_scale',range:'[1,20]',def:'7.5',step:'0.1',desc:'提示词相关度'}
 ],
  request:`{
  "model": "Kwai-Kolors/Kolors",
  "prompt": "an island near sea, with seagulls, moon shining over the sea, light house, boats int he background, fish flying over the sea",
  "num_inference_steps": "20",
  "image_size": "1024x1024",
  "batch_size": "1",
  "guidance_scale": 7.5
}`,
  response:`{
  "created": 1748756400,
  "data": [
    {
      "b64_json": "iVBORw0KGgoAAAANSUhEUgAA...",
      "size": "1024x1024"
    }
  ]
}`},
 '图生视频':{api:'POST',apiToggle:['POST','GET'],stream:false,think:false,modelName:false,params:[
  {name:'image_size',type:'select',options:['1280x704','1920x1080','1024x576'],range:'—',def:'1280x704',step:'—',desc:'生成视频的分辨率'},
  {name:'frame_num',type:'select',options:['5s','10s'],range:'—',def:'5s',step:'—',desc:'生成视频的帧数'}
 ],
  request:`{
  "prompt": "an island near sea, with seagulls, moon shining over the sea, light house, boats int he background, fish flying over the sea",
  "image_size": "1280x704",
  "frame_num": 241,
  "sample_steps": 50,
  "cfg_size": 1,
  "ulysses_size": 8,
  "base_seed": 0,
  "base64_image": "image_base64编码"
}`,
  getRequest:`curl --location 'https://api.modelverse.cn/v1/tasks/status?task_id=12345' \\
--header 'Authorization: Bearer your_api_key_here'`,
  response:`{
  "task_id": "12345",
  "status": "SUCCEEDED",
  "output": {
    "video_url": "https://api.modelverse.cn/v1/tasks/12345/result.mp4",
    "frame_num": 241
  }
}`},
 '语言识别':{api:'WebSocket',stream:false,think:false,modelName:false,params:[
  {name:'itn',type:'static',range:'—',def:'—',step:'—',desc:'将中文数字转为阿拉伯数字'},
  {name:'hotwords',type:'static',range:'—',def:'—',step:'—',desc:'热词，提高识别准确率'}
 ],
  request:`{
  "chunk_size": [5, 10, 5],
  "wav_name": "h5",
  "is_speaking": true,
  "chunk_interval": 10,
  "itn": false,
  "mode": "2pass",
  "hotwords": "{\\"九天研究院\\":20,\\"helloworld\\":40}"
}`,
  response:`{
  "text": "九天研究院测试语音识别。",
  "mode": "2pass",
  "is_final": true,
  "timestamp": "2025-06-01 12:00:00.000"
}`}
};
const expDrafts={};
function expSubsOf(type){return (EXP_TYPES.find(x=>x.type===type)||EXP_TYPES[0]).subs}
function expParamsFor(sub){return (EXP_SUBTYPES[sub]?.params||[]).map(p=>({on:true,...p}))}
function expStored(m){return (m&&m.config&&m.config.previewExp)||null}
function expConfigSaved(m){const s=expStored(m);return s&&s.enabled!==false?s:null}
function expDefaults(m,expType,subType){
 const type=expType||'文本模型',subs=expSubsOf(type),sub=(subType&&subs.includes(subType))?subType:subs[0];
 const info=EXP_SUBTYPES[sub]||{};
 return {enabled:true,expType:type,subType:sub,apiType:info.api==='WebSocket'?'WebSocket':'POST',streamMode:'叠加式',url:opPreviewUrl(m),appCode:'e9k2c8a1f3d7',thinkShow:true,thinkTag:'<think></think>',modelName:info.modelDefault||opTag(m).slice(0,20),params:expParamsFor(sub)};
}
function expDraftFor(m){
 if(expDrafts[m.id])return expDrafts[m.id];
 const saved=expStored(m);
 if(saved){
  const merged={...expDefaults(m,saved.expType,saved.subType),...saved};
  merged.params=expParamsFor(merged.subType).map(p=>{const s=(saved.params||[]).find(x=>x.name===p.name);return s?{...p,...s}:p});
  expDrafts[m.id]=merged;
 }else expDrafts[m.id]=expDefaults(m);
 return expDrafts[m.id];
}
function expResetForSub(m,type,sub){
 const st=expDraftFor(m),info=EXP_SUBTYPES[sub]||{};
 st.expType=type;st.subType=sub;st.apiType=info.api==='WebSocket'?'WebSocket':'POST';
 st.params=expParamsFor(sub);
 if(info.modelName)st.modelName=info.modelDefault||opTag(m).slice(0,20);
 return st;
}
function expFormHtml(m,editable,opts){
 opts=opts||{};
 const st=expDraftFor(m),info=EXP_SUBTYPES[st.subType]||{},subs=expSubsOf(st.expType);
 const sampleTab=window.expSampleTab||'请求消息体',collapsed=!!window.expCollapsed;
 const sampleText=sampleTab==='响应样例'?(info.response||''):((st.apiType==='GET'&&info.getRequest)?info.getRequest:(info.request||''));
 const radio=(name,val,cur,label,cls)=>`<label class="mx-radio ${cls||''}"><input type="radio" name="${name}" value="${esc(val)}" ${cur===val?'checked':''} ${editable?'':'disabled'}><span>${esc(label)}</span></label>`;
 const typeRow=`<div class="mx-row"><div class="mx-lab"><em>*</em>预览类型</div><div class="mx-ctl"><div class="mx-radios">${EXP_TYPES.map(x=>radio('expType',x.type,st.expType,x.type)).join('')}</div></div></div>`;
 const subRow=`<div class="mx-row"><div class="mx-lab"><em>*</em>子类型</div><div class="mx-ctl"><div class="mx-radios">${subs.map(x=>radio('expSubType',x,st.subType,x)).join('')}</div></div></div>`;
 const apiHead=info.apiToggle?`<span class="mx-api-label">接口类型</span>${info.apiToggle.map(x=>`<label class="mx-radio sm"><input type="radio" name="expApi" value="${x}" ${st.apiType===x?'checked':''}><span>${x}</span></label>`).join('')}`:`<span class="mx-api-label">接口类型</span><b>${esc(info.api||'POST')}</b>`;
 const apiBox=`<div class="mx-row"><div class="mx-lab"></div><div class="mx-ctl"><div class="mx-api"><div class="mx-api-head">${apiHead}<button type="button" class="mx-collapse" data-exp-collapse>${collapsed?'展开':'收起'} ${collapsed?'⌄':'⌃'}</button></div>${collapsed?'':`<div class="mx-api-tabs"><button type="button" class="mx-api-tab ${sampleTab==='请求消息体'?'on':''}" data-exp-sample="请求消息体">请求消息体</button><button type="button" class="mx-api-tab ${sampleTab==='响应样例'?'on':''}" data-exp-sample="响应样例">响应样例</button></div><pre class="mx-code">${esc(sampleText)}</pre>`}</div></div></div>`;
 const streamRow=info.stream?`<div class="mx-row"><div class="mx-lab"><em>*</em>流式输出方式</div><div class="mx-ctl"><div class="mx-radios">${radio('expStream','叠加式',st.streamMode,'叠加式')}${radio('expStream','增量式',st.streamMode,'增量式')}</div><div class="mx-hint">${st.streamMode==='增量式'?'该模型流式输出的各条信息不包含上条信息的内容，如：第一条：“你好，” 第二条：“有什么” 第三条：“可以帮助你的吗”':'该模型流式输出的各条信息均包含上条信息的内容，如：第一条：“你好” 第二条：“你好，有什么” 第三条：“你好，有什么可以帮助你的吗”'}</div></div></div>`:'';
 const urlRow=`<div class="mx-row"><div class="mx-lab"><em>*</em>调用服务地址</div><div class="mx-ctl"><input class="input mx-long" data-exp-field="url" value="${esc(st.url||'')}" placeholder="请输入已部署成功的在线服务调用地址" ${editable?'':'disabled'}></div></div>`;
 const codeRow=`<div class="mx-row"><div class="mx-lab"><em>*</em>AppCode</div><div class="mx-ctl"><textarea class="textarea mx-long" data-exp-field="appCode" placeholder="请输入已关联对应服务的应用密钥" ${editable?'':'disabled'}>${esc(st.appCode||'')}</textarea></div></div>`;
 const thinkRow=info.think?`<div class="mx-row"><div class="mx-lab">思考过程展示</div><div class="mx-ctl"><label class="switch-pill"><input type="checkbox" data-exp-field="thinkShow" ${st.thinkShow?'checked':''} ${editable?'':'disabled'}><i></i><em>${st.thinkShow?'开':'关'}</em></label></div></div>`:'';
 const thinkTagRow=(info.think&&st.thinkShow)?`<div class="mx-row"><div class="mx-lab">思考过程标识</div><div class="mx-ctl"><div class="mx-radios"><label class="mx-radio"><input type="radio" name="expThinkTag" value="<think></think>" ${st.thinkTag==='<think></think>'?'checked':''} ${editable?'':'disabled'}><span>标签${esc('<think></think>')}</span></label><label class="mx-radio"><input type="radio" name="expThinkTag" value="</think>" ${st.thinkTag==='</think>'?'checked':''} ${editable?'':'disabled'}><span>标签${esc('</think>')}</span></label></div><div class="mx-hint">思考过程以&lt;think&gt;标签开头，&lt;/think&gt;标签结尾</div></div></div>`:'';
 const modelNameRow=info.modelName?`<div class="mx-row"><div class="mx-lab"><em>*</em>modelName</div><div class="mx-ctl"><input class="input mx-long" data-exp-field="modelName" value="${esc(st.modelName||'')}" ${editable?'':'disabled'}><div class="mx-hint">请填写推理服务配置文件（如mindie_config）中的模型名称（modelName参数值），将覆盖请求体中的“model”字段值</div></div></div>`:'';
 const paramRow=(p,i)=>{
  const dis=p.on?'':'disabled';
  const rangeCell=(p.type==='static'||p.type==='textarea')?'<span class="mx-dash">—</span>':`<input class="input mx-pin" data-exp-param="${i}" data-k="range" value="${esc(p.range||'')}" ${dis}>`;
  let defCell='<span class="mx-dash">—</span>';
  if(p.type==='textarea')defCell=`<textarea class="textarea mx-pdef" data-exp-param="${i}" data-k="def" ${dis}>${esc(p.def||'')}</textarea>`;
  else if(p.type==='select')defCell=`<select class="select mx-pin" data-exp-param="${i}" data-k="def" ${dis}>${(p.options||[]).map(o=>`<option ${String(p.def)===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`;
  else if(p.type!=='static')defCell=`<input class="input mx-pin" data-exp-param="${i}" data-k="def" value="${esc(p.def||'')}" ${dis}>`;
  return `<tr><td><div class="mx-pname"><span>${esc(p.name)}</span><label class="switch-pill mx-pswitch"><input type="checkbox" data-exp-param-on="${i}" ${p.on?'checked':''} ${editable?'':'disabled'}><i></i><em>${p.on?'开':'关'}</em></label></div></td><td>${rangeCell}</td><td>${defCell}</td><td><span class="mx-dash">${esc(p.step||'—')}</span></td><td class="mx-pdesc">${esc(p.desc||'')}</td></tr>`;
 };
 const headHtml=opts.noHead?'':`<div class="mx-card-head"><b>模型预览</b><label class="switch-pill"><input type="checkbox" data-exp-field="enabled" ${st.enabled?'checked':''} ${editable?'':'disabled'}><i></i><em>${st.enabled?'开启':'关闭'}</em></label></div>`;
 const footHtml=opts.noFoot?'':`<div class="mx-foot"><span class="mx-foot-hint"><i></i>请确认以上信息填写无误后确定</span><div class="mx-foot-btns"><button type="button" class="btn" data-exp-cancel="${m.id}">取消</button>${editable?`<button type="button" class="btn primary" data-exp-submit="${m.id}">确定</button>`:'<span class="readonly">只读：仅模型所属厂商可修改</span>'}</div></div>`;
 const inner=`<div class="mx-form"><section class="mx-section"><div class="op-section-head"><h3>基础配置</h3></div>${typeRow}${subRow}${apiBox}${streamRow}${urlRow}${codeRow}${thinkRow}${thinkTagRow}${modelNameRow}</section><section class="mx-section"><div class="op-section-head"><h3>可调参数</h3></div><div class="mx-params-wrap"><table class="mx-params"><thead><tr><th>参数名称</th><th>取值范围</th><th>默认值</th><th>取值最小间隔</th><th>参数释义</th></tr></thead><tbody>${st.params.map(paramRow).join('')}</tbody></table></div></section></div>`;
 const offHint=`<div class="mx-off-hint">模型预览已关闭，本次不配置、不支持预览；${opts.embedded?'后续可在部署服务列表「预览配置」中开启。':'可随时开启开关后重新保存。'}</div>`;
 const bodyHtml=st.enabled?inner:offHint;
 return `<div class="${opts.embedded?'mx-card mx-embed':'panel mx-card'}">${headHtml}${bodyHtml}${footHtml}</div>`;
}
function expConfigPage(id){
 const m=model(id);
 if(!m)return `${head('模型不存在','模型可能已删除。')}${btn('返回模型上架管理','route-models','soft')}`;
 if(!canViewModel(m))return `${head('无权配置','该模型未上架或未授权给本厂商查看。')}${btn('返回模型上架管理','route-models','soft')}`;
 return `${head('模型预览',`${m.name} ${m.version} · ${m.owner}`)}${expFormHtml(m,role==='vendor'&&m.owner===db.unit)}`;
}
function expCtxModel(){if(currentRoute.page==='deploy-new'){const id=document.querySelector('#deployModelSelect')?.value||document.querySelector('#deployModelId')?.value;return model(id)||deployModelList()[0]}return model(currentRoute.id)}

function expSubmit(id){
 const m=model(id);if(!m)return;
 if(role!=='vendor'||m.owner!==db.unit){toast('仅模型所属厂商可配置模型预览');return}
 const st=expDraftFor(m),info=EXP_SUBTYPES[st.subType]||{};
 if(!st.enabled){const off=JSON.parse(JSON.stringify(st));off.submittedAt=new Date().toLocaleString('zh-CN',{hour12:false});m.config=m.config||{};m.config.previewExp=off;addLog('关闭模型预览',m.name+' '+m.version);saveDB();toast('模型预览已关闭，当前不支持预览');go('models');return}
 const fail=(field,msg)=>{toast(msg);const el=document.querySelector(`[data-exp-field="${field}"]`);if(el){el.classList.add('invalid-field');el.focus()}return true};
 if(!(st.url||'').trim()){fail('url','请输入调用服务地址');return}
 if(!(st.appCode||'').trim()){fail('appCode','请输入 AppCode');return}
 if(info.modelName&&!(st.modelName||'').trim()){fail('modelName','请输入 modelName');return}
 const payload=JSON.parse(JSON.stringify(st));payload.submittedAt=new Date().toLocaleString('zh-CN',{hour12:false});
 m.config=m.config||{};m.config.previewExp=payload;
 addLog('保存模型预览配置',m.name+' '+m.version+' · '+st.expType+' / '+st.subType);
 saveDB();toast('模型预览配置已保存，可开始模型预览');go('experience/'+id);
}
document.addEventListener('change',e=>{
 const t=e.target,m=expCtxModel();
 if(t.id==='deployExpToggle'){if(!m)return;expDraftFor(m).enabled=t.checked;const em=document.querySelector('#deployExpToggleText');if(em)em.textContent=t.checked?'开启':'关闭';const mount=document.querySelector('#deployExpMount');if(mount){mount.innerHTML=expFormHtml(m,role==='vendor',{embedded:true,noHead:true,noFoot:true});if(typeof decorateHelp==='function')decorateHelp(mount)}return}
 if(t.matches('input[name="expType"]')){if(!m)return;const type=t.value,sub=expSubsOf(type)[0];expResetForSub(m,type,sub);window.expSampleTab='请求消息体';render();return}
 if(t.matches('input[name="expSubType"]')){if(!m)return;const st=expDraftFor(m);expResetForSub(m,st.expType,t.value);window.expSampleTab='请求消息体';render();return}
 if(t.matches('input[name="expStream"]')){if(!m)return;expDraftFor(m).streamMode=t.value;render();return}
 if(t.matches('input[name="expThinkTag"]')){if(!m)return;expDraftFor(m).thinkTag=t.value;return}
 if(t.matches('input[name="expApi"]')){if(!m)return;expDraftFor(m).apiType=t.value;render();return}
 if(t.matches('[data-exp-field]')){if(!m)return;const st=expDraftFor(m);st[t.dataset.expField]=t.type==='checkbox'?t.checked:t.value;if(t.type==='checkbox')render();return}
 if(t.matches('[data-exp-param-on]')){if(!m)return;const st=expDraftFor(m),i=+t.dataset.expParamOn;if(st.params[i]){st.params[i].on=t.checked;render()}return}
 if(t.matches('[data-exp-param]')){if(!m)return;const st=expDraftFor(m),i=+t.dataset.expParam;if(st.params[i])st.params[i][t.dataset.k]=t.value;return}
});
document.addEventListener('input',e=>{
 const t=e.target,m=expCtxModel();if(!m)return;
 if(t.matches('[data-exp-field]')&&t.type!=='checkbox'){expDraftFor(m)[t.dataset.expField]=t.value;t.classList.remove('invalid-field');return}
 if(t.matches('[data-exp-param]')){const st=expDraftFor(m),i=+t.dataset.expParam;if(st.params[i])st.params[i][t.dataset.k]=t.value;return}
});
document.addEventListener('click',e=>{
 const tab=e.target.closest('[data-exp-sample]');if(tab){window.expSampleTab=tab.dataset.expSample;render();return}
 const col=e.target.closest('[data-exp-collapse]');if(col){window.expCollapsed=!window.expCollapsed;render();return}
 const cancel=e.target.closest('[data-exp-cancel]');if(cancel){go(window.expFrom==='deployments'?'deployments':'models');return}
 const prev=e.target.closest('[data-exp-prev]');if(prev){go('model/'+prev.dataset.expPrev);return}
 const submit=e.target.closest('[data-exp-submit]');if(submit){expSubmit(submit.dataset.expSubmit);return}
});
function experiencePage(id){const m=model(id);if(!m)return head('模型不存在','');const shared=m.owner!==db.unit;if(!canViewModel(m))return `${head('无权预览','该模型未上架或未授权给本厂商查看。')}${btn('返回模型上架管理','route-models','soft')}`;if(!modelCanPreview(m))return `${head('暂不可预览','模型需经系统管理员审核、授权管理员审批并由厂商完成部署后，才开放预览。')}${btn('返回模型上架管理','route-models','soft')}`;if(!expConfigSaved(m))return `${head('模型预览','预览前需先完成模型预览配置。')}${btn('配置模型预览','preview-model','primary',`data-id="${id}"`)}`;const chat=(db.experiences||{})[id]||[];return `${head('模型问答预览',`${m.name} ${m.version} · ${m.owner}${shared?' · 已授权共享':''}`,(window.expFrom==='deployments'?btn('返回部署服务列表','route-deployments','soft'):btn('返回模型上架管理','route-models','soft')))}<div class="chat-layout"><aside class="chat-model"><div class="chat-avatar">AI</div><h2>${m.name}</h2><p>${m.type} · ${m.version}</p><div class="callout">${esc(m.desc||'模型预览')}</div><span class="badge info">${shared?'只读共享预览':'所属厂商模型'}</span><hr><small>跨厂商共享模型仅能问答预览，不能修改、部署或下载源文件。</small></aside><section class="chat-main"><div class="chat-title"><div><strong>在线问答</strong><small>输入问题，预览模型回复效果</small></div><button class="btn small" data-experience="clear" data-id="${id}">清空对话</button></div><div class="chat-messages">${chat.length?chat.map(x=>`<div class="message ${x.role}"><b>${x.role==='user'?'我':'模型'}</b><p>${esc(x.text)}</p></div>`).join(''):'<div class="chat-welcome"><div class="chat-avatar">AI</div><h3>开始预览模型</h3><p>可输入业务问题并查看模拟回复</p></div>'}</div><form id="chatForm" data-model="${id}" class="chat-composer"><textarea name="message" required placeholder="输入问题，点击发送"></textarea><div><span>演示回答为模拟内容，不连接真实推理服务</span><button class="btn primary" type="submit">发送</button></div></form></section></div>`}
document.addEventListener('submit',e=>{if(e.target.id!=='chatForm')return;e.preventDefault();const id=e.target.dataset.model,text=e.target.elements.message.value.trim();if(!text)return;db.experiences=db.experiences||{};db.experiences[id]=db.experiences[id]||[];db.experiences[id].push({role:'user',text},{role:'assistant',text:`关于“${text}”，我是${model(id).name}。我可以根据模型能力帮助分析和整理内容。此处为原型模拟回复。`});addLog('模型问答预览',model(id).name+' '+text.slice(0,50));saveDB();render()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-experience]');if(!b)return;if(b.dataset.experience==='clear'){db.experiences=db.experiences||{};db.experiences[b.dataset.id]=[];addLog('清空预览会话',model(b.dataset.id)?.name);saveDB();render()}});

document.addEventListener('click',e=>{const tab=e.target.closest('[data-service-tab]');if(tab){window.serviceDetailTab=tab.dataset.serviceTab;render();return}const op=e.target.closest('[data-service-action]');if(!op)return;const s=service(currentRoute.id);if(op.dataset.serviceAction==='view-call-info'){toast('调用地址：'+(s?.endpoint||'—'));return}if(op.dataset.serviceAction==='refresh-metrics'){addLog('刷新服务指标',s?.name||'');saveDB();toast('服务指标已刷新');return}if(op.dataset.serviceAction==='refresh-logs'){addLog('查询服务日志',s?.name||'');saveDB();toast('服务日志已刷新');return}if(op.dataset.serviceAction==='instance-logs'){window.serviceDetailTab='logs';render();return}if(op.dataset.serviceAction==='instance-events'){window.serviceDetailTab='ops';render();return}if(op.dataset.serviceAction==='send-debug'){const node=document.querySelector('#debugResult');node.innerHTML='<div class="callout" style="margin-top:12px"><strong>200 OK · 模拟响应</strong><pre>{"choices":[{"message":{"role":"assistant","content":"你好，我可以帮助你处理问答、总结和文本分析。"}}]}</pre></div>';addLog('服务在线调试',s?.name||'');saveDB();return}if(['restart','scale','switch','save-version'].includes(op.dataset.serviceAction)&&!(role==='vendor'&&s?.owner===db.unit)){toast('共享服务仅允许查看、监控和关联，不能执行运维操作');return}if(op.dataset.serviceAction==='change-rg'){if(!(role==='vendor'&&s?.owner===db.unit)){toast('共享服务只允许查看和关联，不能执行运维操作');return}if(s.status!=='已暂停'){toast('请先暂停服务，再修改资源组');return}const cur=s.rg||'';openModal('修改服务资源组',`<div class="callout">服务：${esc(s.name)}<br>当前资源组：${esc(rgById(cur)?.name||'—')}</div><div class="field" style="margin-top:12px"><label>选择新的资源组</label><select id="serviceRg" class="select">${dfRgList().map(g=>`<option value="${g.id}" ${g.id===cur?'selected':''}>${esc(g.name)} · ${esc(g.rgType||'')} · ${esc(g.gpuType||'')}</option>`).join('')}</select></div><div class="toolbar-end"><button class="btn primary" data-service-action="save-rg">确认修改</button></div>`);return}if(op.dataset.serviceAction==='save-rg'){const rid=document.querySelector('#serviceRg')?.value||'',rg=rgById(rid);if(!rg){toast('请选择资源组');return}const mm=model(s.model);if(rg.vendorName&&mm&&rg.vendorName!==mm.owner){toast('该资源组已关联专属厂商，不能用于当前服务模型');return}if(rg.modelId&&mm&&rg.modelId!==mm.id){toast('该资源组已绑定专属模型，不能用于当前服务');return}s.rg=rg.id;s.config=s.config||{};s.config.gpuType=rg.gpuType||s.config.gpuType;addLog('修改服务资源组',s.name+' → '+rg.name);saveDB();closeModal();render();toast('资源组已修改，可重新启动服务');return}if(op.dataset.serviceAction==='restart'){if(role==='vendor'&&s.owner!==db.unit){toast('共享服务只允许查看和关联，不能执行运维操作');return}addLog('重启服务实例',s.name);saveDB();toast('重启任务已创建（演示）');render();return}if(op.dataset.serviceAction==='scale'){openModal('调整服务实例数',`<div class="field"><label>实例数</label><input class="input" id="instanceScale" type="number" min="1" max="8" value="${s.instances}"></div><div class="toolbar-end"><button class="btn primary" data-service-action="save-scale">提交</button></div>`);return}if(op.dataset.serviceAction==='save-scale'){const count=Number(document.querySelector('#instanceScale').value);s.instances=count;addLog('调整服务实例数',s.name+' → '+count);saveDB();closeModal();render();toast('实例数已调整');return}if(op.dataset.serviceAction==='switch'){openModal('切换服务版本',`<div class="callout">服务：${s.name}<br>当前模型版本：${model(s.model)?.version}</div><div class="field" style="margin-top:12px"><label>选择已上架模型版本</label><select id="switchModel" class="select">${own(db.models).filter(m=>m.status==='已上架').map(m=>`<option value="${m.id}">${m.name} ${m.version}</option>`).join('')}</select></div><div class="toolbar-end"><button class="btn primary" data-service-action="save-version">切换版本</button></div>`);return}if(op.dataset.serviceAction==='save-version'){s.model=document.querySelector('#switchModel').value;addLog('切换服务模型版本',s.name+' → '+model(s.model)?.version);saveDB();closeModal();render();toast('服务模型版本已切换');return}if(op.dataset.serviceAction==='edit-infer-name'){if(!['sys','security'].includes(role)){toast('仅系统管理员与授权管理员可修改推理服务名称');return}openInferNameModal(s);return}if(op.dataset.serviceAction==='edit'){if(!(role==='vendor'&&s?.owner===db.unit)){toast('共享服务仅允许查看和关联');return}const c=s.config||{};openModal('编辑服务',`<form id="serviceEditForm" data-id="${s.id}"><label class="field"><span>推理服务名称</span><input class="input" name="name" readonly value="${esc(s.name)}"><small class="field-help">推理服务名称由「系统部署流水号 + 申请名称 + 应用系统名称 + 自定义」组成，如需调整请联系管理员在服务详情中修改。</small></label><label class="field" style="margin-top:12px"><span>请求限流</span><select class="select" name="rateLimit"><option ${c.rateLimit==='不限流'?'selected':''}>不限流</option><option ${c.rateLimit==='单实例 QPS'?'selected':''}>单实例 QPS</option><option ${c.rateLimit==='单副本并发'?'selected':''}>单副本并发</option></select></label><label class="field" style="margin-top:12px"><span>业务类型</span><input class="input" name="businessType" value="${esc(c.businessType||'其他/其他')}"></label><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">保存</button></div></form>`);return}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-action="lineage"]');if(b)go('lineage/'+b.dataset.id)});

/* ===================== 资源组管理（系统管理员） ===================== */
function rgById(id){return (db.resourceGroups||[]).find(g=>g.id===id)}
function rgTypeTag(g){const pub=(g.rgType||'弹性扩展资源组')==='弹性扩展资源组';return `<span class="rg-type-tag ${pub?'is-public':'is-private'}">${pub?'公共':'专属'}</span>`}
function rgNodePool(){return (db.nodePool||[])}
function rgNextId(){const ids=(db.resourceGroups||[]).map(g=>Number(String(g.id).replace(/\D/g,''))||1000);return 'RG-'+(Math.max(1000,...ids)+1)}
function rgCollectStep(){
  const st=window.rgNewStep||1,d=window.rgNewData||{};
  const q=n=>document.querySelector(`[name="${n}"]`);
  if(st===1){
    d.name=demoText(q('rgName')?.value,'演示资源组');
    d.rgType=document.querySelector('[name="rgType"]:checked')?.value||'固定算力资源组';
    d.scenes=[...document.querySelectorAll('[name="rgScenes"]:checked')].map(x=>x.value);
    if(!d.scenes.length)d.scenes=['训练'];
    d.type=q('rgResType')?.value||'算力卡';
    d.gpuType=q('rgGpuType')?.value||'--';
    d.cluster=q('rgCluster')?.value||'线下机房';d.vendorName=d.rgType==='固定算力资源组'?(q('rgVendor')?.value||''):'';d.modelId=d.rgType==='固定算力资源组'?(q('rgModel')?.value||''):'';d.modelName=d.modelId?(model(d.modelId)?.name||''):'';
    d.desc=(q('rgDesc')?.value||'').trim();
  }else if(st===2){
    d.maxCard=demoNum(q('rgMaxCard')?.value,16,1,64);
    d.cpuPerCard=demoNum(q('rgCpuPerCard')?.value,10,1,256);
    d.memPerCard=demoNum(q('rgMemPerCard')?.value,60,1,2048);
    window.rgPickedNodes=[...document.querySelectorAll('[name="rgNodes"]:checked')].map(x=>x.value);
  }
  window.rgNewData=d;
}
function rgCreateFromWizard(){
  const d=window.rgNewData||{},picked=window.rgPickedNodes||[];
  const maxCard=d.maxCard||16,cpuPer=d.cpuPerCard||10,memPer=d.memPerCard||60,pool=rgNodePool();
  const id=rgNextId(),created=new Date().toLocaleString('zh-CN',{hour12:false});
  const nodes=picked.map(n=>{const src=pool.find(x=>x.name===n)||{};return {name:n,status:src.status==='维护中'?'维护中':'运行中',cardUsed:0,cardTotal:maxCard,cpuUsed:0,cpuTotal:Math.round(maxCard*cpuPer),memUsed:0,memTotal:Math.round(maxCard*memPer),sched:true}});
  const g={id,name:d.name||'演示资源组',rgType:d.rgType||'固定算力资源组',scenes:d.scenes&&d.scenes.length?d.scenes:['训练'],type:d.type||'算力卡',
    gpuType:d.type==='CPU'?'--':(d.gpuType||'--'),cluster:d.cluster||'线下机房',vendorName:d.vendorName||'',modelId:d.modelId||'',modelName:d.modelName||'',nodes:nodes.length,created,desc:d.desc||'',
    cardUsed:0,cardTotal:nodes.reduce((n,x)=>n+x.cardTotal,0),cpuUsed:0,cpuTotal:nodes.reduce((n,x)=>n+x.cpuTotal,0),
    memUsed:0,memTotal:nodes.reduce((n,x)=>n+x.memTotal,0),maxCardPerNode:maxCard,cpuPerCard:cpuPer,memPerCard:memPer,
    status:'启用',projects:[]};
  db.resourceGroups=db.resourceGroups||[];db.resourceGroups.push(g);
  db.resourceNodes=db.resourceNodes||{};db.resourceNodes[id]=nodes;
  db.nodePool=(db.nodePool||[]).filter(x=>!picked.includes(x.name));
  addLog('新建资源组',g.name);saveDB();
  window.rgNewStep=1;window.rgNewData=null;window.rgPickedNodes=[];window.rgPoolKw='';
  go('resource-group/'+id);toast('资源组已创建，可在详情中查看节点与资源概览');
}
function rgSceneTags(g){return (g.scenes||[]).map(x=>`<span class="rg-scene">${x}</span>`).join('')}
function rgNodes(id){return (db.resourceNodes||{})[id]||[]}
function rgUsageCount(id,kind){return (db[kind==='task'?'tasks':'deployments']||[]).filter(x=>x.rg===id).length}
function rgUsageRows(g){
  const rows=[];
  (db.deployments||[]).filter(d=>d.rg===g.id).forEach(d=>{
    const cards=Number((d.config||{}).gpuCount)||0;
    rows.push(tr(['模型部署',`<button class="link" data-action="service-detail" data-id="${d.id}">${esc(d.name)}</button>`,d.owner,
      cards?`${cards} 卡 × ${d.instances||1} 实例`:'CPU 实例',statusBadge(d.status),d.created]));
  });
  (db.tasks||[]).filter(t=>t.rg===g.id).forEach(t=>{
    rows.push(tr(['训练任务',`<button class="link" data-action="task" data-id="${t.id}">${esc(t.name)}</button>`,t.owner,
      `${t.type} · 进度 ${t.progress||0}%`,statusBadge(t.status),t.created]));
  });
  return rows;
}
function rgStatusBadge(s){const c={'启用':'green','停用':'red','维护中':'warn'}[s]||'gray';return `<span class="badge ${c}">${esc(s)}</span>`}
function rgSeries(seed,base,amp,n=31){let x=seed*7919+13;const out=[];for(let i=0;i<n;i++){x=(x*1103515245+12345)%2147483648;const r=x/2147483648-0.5;out.push(Math.max(0,base+Math.sin(i/3.2+seed)*amp*0.7+r*amp*0.6))}return out.map(v=>+v.toFixed(1))}
function rgTicks(){const r=window.rgRange||'7d';if(r==='recent')return ['20:30','20:45','21:00','21:15','21:30'];if(r==='30d')return ['11-14','11-19','11-24','11-29','12-04','12-09','12-13'];return ['12-07','12-08','12-09','12-10','12-11','12-12','12-13']}
function rgChart(series,ticks,unit='%'){
  const W=1000,H=200,L=48,R=12,T=14,B=28,n=series[0].data.length;
  const peak=Math.max(...series.flatMap(s=>s.data)),top=Math.max(20,Math.ceil(peak/20)*20);
  const px=i=>L+(W-L-R)*i/(n-1),py=v=>T+(H-T-B)*(1-v/top);
  const grid=[0,.25,.5,.75,1].map(t=>{const yy=T+(H-T-B)*(1-t);return `<line x1="${L}" x2="${W-R}" y1="${yy.toFixed(1)}" y2="${yy.toFixed(1)}" stroke="#eaeff7"/><text x="${L-8}" y="${(yy+4).toFixed(1)}" text-anchor="end" font-size="10" fill="#93a3b8">${Math.round(top*t)}${unit}</text>`}).join('');
  const lines=series.map(s=>`<path d="${s.data.map((v,i)=>`${i?'L':'M'}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${s.color}" stroke-width="1.8" stroke-linejoin="round"/>`).join('');
  const xl=ticks.map((t,i)=>`<text x="${px(i*(n-1)/(ticks.length-1)).toFixed(1)}" y="${H-8}" text-anchor="middle" font-size="10" fill="#93a3b8">${t}</text>`).join('');
  const legend=series.map(s=>`<span class="rg-legend"><i style="background:${s.color}"></i>${s.name}</span>`).join('');
  return `<div class="rg-chart"><svg class="rg-svg" viewBox="0 0 ${W} ${H}">${grid}${lines}${xl}</svg><div class="rg-legends">${legend}</div></div>`;
}

function rgNewPage(){
  if(role!=='sys')return head('无权访问','仅系统管理员可新建资源组。',btn('返回资源组列表','route-resource-groups','soft'));
  const st=window.rgNewStep||1,d=window.rgNewData||{},picked=window.rgPickedNodes||[];
  const scenes=d.scenes&&d.scenes.length?d.scenes:['训练','推理'];
  const steps=['基本信息','节点信息','确认信息'];
  const stepper=`<div class="rg-wiz-steps">${steps.map((x,i)=>`<div class="wizard-step ${st===i+1?'active':st>i+1?'complete':''}"><span>${st>i+1?'✓':i+1}</span><b>${x}</b></div>`).join('')}</div>`;
  let pane='',tip='请完善以上信息后点击下一步';
  if(st===1){
    pane=`<div class="wizard-step-pane"><div class="wizard-section-title"><h2>基本信息</h2><p>资源组用于把节点、算力卡与 CPU 资源分配给训练任务和部署服务，创建后按配额供任务与部署使用。</p></div>
      <div class="form-grid wizard-form-grid">
        <div class="field full"><label>资源组名称 <em>*</em></label><input class="input" name="rgName" maxlength="30" value="${esc(d.name||'')}" placeholder="请输入资源组名称"><small class="field-help">请输入 30 个字符以内</small></div>
        <div class="field full"><label>资源组类型 <em>*</em><span class="field-note">创建后不可修改</span></label><div class="rg-opt-row">
          <label class="rg-opt"><input type="radio" name="rgType" value="固定算力资源组" checked>固定算力资源组</label>
        </div></div>
        <div class="field full" id="rgModelField"><label>专属厂商</label><select class="select" name="rgVendor"><option value="">不绑定（资源池通用）</option>${(db.vendors||[]).map(v=>`<option value="${v.name}" ${d.vendorName===v.name?'selected':''}>${esc(v.name)}</option>`).join('')}</select><label style="margin-top:8px">专属模型</label><select class="select" name="rgModel"><option value="">不绑定（资源池通用）</option>${(db.models||[]).map(m=>`<option value="${m.id}" ${d.modelId===m.id?'selected':''}>${esc(m.owner)} · ${esc(m.name)} ${esc(m.version||'')}</option>`).join('')}</select><small class="field-help">可只选厂商、只选模型或同时选择；固定算力资源组优先为绑定对象提供固定卡保障。</small></div>
        <div class="field full"><label>适用场景 <em>*</em><span class="field-note">创建后不可修改</span></label><div class="rg-opt-row">${['训练','微调','推理'].map(x=>`<label class="rg-opt"><input type="checkbox" name="rgScenes" value="${x}" ${scenes.includes(x)?'checked':''}>${x}</label>`).join('')}</div></div>
        <div class="field"><label>资源类型 <em>*</em><span class="field-note">创建后不可修改</span></label><select class="select" name="rgResType"><option selected>算力卡</option></select></div>
        <div class="field"><label>加速卡类型 <em>*</em><span class="field-note">创建后不可修改</span></label><select class="select" name="rgGpuType">${['昇腾 910B-3','Atlas 300I DUO'].map(x=>`<option ${(d.gpuType||'昇腾 910B-3')===x?'selected':''}>${x}</option>`).join('')}</select></div>
        <div class="field"><label>所属集群 <em>*</em><span class="field-note">创建后不可修改</span></label><select class="select" name="rgCluster"><option selected>线下机房</option></select></div>
        <div class="field full"><label>资源组描述</label><textarea class="textarea" name="rgDesc" maxlength="80" rows="4" placeholder="请输入用途说明">${esc(d.desc||'')}</textarea><small class="field-help">最多 80 个字符</small></div>
      </div></div>`;
  }else if(st===2){
    tip='请确认节点配额与节点选择后点击下一步';
    const poolKw=(window.rgPoolKw||'').trim().toLowerCase();
    const rows=rgNodePool().filter(nd=>!poolKw||nd.name.toLowerCase().includes(poolKw)).map(nd=>tr([`<label class="rg-node-pick"><input type="checkbox" name="rgNodes" value="${esc(nd.name)}" ${picked.includes(nd.name)?'checked':''}>${esc(nd.name)}</label>`,statusBadge(nd.status),`${nd.cardTotal} 卡`,`${nd.cpuTotal} 核`,`${nd.memTotal} GB`]));
    pane=`<div class="wizard-step-pane"><div class="wizard-section-title"><h2>节点信息</h2><p>从节点池选择加入本资源组的节点，并设置单节点可用卡数与资源配比。</p></div>
      <div class="rg-quota-tip">节点配额需根据开发环境、训练任务、在线服务的资源部署上限设置，创建后无法修改，请谨慎设置。</div>
      <div class="form-grid wizard-form-grid">
        <div class="field"><label>最多可用卡数 <em>*</em></label><div class="rg-unit"><input class="input" type="number" min="1" max="64" name="rgMaxCard" value="${d.maxCard||16}"><span>卡 / 节点</span></div></div>
        <div class="field"><label>资源配比 <em>*</em></label><div class="rg-ratio2"><div class="rg-unit"><input class="input" type="number" min="1" name="rgCpuPerCard" value="${d.cpuPerCard||10}"><span>核 CPU / 卡</span></div><div class="rg-unit"><input class="input" type="number" min="1" name="rgMemPerCard" value="${d.memPerCard||60}"><span>GB 内存 / 卡</span></div></div></div>
      </div>
      <div class="rg-pick-head"><div class="rg-pick-title">节点<em>*</em><span class="readonly">已选节点：${picked.length} 个</span></div><div class="rg-pick-tools"><input class="input" id="rgPoolSearch" value="${esc(window.rgPoolKw||'')}" placeholder="请输入节点名称"><button class="btn soft" data-action="rg-refresh">刷新</button></div></div>
      ${table(['节点名称','节点状态','可用卡数','可用 CPU','可用内存'],rows,(window.rgPoolKw?'没有匹配的节点。':'暂无可选节点。资源组类型对应的节点池为空，请稍后重试。'))}</div>`;
  }else{
    tip='请确认以上信息无误后提交创建';
    const pool=rgNodePool();const pickedRows=(picked.length?picked:['—']).map(n=>{const src=pool.find(x=>x.name===n)||{};return tr([esc(n),src.status?statusBadge(src.status):'—',src.cardTotal?src.cardTotal+' 卡':'—'])});
    const grid=[['资源组名称',d.name||'—'],['资源组类型',d.rgType||'固定算力资源组'],['适用场景',(d.scenes||[]).join('、')||'—'],['资源类型',d.type||'算力卡'],['加速卡类型',d.type==='CPU'?'—':(d.gpuType||'—')],['所属集群',d.cluster||'—'],['资源组描述',d.desc||'—']];
    pane=`<div class="wizard-step-pane"><div class="wizard-section-title"><h2>确认信息</h2><p>确认后资源组立即创建，可用于训练任务与部署服务。</p></div>
      <div class="rg-summary"><h3>基本信息</h3><div class="rg-summary-grid">${grid.map(x=>`<div class="detail"><label>${x[0]}</label><strong>${esc(x[1])}</strong></div>`).join('')}</div>
      <h3>节点信息</h3><div class="rg-quota-tip is-soft">最多可用卡数 ${d.maxCard||16} 卡/节点 · 资源配比 ${d.cpuPerCard||10} 核 CPU/卡 · ${d.memPerCard||60} GB 内存/卡 · 已选节点 ${picked.length} 个</div>${table(['节点名称','节点状态','可用卡数'],pickedRows)}
      </div></div>`;
  }
  return head('新建资源组','按 3 步完成资源组创建。资源组类型、适用场景、资源类型、加速卡类型与所属集群创建后不可修改。')+`<div class="panel model-wizard rg-wiz">${stepper}${pane}<div class="rg-wiz-foot"><span class="rg-wiz-tip">${tip}</span><div class="rg-wiz-btns">${btn('取消','rg-wiz-cancel','soft')}${st>1?btn('上一步','rg-wiz-prev','soft'):''}${st<3?btn('下一步','rg-wiz-next','primary'):btn('提交','rg-wiz-submit','primary')}</div></div></div>`;
}
function resourceGroupsPage(){
  const tab=window.rgTab||'list',groups=db.resourceGroups||[];
  const kw=(window.rgQuery||'').trim().toLowerCase(),shown=groups.filter(g=>!kw||String(g.name||'').toLowerCase().includes(kw));
  const rows=shown.map(g=>tr([
    `<div class="rg-name-cell">${rgTypeTag(g)}<button class="link" data-action="resource-group" data-id="${g.id}">${esc(g.name)}</button></div>`,
    rgSceneTags(g),esc(g.type||'—'),esc(g.gpuType||'—'),esc(g.cluster||'—'),g.nodes,
    esc(g.created||'—')]));
  const nodeFilter=window.rgNodeFilter||'',nodeKeyword=(window.rgNodeKeyword||'').trim().toLowerCase();
  const nodeGroups=groups.filter(g=>!nodeFilter||g.id===nodeFilter);
  const nodeRows=nodeGroups.flatMap(g=>rgNodes(g.id).filter(nd=>!nodeKeyword||nd.name.toLowerCase().includes(nodeKeyword)).map(nd=>tr([
    `<button class="link" data-action="resource-group" data-id="${g.id}">${esc(g.name)}</button>`,
    `${esc(nd.name)}${nd.sched===false?' <span class="badge gray">停止调度</span>':''}`,
    statusBadge(nd.status),
    nd.cardTotal?`${nd.cardUsed}/${nd.cardTotal}`:'--',
    `${nd.cpuUsed}/${nd.cpuTotal}`,`${nd.memUsed}/${nd.memTotal}`])))
  const poolKw=(window.rpQuery||'').trim().toLowerCase(),pools=(db.resourcePools||[]).filter(p=>!poolKw||`${p.name||''} ${p.cluster||''}`.toLowerCase().includes(poolKw));
  const poolRows=pools.map(p=>tr([esc(p.name),esc(p.cluster||'—'),esc(p.resType||'—'),esc(p.gpuType||'—'),`${p.nodeUsed||0} / ${p.nodeTotal||0}`,`${p.cardUsed||0} / ${p.cardTotal||0}`,`${p.cpuNodeUsed||0} / ${p.cpuNodeTotal||0}`,`${p.cpuUsed||0} / ${p.cpuTotal||0}`,esc(p.updated||'—')]));
  const tabs=`<div class="tabs rg-tabs"><button class="tab ${tab==='list'?'active':''}" data-rg-tab="list">资源组列表</button><button class="tab ${tab==='nodes'?'active':''}" data-rg-tab="nodes">节点列表</button><button class="tab ${tab==='pools'?'active':''}" data-rg-tab="pools">算力资源池</button></div>`;
  const body=tab==='pools'?panel('算力资源池列表',`<div class="table-tools"><input class="input" id="rpSearch" value="${esc(window.rpQuery||'')}" placeholder="请输入资源池/集群名称"><button class="btn soft" data-action="rp-refresh">刷新</button></div>`+table(['资源池名称','算力集群','算力资源类型','加速卡类型','加速卡节点数','加速卡数','CPU节点数','CPU核数','更新时间'],poolRows,poolKw?'没有匹配的资源池。':'暂无算力资源池。')+`<div class="table-foot"><span>共 ${poolRows.length} 条</span><span>每页显示 10 条 · 数据来自定时扫描与资源池归属确认</span></div>`):tab==='nodes'
    ? panel('节点列表',`<div class="table-tools"><select class="select" id="rgNodeGroupFilter"><option value="">全部资源组</option>${groups.map(g=>`<option value="${g.id}" ${nodeFilter===g.id?'selected':''}>${esc(g.name)}</option>`).join('')}</select><input class="input" id="rgNodeSearch" value="${esc(window.rgNodeKeyword||'')}" placeholder="请输入节点名称"><button class="btn soft" data-action="rg-refresh">刷新</button><button class="btn primary" data-action="rg-resource-sync">资源同步</button></div>`
        +table(['所属资源组','节点名称','节点状态','已用/总算力卡','已用/总CPU','已用/总内存(GB)'],nodeRows,'暂无节点。')
        +`<div class="table-foot"><span>共 ${nodeRows.length} 条</span><span>共 ${nodeGroups.length} 个资源组 · 节点实时状态</span></div>`)
    : panel('资源组列表',`<div class="table-tools"><input class="input" id="rgSearch" placeholder="请输入资源组名称"><button class="btn soft" data-action="rg-refresh">刷新</button></div>`
        +table(['资源组名称','适用场景','资源类型','加速卡类型','所属集群','节点数','创建时间'],rows,kw?'没有匹配的资源组。':'暂无资源组。')
        +`<div class="table-foot"><span>共 ${rows.length} 条</span><span>每页显示 10 条 · 点击资源组名称进入详情编辑</span></div>`);
  return head('资源组管理','统一管理平台算力资源组，按场景与集群分配节点、算力卡（即 AI 加速卡，含 NPU 等）与 CPU 资源；创建后不支持扩容，如需调整请新建资源组。',(role==='sys'?btn('＋ 新建资源组','rg-add','primary'):''))+tabs+body;
}
function resourceGroupDetail(id){
  const g=rgById(id);
  if(!g)return head('资源组不存在','请返回资源组管理重新选择。',btn('返回资源组列表','route-resource-groups','soft'));
  const tab=window.rgDetailTab||'board',nodes=rgNodes(g.id);
  const basics=[['资源组名称',g.name],['资源组类型',rgTypeTag(g)],['适用场景',rgSceneTags(g)],['资源类型',g.type],
    ['加速卡类型',g.gpuType||'--'],['专属厂商',g.vendorName||'—'],['专属模型',g.modelName||'—'],['所属集群',g.cluster],['节点数',g.nodes],['资源组状态',rgStatusBadge(g.status||'启用')],
    ['已用/总算力卡',`${g.cardUsed}/${g.cardTotal} 卡`],['已用/总CPU',`${g.cpuUsed}/${g.cpuTotal} 核`],
    ['已用/内存',`${g.memUsed}/${g.memTotal} GB`],
    ['创建时间',g.created],['资源组描述',g.desc||'—']];
  const grid=`<div class="rg-basic">${basics.map(x=>`<div class="detail"><label>${x[0]}</label><strong>${x[1]}</strong></div>`).join('')}</div>`;
  const tabs=`<div class="tabs rg-tabs">${[['board','资源概览'],['nodes','节点信息']].map(([k,l])=>`<button class="tab ${tab===k?'active':''}" data-rg-detail-tab="${k}">${l}</button>`).join('')}</div>`;
  let body='';
  if(tab==='board'){
    const ticks=rgTicks();
    const occ=[{name:'算力卡',color:'#2867d5',data:rgSeries(3,64,3)},{name:'CPU',color:'#e08b2c',data:rgSeries(7,49,2)},{name:'内存',color:'#7a5cc4',data:rgSeries(11,50,2)}];
    const usage=[{name:'算力卡',color:'#2867d5',data:[30,28,27,26,27,26,26,25,26,26,26,26,27,26,25,24,24,24,26,40,26,26,27,27,30,30,29,30,33,33,32]},
      {name:'CPU',color:'#e08b2c',data:[1.2,1.5,1.4,1.3,1.6,1.5,1.4,1.3,1.2,1.4,1.5,1.3,1.2,1.4,1.6,1.5,1.4,1.3,1.5,1.6,1.4,1.3,1.2,1.4,1.5,1.6,1.4,1.3,1.5,1.6,1.4]},
      {name:'内存',color:'#7a5cc4',data:[0.6,0.7,0.6,0.5,0.6,0.7,0.6,0.5,0.6,0.6,0.7,0.6,0.5,0.6,0.7,0.6,0.6,0.5,0.6,0.7,0.6,0.6,0.5,0.6,0.7,0.6,0.6,0.5,0.6,0.7,0.6]}];
    const ranges=[['recent','最近'],['7d','近7天'],['30d','近30天']].map(([k,l])=>`<button class="rg-range ${(window.rgRange||'7d')===k?'active':''}" data-rg-range="${k}">${l}</button>`).join('');
    body=panel('资源概览',`<div class="rg-filter"><div class="rg-ranges">${ranges}</div><select class="select"><option>时间跨度 30 分钟</option><option>时间跨度 1 小时</option><option>时间跨度 6 小时</option></select><select class="select"><option>维度：资源</option><option>维度：服务</option></select></div><h3 class="rg-sub">资源占用情况</h3>${rgChart(occ,ticks)}<h3 class="rg-sub">资源使用情况</h3>${rgChart(usage,ticks)}<p class="rg-note">时间范围与维度为演示字段，图表数据为模拟采样。</p>`);
  }
  if(tab==='nodes'){
    const cfg=`<div class="rg-config"><span><b>节点配置：</b>最多可用卡数 ${g.maxCardPerNode||16} 卡 / 节点</span><span><b>资源配比：</b>${g.cpuPerCard||10} 核 CPU / 卡、${g.memPerCard||60} GB 内存 / 卡</span></div>`;
    const rows=nodes.map(nd=>tr([`${esc(nd.name)}${nd.sched===false?' <span class="badge gray">停止调度</span>':''}`,statusBadge(nd.status),
      nd.cardTotal?`${nd.cardUsed}/${nd.cardTotal}`:'--',`${nd.cpuUsed}/${nd.cpuTotal}`,`${nd.memUsed}/${nd.memTotal}`
      ]));
    body=panel('节点信息',cfg+`<div class="table-tools"><input class="input" id="rgNodeSearch" placeholder="请输入节点名称"><button class="btn soft" data-action="rg-refresh">刷新</button><button class="btn primary" data-action="rg-resource-sync" data-id="${g.id}">资源同步</button></div>`
      +table(['节点名称','节点状态','已用/总算力卡','已用/总CPU','已用/总内存(GB)'],rows,'暂无节点。')
      +`<div class="table-foot"><span>共 ${rows.length} 条</span><span>节点状态来自资源池同步</span></div>`);
  }
  const actions=`${role==='sys'?btn('删除','rg-del','danger',`data-id="${g.id}"`)+btn('编辑','rg-edit','primary',`data-id="${g.id}"`):''}${btn('返回列表','route-resource-groups','soft')}`;
  return head(g.name,`资源组详情 · ${g.id} · ${g.cluster}`,actions)+panel('基本信息',grid)+tabs+body;
}
function rgFormModal(g){
  if(!g)return;
  const scenes=['训练','微调','推理'];
  openModal('编辑资源组',`<form id="rgForm"><input type="hidden" name="rid" value="${esc(g.id)}"><div class="form-grid">
    <label class="field full"><span>资源组名称 <em>*</em></span><input class="input" name="name" maxlength="30" value="${esc(g.name||'')}" placeholder="请输入资源组名称"><small class="field-help">请输入 30 个字符以内</small></label>
    <div class="field"><span>资源组类型</span><div class="df-fixed">${esc(g.rgType||'弹性扩展资源组')}</div></div>
    <div class="field full"><span>适用场景 <em>*</em></span><div class="rg-opt-row">${scenes.map(x=>`<label class="rg-opt"><input type="checkbox" name="scenes" value="${x}" ${(g.scenes||[]).includes(x)?'checked':''}>${x}</label>`).join('')}</div></div>
    <div class="field"><span>资源类型</span><div class="df-fixed">${esc(g.type||'加速卡')}</div></div>
    <div class="field"><span>加速卡类型</span><div class="df-fixed">${esc(g.gpuType||'—')}</div></div>
    <div class="field"><span>所属集群</span><div class="df-fixed">${esc(g.cluster||'—')}</div></div>
    <label class="field full"><span>资源组描述</span><textarea class="textarea" name="desc" maxlength="80" rows="4" placeholder="请输入用途说明">${esc(g.desc||'')}</textarea><small class="field-help">最多 80 个字符</small></label>
  </div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">确定</button></div></form>`);
}


/* ===================== 告警管理（系统管理员） ===================== */
const ALERT_MODULES=['加速卡资源','资源组','存储资源','节点'];
const ALERT_EVENTS=[
  {name:'加速卡资源加速卡用量告警',module:'加速卡资源',desc:'加速卡资源加速卡用量-已用/总共大于等于95%，且持续12小时',trigger:'立即告警 只告警一次',level:'紧急'},
  {name:'资源组资源占用率低告警',module:'资源组',desc:'资源组资源占用率小于等于60%，且持续24小时',trigger:'立即告警 只告警一次',level:'紧急'},
  {name:'资源组资源使用率低告警',module:'资源组',desc:'资源组资源使用率小于等于5%，且持续24小时',trigger:'立即告警 只告警一次',level:'紧急'},
  {name:'普通文件存储用量告警',module:'存储资源',desc:'普通文件存储用量-已用/总共大于等于95%，且持续12小时',trigger:'立即告警 只告警一次',level:'紧急'},
  {name:'普通文件存储分配量告警',module:'存储资源',desc:'普通文件存储分配量-已分配/总共大于等于95%，且持续12小时',trigger:'立即告警 只告警一次',level:'紧急'},
  {name:'节点不可用告警',module:'节点',desc:'节点由“可用”状态转为“不可用”状态（非手动操作）',trigger:'立即告警 只告警一次',level:'紧急'},
  {name:'可用节点闲置告警',module:'节点',desc:'节点为可用状态但占用率小于等于0%，且持续24小时',trigger:'立即告警 只告警一次',level:'紧急'}
];
const ALERT_NOTICE='发送站内信';
const ALERT_TARGETS={'加速卡资源':['全部加速卡资源'],'资源组':['全部资源组'],'存储资源':['全部存储资源'],'节点':['全部节点','指定加速卡节点']};
function alertEventsByModule(module){return ALERT_EVENTS.filter(e=>!module||e.module===module)}
function alertEventMeta(name){return ALERT_EVENTS.find(x=>x.name===name)||{}}
function alertById(id){return (db.alerts||[]).find(x=>x.id===id)}
function alertRuleById(id){return (db.alertRules||[]).find(x=>x.id===id)}
function alertRuleByName(name){return (db.alertRules||[]).find(x=>x.name===name)}
function alertRuleEventNames(r){return (r&&r.events&&r.events.length)?r.events.filter(Boolean):(r&&r.event?String(r.event).split('、').filter(Boolean):[])}
function alertRuleEvents(r){
  const names=alertRuleEventNames(r);
  return names.map(n=>ALERT_EVENTS.find(e=>e.name===n)||{name:n,module:r&&r.module,desc:'—',trigger:'立即告警 只告警一次',level:(r&&r.level)||'紧急'});
}
function alertRuleNodeNames(r){
  const nodes=(r&&r.nodes)||[];
  return nodes.map(x=>typeof x==='string'?x:(x&&x.name)).filter(Boolean);
}
function alertNodeRows(){
  const out=[],map=db.resourceNodes||{};
  for(const rg of (db.resourceGroups||[]))for(const nd of (map[rg.id]||[]))out.push({name:nd.name,rgId:rg.id,rgName:rg.name,cluster:rg.cluster||'线下机房',resType:(rg.type==='算力卡'?'加速卡':'CPU'),gpuType:rg.gpuType||'—',status:nd.status==='维护中'?'不可用':'可用'});
  return out;
}
function alertLevelBadge(l){const c={'紧急':'red','严重':'warn','警告':'info'}[l]||'gray';return `<span class="badge ${c}">${esc(l)}</span>`}
function alertStatusBadge(s){const c={'待处理':'red','已确认':'warn','已恢复':'green','已关闭':'gray','已屏蔽':'gray'}[s]||'gray';return `<span class="badge ${c}">${esc(s)}</span>`}
function alertFiltered(){
  const f=window.alertFilter||{};
  return (db.alerts||[]).filter(x=>(!f.level||x.level===f.level)&&(!f.status||x.status===f.status)
    &&(!f.module||x.module===f.module)&&(!f.q||`${x.id} ${x.event} ${x.target} ${x.rule} ${x.notifyTo}`.toLowerCase().includes(String(f.q).toLowerCase())));
}
function alertNodeOf(name){
  const map=db.resourceNodes||{},all=Object.keys(map).reduce((a,k)=>a.concat(map[k]||[]),[]);
  return all.find(n=>n.name===name)||null;
}
function alertParams(x){
  const nd=alertNodeOf(x.target),rg=(db.resourceGroups||[])[0]||{},isNode=x.module==='节点';
  return [['所属集群',rg.cluster||'线下机房'],
    ['所属资源组',isNode?(rg.name||'系统资源池（默认）'):(x.target||rg.name||'—')],
    ['资源类型',isNode?'加速卡':'CPU'],
    ['加速卡类型',isNode?(rg.gpuType||'—'):'—'],
    ['节点状态',nd?nd.status:(x.event==='节点不可用告警'?'不可用':'—')]];
}
function alertRuleEventsTable(module, selected){
  const sel=new Set(selected||[]);
  const rows=alertEventsByModule(module).map(ev=>tr([`<label class="check-inline"><input type="checkbox" name="events" value="${esc(ev.name)}" ${sel.has(ev.name)?'checked':''}></label>`,
    `<b>${esc(ev.name)}</b>`,esc(ev.desc),esc(ev.trigger),alertLevelBadge(ev.level)]));
  return `<div class="ev-table">${table(['','事件名称','事件说明','触发方式','事件等级'],rows,'该模块暂无告警事件')}</div>`;
}
function alertsPage(){
  const tab=window.alertTab||'records';
  const all=db.alerts||[],rules=db.alertRules||[],groups=db.notifyGroups||[],list=alertFiltered();
  const f=window.alertFilter||{};
  const pending=all.filter(x=>x.status==='待处理').length,latestDay=(all.map(x=>String(x.time||'').slice(0,10)).sort().slice(-1)[0]||'2026-12-13'),today=all.filter(x=>String(x.time).startsWith(latestDay)).length;
  const kpi=statsCards([['待处理告警',pending,'需确认或关闭'],['演示日新增',today,latestDay],['启用规则',`${rules.filter(r=>r.enabled).length} / ${rules.length}`,'规则与通知组'],['通知组',groups.length,'站内信 / 短信 / 邮件']]);
  const tabs=`<div class="tabs">${[['records','告警记录'],['rules','告警规则'],['notify','通知组']].map(([k,l])=>`<button class="tab ${tab===k?'active':''}" data-alert-tab="${k}">${l}</button>`).join('')}</div>`;
  let body='';
  if(tab==='records'){
    const bar=`<div class="rg-filter">
      <select class="select" data-alert-filter="level"><option value="">全部等级</option>${['紧急','严重','警告'].map(x=>`<option ${f.level===x?'selected':''}>${x}</option>`).join('')}</select>
      <select class="select" data-alert-filter="status"><option value="">全部状态</option>${['待处理','已确认','已恢复','已关闭','已屏蔽'].map(x=>`<option ${f.status===x?'selected':''}>${x}</option>`).join('')}</select>
      <select class="select" data-alert-filter="module"><option value="">全部模块</option>${ALERT_MODULES.map(x=>`<option ${f.module===x?'selected':''}>${x}</option>`).join('')}</select>
      <input class="input" id="alertQ" value="${esc(f.q||'')}" placeholder="告警单号 / 监控对象 / 所属规则">
      <button class="btn primary" data-action="alert-search">查询</button><button class="btn" data-action="alert-reset">重置</button></div>`;
    const rows=list.map(x=>tr([`<button class="link" data-action="alert-detail" data-id="${x.id}">${x.id}</button>`,
      `<b>${esc(x.event)}</b>`,`<span class="al-module">${esc(x.module)}</span>`,esc(x.target),alertLevelBadge(x.level),
      `<span class="rule-event">${esc(x.rule||'—')}</span>`,esc(x.notifyTo||'—'),esc(x.notifyWay||'—'),esc(x.time),alertStatusBadge(x.status)]));
    body=panel('告警记录',bar+`<div class="al-table">`+table(['告警单号','告警事件','监控模块','监控对象','事件等级','所属告警规则','通知对象','通知方式','告警时间','状态'],rows,'没有符合条件的告警。')
      +`</div><div class="table-foot"><span>共 ${list.length} 条（符合筛选） / 全部 ${all.length} 条</span><span>每页显示 10 条 · 点击告警单号进入事件详情</span></div>`);
  }
  if(tab==='rules'){
    const kw=(window.alertRuleQ||'').trim().toLowerCase();
    const shown=rules.filter(r=>!kw||`${r.id||''} ${r.name||''} ${r.module||''} ${r.target||''} ${r.event||''} ${(r.events||[]).join(' ')}`.toLowerCase().includes(kw));
    const rows=shown.map(r=>{const on=r.enabled!==false;return tr([
      `<button class="link" data-action="alert-rule-view" data-id="${r.id}">${esc(r.name)}</button>`,
      `<span class="al-module">${esc(r.module||'—')}</span>`,
      `<span class="rule-event">${esc(r.event||(r.events||[]).join('、')||'—')}</span>`,
      `${role==='sys'?`<label class="switch-pill"><input type="checkbox" data-rule-toggle="${r.id}" ${on?'checked':''}><i></i><em>${on?'启用':'停用'}</em></label>`:`<span class="badge ${on?'green':'gray'}">${on?'启用':'停用'}</span>`}`,
      esc(r.created||'—'),esc(r.updated||r.created||'—'),
      `${role==='sys'?`${btn('查看','alert-rule-view','soft',`data-id="${r.id}"`)} ${btn('编辑','alert-rule-edit','soft',`data-id="${r.id}"`)} ${btn('删除','alert-rule-del','danger',`data-id="${r.id}"`)}`:'<span class="readonly">只读</span>'}`])});
    body=panel('告警规则',`<div class="table-tools"><input class="input" id="alertRuleQ" value="${esc(window.alertRuleQ||'')}" placeholder="规则名称 / 监控模块 / 告警事件"><button class="btn soft" data-action="alert-refresh">刷新</button>${role==='sys'?`<button class="btn primary" data-action="alert-rule-new">＋ 新建规则</button>`:''}</div>`
      +table(['规则名称','监控模块','告警事件','启用状态','创建时间','更新时间','操作'],rows,'还没有告警规则。')
      +`<div class="table-foot"><span>共 ${shown.length} 条</span><span>规则启停即时生效，停用后不再产生新告警</span></div>`);
  }
  if(tab==='notify'){
    const kw=(window.notifyQ||'').trim().toLowerCase();
    const shown=groups.filter(g=>!kw||`${g.name} ${g.accounts||''} ${g.desc||''}`.toLowerCase().includes(kw));
    const rows=shown.map(g=>{
      const n=g.memberCount||String(g.accounts||'').split(/[、,，\s]+/).filter(Boolean).length;
      return tr([esc(g.name),String(n),esc(g.accounts||'—'),esc(g.desc||'—'),esc(g.creator||'conf_admin'),
        `${role==='sys'?`${btn('编辑','notify-edit','soft',`data-id="${g.id}"`)} ${btn('删除','notify-del','danger',`data-id="${g.id}"`)}`:'<span class="readonly">只读</span>'}`]);
    });
    body=panel('通知组',`<div class="table-tools"><input class="input" id="notifyQ" value="${esc(window.notifyQ||'')}" placeholder="通知组名称 / 成员 / 描述"><button class="btn soft" data-action="alert-refresh">刷新</button><button class="btn primary" data-action="notify-new">＋ 新建通知组</button></div>`
      +table(['通知组名称','成员数','通知组成员','通知组描述','创建人','操作'],rows,'还没有通知组。')
      +`<div class="table-foot"><span>共 ${shown.length} 条</span><span>通知组被告警规则引用，删除前需先解除引用</span></div>`);
  }
  return kpi+tabs+body;
}
function alertDetailPage(id){
  const x=alertById(id);
  if(!x)return head('告警事件不存在','该告警可能已被清理，请返回告警管理重新查看。',btn('返回告警管理','route-alerts','soft'));
  const meta=alertEventMeta(x.event),rule=alertRuleByName(x.rule),nd=alertNodeOf(x.target);
  const basics=[['告警单号',x.id],['告警事件',esc(x.event)],['监控模块',esc(x.module)],
    ['监控对象',esc(x.target)],['事件等级',alertLevelBadge(x.level)],['告警时间',esc(x.time)],
    ['事件说明',esc(meta.desc||'—')],['触发方式',esc(meta.trigger||'立即告警')],
    ['所属告警规则',rule?`<button class="link" data-action="alert-rule-view" data-id="${rule.id}">${esc(x.rule)} 查看详情</button>`:esc(x.rule||'—')]];
  const params=alertParams(x);
  const notifyRows=tr([esc(x.notifyTo||'—'),esc(x.notifyTo||'—'),'告警通知接收人',esc(x.time)]);
  const acts=role==='sys'
    ?`${['待处理'].includes(x.status)?btn('确认告警','alert-ack','primary',`data-id="${x.id}"`):''}${['待处理','已确认'].includes(x.status)?btn('关闭告警','alert-close','primary',`data-id="${x.id}"`)+btn('屏蔽 8 小时','alert-mute','soft',`data-id="${x.id}"`):''}${btn('返回告警列表','route-alerts','soft')}`
    :btn('返回告警列表','route-alerts','soft');
  return head(esc(x.event),`${x.id} · 告警事件详情 · 当前状态 ${x.status}`,acts)
    +panel('基本信息',`<div class="al-fields">${basics.map(b=>`<div class="detail"><label>${b[0]}</label><strong>${b[1]}</strong></div>`).join('')}</div>`)
    +panel('详细信息',`<div class="al-sec"><div class="al-sub">监控对象</div>${table(['参数','值'],params.map(p=>tr([esc(p[0]),esc(p[1])])))}</div>
      <div class="al-sec"><div class="al-sub">通知对象<span class="al-state">通知状态：${x.status==='已屏蔽'?'关闭':'开启'}</span></div>${table(['通知名称','通知成员','通知组描述','站内信通知'],[notifyRows])}</div>`);
}
function alertRuleDetailPage(id){
  const r=alertRuleById(id);
  if(!r)return head('告警规则不存在','请返回告警管理重新选择。',btn('返回告警管理','route-alerts','soft'));
  const on=r.enabled!==false,notice=r.noticeOn!==false;
  const events=alertRuleEvents(r);
  const enabledHtml=role==='sys'
    ?`<label class="switch-pill"><input type="checkbox" data-rule-toggle="${r.id}" ${on?'checked':''}><i></i><em>${on?'启用':'停用'}</em></label>`
    :`<span class="badge ${on?'green':'gray'}">${on?'启用':'停用'}</span>`;
  const basics=[['规则名称',esc(r.name)],['监控模块',esc(r.module||'—')],['启用状态',enabledHtml],
    ['创建时间',esc(r.created||'—')],['更新时间',esc(r.updated||r.created||'—')]];
  let detail='';
  const nodeNames=alertRuleNodeNames(r);
  if(r.target==='指定加速卡节点'||nodeNames.length){
    const all=alertNodeRows(),picked=nodeNames.length?nodeNames:all.slice(0,1).map(n=>n.name);
    const rows=picked.map(n=>{const d=all.find(x=>x.name===n)||{name:n,rgName:'—',cluster:'—',resType:'—',gpuType:'—',status:'可用'};
      return tr([esc(d.name),esc(d.cluster),esc(d.rgName),esc(d.resType),esc(d.gpuType),`<span class="badge ${d.status==='可用'?'green':'gray'}">${d.status}</span>`])});
    detail+=`<div class="al-sec"><div class="al-sub">监控对象<span class="al-state">指定加速卡节点：${picked.length}</span></div>${table(['节点名称','所属集群','所属资源组','资源类型','加速卡类型','节点状态'],rows)}</div>`;
  }
  const evRows=events.map(ev=>tr([`<b>${esc(ev.name)}</b>`,esc(ev.desc),esc(ev.trigger),alertLevelBadge(ev.level)]));
  detail+=`<div class="al-sec"><div class="al-sub">告警事件</div>${table(['事件名称','事件说明','触发方式','事件等级'],evRows,'该规则未配置告警事件')}</div>`;
  detail+=`<div class="al-sec"><div class="al-sub">通知配置</div><div class="al-fields">
    <div class="detail"><label>通知状态</label><strong><span class="badge ${notice?'green':'gray'}">${notice?'开启':'关闭'}</span></strong></div>
    <div class="detail"><label>通知方式</label><strong>${esc(r.notifyWay||ALERT_NOTICE)}</strong></div>
    <div class="detail"><label>通知对象</label><strong>${esc(r.notifyTo||'—')}</strong></div>
  </div></div>`;
  const acts=(role==='sys'?btn('编辑规则','alert-rule-edit','primary',`data-id="${r.id}"`):'')+btn('返回告警管理','route-alerts','soft');
  return head(esc(r.name),'查看告警规则',acts)
    +panel('基本信息',`<div class="al-fields">${basics.map(b=>`<div class="detail"><label>${b[0]}</label><strong>${b[1]}</strong></div>`).join('')}</div>`)
    +panel('详细信息',detail);
}
function alertRulePage(id){
  const isEdit=!!id;if(isEdit&&!alertRuleById(id))return head('告警规则不存在','请返回告警管理重新选择。',btn('返回告警管理','route-alerts','soft'));
  const r=isEdit?alertRuleById(id):{};
  const module=r.module||'节点';
  const known=alertRuleEventNames(r).filter(n=>ALERT_EVENTS.some(e=>e.name===n));
  const sel=known.length?known:alertEventsByModule(module).slice(0,1).map(e=>e.name);
  const on=r.enabled!==false,notice=r.noticeOn!==false;
  const moduleOpts=ALERT_MODULES.map(m=>`<option ${module===m?'selected':''}>${m}</option>`).join('');
  const targets=ALERT_TARGETS[module]||['全部'];
  const target=(r.target&&targets.includes(r.target))?r.target:targets[0];
  const targetOpts=targets.map(t=>`<option ${target===t?'selected':''}>${t}</option>`).join('');
  const pickedNodes=new Set(alertRuleNodeNames(r));
  const nodeRows=alertNodeRows().map(n=>`<label class="check-inline"><input type="checkbox" name="ruleNodes" value="${esc(n.name)}" ${pickedNodes.has(n.name)?'checked':''}> ${esc(n.name)} <small>（${esc(n.rgName)} · ${esc(n.gpuType)}）</small></label>`).join('');
  return head(isEdit?'编辑告警规则':'新建告警规则',isEdit?`${r.id} · 修改后立即生效，历史告警记录保留`:'按监控模块与监控对象选择告警事件，确定通知对象后保存生效。',btn('返回告警管理','route-alerts','soft'))
    +`<div class="panel af-panel"><form id="alertRuleForm" class="af-form"><input type="hidden" name="rid" value="${isEdit?esc(r.id):''}">
      <div class="af-row"><div class="af-lab">规则名称<em>*</em></div><div class="af-ctl">
        <input class="input" name="name" maxlength="20" value="${esc(r.name||'')}" placeholder="请输入规则名称">
        <div class="af-hint">20 字以内，必须以中文或英文字母开头，支持中英文、数字、空格和短横线</div></div></div>
      <div class="af-row"><div class="af-lab">监控模块</div><div class="af-ctl"><select class="select" name="module" id="ruleModuleSelect">${moduleOpts}</select></div></div>
      <div class="af-row"><div class="af-lab">监控对象</div><div class="af-ctl"><select class="select" name="target" id="ruleTargetSelect">${targetOpts}</select></div></div>
      <div class="af-row" id="ruleNodeRow" ${target==='指定加速卡节点'?'':'hidden'}><div class="af-lab">指定加速卡节点<em>*</em></div><div class="af-ctl af-wide">
        <div class="checks">${nodeRows}</div><div class="af-hint">仅监控已勾选节点；选择「指定加速卡节点」时至少勾选一个节点</div></div></div>
      <div class="af-row"><div class="af-lab">告警事件<em>*</em></div><div class="af-ctl af-wide">
        <div class="af-ev-head"><button type="button" class="btn soft small" data-action="alert-ev-all">选事件</button><span class="af-ev-count">已选 <b data-ev-count>${sel.length}</b> 个事件</span></div>
        ${alertRuleEventsTable(module, sel)}</div></div>
      <div class="af-row"><div class="af-lab">启用状态</div><div class="af-ctl"><label class="switch-pill"><input type="checkbox" name="enabled" ${on?'checked':''}><i></i><em>${on?'启用':'停用'}</em></label></div></div>
      <div class="af-row"><div class="af-lab">通知状态</div><div class="af-ctl"><label class="switch-pill"><input type="checkbox" name="noticeOn" ${notice?'checked':''}><i></i><em>${notice?'开启':'关闭'}</em></label></div></div>
      <div class="af-row"><div class="af-lab">选择通知对象</div><div class="af-ctl">
        <input class="input" name="notifyTo" value="${esc(r.notifyTo||'')}" placeholder="输入姓名 / 账号，多人用顿号分隔">
        <button type="button" class="btn soft" data-action="alert-notify-pick">选择</button>
        <div class="af-hint">可从通知组或成员中选择；未填写时默认通知系统管理员</div></div></div>
      <div class="af-row"><div class="af-lab">通知方式</div><div class="af-ctl af-static">${ALERT_NOTICE}</div></div>
      <div class="af-foot"><button type="submit" class="btn primary">确定</button><button type="button" class="btn" data-action="alert-rule-cancel">取消</button></div>
      </form></div>`;
}
function notifyGroupModal(g){
  const isEdit=!!g;g=g||{ways:['站内信']};
  const all=['站内信','短信','邮件'];
  openModal(isEdit?'编辑通知组':'新建通知组',`<form id="notifyForm"><input type="hidden" name="rid" value="${isEdit?esc(g.id):''}"><div class="form-grid">
    <label class="field"><span>通知组名称 *</span><input class="input" name="name" maxlength="20" value="${esc(g.name||'')}" placeholder="如：平台运维组"></label>
    <label class="field"><span>生效时段</span><select class="select" name="window">${['7×24 小时','工作日 09:00-21:00','仅工作时间'].map(x=>`<option ${g.window===x?'selected':''}>${x}</option>`).join('')}</select></label>
    <label class="field full"><span>通知组成员</span><input class="input" name="accounts" value="${esc(g.accounts||'')}" placeholder="成员账号，多个用顿号分隔"><small class="field-help">成员数按账号数量自动统计；通知组成员账号需在平台已注册</small></label>
    <label class="field full"><span>通知组描述</span><input class="input" name="desc" maxlength="40" value="${esc(g.desc||'')}" placeholder="如：负责平台节点与资源组告警处置"></label>
    <label class="field full"><span>通知方式</span><div class="check-row">${all.map(w=>`<label class="check-inline"><input type="checkbox" name="ways" value="${w}" ${(g.ways||[]).includes(w)?'checked':''}>${w}</label>`).join('')}</div></label>
    <label class="field full"><span>启用状态</span><label class="switch-inline"><input type="checkbox" name="enabled" ${g.enabled!==false?'checked':''}><span>${g.enabled!==false?'启用':'停用'}</span></label></label>
  </div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">${isEdit?'保存':'创建'}</button></div></form>`);
}
/* ===================== 事件绑定：资源组 / 告警 ===================== */
document.addEventListener('click',e=>{
  const st=e.target.closest('[data-share-tab]');if(st){window.shareTab=st.dataset.shareTab;render();return}
  const rt=e.target.closest('[data-rg-tab]');if(rt){window.rgTab=rt.dataset.rgTab;render();return}
  const dt=e.target.closest('[data-rg-detail-tab]');if(dt){window.rgDetailTab=dt.dataset.rgDetailTab;render();return}
  const rr=e.target.closest('[data-rg-range]');if(rr){window.rgRange=rr.dataset.rgRange;render();return}
  const at=e.target.closest('[data-alert-tab]');if(at){window.alertTab=at.dataset.alertTab;if(currentRoute.page!=='alerts')go('alerts');else render();return}
  const el=e.target.closest('[data-action]');if(!el)return;
  const a2=el.dataset.action,id2=el.dataset.id;
  if(a2==='resource-group'){go('resource-group/'+id2);return}
  if(a2==='route-resource-groups'){go('resource-groups');return}
  if(a2==='rg-tab'){e.preventDefault();window.rgTab=el.dataset.tab;if(currentRoute.page!=='resource-groups')go('resource-groups');else render();return}
  if(a2==='rg-refresh'){toast('节点状态已刷新');return}if(a2==='rp-refresh'){toast('资源池列表已刷新');return}
  if(a2==='rg-resource-sync'){if(role!=='sys'){toast('仅系统管理员可执行资源同步');return}openModal('资源同步',`<p>确定对${id2?`资源组「${esc(rgById(id2)?.name||'')}」的`:''}节点资源执行同步吗？同步将重新拉取节点状态、算力卡与 CPU / 内存占用。</p><div class="banner warning">同步期间请勿进行节点调度操作；同步结果以资源池上报数据为准。</div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button type="button" class="btn primary" data-action="rg-resource-sync-confirm" data-id="${esc(id2||'')}">确认同步</button></div>`);return}
  if(a2==='rg-resource-sync-confirm'){if(role!=='sys'){toast('仅系统管理员可执行资源同步');return}addLog('资源同步',id2?(rgById(id2)?.name||'资源组节点'):'全部资源组节点');saveDB();closeModal();toast('资源同步成功！');return}
  if(a2==='rg-add'){e.preventDefault();if(role!=='sys'){toast('仅系统管理员可新建资源组');return}window.rgNewStep=1;window.rgNewData=null;window.rgPickedNodes=[];window.rgPoolKw='';go('rg-new');return}
  if(a2==='rg-wiz-next'){e.preventDefault();const st=window.rgNewStep||1;if(st===1&&!String(document.querySelector('[name="rgName"]')?.value||'').trim()){toast('请输入资源组名称');return}if(st===2&&![...document.querySelectorAll('[name="rgNodes"]:checked')].length){toast('请至少选择一个节点');return}rgCollectStep();window.rgNewStep=Math.min(3,(window.rgNewStep||1)+1);render();window.scrollTo?.(0,0);return}
  if(a2==='rg-wiz-prev'){e.preventDefault();rgCollectStep();window.rgNewStep=Math.max(1,(window.rgNewStep||1)-1);render();window.scrollTo?.(0,0);return}
  if(a2==='rg-wiz-cancel'){e.preventDefault();window.rgNewStep=1;window.rgNewData=null;window.rgPickedNodes=[];window.rgPoolKw='';go('resource-groups');return}
  if(a2==='rg-wiz-submit'){e.preventDefault();rgCollectStep();if(!String(window.rgNewData?.name||'').trim()){toast('请输入资源组名称');return}if(!(window.rgPickedNodes||[]).length){toast('请至少选择一个节点');return}rgCreateFromWizard();return}
  if(a2==='rg-edit'){const g=rgById(id2);if(!g)return;if(role!=='sys'){toast('仅系统管理员可编辑资源组');return}rgFormModal(g);return}
  if(a2==='rg-del'){
    const g=rgById(id2);if(!g)return;
    if(role!=='sys'){toast('仅系统管理员可删除资源组');return}
    const nodeN=rgNodes(g.id).length,svcN=rgUsageCount(g.id,'svc'),taskN=rgUsageCount(g.id,'task');
    const busy=(svcN+taskN)?('；当前有 '+svcN+' 个部署服务、'+taskN+' 个训练任务关联该资源组，请先迁移任务，否则相关服务将不可用'):'';
    openModal('删除资源组',`<p>确定删除“${esc(g.name)}”吗？此操作不可恢复。</p><div class="banner warning">删除后资源组及其 ${nodeN} 个节点将从平台移除${busy}。</div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button>${(svcN+taskN)?'<button class="btn danger" disabled>存在关联引用，无法删除</button>':`<button class="btn danger" data-action="rg-del-confirm" data-id="${g.id}">确认删除</button>`}</div>`);
    return;
  }
  if(a2==='rg-del-confirm'){
    const g=rgById(id2);if(!g)return;const svcN=rgUsageCount(g.id,'svc'),taskN=rgUsageCount(g.id,'task');if(svcN+taskN){toast(`该资源组仍被 ${svcN} 个服务、${taskN} 个任务引用，请先迁移`);return}db.resourceGroups=(db.resourceGroups||[]).filter(x=>x.id!==g.id);if(db.resourceNodes)delete db.resourceNodes[g.id];
    addLog('删除资源组',g.name);saveDB();closeModal();go('resource-groups');toast('资源组已删除');return;
  }
  if(a2==='rg-node-sched'){
    const gid=el.dataset.g,name=el.dataset.node,nd=rgNodes(gid).find(x=>x.name===name);if(!nd)return;
    nd.sched=nd.sched===false;addLog(nd.sched?'恢复节点调度':'停止节点调度',name);saveDB();render();
    toast(nd.sched?'节点已恢复调度':'节点已停止调度，不再接收新任务');return;
  }
  /* ---- 告警 ---- */
  if(a2==='route-alerts'){go('alerts');return}
  if(a2==='alert-tab'){e.preventDefault();window.alertTab=el.dataset.tab;if(currentRoute.page!=='alerts')go('alerts');else render();return}
  if(a2==='alert-refresh'){toast('告警数据已刷新');return}
  if(a2==='alert-rule-cancel'){window.alertTab='rules';go('alerts');return}
  if(a2==='alert-ev-all'){const boxes=[...document.querySelectorAll('.ev-table [name="events"]')];const allOn=boxes.length&&boxes.every(x=>x.checked);boxes.forEach(x=>x.checked=!allOn);const c=document.querySelector('[data-ev-count]');if(c)c.textContent=String(allOn?0:boxes.length);toast(allOn?'已取消全部事件':'已选中全部事件');return}
  if(a2==='alert-notify-pick'){const gs=db.notifyGroups||[];openModal('选择通知对象',`<div class="banner">选择通知组会把组内成员账号填入通知对象，也可以在表单中直接填写成员账号。</div><div class="checks">${gs.map(g=>`<label><input type="checkbox" name="pickGroup" value="${esc(g.accounts||'')}"> ${esc(g.name)}（${esc(g.accounts||'未维护账号')}）</label>`).join('')}</div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button type="button" class="btn primary" data-action="alert-notify-apply">填入</button></div>`);return}
  if(a2==='alert-notify-apply'){const picked=[...document.querySelectorAll('[name="pickGroup"]:checked')].map(x=>x.value).filter(Boolean);const input=document.querySelector('[name="notifyTo"]');if(input&&picked.length)input.value=[...new Set(picked.join('、').split(/[、,，\s]+/).filter(Boolean))].join('、');closeModal();toast(picked.length?'已填入通知对象':'未选择通知组');return}
  if(a2==='alert-search'){const q=document.querySelector('#alertQ')?.value.trim()||'';window.alertFilter={...(window.alertFilter||{}),q};render();return}
  if(a2==='alert-reset'){window.alertFilter={};render();return}
  if(a2==='alert-detail'){go('alert/'+id2);return}
  if(a2==='alert-ack'){const x=alertById(id2);if(!x)return;x.status='已确认';addLog('确认告警',x.id+' '+x.event);saveDB();closeModal();render();toast('告警已确认');return}
  if(a2==='alert-close'){const x=alertById(id2);if(!x)return;x.status='已关闭';addLog('关闭告警',x.id+' '+x.event);saveDB();closeModal();render();toast('告警已关闭');return}
  if(a2==='alert-mute'){
    const x=alertById(id2);if(!x)return;
    openModal('屏蔽告警',`<p>屏蔽后该告警在此时间窗内不再推送通知，历史记录保留。</p><form id="alertMuteForm"><input type="hidden" name="rid" value="${x.id}"><div class="form-grid">
      <label class="field"><span>屏蔽时长</span><select class="select" name="dur">${['1 小时','8 小时','24 小时','永久'].map(y=>`<option ${y==='8 小时'?'selected':''}>${y}</option>`).join('')}</select></label>
      <label class="field full"><span>屏蔽原因</span><input class="input" name="note" placeholder="如：节点计划内维护"></label>
    </div><div class="toolbar-end"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">确认屏蔽</button></div></form>`);
    return;
  }
  if(a2==='alert-rule-new'){if(role!=='sys'){toast('仅系统管理员可新建告警规则');return}window.alertTab='rules';go('alert-rule-new');return}
  if(a2==='alert-rule-view'){const r=(db.alertRules||[]).find(x=>x.id===id2);if(!r)return;window.alertTab='rules';go('alert-rule/'+r.id);return}
  if(a2==='alert-rule-edit'){const r=(db.alertRules||[]).find(x=>x.id===id2);if(!r)return;window.alertTab='rules';go('alert-rule-edit/'+r.id);return}
  if(a2==='alert-rule-del'){
    const r=(db.alertRules||[]).find(x=>x.id===id2);if(!r)return;
    db.alertRules=db.alertRules.filter(x=>x.id!==id2);addLog('删除告警规则',r.name);saveDB();render();toast('规则已删除');return;
  }
  if(a2==='notify-new'){notifyGroupModal(null);return}
  if(a2==='notify-edit'){const g=(db.notifyGroups||[]).find(x=>x.id===id2);if(g)notifyGroupModal(g);return}
  if(a2==='notify-test'){const g=(db.notifyGroups||[]).find(x=>x.id===id2);if(!g)return;addLog('测试发送通知组',g.name);saveDB();toast('测试通知已发送至 '+(g.members||g.name));return}
  if(a2==='notify-del'){
    const g=(db.notifyGroups||[]).find(x=>x.id===id2);if(!g)return;
    if((db.alertRules||[]).some(r=>r.notifyGroup===g.name)){toast('该通知组仍被告警规则引用，请先调整规则');return}
    db.notifyGroups=db.notifyGroups.filter(x=>x.id!==id2);addLog('删除通知组',g.name);saveDB();render();toast('通知组已删除');return;
  }
});
document.addEventListener('change',e=>{if(e.target.id==='rgNodeGroupFilter'){window.rgNodeFilter=e.target.value;render();return}});
document.addEventListener('change',e=>{
  if(e.target.matches('[data-alert-filter]')){
    window.alertFilter={...(window.alertFilter||{}),[e.target.dataset.alertFilter]:e.target.value};render();return;
  }
  if(e.target.id==='ruleModuleSelect'){
    const module=e.target.value,first=alertEventsByModule(module).slice(0,1).map(x=>x.name);
    const box=document.querySelector('.ev-table');
    if(box){const tmp=document.createElement('div');tmp.innerHTML=alertRuleEventsTable(module,first);box.replaceWith(tmp.firstElementChild)}
    const c=document.querySelector('[data-ev-count]');if(c)c.textContent=String(first.length);
    const ts=ALERT_TARGETS[module]||['全部'],tsel=document.querySelector('#ruleTargetSelect');
    if(tsel){tsel.innerHTML=ts.map(t=>`<option>${t}</option>`).join('')}
    const nr=document.querySelector('#ruleNodeRow');if(nr)nr.hidden=true;
    return}
  if(e.target.id==='ruleTargetSelect'){const nr=document.querySelector('#ruleNodeRow');if(nr)nr.hidden=e.target.value!=='指定加速卡节点';return}
  if(e.target.matches('[data-rule-toggle]')){
    const r=(db.alertRules||[]).find(x=>x.id===e.target.dataset.ruleToggle);if(!r)return;
    r.enabled=e.target.checked;addLog(r.enabled?'启用告警规则':'停用告警规则',r.name);saveDB();render();toast('规则已'+(r.enabled?'启用':'停用'));return;
  }
  if(e.target.name==='events'&&e.target.closest('.ev-table')){const c=document.querySelector('[data-ev-count]');if(c)c.textContent=String(document.querySelectorAll('.ev-table [name="events"]:checked').length);return}
});
document.addEventListener('submit',e=>{
  const f=e.target,fid=f.getAttribute('id')||'';
  if(fid==='rgForm'){
    e.preventDefault();const d=new FormData(f),g=rgById(d.get('rid'));if(!g)return;
    const name=demoText(d.get('name'),g.name),scenes=d.getAll('scenes');
    g.name=name;g.scenes=scenes.length?scenes:g.scenes;g.desc=String(d.get('desc')||'').trim();
    addLog('编辑资源组',g.name);saveDB();closeModal();render();toast('资源组已保存');return;
  }
  if(fid==='alertRuleForm'){
    e.preventDefault();const d=new FormData(f),id=d.get('rid'),events=d.getAll('events');
    if(!events.length){toast('请至少选择一个告警事件');return}
    const rawName=String(d.get('name')||'').trim();if(!rawName){toast('请输入规则名称');return}
    if(!/^[\u4e00-\u9fa5A-Za-z][\u4e00-\u9fa5A-Za-z0-9\s-]{0,19}$/.test(rawName)){toast('规则名称需以中文或字母开头，20 字以内，仅支持中文、字母、数字、空格和短横线');return}
    const module=String(d.get('module')||'节点'),target=String(d.get('target')||'');
    const nodes=target==='指定加速卡节点'?d.getAll('ruleNodes'):[];
    if(target==='指定加速卡节点'&&!nodes.length){toast('请至少选择一个加速卡节点');return}
    const now=new Date().toLocaleString('zh-CN',{hour12:false});
    const payload={name:rawName,module,target,nodes,events,event:events.join('、'),
      level:alertEventMeta(events[0]).level||'紧急',notifyTo:String(d.get('notifyTo')||'').trim()||'test0924',
      notifyWay:ALERT_NOTICE,enabled:d.get('enabled')==='on',noticeOn:d.get('noticeOn')==='on',updated:now};
    if(id){const r=alertRuleById(id);if(!r)return;Object.assign(r,payload);addLog('编辑告警规则',rawName)}
    else{db.alertRules.unshift({id:'WAT'+new Date().toISOString().replace(/\D/g,'').slice(0,11),created:now,updated:now,...payload});addLog('新建告警规则',rawName)}
    saveDB();window.alertTab='rules';go('alerts');toast(id?'规则已保存':'规则已创建');return;
  }
  if(fid==='notifyForm'){
    e.preventDefault();const d=new FormData(f),id=d.get('rid'),ways=d.getAll('ways');
    if(!ways.length)ways.push('站内信');
    const rawName=String(d.get('name')||'').trim();if(!rawName){toast('请输入通知组名称');return}const accounts=String(d.get('accounts')||'').trim();const list=accounts.split(/[、,，\s]+/).filter(Boolean);if(!list.length){toast('请输入至少一个成员账号');return}const known=new Set((db.idpAccounts||[]).map(x=>x.account)),bad=list.filter(a=>!known.has(a));if(bad.length){toast('以下账号未在公共与业务支撑平台中：'+bad.join('、'));return}
    const payload={name:rawName,ways,accounts,memberCount:list.length,
      desc:String(d.get('desc')||'').trim(),window:d.get('window'),enabled:d.get('enabled')==='on'};
    if(id){const g=(db.notifyGroups||[]).find(x=>x.id===id);if(!g)return;Object.assign(g,payload);addLog('编辑通知组',payload.name)}
    else{db.notifyGroups.push({id:'NG-0'+((db.notifyGroups||[]).length+1),creator:roles[role]||'系统管理员',...payload});addLog('新建通知组',payload.name)}
    saveDB();closeModal();render();toast(id?'通知组已保存':'通知组已创建');return;
  }
  if(fid==='alertMuteForm'){
    e.preventDefault();const d=new FormData(f),x=alertById(d.get('rid'));if(!x)return;
    x.status='已屏蔽';x.muteDur=d.get('dur');x.muteNote=d.get('note')||'未填写';
    addLog('屏蔽告警',x.id+' '+x.event);saveDB();closeModal();render();toast('告警已屏蔽 '+x.muteDur);return;
  }
});

// 首屏渲染放到所有页面函数与监听就绪之后，避免首屏取到尚未定义的页面实现
/* ===== 字段级帮助提示 ===== */
const FEATURE_HELP={
  '模型名称':'平台内唯一的模型名称，创建后不可修改，用于模型目录、部署和审批展示。',
  '模型分类':'模型所属业务类别，如自然语言处理、多模态、计算机视觉等。',
  '模型标签':'用于检索和筛选模型的能力或属性标识，最多选择 5 个。',
  '模型网络':'模型使用的骨干网络结构，如 Qwen、ChatGLM、Baichuan 等；没有可选时选“其他”手输。',
  '模型框架':'模型训练/推理使用的国产深度学习框架，如 MindSpore；没有可选时选“其他”手输。',
  '参数量':'模型参数规模，如 7B、72B、671B（MoE），用于评估资源需求。',
  '应用软件名称':'模型面向的应用系统名称，从平台维护的应用系统名称字典中选择；不在列表中时选「其他」手动录入。部署服务名称会自动拼装流水号、模型名称与应用软件名称。',
  '预估算力卡类型':'模型部署预计使用的加速卡型号，客户侧为昇腾 910B-3 或 Atlas 300I DUO；在「镜像选择」步骤填写实际部署规格。',
  '预估算力卡数量':'模型部署预计占用的算力卡总数，按「镜像选择」步骤填写的实际部署规格统计。',
  '模型用途描述':'说明模型解决的问题、适用场景和使用限制，便于审核与业务方选型。',
  '文件格式':'模型权重文件的格式，如 bin、safetensors、ckpt；其他格式可选“其他”手输。',
  '模型文件来源':'模型文件统一通过对象存储导入，填写对象存储地址即可。',
  '模型权重文件':'从对象存储中选择已上传的模型权重文件（safetensors / bin / pt / ckpt / tar.gz 等），不含推理镜像包。',
  '对象存储地址':'模型文件所在的对象存储路径，格式如 s3://bucket/path/ 或 oss://bucket/path/。',
  '生成式人工智能服务备案证明':'生成式人工智能服务上线前需提供的备案证明材料。',
  '境内深度合成服务算法备案证明':'涉及图像、语音或视频生成的深度合成模型需提供算法备案证明。',
  '模型评测报告':'第三方测试中心出具的模型性能、安全、偏见与鲁棒性评测报告。',
  '部门领导签字的《模型引入申请单》':'模型引入审批单，需部门领导签字；本原型中为选填材料。',
  '服务名称':'部署服务的调用名称，按推理服务名称规范化规则组成。',
  '推理服务名称':'由「系统部署流水号 + 模型名称 + 应用软件名称 + 自定义」组成，前三段由平台自动拼装，仅填写自定义后缀，且全平台唯一；管理员可在服务详情中修改。',
  '系统部署流水号':'平台自动生成的系统部署流水号，用于唯一标识本次模型部署，不可修改。',
  '申请名称':'本次模型部署对应的申请名称，默认取所部署的模型名称，可修改。',
  '应用系统名称':'使用该推理服务的业务应用系统名称，来源于「字典管理」中的应用系统名称字典（如立法、信访、预算）。',
  '自定义':'推理服务名称的自定义后缀，用于区分环境或业务场景，选填。',
  '访问类型':'部署对象类型，当前为模型部署服务。',
  '模型配置':'选择需要部署的模型；模型须已完成上架且开通模型部署能力。',
  '挂载路径':'模型文件在容器内的挂载目录，例如 /model。',
  '推理镜像':'运行模型推理服务的容器镜像，从本厂商维护的镜像资源中选择。',
  '镜像选择':'从本厂商「模型资源管理 → 镜像资源」中选择推理镜像，选择后再指定对应版本。',
  '镜像版本':'镜像的具体版本，选择镜像后自动列出该镜像已导入的版本。',
  '镜像工作空间':'容器启动后的默认工作目录，例如 /workspace。',
  '实例数下限':'部署时可创建的最小实例数，用于约束弹性伸缩下界。',
  '实例数上限':'部署时可创建的最大实例数，用于约束弹性伸缩上界。',
  '单实例节点数下限':'单个实例至少占用的节点数量。',
  '单节点卡数下限':'每个节点至少占用的加速卡数量。',
  '单实例/节点CPU下限':'单个实例（节点）至少需要的 CPU 核数。',
  '单实例/节点内存下限':'单个实例（节点）至少需要的内存容量，单位 GB。',
  '部署方式':'标准部署为单副本单实例；分布式部署为单副本多实例协同运行，适用于多机并行模型。',
  '部署状态':'部署工作负载类型：Deployment 适合无状态应用，StatefulSet 适合需要副本有序的应用。',
  '资源组':'服务运行使用的算力资源组；弹性扩展资源组按共享卡池分配，固定算力资源组提供固定卡独占保障。',
  '实例总数配置':'服务运行的实例数量，实例越多并发能力越强，占用的资源也按实例数倍增。',
  '运行实例':'在线服务同时运行的实例个数。',
  '单实例资源配置':'单个实例占用的加速卡、CPU 和内存规格。',
  '使用加速卡':'单个实例占用的加速卡数量，不能超过资源组剩余可用卡数。',
  '使用CPU':'单个实例占用的 CPU 核数。',
  '使用内存':'单个实例占用的内存大小，单位 GB。',
  '工作空间':'容器启动后的默认工作目录。',
  '启动命令':'容器启动时执行的命令；使用镜像时可保留镜像内置的默认启动命令。',
  '服务访问方式':'配置服务对外暴露的端口、协议和访问范围；容器端口为镜像内监听端口，暴露端口为平台对外提供服务的端口。',
  '容器端口':'镜像内推理服务实际监听的端口号。',
  '暴露端口':'平台对外暴露给其他服务或应用调用的端口号。',
  '容器内完整地址':'容器内部访问推理服务的完整地址，包含本机地址、端口和路径。',
  '协议':'服务暴露使用的网络协议，HTTP 或 HTTPS。',
  '暴露范围':'服务允许被哪些范围访问：平台内或外部。',
  '环境变量':'传给容器运行时的键值对配置，用于覆盖镜像默认参数。',
  '变量名':'环境变量的名称。',
  '变量值':'环境变量对应的取值。',
  '代码配置':'将代码或数据集存储路径挂载到容器内部目录的配置。',
  '代码 / 数据集存储路径':'代码或数据集在平台存储中的路径。',
  '映射的容器内部目录':'平台存储路径映射到容器内的目标目录，需以 / 开头。',
  '读写权限':'容器对该挂载目录是否具有写权限。',
  '请求限流':'限制服务的请求速率或并发数，避免过载；可按单实例 QPS 或单副本并发设置。',
  '内容安全审核':'是否对模型输入输出开启内容安全审核。',
  '业务类型':'服务所属的业务分类，用于运营统计和审计。',
  '控制台类型':'容器是否开放交互终端及终端类型。',
  '自动重启':'容器异常退出后是否由平台自动重启。',
  '用户 UID':'容器内运行进程使用的用户 ID。',
  '文件系统组':'容器内运行进程使用的文件系统组 ID。',
  '停止超时':'停止容器时等待优雅退出的最长时间，单位秒。',
  '主机时区':'容器挂载的宿主机时区文件路径。',
  '配置文件':'将宿主机配置文件挂载到容器内的配置项。',
  '健康检查':'通过启动、就绪、存活三类探针判断容器实例是否健康。',
  '滚动更新':'服务版本更新时的实例替换策略。',
  '资源组名称':'资源组的唯一名称；创建后不支持扩容，需要调整请新建资源组。',
  '适用场景':'资源组面向的业务场景，如训练、微调、推理。',
  '资源类型':'资源组提供的算力资源类型，如加速卡或 CPU。',
  '加速卡类型':'资源组内加速卡的型号，如昇腾 910B-3、Atlas 300I DUO。',
  '所属集群':'资源组绑定的算力集群/业务域。',
  '节点数':'资源组当前包含的算力节点数量。',
  '创建时间':'记录创建的时间。',
  '资源池名称':'算力资源池名称；资源池是资源组在平台侧的归属与配额边界。',
  '算力集群':'资源池绑定并管理的算力集群/业务域 master。',
  '算力资源类型':'资源池包含的资源类型，如加速卡、CPU。',
  '加速卡节点数':'已纳管加速卡节点数 / 资源池节点总数。',
  '加速卡数':'已分配加速卡数 / 资源池加速卡总数。',
  'CPU节点数':'已纳管 CPU 节点数 / 资源池 CPU 节点总数。',
  'CPU核数':'已分配 CPU 核数 / 资源池 CPU 总核数。',
  '更新时间':'最近一次资源统计或配置变更的时间。',
  '告警单号':'告警事件的唯一编号，可点击进入事件详情。',
  '告警事件':'触发告警的具体事件名称。',
  '监控模块':'告警所属的监控模块，如资源池、节点、存储、模型服务。',
  '监控对象':'产生告警的具体资源或实例。',
  '事件等级':'告警严重程度，用于安排处置优先级。',
  '所属告警规则':'触发该告警的规则名称。',
  '通知对象':'告警发生时接收通知的通知组或成员账号。',
  '通知方式':'告警通知的发送渠道，如站内信、短信、邮件。',
  '告警时间':'告警首次触发的时间。',
  '规则名称':'告警规则的名称，需以中文或字母开头，20 字以内。',
  '成员数':'通知组内包含的账号数量。',
  '成员账号':'通知组内接收通知的公共与业务支撑平台账号。',
  '创建人':'创建该记录的用户或角色。',
  '模型状态':'模型当前所处的流程状态，如草稿、审核中、待部署、已上架等。',
  '模型版本':'模型版本的语义化版本号，用于区分同一模型的迭代。',
  '所属厂商':'模型或资源归属的厂商单位，决定数据隔离范围。',
  '模型来源':'模型的产生方式，如原始上传、模型调优、内置模型仓库等。',
  '模型介绍':'模型的历史介绍信息；当前版本详情页已不再展示。',
  '操作配置':'模型已开通的操作能力配置，包括增量预训练、微调、偏好对齐、蒸馏、压缩和评估；模型部署与模型预览不在操作配置中。',
  '评估状态':'模型功能与安全评估的当前状态，如待评估、待确认、已通过、未通过。',
  '综合结论':'模型评估各项检查结果的汇总结论。',
  '报告编号':'确认版模型评估报告的唯一编号。',
  '检查项':'评估检测的具体检查内容。',
  '检查口径':'该项检查的判定标准或指标口径。',
  '应用名称':'业务应用的名称，用于申请调用模型服务。',
  'AppCode':'应用调用模型服务的身份编码，用于鉴权和调用统计。',
  '关联服务':'应用可以调用的部署服务列表。',
  '限流策略':'应用调用服务的限流方式与阈值。',
  '过期时间':'应用调用凭证的失效时间。',
  '应用描述':'应用用途、使用场景等说明。',
  '调用凭证':'应用调用服务时使用的 AppCode 与密钥，用于身份校验。',
  '厂商':'平台接入的模型厂商单位。',
  '厂商角色':'厂商单位内的用户角色，当前为厂商普通用户。',
  '已授权菜单':'该厂商角色可以访问的功能菜单。',
  '固定卡数':'固定分配给模型的专属算力卡数量，不参与弹性回收。',
  '动态卡上限':'模型可弹性使用的动态卡上限，空闲时自动释放。',
  '保障场景':'固定卡保障的业务场景，如重大活动、核心业务。',
  '占用情况':'资源组当前资源占用程度，空闲或拥挤。',
  '管理IP':'算力节点的带内管理 IP 地址。',
  '机柜位置':'算力节点所在机房机柜位置。',
  '卡数':'算力节点安装的加速卡数量。',
  'CPU / 内存':'算力节点的 CPU 核数与内存容量。'
};
function helpFor(raw){
  const clean=String(raw||'').replace(/[?？*＊]/g,'').replace(/（[^）]*）/g,'').replace(/\([^)]*\)/g,'').replace(/\s+/g,' ').trim();
  if(!clean)return '';
  if(FEATURE_HELP[clean])return FEATURE_HELP[clean];
  const keys=Object.keys(FEATURE_HELP).sort((a,b)=>b.length-a.length),hit=keys.find(k=>clean.includes(k));
  return hit?FEATURE_HELP[hit]:`用于填写或查看「${clean}」字段的信息。`;
}
function decorateHelp(root){
  if(!root||!root.querySelectorAll)return;
  const nodes=root.querySelectorAll('label, th, .app-form-label, .field > span, .detail > label, .model-basic-grid > div > span, .attachment-info > strong, .df-fixed');
  nodes.forEach(el=>{
    if(el.querySelector('.q-help'))return;
    if(el.querySelector('input[type="checkbox"],input[type="radio"]'))return;
    const text=(el.textContent||'').replace(/\s+/g,' ').replace(/[*＊]/g,'').trim();
    if(!text||text==='操作'||text.length>42)return;
    if(el.closest('.q-help'))return;
    const btn=document.createElement('span');
    btn.className='q-help';btn.textContent='?';btn.setAttribute('role','button');btn.setAttribute('tabindex','0');btn.setAttribute('aria-label','字段说明');btn.dataset.help=helpFor(text);
    el.insertBefore(btn,el.firstChild);
  });
}
function showHelpPopover(target){
  let pop=document.querySelector('#helpPopover');
  if(!pop){pop=document.createElement('div');pop.id='helpPopover';pop.className='help-popover';document.body.appendChild(pop)}
  pop.textContent=target.dataset.help||'';
  pop.classList.add('show');
  const r=target.getBoundingClientRect(),w=Math.min(300,window.innerWidth-16);
  pop.style.maxWidth=w+'px';
  const left=Math.min(Math.max(8,r.left),Math.max(8,window.innerWidth-w-8));
  let top=r.bottom+8;
  if(top+pop.offsetHeight>window.innerHeight-8)top=Math.max(8,r.top-pop.offsetHeight-8);
  pop.style.left=left+'px';pop.style.top=top+'px';
}
function hideHelpPopover(){const p=document.querySelector('#helpPopover');if(p)p.classList.remove('show')}
document.addEventListener('click',e=>{
  const q=e.target.closest('.q-help');
  if(q){e.preventDefault();e.stopPropagation();showHelpPopover(q);return}
  if(!e.target.closest('#helpPopover'))hideHelpPopover();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideHelpPopover()});
window.addEventListener('scroll',hideHelpPopover,true);
window.addEventListener('resize',hideHelpPopover);
const helpObserver=new MutationObserver(()=>{decorateHelp(document.querySelector('#app'));decorateHelp(document.querySelector('#modalRoot'))});
const appRoot=document.querySelector('#app'),modalRoot=document.querySelector('#modalRoot');
if(appRoot)helpObserver.observe(appRoot,{childList:true,subtree:true});
if(modalRoot)helpObserver.observe(modalRoot,{childList:true,subtree:true});

render();

document.addEventListener('change',e=>{
  if(e.target.id!=='imagePkgSelect')return;
  const opt=e.target.selectedOptions?e.target.selectedOptions[0]:null;
  const size=opt&&opt.dataset?opt.dataset.size:'';
  const box=document.querySelector('#imageFileSize');
  if(box)box.textContent=size?String(Math.round(parseSizeGB(size)*1024)):'-';
  syncImageUploadBtn();
});

/* ===== 模型权重文件树形选择交互 ===== */
document.addEventListener('click',e=>{
  const item=e.target.closest('[data-wft-file]');
  if(item){
    const inp=document.querySelector('#objectPath');
    if(inp){inp.value=item.dataset.wftFile||'';syncWeightFileTreeSelection()}
    return;
  }
  const folder=e.target.closest('[data-wft-folder]');
  if(folder){
    const branch=folder.closest('.wft-branch');
    if(branch)branch.classList.toggle('collapsed');
    return;
  }
});


/* ===== 服务 · 在线调试 ===== */
function debugUserToken(){return 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkZW1vLXVzZXIiLCJyb2xlIjoiYWRtaW4ifQ.demo_token_value'}
function debugStateFor(s){
  window.serviceDebugStates=window.serviceDebugStates||{};
  if(!window.serviceDebugStates[s.id]){
    const c=s.config||{},m=model(s.model);
    window.serviceDebugStates[s.id]={
      access:c.accessName||s.name||'inference',method:'POST',
      url:c.externalAddress||c.internalAddress||s.endpoint||'',
      paramType:'Body',bodyMode:'raw',
      body:'{\n  "model": "'+((m&&m.name)||'')+'",\n  "messages": [{"role": "user", "content": "你好，请介绍一下你的能力"}]',
      binaryName:'',binarySize:0,params:[],
      headers:[{key:'Authorization',value:debugUserToken()}],response:null
    };
  }
  return window.serviceDebugStates[s.id];
}
function debugKvRowHtml(kind,it,i){
  return '<div class="dbg-kv-row"><input class="input" data-dbg-kv-key="'+kind+'" data-index="'+i+'" placeholder="'+(kind==='params'?'参数名':'Header 名')+'" value="'+esc(it.key||'')+'"><input class="input" data-dbg-kv-val="'+kind+'" data-index="'+i+'" placeholder="'+(kind==='params'?'参数值':'Header 值')+'" value="'+esc(it.value||'')+'"><button type="button" class="btn small" data-dbg-delrow="'+kind+'" data-index="'+i+'">删除</button></div>';
}
function dbgResponseHtml(resp){
  if(!resp)return '<div class="dbg-empty"><div class="dbg-empty-icon">▤</div><div>暂无响应信息</div></div>';
  const lines=String(resp.body||'').split('\n');
  const headers=Object.entries(resp.headers||{}).map(([k,v])=>`<div class="dbg-hdr-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('');
  return `<div class="dbg-resp-meta"><span class="dbg-code ${resp.status<400?'ok':'err'}">${resp.status}</span><span class="dbg-status-text">${esc(resp.statusText||'')}</span><span class="dbg-ms">${resp.ms}</span><span class="dbg-time">${esc(resp.time)}</span></div>
  <div class="dbg-resp-block"><h4>响应头</h4><div class="dbg-hdrs">${headers}</div></div>
  <div class="dbg-resp-block"><h4>响应体</h4><div class="dbg-body-lines">${lines.map((ln,i)=>`<div class="dbg-bl"><i>${i+1}</i><span>${esc(ln||' ')}</span></div>`).join('')}</div></div>`;
}
function serviceDebugPage(s,m){
  const st=debugStateFor(s),c=s.config||{};
  const accessName=c.accessName||s.name||'inference';
  const bodyPane=`<div class="dbg-pane" data-dbg-pane="Body" ${st.paramType==='Body'?'':'hidden'}>
      <div class="dbg-line"><label>参数配置</label><div class="dbg-radios"><label class="dbg-radio"><input type="radio" name="dbgBodyMode" value="raw" ${st.bodyMode==='raw'?'checked':''} data-dbg-bmode> raw</label><label class="dbg-radio"><input type="radio" name="dbgBodyMode" value="binary" ${st.bodyMode==='binary'?'checked':''} data-dbg-bmode> binary</label></div></div>
      <div class="dbg-body-pane" data-dbg-bodymode="raw" ${st.bodyMode==='raw'?'':'hidden'}>
        <textarea class="dbg-textarea" id="dbgBody" rows="5" placeholder="请输入请求体内容（JSON）">${esc(st.body||'')}</textarea>
      </div>
      <div class="dbg-body-pane" data-dbg-bodymode="binary" ${st.bodyMode==='binary'?'':'hidden'}>
        <div class="dbg-file-row"><input type="file" id="dbgBinaryFile" accept="image/*" data-dbg-file><span class="dbg-file-name">${esc(st.binaryName||'未选择文件')}</span></div>
        <div class="field-help">binary 模式可上传文件，支持常见图片格式（jpg / jpeg / png / gif / webp / bmp），单个文件最大 10MB</div>
      </div>
    </div>`;
  const paramsPane=`<div class="dbg-pane" data-dbg-pane="Params" ${st.paramType==='Params'?'':'hidden'}>
      <div class="dbg-kv-list" data-dbg-kv-list="params">${(st.params||[]).length?(st.params||[]).map((it,i)=>debugKvRowHtml('params',it,i)).join(''):'<div class="dbg-kv-empty">暂无查询参数，点击下方按钮添加</div>'}</div>
      <button type="button" class="btn small soft" data-dbg-addrow="params">＋ 添加参数</button>
    </div>`;
  const headersPane=`<div class="dbg-pane" data-dbg-pane="Headers" ${st.paramType==='Headers'?'':'hidden'}>
      <div class="dbg-kv-list" data-dbg-kv-list="headers">${(st.headers||[]).length?(st.headers||[]).map((it,i)=>debugKvRowHtml('headers',it,i)).join(''):'<div class="dbg-kv-empty">暂无请求头，点击下方按钮添加</div>'}</div>
      <button type="button" class="btn small soft" data-dbg-addrow="headers">＋ 添加请求头</button>
    </div>`;
  return `<div class="sdbg" id="serviceDebug">
  ${panel('参数输入',`<div class="dbg-box">
    <div class="dbg-line dbg-url-line">
      <label>请求地址</label>
      <div class="dbg-url-ctrls">
        <select class="select dbg-access" id="dbgAccess" data-dbg-access><option value="${esc(accessName)}">${esc(accessName)}</option></select>
        <select class="select dbg-method" id="dbgMethod" data-dbg-method>${['GET','POST'].map(x=>`<option value="${x}" ${st.method===x?'selected':''}>${x}</option>`).join('')}</select>
        <input class="input dbg-url" id="dbgUrl" data-dbg-url value="${esc(st.url||'')}" placeholder="请输入请求地址">
      </div>
    </div>
    <div class="dbg-line">
      <label>参数类型</label>
      <div class="dbg-radios">${['Body','Params','Headers'].map(x=>`<label class="dbg-radio"><input type="radio" name="dbgParamType" value="${x}" ${st.paramType===x?'checked':''} data-dbg-ptype> ${x}</label>`).join('')}</div>
    </div>
    ${bodyPane}${paramsPane}${headersPane}
    <div class="dbg-send-row"><button type="button" class="btn primary dbg-send" data-dbg-send>发送请求</button></div>
  </div>`)}
  ${panel('响应信息',`<div id="dbgResponse" class="dbg-response">${dbgResponseHtml(st.response)}</div>`)}
</div>`;
}
function dbgSendRequest(s){
  const st=debugStateFor(s);
  const urlEl=document.querySelector('#dbgUrl');if(urlEl)st.url=urlEl.value.trim();
  const bodyEl=document.querySelector('#dbgBody');if(bodyEl)st.body=bodyEl.value;
  if(!st.url){toast('请输入请求地址');return}
  if(st.paramType==='Body'&&st.bodyMode==='binary'&&!st.binaryName){toast('请先选择要上传的图片文件');return}
  const now=new Date(),fmt=n=>String(n).padStart(2,'0');
  const timeStr=`${now.getFullYear()}.${fmt(now.getMonth()+1)}.${fmt(now.getDate())} ${fmt(now.getHours())}:${fmt(now.getMinutes())}:${fmt(now.getSeconds())}`;
  const reqId='req-'+Math.random().toString(36).slice(2,10);
  let respBody;
  if(st.method==='GET'){
    respBody=JSON.stringify({object:'list',data:[{id:'chatcmpl-demo-001',object:'chat.completion',created:1766412345,model:(model(s.model)||{}).name||'model'}]},null,2);
  }else if(st.paramType==='Body'&&st.bodyMode==='binary'){
    respBody=JSON.stringify({id:'img-'+Math.random().toString(36).slice(2,8),object:'image.analysis',file:st.binaryName,size:st.binarySize,result:'图片已解析：检测到 3 个文本区域，内容识别完成。'},null,2);
  }else{
    respBody=JSON.stringify({id:'chatcmpl-demo-001',object:'chat.completion',created:1766412345,model:(model(s.model)||{}).name||'',choices:[{index:0,message:{role:'assistant',content:'北京故宫，又称紫禁城，是明清两代的皇家宫殿，位于北京中轴线的中心，是中国古代宫廷建筑之精华。'},finish_reason:'stop'}],usage:{prompt_tokens:18,completion_tokens:96,total_tokens:114}},null,2);
  }
  st.response={status:200,statusText:'OK',ms:532,time:timeStr,headers:{'content-type':'application/json; charset=utf-8','content-length':String(respBody.length),'x-request-id':reqId,date:now.toUTCString()},body:respBody};
  const box=document.querySelector('#dbgResponse');if(box)box.innerHTML=dbgResponseHtml(st.response);
  addLog('服务在线调试',s.name||'');saveDB();
}
function dbgCurrentService(){return (typeof currentRoute!=='undefined'&&currentRoute&&currentRoute.page==='service')?service(currentRoute.id):null}
function dbgRefreshPage(){const s=dbgCurrentService();if(!s)return;const m=model(s.model);const el=document.querySelector('#serviceDebug');if(el)el.outerHTML=serviceDebugPage(s,m);}
document.addEventListener('input',e=>{
  if(!e.target.closest('#serviceDebug'))return;
  const s=dbgCurrentService();if(!s)return;const st=debugStateFor(s);
  if(e.target.id==='dbgUrl')st.url=e.target.value;
  else if(e.target.id==='dbgBody')st.body=e.target.value;
  else if(e.target.dataset.dbgKvKey){const idx=Number(e.target.dataset.index);if(st[e.target.dataset.dbgKvKey]&&st[e.target.dataset.dbgKvKey][idx])st[e.target.dataset.dbgKvKey][idx].key=e.target.value}
  else if(e.target.dataset.dbgKvVal){const idx=Number(e.target.dataset.index);if(st[e.target.dataset.dbgKvVal]&&st[e.target.dataset.dbgKvVal][idx])st[e.target.dataset.dbgKvVal][idx].value=e.target.value}
});
document.addEventListener('change',e=>{
  if(!e.target.closest('#serviceDebug'))return;
  const s=dbgCurrentService();if(!s)return;const st=debugStateFor(s);
  if(e.target.id==='dbgMethod')st.method=e.target.value;
  else if(e.target.id==='dbgAccess')st.access=e.target.value;
  else if(e.target.dataset&&e.target.dataset.dbgPtype!==undefined&&e.target.checked){st.paramType=e.target.value;dbgRefreshPage()}
  else if(e.target.dataset&&e.target.dataset.dbgBmode!==undefined&&e.target.checked){st.bodyMode=e.target.value;dbgRefreshPage()}
  else if(e.target.id==='dbgBinaryFile'){
    const f=e.target.files&&e.target.files[0];
    if(f){
      const isImg=/^image\//.test(f.type||'')||/\.(png|jpe?g|gif|webp|bmp)$/i.test(f.name||'');
      if(!isImg){toast('仅支持常见图片格式（jpg / jpeg / png / gif / webp / bmp）');e.target.value='';return}
      if(f.size>10*1024*1024){toast('文件大小不能超过 10MB');e.target.value='';return}
      st.binaryName=f.name;st.binarySize=f.size;
      const lbl=document.querySelector('.dbg-file-name');if(lbl)lbl.textContent=f.name;
    }
  }
});
document.addEventListener('click',e=>{
  if(!e.target.closest('#serviceDebug'))return;
  const s=dbgCurrentService();if(!s)return;const st=debugStateFor(s);
  if(e.target.closest('[data-dbg-send]')){dbgSendRequest(s);return}
  const add=e.target.closest('[data-dbg-addrow]');
  if(add){const k=add.dataset.dbgAddrow;(st[k]=st[k]||[]).push({key:'',value:''});dbgRefreshPage();return}
  const del=e.target.closest('[data-dbg-delrow]');
  if(del){const k=del.dataset.dbgDelrow,idx=Number(del.dataset.index);if(st[k])st[k].splice(idx,1);dbgRefreshPage();return}
});
/* ===== 工作台布局页签与按钮事件（不改业务） ===== */
document.addEventListener('click',e=>{
 const tab=e.target.closest('[data-wb-tab]');
 if(tab){const kind=tab.dataset.wbTab,val=tab.dataset.val;
  if(kind==='model'){window.wbModelTab=val;render(false)}
  else if(kind==='service'){window.wbServiceTab=val;render(false)}
  else if(kind==='dict'){render(false)}
  return}
 const rng=e.target.closest('[data-wb-range]');
 if(rng){window.wbRange=Number(rng.dataset.wbRange);render(false);return}
 if(e.target.closest('[data-action="wb-refresh"]')){render(false);toast('已刷新本地演示数据');return}
});
document.addEventListener('input',e=>{
 if(e.target.id==='wbDictSearch'){window.wbDictQ=e.target.value;const box=e.target.closest('.wb-listcard');if(box){const q=e.target.value.toLowerCase();const list=db.appSystems||[];const shown=list.map((x,i)=>({...x,_i:i})).filter(x=>!q||(x.name||'').toLowerCase().includes(q)||(x.code||'').toLowerCase().includes(q));const tb=box.querySelector('tbody');if(tb)tb.innerHTML=shown.map(x=>tr([esc(x.name),String((db.models||[]).filter(m=>m.appSoftware===x.name).length),`<button class="link" data-dict-action="edit" data-index="${x._i}">编辑</button> <button class="link danger-link" data-dict-action="delete" data-index="${x._i}">删除</button>`])).join('')||'<tr><td colspan="3" class="empty">暂无字典数据。</td></tr>';const c=box.querySelector('.wb-listbar .readonly');if(c)c.textContent='共 '+shown.length+' 条'}}
});
