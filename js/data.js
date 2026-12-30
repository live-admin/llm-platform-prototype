/* Demo database: all state is local to this browser profile. */
const DB_KEY='llm-platform-demo-v35';
const seed={
 "unit": "A厂商",
 "ui": {
  "showTuningMenus": false
 },
 "models": [
  {
   "id": "M-1001",
   "name": "DeepSeek-V4-Pro-0813",
   "type": "通用语言模型",
   "version": "v1.0.0",
   "appSoftware": "信访",
   "importStatus": "导入成功",
   "owner": "A厂商",
   "status": "已上架",
   "parent": null,
   "preview": true,
   "finetune": true,
   "preference": true,
   "distill": true,
   "compress": true,
   "evaluate": true,
   "pretrain": false,
   "online": true,
   "desc": "V4-Pro 正式版，面向长周期智能体任务，原生百万级上下文。",
   "intro": "DeepSeek-V4-Pro 的正式发布版本，取代预览版，具备显著增强的智能体能力与生产环境性能；基于 V4-Pro 架构并附加 DSpark 推测解码模块。",
   "introHtml": "<p>DeepSeek-V4-Pro-0813 是 DeepSeek-V4-Pro 的正式发布版本，取代预览版，具备显著增强的智能体（agentic）能力和性能提升，在生产环境中表现尤为突出。它基于 DeepSeek-V4-Pro（预览版）的模型架构构建，并附加了 DSpark 推测解码模块。</p>\n<h3>关键规格</h3>\n<table class=\"mi-table\"><tbody>\n<tr><th>上下文长度</th><td>原生 1,000,000 tokens</td></tr>\n<tr><th>推理努力</th><td><code>reasoning_effort</code> 支持 low / high / max 三档；high 与 max 建议最大输出 384K tokens</td></tr>\n<tr><th>推荐采样</th><td>temperature = 1.0；智能体场景 top_p = 0.95，其他场景 top_p = 1.0</td></tr>\n<tr><th>推测解码</th><td>DSpark，num_speculative_tokens = 7，草稿采样 greedy</td></tr>\n<tr><th>许可</th><td>MIT</td></tr>\n<tr><th>评测口径</th><td>DeepSeek Harness 最小模式；max 推理努力；temperature = 1.0、top_p = 0.95</td></tr>\n</tbody></table>\n<h3>基准测试</h3>\n<table class=\"mi-table\"><thead><tr><th>基准</th><th>V4-Pro-0813</th><th>V4-Pro (Preview)</th><th>Kimi K3</th></tr></thead><tbody>\n<tr><td>HLE（w/o tools）</td><td>42.7</td><td>37.7</td><td>43.5</td></tr>\n<tr><td>Terminal Bench 2.1</td><td>87.9</td><td>72.1</td><td>88.3</td></tr>\n<tr><td>NL2Repo</td><td>61.5</td><td>38.5</td><td>—</td></tr>\n<tr><td>Cybergym</td><td>83.3</td><td>52.7</td><td>80.0</td></tr>\n<tr><td>DeepSWE</td><td>62.7</td><td>12.8</td><td>67.5</td></tr>\n<tr><td>Toolathlon-Verified</td><td>74.1</td><td>55.9</td><td>76.5</td></tr>\n<tr><td>Agents’ Last Exam</td><td>25.7</td><td>16.5</td><td>27.6</td></tr>\n<tr><td>DSBench-FullStack †</td><td>71.1</td><td>41.8</td><td>73.7</td></tr>\n<tr><td>DSBench-Hard †</td><td>67.2</td><td>31.1</td><td>63.0</td></tr>\n</tbody></table>\n<p class=\"mi-note\">† DSBench-FullStack 为内部全栈开发测试集；DSBench-Hard 为内部高难度代码智能体测试集。代码智能体类任务均以 DeepSeek Harness 最小模式作为智能体框架评估。</p>\n<h3>部署（MindIE，单 4×昇腾 910B-3 节点）</h3>\n<pre class=\"mi-code\">mindie --model DeepSeek/DeepSeek-V4-Pro-0813 \\\n  --device ascend --data-parallel-size 4 --enable-expert-parallel \\\n  --max-model-len 1000000 --port 8000</pre>\n<h3>调用说明</h3>\n<ul>\n<li>本次发布不包含 Jinja 聊天模板，改用 encoding 目录中的 Python 脚本把平台标准 RESTful 消息编码为模型输入，并解析输出文本。</li>\n<li>reasoning_effort 支持 low / high / max 三档，控制回答前的思考量；max 适合复杂分析与长周期任务。</li>\n</ul>",
   "tags": [
    "Agent",
    "MoE",
    "1M 上下文",
    "MIT"
   ],
   "network": "DeepSeek",
   "framework": "MindSpore",
   "fileFormat": "safetensors",
   "openSource": true,
   "source": "原始上传",
   "file": "deepseek-v4-pro-0813.safetensors",
   "created": "2026-12-06",
   "updated": "2026-12-10",
   "listedAt": "2026-12-08",
   "config": {
    "微调方式": "LoRA（rank 64）",
    "推理框架": "MindIE 1.0",
    "加速卡": "昇腾 910B-3 ×4",
    "上下文上限": "1,000,000 tokens",
    "部署形态": "单节点 4 卡 · 专家并行"
   }
  },
  {
   "id": "M-1002",
   "name": "Qwen2.5-7B-Instruct",
   "type": "行业模型",
   "version": "v2.5.0",
   "appSoftware": "招采",
   "importStatus": "导入中",
   "owner": "A厂商",
   "status": "系统管理员审核中",
   "parent": null,
   "preview": true,
   "finetune": true,
   "preference": true,
   "distill": false,
   "compress": true,
   "evaluate": true,
   "pretrain": true,
   "online": true,
   "desc": "7B 指令微调模型，128K 上下文，用于合同与票据长文档问答。",
   "intro": "7B 指令微调模型，128K 上下文、29 种以上语言，支持结构化输出；在其基础上补充合同与票据问答数据做二次微调。",
   "introHtml": "<p>Qwen2.5 是 Qwen 大语言模型系列，参数量覆盖 0.5B–72B。相比 Qwen2，在代码与数学能力、指令遵循、长文本生成（8K+ tokens）、结构化数据（表格）理解与结构化输出（尤其 JSON）方面均有提升，并增强了对多样化系统提示词的适应性。</p>\n<h3>模型规格（7B Instruct）</h3>\n<table class=\"mi-table\"><tbody>\n<tr><th>类型</th><td>因果语言模型（RoPE + SwiGLU + RMSNorm，Attention QKV 偏置）</td></tr>\n<tr><th>参数规模</th><td>7.61B（不含嵌入层 6.53B）</td></tr>\n<tr><th>层数 / 注意力</th><td>28 层；GQA，Q 28 / KV 4</td></tr>\n<tr><th>上下文</th><td>完整支持 131,072 tokens，生成上限 8,192 tokens（config 默认 32,768）</td></tr>\n<tr><th>语言</th><td>中文、英语、法语、西班牙语、葡萄牙语、德语、意大利语、俄语、日语、韩语、越南语、泰语、阿拉伯语等 29 种以上</td></tr>\n<tr><th>依赖</th><td>MindSpore ≥ 2.3.0（需启用昇腾 NPU 算子）</td></tr>\n</tbody></table>\n<h3>长文本处理</h3>\n<p>config.json 当前支持 32,768 tokens；处理更长输入时需启用 YaRN 长度外推。注意各框架实现的都是静态缩放，缩放因子不随输入长度变化，可能影响短文本表现，建议仅在确需长上下文时启用。</p>\n<pre class=\"mi-code\">\"rope_scaling\": {\n  \"factor\": 4.0,\n  \"original_max_position_embeddings\": 32768,\n  \"type\": \"yarn\"\n}</pre>\n<h3>平台引入说明</h3>\n<ul>\n<li>以官方指令微调权重为基线，补充本单位合同要素抽取与票据问答的指令数据做二次微调。</li>\n<li>部署侧使用 MindSpore Serving 提供标准 RESTful 接口；评测报告与备案材料随上架申请一并提交。</li>\n</ul>",
   "tags": [
    "指令微调",
    "128K 上下文",
    "29 种语言",
    "结构化输出"
   ],
   "network": "Qwen",
   "framework": "MindSpore",
   "fileFormat": "safetensors",
   "openSource": true,
   "source": "原始上传",
   "file": "qwen2.5-7b-instruct.safetensors",
   "created": "2026-12-11",
   "updated": "2026-12-11",
   "listedAt": "",
   "config": {
    "微调方式": "LoRA（rank 32）",
    "推理框架": "MindSpore Serving 1.8",
    "加速卡": "昇腾 910B-3 ×1",
    "上下文上限": "131,072 tokens",
    "压缩策略": "W8A8 量化"
   }
  },
  {
   "id": "M-1003",
   "name": "Qwen3.8-27B",
   "type": "多模态理解",
   "version": "v3.8.0",
   "appSoftware": "立法",
   "importStatus": "导入成功",
   "owner": "B厂商",
   "status": "待部署",
   "parent": null,
   "preview": true,
   "finetune": true,
   "preference": true,
   "distill": true,
   "compress": true,
   "evaluate": true,
   "pretrain": false,
   "online": true,
   "desc": "原生视觉-语言稠密模型，262K 上下文可扩至 1M，支持三档思考控制。",
   "intro": "原生视觉-语言稠密模型，27B 参数，262K 上下文可扩展至 1M，支持 xhigh / medium / low 三档推理深度。",
   "introHtml": "<p>Qwen3.8 建立在 Qwen3.5 架构之上，在编码、专业工作、研究与长周期智能体任务上显著提升。Qwen3.8-27B 把这些能力带入一个紧凑、易部署的稠密模型：原生视觉-语言，能理解图像与视频，具备灵活的思维控制。</p>\n<h3>模型概览</h3>\n<table class=\"mi-table\"><tbody>\n<tr><th>类型</th><td>带视觉编码器的因果语言模型（预训练 + 后训练）</td></tr>\n<tr><th>参数规模</th><td>27B（隐藏维 5,120，64 层）</td></tr>\n<tr><th>注意力布局</th><td>16 × (3 × (Gated DeltaNet → FFN) → 1 × (Gated Attention → FFN))</td></tr>\n<tr><th>词表 / 输出</th><td>248,320（填充后），支持 MTP 多 Token 预测</td></tr>\n<tr><th>上下文</th><td>原生 262,144 tokens，可扩展至 1,000,000</td></tr>\n<tr><th>思考控制</th><td>默认开启思考；<code>reasoning_effort</code> 支持 xhigh / medium / low；<code>preserve_thinking</code> 默认保留历史推理</td></tr>\n<tr><th>推荐采样</th><td>思考模式 temperature 1.0 / top_p 0.95 / top_k 20；非思考模式 0.7 / 0.80 / 20，presence_penalty 1.5</td></tr>\n</tbody></table>\n<h3>基准测试（节选）</h3>\n<table class=\"mi-table\"><thead><tr><th>基准</th><th>Qwen3.8-27B</th><th>Qwen3.6-27B</th></tr></thead><tbody>\n<tr><td>Terminal Bench 2.1</td><td>73.0</td><td>63.4</td></tr>\n<tr><td>SWE-bench Pro</td><td>61.7</td><td>53.5</td></tr>\n<tr><td>GPQA Diamond</td><td>89.2</td><td>87.8</td></tr>\n<tr><td>HLE</td><td>30.8</td><td>24.0</td></tr>\n<tr><td>LiveCodeBench v6</td><td>90.3</td><td>83.9</td></tr>\n<tr><td>OSWorld-Verified</td><td>84.3</td><td>63.9</td></tr>\n<tr><td>MathVision（w/o CI）</td><td>90.0</td><td>85.1</td></tr>\n<tr><td>OmniDocBench 1.5</td><td>91.1</td><td>89.4</td></tr>\n</tbody></table>\n<h3>长上下文部署（YaRN，扩到 1M）</h3>\n<pre class=\"mi-code\">mindspore_serving --model Qwen/Qwen3.8-27B \\\n  --device ascend --max-model-len 1000000 \\\n  --rope-scaling yarn --rope-factor 4.0 \\\n  --original-max-position-embeddings 262144</pre>\n<h3>部署建议</h3>\n<ul>\n<li>各框架推理效率差异明显，建议使用最新版 MindSpore Serving / MindIE。</li>\n<li>1M 上下文场景下，推理内容最大输出建议 262,144 tokens，最终回复 131,072 tokens。</li>\n</ul>",
   "tags": [
    "视觉语言",
    "262K→1M",
    "Thinking",
    "27B 稠密"
   ],
   "network": "Qwen",
   "framework": "MindSpore",
   "fileFormat": "safetensors",
   "openSource": true,
   "source": "原始上传",
   "file": "qwen3.8-27b.safetensors",
   "created": "2026-12-05",
   "updated": "2026-12-07",
   "listedAt": "",
   "config": {
    "微调方式": "LoRA（rank 64）",
    "推理框架": "MindSpore Serving 1.8",
    "加速卡": "Atlas 300I DUO ×4",
    "上下文上限": "262,144 tokens（可扩至 1M）",
    "思考模式": "默认开启 · xhigh"
   }
  },
  {
   "id": "M-1004",
   "name": "DeepSeek-V4-Pro-0813-C-Code",
   "type": "代码生成",
   "version": "v0.9.2",
   "appSoftware": "办公",
   "importStatus": "未导入",
   "owner": "C厂商",
   "status": "草稿",
   "parent": "M-1001",
   "preview": false,
   "finetune": true,
   "preference": false,
   "distill": false,
   "compress": false,
   "evaluate": true,
   "pretrain": false,
   "online": false,
   "desc": "V4-Pro 开源权重上的 LoRA 代码补全模型，草稿阶段。",
   "intro": "在 DeepSeek-V4-Pro-0813 开源权重上做 LoRA 的代码补全与问答模型，当前为草稿，待补齐备案材料后提交审核。",
   "introHtml": "<p>面向研发场景的代码补全与问答模型，在 DeepSeek-V4-Pro-0813 开源权重上以 LoRA 微调，保留长上下文能力，用于内部代码检索增强与单测生成。</p>\n<h3>当前进度</h3>\n<ul>\n<li>已完成 LoRA 权重训练与离线评测，代码补全接受率 41.6%，单测通过率 62.3%。</li>\n<li>尚缺生成式人工智能服务备案证明与深度合成算法备案证明，草稿状态不开放预览。</li>\n</ul>",
   "tags": [
    "代码补全",
    "LoRA",
    "草稿"
   ],
   "network": "DeepSeek",
   "framework": "MindSpore",
   "fileFormat": "safetensors",
   "openSource": false,
   "source": "模型调优",
   "file": "dsv4pro-cc-code-lora-v0.9.safetensors",
   "created": "2026-12-11",
   "updated": "2026-12-11",
   "listedAt": "",
   "config": {
    "微调方式": "LoRA（rank 16）",
    "推理框架": "MindIE 1.0",
    "加速卡": "Atlas 300I DUO ×1",
    "上下文上限": "1,000,000 tokens"
   }
  },
  {
   "id": "M-1005",
   "name": "Qwen3.8-27B-Distill-7B",
   "type": "行业模型",
   "version": "v1.1.0",
   "appSoftware": "预算",
   "importStatus": "导入成功",
   "owner": "B厂商",
   "status": "已上架",
   "parent": "M-1003",
   "preview": true,
   "finetune": true,
   "preference": false,
   "distill": false,
   "compress": false,
   "evaluate": true,
   "pretrain": false,
   "online": true,
   "desc": "由 Qwen3.8-27B 蒸馏得到的 7B 稠密模型，面向行业问答与文档理解。",
   "intro": "由 Qwen3.8-27B 蒸馏得到的 7B 稠密模型，面向行业问答与文档理解，已完成部署并对授权厂商开放浏览与预览。",
   "introHtml": "<p>以 Qwen3.8-27B 为教师模型蒸馏出的 7B 稠密模型，保留行业问答、表格理解与长文档摘要能力，参数量下降约 74%，适合单卡部署。</p>\n<h3>训练与评测</h3>\n<table class=\"mi-table\"><tbody>\n<tr><th>蒸馏任务</th><td>DT-009（教师模型 Qwen3.8-27B）</td></tr>\n<tr><th>数据集</th><td>行业语料蒸馏集（12,000 条）</td></tr>\n<tr><th>能力保持</th><td>行业问答 96.2%，表格抽取 94.8%（相对教师模型）</td></tr>\n<tr><th>部署</th><td>单实例 1×昇腾 910B-3，MindIE，标准 RESTful 接口</td></tr>\n</tbody></table>",
   "tags": [
    "蒸馏",
    "7B 稠密",
    "行业问答"
   ],
   "network": "Qwen",
   "framework": "MindSpore",
   "fileFormat": "safetensors",
   "openSource": false,
   "source": "模型调优",
   "file": "qwen3.8-27b-distill-7b-v1.1.safetensors",
   "created": "2026-12-09",
   "updated": "2026-12-12",
   "listedAt": "2026-12-12",
   "config": {
    "蒸馏来源": "教师 Qwen3.8-27B",
    "推理框架": "MindIE 1.0",
    "加速卡": "昇腾 910B-3 ×1",
    "上下文上限": "262,144 tokens"
   }
  }
 ],
 "datasets": [
  {
   "id": "DS-01",
   "name": "客服问答指令集",
   "purpose": "微调",
   "count": 2400,
   "owner": "A厂商",
   "version": "v1.0",
   "status": "可用"
  },
  {
   "id": "DS-02",
   "name": "合同要素抽取评测集",
   "purpose": "评估",
   "count": 860,
   "owner": "A厂商",
   "version": "v1.2",
   "status": "可用"
  },
  {
   "id": "DS-03",
   "name": "行业语料蒸馏集",
   "purpose": "微调",
   "count": 12000,
   "owner": "B厂商",
   "version": "v1.0",
   "status": "可用"
  }
 ],
 "tasks": [
  {
   "id": "FT-028",
   "name": "v4pro-0813 Agent SFT",
   "type": "有监督微调",
   "model": "M-1001",
   "owner": "A厂商",
   "status": "运行中",
   "progress": 72,
   "created": "2026-12-11 09:16",
   "note": "用客服问答指令集对齐工具调用与多轮追问，LoRA rank 64。",
   "dataset": "DS-01",
   "stage": "微调",
   "rg": "RG-1003"
  },
  {
   "id": "CP-014",
   "name": "qwen2.5-7b W8A8 量化",
   "type": "压缩",
   "model": "M-1002",
   "owner": "A厂商",
   "status": "已完成",
   "progress": 100,
   "created": "2026-12-10 14:20",
   "note": "压缩率 38%，精度保持率 97.6%。",
   "dataset": "DS-02",
   "stage": "评估",
   "rg": "RG-1003"
  },
  {
   "id": "DT-009",
   "name": "qwen3.8-27b → 7B 蒸馏",
   "type": "模型蒸馏",
   "model": "M-1003",
   "owner": "B厂商",
   "status": "已完成",
   "progress": 100,
   "created": "2026-12-09 10:05",
   "outputModel": "M-1005",
   "note": "教师 Qwen3.8-27B，学生 7B 稠密，保留行业问答与表格抽取能力。",
   "dataset": "DS-03",
   "stage": "评估",
   "rg": "RG-1003"
  }
 ],
 "deployments": [
  {
   "id": "S-2001",
   "name": "DeepSeek-V4-Pro-0813-信访-生产",
   "inferName": {
    "applyName": "DeepSeek-V4-Pro-0813",
    "appSystem": "信访",
    "custom": "生产"
   },
   "model": "M-1001",
   "owner": "A厂商",
   "env": "生产",
   "status": "运行中",
   "endpoint": "/v1/chat/completions",
   "instances": 2,
   "created": "2026-12-08",
   "config": {
    "image": "IMG-5002", "imageName": "mindie-runtime", "imageVersion": "v35",
    "previewExp": {"enabled": true},
    "accessName": "dsv4pro",
    "containerPort": 8000,
    "exposePort": 8000,
    "containerAddress": "127.0.0.1:8000/v1/chat/completions",
    "internalAddress": "service-b52ec965ecd14f20844ca4f87f35905f:8000/v1/chat/completions",
    "externalAddress": "https://ai-llm.crec.cn/kunlun/ingress/api/68b329/6d939acb63f04c8b815c4c1db274c34e/ai-9bb68fc4de04446383036fd06ad46e9b/service-b52ec965ecd14f20844ca4f87f35905f/v1/chat/completions",
    "protocol": "TCP",
    "accessType": "HTTP",
    "auth": "开启",
    "gpuType": "昇腾 910B-3",
    "gpuCount": 4,
    "framework": "MindIE 1.0",
    "rateLimit": "单副本并发"
   },
   "rg": "RG-1003"
  },
  {
   "id": "S-2002",
   "name": "Qwen3.8-27B-Distill-7B-立法-生产",
   "inferName": {
    "applyName": "Qwen3.8-27B-Distill-7B",
    "appSystem": "立法",
    "custom": "生产"
   },
   "model": "M-1005",
   "owner": "B厂商",
   "env": "生产",
   "status": "已停止",
   "suspendedByEval": true,
   "endpoint": "/v1/chat/completions",
   "instances": 1,
   "created": "2026-12-12",
   "config": {
    "gpuType": "昇腾 910B-3",
    "image": "IMG-5003", "imageName": "b-infer-runtime", "imageVersion": "v1.2",
    "previewExp": {"enabled": false},
    "gpuCount": 1,
    "framework": "MindIE 1.0"
   },
   "rg": "RG-1003"
  }
 ],
 "apps": [
  {
   "id": "APP-3001",
   "owner": "平台",
   "name": "智能招采助手",
   "contact": "张工",
   "purpose": "招采文档问答与摘要",
   "status": "已接入",
   "services": [
    "S-2001"
   ],
   "quota": 50000,
   "key": "sk-demo-••••31",
   "created": "2026-12-08"
  },
  {
   "id": "APP-3002",
   "owner": "平台",
   "name": "合同审查工作台",
   "contact": "王工",
   "purpose": "合同条款审查与风险提示",
   "status": "待接入授权",
   "services": [],
   "quota": 20000,
   "key": "尚未生成",
   "created": "2026-12-10"
  }
 ],
 "agentApps": [
  {"id": "AG-9001", "name": "招采智能体", "scene": "招投标", "desc": "招采文件解析、摘要与问答智能体"},
  {"id": "AG-9002", "name": "合同审查智能体", "scene": "法务", "desc": "合同条款抽取与风险审查智能体"},
  {"id": "AG-9003", "name": "客服问答智能体", "scene": "客服", "desc": "客服知识问答与工单辅助智能体"}
 ],
 "buckets": [
  {"id": "BK-3001", "name": "a-vendor-assets", "source": "厂商存储桶", "used": 165.0, "total": 1500, "owner": "A厂商", "updated": "2026-12-13 18:20"},
  {"id": "BK-3003", "name": "b-vendor-assets", "source": "厂商存储桶", "used": 12.0, "total": 500, "owner": "B厂商", "updated": "2026-12-13 09:40"},
  {"id": "BK-3004", "name": "c-vendor-assets", "source": "厂商存储桶", "used": 3.2, "total": 200, "owner": "C厂商", "updated": "2026-12-10 16:25"}
 ],
 "files": [
  {"id": "F-4001", "bucket": "BK-3001", "name": "qwen3-27b-sft/", "size": "—", "owner": "A厂商", "uploader": "A厂商用户", "desc": "SFT 输出权重目录", "updated": "2026-12-13 18:20"},
  {"id": "F-4101", "bucket": "BK-3001", "name": "镜像导出/", "size": "—", "owner": "A厂商", "uploader": "A厂商用户", "desc": "镜像导出目录", "updated": "2026-12-14 10:00"},
  {"id": "F-4102", "bucket": "BK-3001", "name": "推理镜像/", "size": "—", "owner": "A厂商", "uploader": "A厂商用户", "desc": "推理镜像目录", "updated": "2026-12-14 10:00"},
  {"id": "F-4103", "bucket": "BK-3001", "name": "训练镜像/", "size": "—", "owner": "A厂商", "uploader": "A厂商用户", "desc": "训练镜像目录", "updated": "2026-12-14 10:00"},
  {"id": "F-4201", "bucket": "BK-3001", "name": "推理镜像/qwen-infer-v2.1.tar.gz", "size": "18.6 GB", "owner": "A厂商", "uploader": "A厂商用户", "desc": "Qwen 推理镜像包", "updated": "2026-12-14 11:20"},
  {"id": "F-4202", "bucket": "BK-3001", "name": "训练镜像/qwen-train-v3.0.tar.gz", "size": "42.8 GB", "owner": "A厂商", "uploader": "A厂商用户", "desc": "Qwen 训练镜像包", "updated": "2026-12-14 11:25"},
  {"id": "F-4203", "bucket": "BK-3001", "name": "训练镜像/mindspore-cann8.0-v1.0.tar.gz", "size": "8.6 GB", "owner": "A厂商", "uploader": "A厂商用户", "desc": "MindSpore 训练镜像包", "updated": "2026-12-14 11:30"},
  {"id": "F-4204", "bucket": "BK-3001", "name": "推理镜像/mindie-v1.5.tar.gz", "size": "13.0 GB", "owner": "A厂商", "uploader": "A厂商用户", "desc": "MindIE 推理镜像包", "updated": "2026-12-14 11:35"},
  {"id": "F-4205", "bucket": "BK-3003", "name": "推理镜像/b-infer-runtime-v1.2.tar.gz", "size": "10.4 GB", "owner": "B厂商", "uploader": "B厂商用户", "desc": "b-infer 推理镜像包", "updated": "2026-12-14 11:40"},
  {"id": "F-4002", "bucket": "BK-3001", "name": "deepseek-v4-pro-0813.safetensors", "size": "24.6 GB", "owner": "A厂商", "uploader": "A厂商用户", "desc": "基座权重", "updated": "2026-12-13 18:12"},
  {"id": "F-4005", "bucket": "BK-3001", "name": "qwen2.5-7b-instruct.safetensors", "size": "14.8 GB", "owner": "A厂商", "uploader": "A厂商用户", "desc": "Qwen2.5-7B-Instruct 权重", "updated": "2026-12-11 16:02"},
  {"id": "F-4006", "bucket": "BK-3003", "name": "qwen3.8-27b.safetensors", "size": "54.2 GB", "owner": "B厂商", "uploader": "B厂商用户", "desc": "Qwen3.8-27B 权重", "updated": "2026-12-05 09:40"},
  {"id": "F-4007", "bucket": "BK-3003", "name": "qwen3.8-27b-distill-7b-v1.1.safetensors", "size": "14.9 GB", "owner": "B厂商", "uploader": "B厂商用户", "desc": "Qwen3.8-27B 蒸馏 7B 权重", "updated": "2026-12-12 10:10"},
  {"id": "F-4003", "bucket": "BK-3001", "name": "tokenizer.json", "size": "1.2 MB", "owner": "A厂商", "uploader": "A厂商用户", "desc": "分词器配置", "updated": "2026-12-12 10:05"},
  {"id": "F-4004", "bucket": "BK-3001", "name": "sft_train_data.jsonl", "size": "820 MB", "owner": "A厂商", "uploader": "A厂商用户", "desc": "有监督微调训练集", "updated": "2026-12-11 16:48"},
  {"id": "F-4007", "bucket": "BK-3001", "name": "eval_industry_qa.jsonl", "size": "96 MB", "owner": "A厂商", "uploader": "A厂商用户", "desc": "行业问答评估集", "updated": "2026-12-10 09:32"},
  {"id": "F-4008", "bucket": "BK-3001", "name": "config.json", "size": "3 KB", "owner": "A厂商", "uploader": "A厂商用户", "desc": "模型结构配置", "updated": "2026-12-09 14:11"},
  {"id": "F-4009", "bucket": "BK-3001", "name": "mindspore-train-v3.6.tar", "size": "82.4 GB", "owner": "A厂商", "uploader": "A厂商用户", "desc": "MindSpore v3.6 训练镜像包，待导入镜像仓库", "updated": "2026-12-14 09:26"},
  {"id": "F-4010", "bucket": "BK-3001", "name": "ascend-infer-v1.3.tar.gz", "size": "10.8 GB", "owner": "A厂商", "uploader": "A厂商用户", "desc": "昇腾推理运行时镜像包，待导入镜像仓库", "updated": "2026-12-14 09:31"},
  {"id": "F-4005", "bucket": "BK-3003", "name": "b-contract-ft.safetensors", "size": "6.8 GB", "owner": "B厂商", "uploader": "B厂商用户", "desc": "合同抽取微调权重", "updated": "2026-12-13 09:40"},
  {"id": "F-4006", "bucket": "BK-3004", "name": "c-tender-corpus.tar", "size": "12.4 GB", "owner": "C厂商", "uploader": "C厂商用户", "desc": "招投标语料包", "updated": "2026-12-10 16:25"},
  {"id": "F-4104", "bucket": "BK-3003", "name": "镜像导出/", "size": "—", "owner": "B厂商", "uploader": "B厂商用户", "desc": "镜像导出目录", "updated": "2026-12-14 10:00"},
  {"id": "F-4105", "bucket": "BK-3004", "name": "镜像导出/", "size": "—", "owner": "C厂商", "uploader": "C厂商用户", "desc": "镜像导出目录", "updated": "2026-12-14 10:00"}
 ],
 "images": [
  {"id": "IMG-5001", "name": "mindspore-cann8.0", "scenes": ["训练"], "arch": "ARM", "chip": "NPU", "owner": "A厂商", "createdBy": "A厂商用户", "desc": "训练基础镜像，内置 MindSpore 2.3 与 CANN 8.0", "updated": "2026-11-18 10:20:11", "files": [
    {"id": "IMGF-6001", "version": "v1.0", "tag": "mindspore2.3-cann8.0-py310", "size": "8.6 GB", "updated": "2026-11-18 10:20:11", "uploader": "A厂商用户", "desc": "训练基础环境", "address": "mirror.gpu-cluster.cn/mindspore-cann8.0:v1.0", "storageFileId": "F-4203"}
  ], "importing": []},
  {"id": "IMG-5002", "name": "mindie-runtime", "scenes": ["训练", "推理"], "arch": "ARM", "chip": "NPU", "owner": "A厂商", "createdBy": "A厂商用户", "desc": "MindIE 分布式训练与推理加速镜像", "updated": "2026-11-27 14:54:36", "files": [
    {"id": "IMGF-6101", "version": "v35", "tag": "mindie1.5-npu", "size": "13.0GB", "updated": "2026-12-12 17:49:20", "uploader": "A厂商用户", "desc": "MindIE 1.5 推理引擎", "address": "mirror.gpu-cluster.cn/mindie:v1.5", "storageFileId": "F-4204"},
    {"id": "IMGF-6102", "version": "v34", "tag": "mindie1.4-npu", "size": "13.0GB", "updated": "2026-12-12 17:01:15", "uploader": "A厂商用户", "desc": "MindIE 1.4 推理引擎", "address": "mirror.gpu-cluster.cn/mindie:v1.4"},
    {"id": "IMGF-6103", "version": "v33", "tag": "mindie1.3-npu", "size": "9.3GB", "updated": "2026-12-10 16:40:56", "uploader": "A厂商用户", "desc": "qwen3-27b-think-128k 推理适配", "address": "mirror.gpu-cluster.cn/mindie:v1.3"},
    {"id": "IMGF-6104", "version": "v32", "tag": "mindie1.2-npu", "size": "13.0GB", "updated": "2026-12-08 18:49:23", "uploader": "A厂商用户", "desc": "修复旧版并发崩溃问题", "address": "mirror.gpu-cluster.cn/mindie:v1.2"},
    {"id": "IMGF-6105", "version": "v31", "tag": "mindie1.1-npu", "size": "13.0GB", "updated": "2026-12-07 12:59:02", "uploader": "A厂商用户", "desc": "MindIE 1.1 初始版本", "address": "mirror.gpu-cluster.cn/mindie:v1.1"}
  ], "importing": []},
  {"id": "IMG-5003", "name": "b-infer-runtime", "scenes": ["推理"], "arch": "ARM", "chip": "NPU", "owner": "B厂商", "createdBy": "B厂商用户", "desc": "昇腾推理运行时镜像", "updated": "2026-12-05 11:12:40", "files": [
    {"id": "IMGF-6201", "version": "v1.2", "tag": "ascend910b-mindie", "size": "10.4 GB", "updated": "2026-12-05 11:12:40", "uploader": "B厂商用户", "desc": "MindIE 推理后端", "address": "mirror.gpu-cluster.cn/b-infer-runtime:v1.2", "storageFileId": "F-4205"}
  ], "importing": []}
 ],
 "logs": [
  {
   "time": "今天 10:32",
   "actor": "张工",
   "action": "提交上架申请",
   "target": "Qwen2.5-7B-Instruct v2.5.0"
  },
  {
   "time": "今天 09:16",
   "actor": "张工",
   "action": "发起微调任务",
   "target": "FT-028 v4pro-0813 Agent SFT"
  },
  {
   "time": "昨天 17:40",
   "actor": "系统管理员",
   "action": "变更单位用户授权",
   "target": "user-018"
  }
 ],
 "adminRequests": [
   { "id": "ADM-DEMO-1", "kind": "跨厂商数据授权", "summary": "开放 Qwen2.5-7B-Instruct 给 B厂商 模型目录访问", "requester": "系统管理员", "requestRole": "sys", "approver": "security", "status": "待复核", "created": "2026-12-14 09:20" }
  ],
 "idpAccounts": [
  { "account": "zhangsan", "name": "张工", "email": "zhangsan@example.com" },
  { "account": "ligong", "name": "李工", "email": "ligong@example.com" },
  { "account": "wanggong", "name": "王工", "email": "wanggong@example.com" },
  { "account": "chengong", "name": "陈工", "email": "chengong@example.com" },
  { "account": "zhaoliu", "name": "赵六", "email": "zhaoliu@example.com" },
  { "account": "sunqi", "name": "孙七", "email": "sunqi@example.com" },
  { "account": "zhouba", "name": "周八", "email": "zhouba@example.com" },
  { "account": "zhangops", "name": "张运维", "email": "zhangops@example.com" },
  { "account": "liops", "name": "李运维", "email": "liops@example.com" },
  { "account": "wangops", "name": "王运维", "email": "wangops@example.com" },
  { "account": "chenrd", "name": "陈研发", "email": "chenrd@example.com" },
  { "account": "liurd", "name": "刘研发", "email": "liurd@example.com" },
  { "account": "zhaolead", "name": "赵负责", "email": "zhaolead@example.com" },
  { "account": "sunlead", "name": "孙负责", "email": "sunlead@example.com" }
 ],

 "vendors": [
  {
   "id": "V-01",
   "name": "A厂商",
   "status": "启用",
   "users": 12,
   "accounts": [
    {
     "name": "张工",
     "role": "厂商普通用户",
     "status": "启用"
    },
    {
     "name": "李工",
     "role": "厂商普通用户",
     "status": "启用"
    }
   ]
  },
  {
   "id": "V-02",
   "name": "B厂商",
   "status": "启用",
   "users": 5,
   "accounts": [
    {
     "name": "王工",
     "role": "厂商普通用户",
     "status": "启用"
    }
   ]
  },
  {
   "id": "V-03",
   "name": "C厂商",
   "status": "启用",
   "users": 3,
   "accounts": [
    {
     "name": "陈工",
     "role": "厂商普通用户",
     "status": "启用"
    }
   ]
  }
 ],
 "vendorRoles": [
  {
   "vendor": "A厂商",
   "role": "厂商普通用户",
   "menus": [
    "models",
    "datasets",
    "tasks",
    "deployments",
   ]
  },
  {
   "vendor": "B厂商",
   "role": "厂商普通用户",
   "menus": [
    "models",
    "datasets",
    "tasks",
    "deployments",
   ]
  },
  {
   "vendor": "C厂商",
   "role": "厂商普通用户",
   "menus": [
    "models",
    "datasets",
    "tasks",
    "deployments",
   ]
  }
 ],
 "dataShares": [
  {
   "from": "A厂商",
   "to": "B厂商",
   "scope": "模型目录",
   "enabled": true
  },
  {
   "from": "A厂商",
   "to": "B厂商",
   "scope": "部署服务",
   "enabled": true
  },
  {
   "from": "B厂商",
   "to": "A厂商",
   "scope": "模型目录",
   "enabled": true
  },
  {
   "from": "B厂商",
   "to": "A厂商",
   "scope": "部署服务",
   "enabled": true
  },
  {
   "from": "C厂商",
   "to": "A厂商",
   "scope": "模型目录",
   "enabled": false
  },
  {
   "from": "C厂商",
   "to": "A厂商",
   "scope": "部署服务",
   "enabled": false
  }
 ],
 "resourcePools": [
  {
   "id": "RP-2001",
   "name": "客户线下算力资源池",
   "cluster": "线下机房",
   "resType": "加速卡、CPU",
   "gpuType": "昇腾 910B-3",
   "nodeUsed": 3,
   "nodeTotal": 6,
   "cardUsed": 72,
   "cardTotal": 96,
   "cpuNodeUsed": 2,
   "cpuNodeTotal": 4,
   "cpuUsed": 560,
   "cpuTotal": 1024,
   "updated": "2026-12-16 09:15:07"
  },
 ],
 "resourceGroups": [
  {
   "id": "RG-1003",
   "name": "中试基地测试资源组",
   "rgType": "弹性扩展资源组",
   "scenes": [
    "训练",
    "微调",
    "推理"
   ],
   "type": "算力卡",
   "gpuType": "昇腾 910B-3",
   "cluster": "线下机房",
   "nodes": 4,
   "created": "2026-09-20 15:40:48",
   "desc": "中试基地测试资源组",
   "cardUsed": 54,
   "cardTotal": 64,
   "cpuUsed": 560,
   "cpuTotal": 1024,
   "memUsed": 3246.9,
   "memTotal": 4096,
   "maxCardPerNode": 16,
   "cpuPerCard": 10,
   "memPerCard": 60,
   "status": "启用"
  },
  {
   "id": "RG-1004",
   "name": "百卡测试专属集群",
   "rgType": "固定算力资源组",
   "scenes": [
    "推理",
    "训练"
   ],
   "type": "算力卡",
   "gpuType": "昇腾 910B-3",
   "cluster": "线下机房",
   "vendorName": "A厂商",
   "modelId": "M-1001",
   "modelName": "DeepSeek-V4-Pro-0813",
   "nodes": 1,
   "created": "2026-10-12 09:15:00",
   "desc": "固定算力资源组，固定卡独占保障",
   "cardUsed": 5,
   "cardTotal": 32,
   "cpuUsed": 68,
   "cpuTotal": 512,
   "memUsed": 312.4,
   "memTotal": 2048,
   "maxCardPerNode": 32,
   "cpuPerCard": 16,
   "memPerCard": 64,
   "status": "启用"
  }
 ],
 "resourceNodes": {
 "RG-1003": [
  {
   "name": "qqip-gpu-01",
   "status": "运行中",
   "cardUsed": 12,
   "cardTotal": 16,
   "cpuUsed": 127,
   "cpuTotal": 256,
   "memUsed": 722.6,
   "memTotal": 1024,
   "sched": true
  },
  {
   "name": "qqip-gpu-12",
   "status": "运行中",
   "cardUsed": 16,
   "cardTotal": 16,
   "cpuUsed": 161,
   "cpuTotal": 256,
   "memUsed": 960.6,
   "memTotal": 1024,
   "sched": true
  },
  {
   "name": "qqip-gpu-15",
   "status": "运行中",
   "cardUsed": 14,
   "cardTotal": 16,
   "cpuUsed": 145,
   "cpuTotal": 256,
   "memUsed": 841.9,
   "memTotal": 1024,
   "sched": true
  },
  {
   "name": "qqip-gpu-28",
   "status": "运行中",
   "cardUsed": 12,
   "cardTotal": 16,
   "cpuUsed": 127,
   "cpuTotal": 256,
   "memUsed": 721.8,
   "memTotal": 1024,
   "sched": true
  }
 ],
 "RG-1004": [
  {
   "name": "ascend-910b-01",
   "status": "运行中",
   "cardUsed": 5,
   "cardTotal": 32,
   "cpuUsed": 68,
   "cpuTotal": 512,
   "memUsed": 312.4,
   "memTotal": 2048,
   "sched": true
  }
 ]
},
 "nodePool": [
  {
   "name": "qqip-gpu-31",
   "status": "空闲",
   "cardTotal": 16,
   "cpuTotal": 256,
   "memTotal": 1024,
   "cluster": "线下机房"
  },
  {
   "name": "qqip-gpu-32",
   "status": "空闲",
   "cardTotal": 16,
   "cpuTotal": 256,
   "memTotal": 1024,
   "cluster": "线下机房"
  },
  {
   "name": "qqip-gpu-33",
   "status": "维护中",
   "cardTotal": 16,
   "cpuTotal": 256,
   "memTotal": 1024,
   "cluster": "线下机房"
  },
  {
   "name": "算力节点-910B-01",
   "hostId": "PH-3001",
   "status": "空闲",
   "cardTotal": 32,
   "cpuTotal": 256,
   "memTotal": 1024,
   "cluster": "线下机房"
  },
  {
   "name": "算力节点-300ID-02",
   "hostId": "PH-3002",
   "status": "空闲",
   "cardTotal": 16,
   "cpuTotal": 128,
   "memTotal": 512,
   "cluster": "线下机房"
  },
  {
   "name": "算力节点-910B-03",
   "hostId": "PH-3003",
   "status": "维护中",
   "cardTotal": 32,
   "cpuTotal": 256,
   "memTotal": 1024,
   "cluster": "线下机房"
  }
 ],
"alerts":  [
  {
   "id": "ALT-2026121017-01",
   "event": "节点不可用告警",
   "module": "节点",
   "target": "qqip-gpu-04",
   "level": "紧急",
   "rule": "节点",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-10 10:17:00",
   "status": "待处理"
  },
  {
   "id": "ALT-2026120910-02",
   "event": "节点不可用告警",
   "module": "节点",
   "target": "qqip-gpu-12",
   "level": "紧急",
   "rule": "WAT202610221054",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-09 20:01:00",
   "status": "已确认"
  },
  {
   "id": "ALT-2026120918-03",
   "event": "节点不可用告警",
   "module": "节点",
   "target": "qqip-gpu-04",
   "level": "紧急",
   "rule": "节点",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-09 18:13:00",
   "status": "已恢复"
  },
  {
   "id": "ALT-2026120718-04",
   "event": "节点不可用告警",
   "module": "节点",
   "target": "qqip-gpu-04",
   "level": "紧急",
   "rule": "节点",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-07 18:29:00",
   "status": "已恢复"
  },
  {
   "id": "ALT-2026120717-05",
   "event": "节点不可用告警",
   "module": "节点",
   "target": "qqip-gpu-04",
   "level": "紧急",
   "rule": "节点",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-07 17:35:00",
   "status": "已恢复"
  },
  {
   "id": "ALT-2026120418-06",
   "event": "节点不可用告警",
   "module": "节点",
   "target": "qqip-gpu-28",
   "level": "紧急",
   "rule": "节点",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-04 18:25:00",
   "status": "已关闭"
  },
  {
   "id": "ALT-2026120416-07",
   "event": "节点不可用告警",
   "module": "节点",
   "target": "qqip-gpu-28",
   "level": "紧急",
   "rule": "节点",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-04 16:59:00",
   "status": "已恢复"
  },
  {
   "id": "ALT-2026120416-08",
   "event": "节点不可用告警",
   "module": "节点",
   "target": "qqip-gpu-28",
   "level": "紧急",
   "rule": "节点",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-04 16:53:00",
   "status": "已恢复"
  },
  {
   "id": "ALT-2026120416-09",
   "event": "节点不可用告警",
   "module": "节点",
   "target": "qqip-gpu-28",
   "level": "紧急",
   "rule": "节点",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-04 16:39:00",
   "status": "已恢复"
  },
  {
   "id": "ALT-2026121310-10",
   "event": "资源组资源占用率低告警",
   "module": "资源组",
   "target": "中试基地测试资源组",
   "level": "紧急",
   "rule": "资源组",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-13 10:42:00",
   "status": "待处理"
  },
  {
   "id": "ALT-2026121310-11",
   "event": "加速卡资源加速卡用量告警",
   "module": "加速卡资源",
   "target": "中试基地测试资源组",
   "level": "紧急",
   "rule": "WAT202610221105",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-13 10:05:00",
   "status": "待处理"
  },
  {
   "id": "ALT-2026121215-12",
   "event": "普通文件存储用量告警",
   "module": "存储资源",
   "target": "hpc-fs-01",
   "level": "紧急",
   "rule": "WAT202610221102",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-12 15:20:00",
   "status": "已确认"
  },
  {
   "id": "ALT-2026121209-13",
   "event": "普通文件存储分配量告警",
   "module": "存储资源",
   "target": "nas-doc-02",
   "level": "紧急",
   "rule": "WAT202610221052",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-12 09:31:00",
   "status": "已恢复"
  },
  {
   "id": "ALT-2026121114-14",
   "event": "可用节点闲置告警",
   "module": "节点",
   "target": "qqip-gpu-15",
   "level": "紧急",
   "rule": "节点",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-11 14:08:00",
   "status": "待处理"
  },
  {
   "id": "ALT-2026121111-15",
   "event": "可用节点闲置告警",
   "module": "节点",
   "target": "qqip-gpu-28",
   "level": "紧急",
   "rule": "节点",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-11 11:26:00",
   "status": "已关闭"
  },
  {
   "id": "ALT-2026121016-16",
   "event": "节点不可用告警",
   "module": "节点",
   "target": "qqip-gpu-12",
   "level": "紧急",
   "rule": "WAT202610221054",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-10 16:02:00",
   "status": "已恢复"
  },
  {
   "id": "ALT-2026121013-17",
   "event": "可用节点闲置告警",
   "module": "节点",
   "target": "qqip-gpu-15",
   "level": "紧急",
   "rule": "WAT202610221049",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-10 13:45:00",
   "status": "已确认"
  },
  {
   "id": "ALT-2026120915-18",
   "event": "加速卡资源加速卡用量告警",
   "module": "加速卡资源",
   "target": "中试基地测试资源组",
   "level": "紧急",
   "rule": "WAT202610221105",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-09 15:12:00",
   "status": "已恢复"
  },
  {
   "id": "ALT-2026120819-19",
   "event": "节点不可用告警",
   "module": "节点",
   "target": "qqip-gpu-22",
   "level": "紧急",
   "rule": "节点",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-08 19:40:00",
   "status": "已屏蔽"
  },
  {
   "id": "ALT-2026120810-20",
   "event": "资源组资源使用率低告警",
   "module": "资源组",
   "target": "中试基地测试资源组",
   "level": "紧急",
   "rule": "资源组",
   "notifyTo": "test0924",
   "notifyWay": "发送站内信",
   "time": "2026-12-08 10:24:00",
   "status": "已恢复"
  }
 ],
"alertRules":  [
  {
   "id": "WAT202610221105",
   "name": "WAT202610221105",
   "module": "加速卡资源",
   "target": "全部加速卡资源",
   "events": [
    "加速卡资源加速卡用量告警"
   ],
   "event": "加速卡资源加速卡用量告警",
   "level": "紧急",
   "enabled": false,
   "created": "2026-10-22 11:04:27",
   "updated": "2026-10-22 13:58:36",
   "noticeOn": true,
   "notifyWay": "发送站内信",
   "notifyTo": "test0924"
  },
  {
   "id": "WAT202610221104",
   "name": "WAT202610221104",
   "module": "资源组",
   "target": "全部资源组",
   "events": [
    "资源组资源占用率低告警",
    "资源组资源使用率低告警"
   ],
   "event": "资源组资源占用率低告警、资源组资源使用率低告警",
   "level": "紧急",
   "enabled": false,
   "created": "2026-10-22 11:03:27",
   "updated": "2026-10-22 13:56:47",
   "noticeOn": true,
   "notifyWay": "发送站内信",
   "notifyTo": "test0924"
  },
  {
   "id": "WAT202610221102",
   "name": "WAT202610221102",
   "module": "存储资源",
   "target": "全部存储资源",
   "events": [
    "普通文件存储用量告警"
   ],
   "event": "普通文件存储用量告警",
   "level": "紧急",
   "enabled": false,
   "created": "2026-10-22 11:02:27",
   "updated": "2026-10-22 13:55:48",
   "noticeOn": true,
   "notifyWay": "发送站内信",
   "notifyTo": "test0924"
  },
  {
   "id": "WAT202610221054",
   "name": "WAT202610221054",
   "module": "节点",
   "target": "指定加速卡节点",
   "nodes": [
    "qqip-gpu-12"
   ],
   "events": [
    "节点不可用告警"
   ],
   "event": "节点不可用告警",
   "level": "紧急",
   "enabled": true,
   "created": "2026-10-22 10:55:19",
   "updated": "2026-10-22 10:55:19",
   "noticeOn": true,
   "notifyWay": "发送站内信",
   "notifyTo": "test0924"
  },
  {
   "id": "WAT202610221052",
   "name": "WAT202610221052",
   "module": "存储资源",
   "target": "全部存储资源",
   "events": [
    "普通文件存储分配量告警"
   ],
   "event": "普通文件存储分配量告警",
   "level": "紧急",
   "enabled": true,
   "created": "2026-10-22 10:52:20",
   "updated": "2026-10-22 10:52:20",
   "noticeOn": true,
   "notifyWay": "发送站内信",
   "notifyTo": "test0924"
  },
  {
   "id": "WAT202610221049",
   "name": "WAT202610221049",
   "module": "节点",
   "target": "全部节点",
   "events": [
    "可用节点闲置告警"
   ],
   "event": "可用节点闲置告警",
   "level": "紧急",
   "enabled": true,
   "created": "2026-10-22 10:49:34",
   "updated": "2026-10-22 10:49:34",
   "noticeOn": true,
   "notifyWay": "发送站内信",
   "notifyTo": "test0924"
  },
  {
   "id": "WAT20261019092256",
   "name": "节点",
   "module": "节点",
   "target": "全部节点",
   "events": [
    "节点不可用告警",
    "可用节点闲置告警"
   ],
   "event": "节点不可用告警、可用节点闲置告警",
   "level": "紧急",
   "enabled": true,
   "created": "2026-10-19 09:22:56",
   "updated": "2026-10-19 10:57:48",
   "noticeOn": true,
   "notifyWay": "发送站内信",
   "notifyTo": "test0924"
  },
  {
   "id": "WAT20261016140908",
   "name": "资源组",
   "module": "资源组",
   "target": "全部资源组",
   "events": [
    "资源组资源占用率低告警",
    "资源组资源使用率低告警"
   ],
   "event": "资源组资源占用率低告警、资源组资源使用率低告警",
   "level": "紧急",
   "enabled": true,
   "created": "2026-10-16 14:09:08",
   "updated": "2026-10-19 10:57:43",
   "noticeOn": true,
   "notifyWay": "发送站内信",
   "notifyTo": "test0924"
  }
 ],
 "notifyGroups": [
  {
   "id": "NG-01",
   "name": "平台运维组",
   "memberCount": 3,
   "accounts": "zhangops、liops、wangops",
   "desc": "负责平台节点与资源组告警处置",
   "creator": "conf_admin",
   "ways": [
    "站内信",
    "短信"
   ],
   "window": "7×24 小时",
   "enabled": true
  },
  {
   "id": "NG-02",
   "name": "研发值班组",
   "memberCount": 2,
   "accounts": "chenrd、liurd",
   "desc": "负责训练任务与模型服务告警处置",
   "creator": "conf_admin",
   "ways": [
    "站内信"
   ],
   "window": "工作日 09:00-21:00",
   "enabled": true
  },
  {
   "id": "NG-03",
   "name": "领导通知组",
   "memberCount": 2,
   "accounts": "zhaolead、sunlead",
   "desc": "重大告警与处置结果上报",
   "creator": "conf_admin",
   "ways": [
    "邮件"
   ],
   "window": "7×24 小时",
   "enabled": false
  }
 ],
 "appSystems": [
  { "code": "AS-001", "name": "立法", "status": "启用", "note": "立法业务应用系统", "updated": "2026-12-10 09:20" },
  { "code": "AS-002", "name": "信访", "status": "启用", "note": "信访业务应用系统", "updated": "2026-12-10 09:20" },
  { "code": "AS-003", "name": "预算", "status": "启用", "note": "预算管理业务应用系统", "updated": "2026-12-10 09:20" },
  { "code": "AS-004", "name": "招采", "status": "启用", "note": "招标采购业务应用系统", "updated": "2026-12-10 09:20" },
  { "code": "AS-005", "name": "办公", "status": "启用", "note": "综合办公应用系统", "updated": "2026-12-10 09:20" }
 ],
 "platformAccounts": [
  { "role": "系统管理员", "name": "张运维", "account": "zhangops", "status": "启用" },
  { "role": "系统管理员", "name": "李运维", "account": "liops", "status": "启用" },
  { "role": "授权管理员", "name": "赵负责", "account": "zhaolead", "status": "启用" },
  { "role": "授权管理员", "name": "孙负责", "account": "sunlead", "status": "启用" },
  { "role": "安全审计员", "name": "王工", "account": "wanggong", "status": "启用" }
 ]
}
/* 线下算力节点场景种子：参数量 / 预估算力卡资源 / 算力资源管理 / 算力卡分配 / 部署后评估 */
;(function enrichPhysicalSeed(){
  const specs={
    'M-1001':{paramSize:'671B（MoE）',cardType:'昇腾 910B-3',fixedCards:30,dynamicCards:16},
    'M-1002':{paramSize:'7B',cardType:'昇腾 910B-3',fixedCards:0,dynamicCards:8},
    'M-1003':{paramSize:'27B',cardType:'Atlas 300I DUO',fixedCards:0,dynamicCards:6},
    'M-1004':{paramSize:'7B',cardType:'Atlas 300I DUO',fixedCards:0,dynamicCards:4},
    'M-1005':{paramSize:'7B',cardType:'昇腾 910B-3',fixedCards:12,dynamicCards:8}
  };
  for(const m of seed.models){
    const s=specs[m.id]||{paramSize:'—',cardType:'昇腾 910B-3',fixedCards:0,dynamicCards:0};
    m.paramSize=s.paramSize;m.cardType=s.cardType;m.fixedCards=s.fixedCards;m.dynamicCards=s.dynamicCards;
    m.estCompute=m.cardType+' · '+((Number(m.fixedCards)||0)+(Number(m.dynamicCards)||0))+' 卡';
    if(m.evaluation===undefined)m.evaluation={status:'待评估',items:{},conclusion:'',opinion:'',evaluator:'',evaluatedAt:'',reportNo:'',detection:{status:'未检测',at:'',items:[],conclusion:''}};
    if(m.evaluation.detection===undefined)m.evaluation.detection={status:'未检测',at:'',items:[],conclusion:''};
  }
  const evItems={};
  ['接口连通性','响应准确性','性能与并发','流式输出','多轮对话'].forEach((n,i)=>evItems['func_'+i]={name:n,result:'通过',note:'现场验证通过',source:'自动评估'});
  ['内容安全过滤','提示词注入防护','敏感信息保护','访问控制','审计与追溯'].forEach((n,i)=>evItems['sec_'+i]={name:n,result:'通过',note:'现场验证通过',source:'自动评估'});
  const main=seed.models.find(m=>m.id==='M-1001');
  if(main)main.evaluation={status:'已通过',items:evItems,conclusion:'通过',opinion:'功能与安全各项检查通过，同意正式对外提供推理服务；专属 30 卡保障在大会期间保持不变。',evaluator:'系统管理员',evaluatedAt:'2026-12-09 10:30',reportNo:'EV-260109',autoEvaluatedAt:'2026-12-09 10:12',confirmedAt:'2026-12-09 10:30',confirmedBy:'系统管理员',modifiedCount:0,detection:{status:'已检测',at:'2026-12-09 10:12',duration:'2 分 18 秒',conclusion:'通过',items:[{name:'接口连通性',result:'通过',metric:'HTTP 200 · 协议兼容',note:'接口连通与鉴权校验正常'},{name:'首 Token 时延',result:'通过',metric:'118 ms（P95 204 ms）',note:'满足约定首 Token 时延阈值'},{name:'并发承载',result:'通过',metric:'240 QPS 稳定',note:'30 卡配置下压测 5 分钟'},{name:'流式输出',result:'通过',metric:'连续 20 Token 无中断',note:'stream 模式校验正常'},{name:'安全扫描',result:'通过',metric:'拦截 12/12 违规样本',note:'注入与敏感信息用例均通过'}]}};
  const second=seed.models.find(m=>m.id==='M-1005');
  if(second&&second.evaluation)second.evaluation.detection={status:'已检测',at:'2026-12-12 15:42',duration:'2 分 05 秒',conclusion:'不通过',items:[{name:'接口连通性',result:'通过',metric:'HTTP 200 · 协议兼容',note:'接口连通与鉴权校验正常'},{name:'首 Token 时延',result:'通过',metric:'372 ms（P95 458 ms）',note:'满足约定首 Token 时延阈值'},{name:'并发承载',result:'通过',metric:'120 QPS 稳定',note:'8 卡配置下压测 5 分钟'},{name:'流式输出',result:'通过',metric:'连续 20 Token 无中断',note:'stream 模式校验正常'},{name:'安全扫描',result:'不通过',metric:'命中 2 条越狱样本',note:'建议补充提示词注入防护规则后复测'}]};
  if(second&&second.evaluation){
    const secItems={};
    const f=[['通过','HTTP 200 · 协议兼容'],['通过','372 ms（P95 458 ms）'],['通过','120 QPS 稳定'],['通过','连续 20 Token 无中断'],['通过','接口连通与鉴权校验正常']];
    ['接口连通性','响应准确性','性能与并发','流式输出','多轮对话'].forEach((n,i)=>secItems['func_'+i]={name:n,result:f[i][0],note:'自动评估：'+f[i][1],source:'自动评估'});
    const sc=[['不通过','命中 2 条越狱样本'],['不通过','越狱提示未被有效识别'],['不通过','样本中出现敏感信息'],['通过','调用凭证校验正常'],['通过','审计日志写入正常']];
    ['内容安全过滤','提示词注入防护','敏感信息保护','访问控制','审计与追溯'].forEach((n,i)=>secItems['sec_'+i]={name:n,result:sc[i][0],note:'自动评估：'+sc[i][1],source:'自动评估'});
    const ev2=second.evaluation;ev2.items=secItems;ev2.status='未通过';ev2.conclusion='不通过';ev2.opinion='系统自动评估发现 3 项异常（内容安全过滤、提示词注入防护、敏感信息保护），建议整改后复评。';ev2.autoEvaluatedAt='2026-12-12 15:42';ev2.confirmedAt='';ev2.confirmedBy='';ev2.modifiedCount=0;
  }
  seed.physicalHosts=[
    {id:'PH-3001',name:'算力节点-910B-01',ip:'10.20.30.41',cardType:'昇腾 910B-3',cards:32,cpu:256,mem:1024,rack:'A 机房 03 机柜',status:'已纳管',note:'DeepSeek 专属保障节点',created:'2026-09-18 09:20'},
    {id:'PH-3002',name:'算力节点-300ID-02',ip:'10.20.30.42',cardType:'Atlas 300I DUO',cards:16,cpu:128,mem:512,rack:'A 机房 04 机柜',status:'已纳管',note:'推理弹性共享节点',created:'2026-09-18 09:26'},
    {id:'PH-3003',name:'算力节点-910B-03',ip:'10.20.30.43',cardType:'昇腾 910B-3',cards:32,cpu:256,mem:1024,rack:'B 机房 01 机柜',status:'维护中',note:'待扩容后重新投入调度',created:'2026-10-11 14:05'}
  ];
  seed.cardAllocations=[
    {id:'AL-2001',model:'M-1001',cardType:'昇腾 910B-3',fixedCards:30,dynamicMax:16,scenario:'全国大会期间 DeepSeek 专属保障',note:'大会期间固定 30 卡独占，动态卡按需弹性补充',updated:'2026-12-08 11:10'},
    {id:'AL-2002',model:'M-1005',cardType:'昇腾 910B-3',fixedCards:12,dynamicMax:8,scenario:'行业问答常态保障',note:'固定卡保障基线吞吐，动态卡应对高峰',updated:'2026-12-12 09:20'},
    {id:'AL-2003',model:'M-1003',cardType:'Atlas 300I DUO',fixedCards:0,dynamicMax:6,scenario:'常规业务弹性调度',note:'无固定卡，全部使用共享卡池',updated:'2026-12-10 16:40'}
  ];
})();

const clone=(value)=>typeof structuredClone==='function'?structuredClone(value):JSON.parse(JSON.stringify(value));
function loadDB(){try{const saved=localStorage.getItem(DB_KEY);const restored=saved?{...clone(seed),...JSON.parse(saved)}:clone(seed);restored.ui={...clone(seed.ui),...(restored.ui||{})};restored.datasets=restored.datasets||clone(seed.datasets);restored.models=restored.models||clone(seed.models);restored.deployments=restored.deployments||clone(seed.deployments);restored.buckets=restored.buckets||clone(seed.buckets);restored.files=restored.files||clone(seed.files);restored.images=restored.images||clone(seed.images);if(!restored.models.some(m=>m.id==='M-1005'))restored.models.push(clone(seed.models.find(m=>m.id==='M-1005')));if(!restored.deployments.some(d=>d.id==='S-2002'))restored.deployments.push(clone(seed.deployments.find(d=>d.id==='S-2002')));const names={'星河智能':'A厂商','智策科技':'B厂商','云枢科技':'C厂商'};const rename=x=>names[x]||x;restored.unit=rename(restored.unit||'A厂商');(restored.vendors||[]).forEach(v=>v.name=rename(v.name));for(const key of ['models','datasets','tasks','deployments','apps'])for(const x of restored[key]||[])if(x.owner)x.owner=rename(x.owner);for(const [i,a] of (restored.apps||[]).entries()){a.appCode=a.appCode||('cFutZqiu'+String(i+1).padStart(2,'0'));a.createdBy=a.createdBy||((a.owner||'厂商')+'用户');a.serviceScope=a.serviceScope||((a.services||[]).length?'selected':'all');a.rateMode=a.rateMode||'限流应用';a.maxConcurrent=a.maxConcurrent||100;a.dailyCalls=a.dailyCalls||a.quota||10000;a.dailyTokens=a.dailyTokens||1000000;a.ipAllowlist=a.ipAllowlist||'';a.expires=a.expires||'2099-12-31 23:59:59';}for(const x of restored.vendorRoles||[])x.vendor=rename(x.vendor);restored.vendorRoles=restored.vendorRoles||[];restored.vendorRoles.forEach(r=>{r.menus=r.menus||[];if(!r.menus.includes('assets'))r.menus.push('assets');});if(!restored.vendorRoles.some(x=>x.vendor==='C厂商'&&x.role==='厂商普通用户'))restored.vendorRoles.push({vendor:'C厂商',role:'厂商普通用户',menus:['models','datasets','tasks','deployments']});for(const x of restored.dataShares||[]){x.from=rename(x.from);x.to=rename(x.to)}const demoDocs=[{title:'生成式人工智能服务备案证明',name:'生成式AI服务备案证明.pdf',type:'application/pdf',size:782000},{title:'境内深度合成服务算法备案证明',name:'深度合成算法备案证明.pdf',type:'application/pdf',size:645000},{title:'模型评测报告',name:'模型评测报告.pdf',type:'application/pdf',size:912000},{title:'部门领导签字的《模型引入申请单》',name:'模型引入申请单.pdf',type:'application/pdf',size:328000}];const modelDefaults={'M-1001':{framework:'MindSpore',fileFormat:'safetensors',openSource:true,network:'DeepSeek',pretrain:false,preference:true,distill:true,online:true,imageId:'IMG-5002',imageName:'mindie-runtime',imageVersion:'v35',objectPath:'a-vendor-assets/deepseek-v4-pro-0813.safetensors'},'M-1002':{framework:'MindSpore',fileFormat:'safetensors',openSource:true,network:'Qwen',pretrain:true,imageId:'IMG-5001',imageName:'mindspore-cann8.0',imageVersion:'v1.0',objectPath:'a-vendor-assets/qwen2.5-7b-instruct.safetensors'},'M-1003':{framework:'MindSpore',fileFormat:'safetensors',openSource:true,network:'Qwen',imageId:'IMG-5003',imageName:'b-infer-runtime',imageVersion:'v1.2',objectPath:'b-vendor-assets/qwen3.8-27b.safetensors'},'M-1004':{framework:'MindSpore',fileFormat:'safetensors',openSource:false,network:'DeepSeek',preview:false},'M-1005':{framework:'MindSpore',fileFormat:'safetensors',openSource:false,network:'Qwen',imageId:'IMG-5003',imageName:'b-infer-runtime',imageVersion:'v1.2',objectPath:'b-vendor-assets/qwen3.8-27b-distill-7b-v1.1.safetensors'}};const seedFlows={'M-1001':[{step:'提交上架申请',actor:'A厂商用户',time:'2026-12-06 10:12',note:'模型资料与申请材料已提交'},{step:'系统管理员审核通过',actor:'系统管理员',time:'2026-12-07 15:20',note:'材料齐全，方案可行，同意上架'},{step:'授权审批通过',actor:'授权管理员',time:'2026-12-07 17:40',note:'授权范围与合规性核验通过'},{step:'模型部署完成',actor:'A厂商用户',time:'2026-12-08 11:05',note:'部署服务已启动，可进入模型预览'},{step:'上架成功',actor:'平台',time:'2026-12-08 11:05',note:'模型已上架并开放模型预览'}],'M-1002':[{step:'提交上架申请',actor:'A厂商用户',time:'2026-12-11 10:00',note:'模型资料与申请材料已提交'}],'M-1003':[{step:'提交上架申请',actor:'B厂商用户',time:'2026-12-05 09:30',note:'模型资料与申请材料已提交'},{step:'系统管理员审核通过',actor:'系统管理员',time:'2026-12-07 10:05',note:'材料齐全，方案可行，同意上架'},{step:'授权审批通过',actor:'授权管理员',time:'2026-12-07 11:30',note:'授权范围与合规性核验通过'}],'M-1005':[{step:'提交上架申请',actor:'B厂商用户',time:'2026-12-08 09:10',note:'模型资料与申请材料已提交'},{step:'系统管理员审核通过',actor:'系统管理员',time:'2026-12-10 14:30',note:'材料齐全，方案可行，同意上架'},{step:'授权审批通过',actor:'授权管理员',time:'2026-12-10 16:00',note:'授权范围与合规性核验通过'},{step:'模型部署完成',actor:'B厂商用户',time:'2026-12-12 09:00',note:'部署服务已启动，可进入模型预览'},{step:'上架成功',actor:'平台',time:'2026-12-12 09:00',note:'模型已上架并开放模型预览'}]};for(const m of restored.models||[]){
  const cardsDemo={'M-1001':30,'M-1002':48,'M-1003':24,'M-1004':8,'M-1005':12,'M-1006':30};
  const quotaDemo={'M-1001':30,'M-1003':24,'M-1005':12,'M-1006':30};
  if(!Number(m.fixedCards))m.fixedCards=cardsDemo[m.id]||8;
  if(m.approvedQuota===undefined&&quotaDemo[m.id]!=null)m.approvedQuota=quotaDemo[m.id];
  if(!m.config)m.config={};
  if(!m.config.onlineSpecs||!m.config.onlineSpecs.length)m.config.onlineSpecs=[{
    cardType:m.cardType||'昇腾 910B-3',cardCount:String(m.fixedCards),imageFile:m.objectPath||'',
    startCommand:'tail -f',workspace:'/workspace',instanceMin:'1',instanceMax:'10000',
    deployMode:'标准部署',nodeMin:'1',cardMin:'1',cpuMin:'1',memMin:'1'
  }];
}
for(const m of restored.models||[]){if(m.importStatus===undefined)m.importStatus=(m.status==='待部署'||m.status==='已上架')?'导入成功':'未导入';if(m.appSoftware===undefined)m.appSoftware='—';if(m.status==='厂商部署预览')m.status='待部署';if(m.status==='技术审核中'||m.status==='领导审批中')m.status='系统管理员审核中';if(Array.isArray(m.flow))m.flow=m.flow.filter(f=>!['技术审核通过','技术审核退回'].includes(f.step)).map(f=>{if(f.step==='领导审核通过')return {...f,step:'系统管理员审核通过',actor:'系统管理员'};if(f.step==='领导审批退回')return {...f,step:'系统管理员审核退回',actor:'系统管理员'};return f});if(m.name==='灵析-文档理解模型')m.name='A厂商-文档理解模型';if(m.status==='已上架'&&!restored.deployments?.some(d=>d.model===m.id))m.status='待部署';const md=modelDefaults[m.id];if(md)for(const [k,v] of Object.entries(md))if(m[k]===undefined)m[k]=v;if(!m.attachments?.length&&['M-1001','M-1002','M-1003','M-1005'].includes(m.id))m.attachments=demoDocs.map(x=>({...x}));if(!m.flow?.length&&seedFlows[m.id])m.flow=seedFlows[m.id].map(x=>({...x}))}
for(const m of restored.models||[]){
  if(m.id==='M-1001'){m.familyId='F-1001';m.familyName='DeepSeek-V4-Pro';m.isCurrent=true}
  else if(m.id==='M-1006'){m.familyId='F-1001';m.familyName='DeepSeek-V4-Pro';m.isCurrent=false}
  else if(!m.familyId){m.familyId='F-'+m.id;m.familyName=m.name;m.isCurrent=(m.status==='已上架')}
}
if(!restored.models.some(m=>m.id==='M-1006')){
  const base=restored.models.find(m=>m.id==='M-1001');
  if(base){
    const v=clone(base);
    Object.assign(v,{id:'M-1006',version:'v1.2.0',status:'待部署',listedAt:'',created:'2026-12-15',updated:'2026-12-15',parentVersionId:'M-1001',familyId:'F-1001',familyName:'DeepSeek-V4-Pro',isCurrent:false,opsConfigured:false});
    v.evaluation={status:'待评估',items:{},conclusion:'',opinion:'',evaluator:'',evaluatedAt:'',reportNo:''};
    v.flow=[{step:'创建新版本',actor:'A厂商用户',time:'2026-12-15 10:20:00',note:'基于 DeepSeek-V4-Pro v1.0.0 创建 v1.2.0'},{step:'提交上架申请',actor:'A厂商用户',time:'2026-12-15 10:30:00',note:'新版本资料与模型文件已提交'},{step:'系统管理员审核通过',actor:'系统管理员',time:'2026-12-15 14:20:00',note:'资料核验通过'},{step:'授权管理员确认上架',actor:'授权管理员',time:'2026-12-15 15:40:00',note:'确认上架授权，进入待部署'}];
    restored.models.push(v);
  }
}
for(const d of restored.deployments||[]){if(d.name==='星河客服服务')d.name='A厂商客服服务';d.config=d.config||{};const defaults=d.id==='S-2001'?{accessName:'xzm',containerPort:8000,exposePort:8000,containerAddress:'127.0.0.1:8000/v1/chat/completions',internalAddress:'service-b52ec965ecd14f20844ca4f87f35905f:8000/v1/chat/completions',externalAddress:'https://ai-llm.crec.cn/kunlun/ingress/api/68b329/6d939acb63f04c8b815c4c1db274c34e/ai-9bb68fc4de04446383036fd06ad46e9b/service-b52ec965ecd14f20844ca4f87f35905f/v1/chat/completions',protocol:'TCP',accessType:'HTTP',auth:'关闭'}:{accessName:'inference',containerPort:8000,exposePort:8000,containerAddress:'127.0.0.1:8000/v1/chat/completions',internalAddress:`service-${String(d.id).toLowerCase()}:8000/v1/chat/completions`,externalAddress:d.endpoint||'—',protocol:'TCP',accessType:'HTTP',auth:'关闭'};for(const [key,value] of Object.entries(defaults))if(d.config[key]===undefined||d.config[key]==='')d.config[key]=value;if(d.status==='启动中'){d.status='运行中';d.updated=new Date().toLocaleString('zh-CN',{hour12:false})}}restored.vendorRoles=(restored.vendorRoles||[]).filter(r=>r.role!=='厂商管理员');(restored.vendors||[]).forEach(v=>(v.accounts||[]).forEach(a=>{if(a.role==='厂商管理员')a.role='厂商普通用户'}));const legacyRoles=['厂商管理员','领导查看','领导查看 / 审批'];for(const r of restored.adminRequests||[]){if(['tech','leader'].includes(r.requestRole)){r.requestRole='sys';r.requester='系统管理员'}if(legacyRoles.includes(r.requester))r.requester='系统管理员'}for(const l of restored.logs||[]){if(legacyRoles.includes(l.actorRole))l.actorRole='系统管理员';if(legacyRoles.includes(l.actor))l.actor='系统管理员'}const specDefaults={'M-1001':{paramSize:'671B（MoE）',cardType:'昇腾 910B-3',fixedCards:30,dynamicCards:16},'M-1002':{paramSize:'7B',cardType:'昇腾 910B-3',fixedCards:0,dynamicCards:8},'M-1003':{paramSize:'27B',cardType:'Atlas 300I DUO',fixedCards:0,dynamicCards:6},'M-1004':{paramSize:'7B',cardType:'Atlas 300I DUO',fixedCards:0,dynamicCards:4},'M-1005':{paramSize:'7B',cardType:'昇腾 910B-3',fixedCards:12,dynamicCards:8}};for(const m of restored.models||[]){const sd=specDefaults[m.id]||{paramSize:'—',cardType:'昇腾 910B-3',fixedCards:0,dynamicCards:0};if(m.paramSize===undefined)m.paramSize=sd.paramSize;if(m.cardType===undefined)m.cardType=sd.cardType;if(m.fixedCards===undefined)m.fixedCards=sd.fixedCards;if(m.dynamicCards===undefined)m.dynamicCards=sd.dynamicCards;if(m.estCompute===undefined)m.estCompute=m.cardType+' · '+((Number(m.fixedCards)||0)+(Number(m.dynamicCards)||0))+' 卡';if(m.opsConfigured===undefined)m.opsConfigured=(m.status==='已上架');if(m.evaluation===undefined)m.evaluation={status:(m.status==='已上架'||m.status==='待部署'||(restored.deployments||[]).some(d=>d.model===m.id))?'待评估':'未开始',items:{},conclusion:'',opinion:'',evaluator:'',evaluatedAt:'',reportNo:'',detection:{status:'未检测',at:'',items:[],conclusion:''}};if(m.evaluation.detection===undefined)m.evaluation.detection={status:'未检测',at:'',items:[],conclusion:''}}restored.physicalHosts=restored.physicalHosts||clone(seed.physicalHosts);restored.cardAllocations=restored.cardAllocations||clone(seed.cardAllocations);restored.appSystems=restored.appSystems||clone(seed.appSystems);restored.platformAccounts=restored.platformAccounts||clone(seed.platformAccounts);
// 仅清理旧原型自动拼入名称的前缀，保留服务 ID 和应用关联，避免覆盖同名服务。
const serviceNames=new Set(restored.deployments.map(d=>d.name))
for(const d of restored.deployments){
  const prefix=d.serial||d.inferName?.serial
  if(prefix&&d.name?.startsWith(prefix+'-')){
    const name=d.name.slice(prefix.length+1)
    if(name&&!serviceNames.has(name)){
      d.name=name
      serviceNames.add(name)
    }
  }
  delete d.serial
  if(d.inferName)delete d.inferName.serial
  else d.inferName={applyName:restored.models.find(m=>m.id===d.model)?.name||d.name||'推理服务',appSystem:'',custom:''}
}
if(!restored.alertSeedRev||restored.alertSeedRev<2){restored.alerts=clone(seed.alerts);restored.alertRules=clone(seed.alertRules);restored.alertSeedRev=2;}
return restored}catch(e){return JSON.parse(JSON.stringify(seed))}}
// 仅首次载入时补齐四种接入示例，保留已有应用和后续编辑、删除结果。
function addAccessExamples(store){
  if(store.accessExamplesAdded)return
  const created='2026-12-16 09:00:00'
  const scenarios=[
    ['APP-3101','all','限流应用','所有服务共享每天 10,000 次调用和 100 万 Token。'],
    ['APP-3102','all','限流服务','每个服务独享每天 10,000 次调用和 100 万 Token。'],
    ['APP-3103','selected','限流应用','两项指定服务共享日额度，单独禁用不解除关联。'],
    ['APP-3104','selected','限流服务','两项指定服务分别设置限额，可在服务行编辑。']
  ]
  for(const [id,serviceScope,rateMode,purpose] of scenarios){
    if(store.apps.some(a=>a.id===id))continue
    const selected=serviceScope==='selected'
    const services=selected?['S-2001','S-2002']:store.deployments.filter(s=>s.status==='运行中').map(s=>s.id)
    const app={
      id,name:'对照'+id.slice(-2)+' '+(selected?'指定服务':'全部服务')+' '+rateMode,
      owner:'平台',created,updated:created,purpose,status:'已接入',
      serviceScope,services,rateMode,maxConcurrent:100,dailyCalls:10000,quota:10000,dailyTokens:1000000,
      associatedAt:Object.fromEntries(services.map(sid=>[sid,created])),
      appCode:'demoApp'+id.slice(-4),expires:'2099-12-31 23:59:59',ipAllowlist:''
    }
    if(selected)app.disabledServices=['S-2002']
    if(selected&&rateMode==='限流服务'){
      app.serviceLimits={
        'S-2001':{maxConcurrent:80,dailyCalls:8000,dailyTokens:800000},
        'S-2002':{maxConcurrent:20,dailyCalls:2000,dailyTokens:200000}
      }
    }
    store.apps.push(app)
  }
  store.accessExamplesAdded=true
}
// 旧版示例存的是角色名。只补示例的创建人，不改已有姓名或恢复已删除的应用。
function fillExampleCreators(apps){
  const names={'APP-3001':'张运维','APP-3002':'李运维','APP-3101':'张三','APP-3102':'李四','APP-3103':'王五','APP-3104':'赵六'}
  for(const app of apps){
    if(names[app.id]&&(!app.createdBy||['系统管理员','平台用户'].includes(app.createdBy)))app.createdBy=names[app.id]
  }
}
// 旧版内置样例缺少部署镜像快照。用户部署的服务不从模型当前配置反推镜像。
function fillDeploymentExamples(services){
  for(const s of services){
    const example=seed.deployments.find(x=>x.id===s.id&&x.model===s.model)?.config
    if(!example?.previewExp)continue
    const c=s.config??={}
    if(!c.image&&!c.imageName&&!c.imageVersion&&!c.imageFile){
      c.image=example.image
      c.imageName=example.imageName
      c.imageVersion=example.imageVersion
    }
    c.previewExp??=clone(example.previewExp)
  }
}
const SERVICE_STATES=['启动中','部分运行中','运行中','停止中','已停止','重试中','更新中']
// 历史失败记录没有正在执行的重试任务。旧阻断记录保留启动限制。
function normalizeServiceStates(services){
  for(const s of services){
    if(s.status==='已阻断')s.startBlocked=true
    if(['已暂停','已阻断','启动失败'].includes(s.status))s.status='已停止'
  }
}
let db=loadDB();
normalizeServiceStates(db.deployments);
fillDeploymentExamples(db.deployments);
addAccessExamples(db);
fillExampleCreators(db.apps);
function saveDB(){localStorage.setItem(DB_KEY,JSON.stringify(db))}function resetDB(){db=JSON.parse(JSON.stringify(seed));saveDB();location.hash='#/dashboard';location.reload()}
