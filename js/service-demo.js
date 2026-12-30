// 只为原型自带的两项服务提供样例。配置和运维任务仅补一次，时间序列按查询窗口生成，不写满浏览器存储。
const serviceDemo=(()=>{
  const minute=60000
  const stamp=at=>new Date(at).toLocaleString('sv-SE')
  const example=s=>s?.id==='S-2001'&&s.model==='M-1001'||s?.id==='S-2002'&&s.model==='M-1005'
  const wave=(at,i=0)=>.52+.23*Math.sin(at/212000+i)+.14*Math.cos(at/91000+i)+.08*Math.sin(at/27500+i)
  function body(s){
    if(!example(s))return ''
    return JSON.stringify({model:db.models.find(m=>m.id===s.model)?.name,messages:[{role:'user',content:'请用一句话介绍你能提供的帮助。'}],stream:false},null,2)
  }
  function fill(services){
    for(const s of services){
      if(!example(s))continue
      const project={projectName:'模型适配与部署',projectId:'DEMO-001',contextWindow:s.id==='S-2001'?'1M':'128K',precision:'BF16'}
      if(s.detailDemo){s.detailDemo={...project,...s.detailDemo};s.detailDemo.allocation??=allocation(s);continue}
      const a=s.id==='S-2001',tag=a?'信访':'立法',user=a?'张工':'李工'
      const now=Math.floor(Date.now()/minute)*minute
      const stop=s.status==='已停止'?now-12*minute:null
      s.detailDemo={at:now,stop,...project}
      const mountPath=a?'/models/deepseek-v4-pro':'/models/qwen-distill'
      const probe={Path:'/health',Delay:10,Interval:15,Timeout:5,Healthy:1,Unhealthy:3}
      const c=s.config||={}
      const defaults={
        frameworkType:'自定义镜像',serviceType:'模型部署服务',workload:'Deployment',deployMode:'标准部署',
        createdBy:user,cpu:a?32:8,memory:a?128:32,rateLimit:'单副本并发',rateValue:a?'32':'8',
        contentSafety:'开启',businessType:'智能问答',modelMode:'模型选择',mountPath,workspace:'/workspace',
        startCommand:'python /workspace/serve.py --model '+mountPath+' --port 8000',
        env:[{envKey:'MODEL_DIR',envValue:mountPath},{envKey:'LOG_LEVEL',envValue:'INFO'}],
        code:[{codePath:'inference/scripts',codeMount:'/workspace',codePerm:'只读'}],
        consoleType:'/bin/bash',autoRestart:'开启',uid:'1000',gid:'1000',stopTimeout:60,mountTimezone:'是',timezone:'/etc/localtime',
        hostPath:[{hostAddress:'/var/log/inference',hostConfig:'/workspace/logs'}],
        files:[{configType:'配置文件',configName:'server-config',configPath:'/etc/inference/server.json',configReadOnly:'是',demoText:'{"port": 8000, "log_level": "INFO"}'}],
        health:{start:true,startType:'TCP 端口',startParam:'8000',startPolicy:{...probe,Delay:60,Path:''},
          ready:true,readyType:'HTTP 请求',readyParam:'8000',readyPolicy:{...probe},
          alive:true,aliveType:'HTTP 请求',aliveParam:'8000',alivePolicy:{...probe,Interval:30}},
        autoscaling:'开启',metrics:[{scaleMetric:'CPU 使用率',metricThreshold:75}],minInstances:1,maxInstances:a?4:2,
        scaleUpWindow:60,scaleDownWindow:300,rollingUpdate:'开启',maxSurge:'25%',maxUnavailable:'0'
      }
      for(const [key,v] of Object.entries(defaults))if(c[key]==null)c[key]=v
      if(!c.access?.length&&!c.externalAddress&&!c.internalAddress){
        const host=s.id.toLowerCase()+'.example.invalid'
        Object.assign(c,{accessName:a?'dsv4pro':'qwen',containerPort:8000,exposePort:8000,containerAddress:'127.0.0.1:8000'+s.endpoint,
          internalAddress:host+':8000'+s.endpoint,externalAddress:'https://'+host+s.endpoint,protocol:'TCP',accessType:'HTTP',auth:'开启'})
      }
      s.updated||=stamp(stop||now-110*minute)
      if(!s.versions&&!s.serviceVersion&&c.rollingUpdate==='开启'){
        const {previewExp,rateLimit,rateType,rateValue,businessType,contentSafety,...config}=clone(c)
        s.versions=[{no:1,time:s.created,config:{...config,stopTimeout:30,env:config.env.map(e=>e.envKey==='LOG_LEVEL'?{...e,envValue:'WARN'}:e)},instances:s.instances,model:s.model,rg:s.rg}]
        s.serviceVersion=2
        s.versionTime=stamp(now-110*minute)
      }
      s.detailDemo.allocation=allocation(s)
      const path=s.endpoint,addr=c.access?.[0]?.externalAddress||c.externalAddress||''
      const common={creator:user,version:'V'+(s.serviceVersion||1),prefix:addr.endsWith(path)?addr.slice(0,-path.length):addr,
        path,method:'POST',body:body(s),headers:['Authorization'],rules:[],sets:[],demo:true}
      const start=now-48*minute,id=a?210000:220000
      s.opsTasks??=[]
      s.opsTasks.push(
        {...common,id:id+1,name:tag+'问答并发压测',type:'性能压测',strategy:'固定并发策略',sets:['so-example'],samples:'600',concurrency:'8',duration:'300',submitted:start-3000,start,finish:start+300000,status:'成功'},
        {...common,id:id+2,name:tag+'服务可用性拨测',type:'服务拨测',node:'呼和浩特',frequency:'1分钟',schedule:'非周期执行',until:'永久',
          rules:[['HTTP状态码','包含','200-299']],join:'与',submitted:now-90*minute,start:now-90*minute,finish:stop,status:stop?'已停止':'运行中'})
    }
  }
  // 为演示请求保留采样当时的实例规格。历史请求不读取后续编辑的服务配置。
  function allocation(s){
    const c=s.config||{},group=db.resourceGroups?.find(g=>g.id===s.rg)
    const cards=Number(c.gpuCount)||0
    return {group:group?.name,resource:cards?'加速卡':group?.type,gpu:c.gpuType,cards,instances:s.instances,
      spec:[cards&&cards+'加速卡',c.cpu&&c.cpu+'核CPU',c.memory&&c.memory+'GB内存'].filter(Boolean).join(' / ')}
  }
  function sample(s,r){
    if(!s.detailDemo||!r.simulated)return {}
    const resources=r.resources||s.detailDemo.allocation
    if(!resources)return {}
    const chips=Array.from({length:Math.max(1,Number(resources.instances)||1)},(_,i)=>wave(r.at,i+.8))
    return {resources,vramPercent:resources.cards?(32+18*chips.reduce((x,y)=>x+y,0)/chips.length)/64*100:null}
  }
  function instance(s,i){
    if(!s.detailDemo)return null
    const name='instance-'+String(i+1).padStart(2,'0')
    const at=s.detailDemo.at-((i+1)*2+70)*minute
    const gpu=Array.from({length:Number(s.config.gpuCount)},(_,j)=>'NPU-'+(i*s.config.gpuCount+j)).join(', ')
    const events=[['Scheduled','实例已调度到计算节点'],['Pulled','推理镜像已就绪'],['Started','容器启动完成'],['Ready','健康检查通过']].map(([reason,message],k)=>({time:stamp(at+k*14000),type:'Normal',reason,message})).reverse()
    const logs=Array.from({length:30},(_,k)=>{
      const time=Math.floor(Date.now()/minute)*minute-(k*120+i*23+8)*1000
      return {at:time,time:stamp(time),level:'INFO',message:k%3?'GET /health 200 · '+(3+k%8)+' ms':'推理队列 · 处理中 '+Math.round(14*wave(time,i))+' · 等待 0'}
    }).reverse()
    return {name,status:'运行中',demo:true,created:stamp(at),node:'inference-node-0'+(i+1),gpu,restartCount:0,events,logs}
  }
  function history(s,now){
    if(!s.detailDemo)return []
    const end=s.detailDemo.stop||now
    const rows=[{at:s.detailDemo.at-105*minute,count:s.instances,action:'实例就绪'}]
    if(s.detailDemo.stop)rows.push({at:end,count:0,action:'服务已停止'})
    // 体验调试与业务应用独立计数。服务状态变更后不再生成新请求。
    const until=Math.min(end,(s.activity||[]).find(r=>r.action==='服务已停止'&&r.at>=s.detailDemo.at)?.at??end)
    for(let at=Math.floor((until-12000)/180000)*180000;at>Math.max(now-3600000*24,s.detailDemo.at-105*minute);at-=180000){
      const ms=Math.round(420+1100*wave(at)),ok=Math.floor(at/180000)%29!==0
      rows.push({at,startAt:at-ms,channel:'体验调试',status:ok?200:503,requestId:'demo-debug-'+s.id+'-'+at,ms,simulated:true,
        inputTokens:ok?32:0,outputTokens:ok?84:0,ttftMs:ok?125:null,tpotMs:ok?(ms-125)/84:null,instance:'instance-0'+(1+Math.floor(at/180000)%Math.max(1,s.instances))})
    }
    return rows
  }
  function resources(s,start,end,which,card){
    if(!s.detailDemo)return []
    const rows=[]
    const count=Number(s.instances)
    const changes=[...history(s,end),...(s.activity||[])].filter(r=>Number.isFinite(r.count)).sort((a,b)=>a.at-b.at)
    const from=Math.max(start,s.detailDemo.at-105*minute)
    const step=Math.max(minute,Math.ceil((end-from)/150/minute)*minute)
    for(let at=Math.ceil(from/step)*step;at<=end;at+=step){
      const live=changes.findLast(r=>r.at<=at)?.count
      if(!live||which>live)continue
      const ids=which?[which-1]:Array.from({length:Math.min(count,live)},(_,i)=>i)
      if(!ids.length)continue
      const mean=fn=>ids.reduce((sum,i)=>sum+fn(i),0)/ids.length
      const load=mean(i=>wave(at,i)),cpu=15+58*load,mem=43+21*load
      const networkLoad=Array.from({length:Math.min(count,live)},(_,i)=>wave(at,i)).reduce((a,b)=>a+b,0)/Math.min(count,live)
      const cards=Number(s.config.gpuCount)||1
      const chip=card?wave(at,Number(card.split('-').pop())):mean(i=>
        Array.from({length:cards},(_,j)=>wave(at,i*cards+j)).reduce((a,b)=>a+b,0)/cards)
      rows.push({at,network:[3+networkLoad*8,6+networkLoad*16],cpu:[s.config.cpu*cpu/100,cpu],memory:[s.config.memory*mem/100,mem],
        gpu:[20+65*chip],vram:[32+18*chip],ratio:[(32+18*chip)/64*100]})
    }
    return rows
  }
  function probes(t,from,to){
    if(!t.demo||!t.start)return []
    const result=[],end=Math.min(t.finish||Date.now(),to-1)
    for(let at=t.start+Math.max(0,Math.ceil((from-t.start)/minute))*minute;at<=end;at+=minute){
      const ok=(at-t.start)/minute%37!==17,ms=Math.round(370+950*wave(at))
      result.push({at,end:at+ms,success:ok,code:ok?200:504,latencyMs:ms,responseMs:ms-24,ttfbMs:Math.round(ms*.23),
        requestHeaders:{'Content-Type':'application/json',Authorization:'******'},requestBody:t.body,responseHeaders:{'Content-Type':'application/json'},
        responseBody:ok?{message:'服务正常（模拟响应）'}:{error:'请求超时（模拟响应）'}})
    }
    return result
  }
  fill(db.deployments)
  return {fill,instance,history,resources,probes,body,allocation,sample}
})()
