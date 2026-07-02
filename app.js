const STORAGE_KEY="maya_prompt_studio_ultimate_v1";
const SETTINGS_KEY="maya_prompt_studio_settings_v1";
const modelLinks={ChatGPT:"https://chatgpt.com",Claude:"https://claude.ai",Gemini:"https://gemini.google.com",Midjourney:"https://www.midjourney.com",Flux:"https://fal.ai/models/fal-ai/flux-pro","Stable Diffusion":"https://stablediffusionweb.com",ComfyUI:"https://www.comfy.org",可灵:"https://klingai.kuaishou.com",即梦AI:"https://jimeng.jianying.com",豆包AI:"https://www.doubao.com"};
const seedPrompts=[
{id:uid(),title:"浅色厨房茶巾产品场景图",model:"ChatGPT",folder:"家居产品",category:"产品摄影",tags:["茶巾","厨房","浅色环境","产品居中"],content:"保持产品不变，生成浅色厨房场景图。茶巾放置在洗碗池旁边，产品尺寸和花纹不变，四周留白 10%，柔和自然光，真实商业静物摄影，高级家居广告风，3:4。",note:"适合茶巾、毛巾、厨房用品。",image_url:"",favorite:true,popularity:98,version:3,history:["初始版","加入保持产品不变","加入 3:4 和留白"],created_at:now(),updated_at:now()},
{id:uid(),title:"高端卫浴品牌广告摄影",model:"Midjourney",folder:"卫浴灵感",category:"AI 场景图",tags:["卫浴","高级感","酒店风","品牌广告"],content:"Ultra realistic premium bathroom product photography, warm beige stone wall, soft diffused daylight, luxury hotel spa atmosphere, elegant composition, clean countertop, subtle shadows, realistic materials, editorial home catalog, no people, no text, no watermark --ar 3:4 --style raw",note:"适合卫浴、毛巾、收纳产品。",image_url:"",favorite:false,popularity:91,version:2,history:["英文商业摄影版","增加 no text/no watermark"],created_at:now(),updated_at:now()},
{id:uid(),title:"Flux 电商产品图精修",model:"Flux",folder:"电商主图",category:"产品摄影",tags:["电商","白底","精修","真实材质"],content:"Create a premium e-commerce product image. Keep the product shape, pattern, color, texture and size unchanged. Warm white background, soft natural shadow, sharp realistic details, clean catalog composition, high-end minimalist home brand style.",note:"适合白底图和电商详情页。",image_url:"",favorite:false,popularity:76,version:1,history:["初始导入"],created_at:now(),updated_at:now()}
];
let state={prompts:loadPrompts(),active:null,query:"",folder:"全部",model:"全部",tag:"全部",view:"all",sort:"newest",modal:null,importRows:[],settings:loadSettings(),user:null,supabase:null};
state.active=state.prompts[0]||null;

function uid(){return crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random())}
function now(){return new Date().toISOString()}
function $(id){return document.getElementById(id)}
function esc(s=""){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]))}
function loadPrompts(){try{const s=localStorage.getItem(STORAGE_KEY);if(!s){localStorage.setItem(STORAGE_KEY,JSON.stringify(seedPrompts));return seedPrompts}return JSON.parse(s)}catch{return seedPrompts}}
function savePrompts(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state.prompts))}
function loadSettings(){try{return JSON.parse(localStorage.getItem(SETTINGS_KEY)||"{}")}catch{return {}}}
function saveSettings(){localStorage.setItem(SETTINGS_KEY,JSON.stringify(state.settings))}
function toast(msg){const t=document.createElement("div");t.className="toast";t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2400)}
function uniq(arr){return ["全部",...new Set(arr.filter(Boolean))]}
function parseTags(v){return String(v||"").split(/[,，#\n]/).map(x=>x.trim()).filter(Boolean)}
function copy(text){navigator.clipboard.writeText(text||"");toast("已复制，可直接粘贴使用")}
function download(name,text,type="text/plain"){const blob=new Blob([text],{type});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
function optimize(content){return `${content}\n\n专业优化版：\n- 保持主体产品造型、颜色、纹理、图案、尺寸比例不变\n- 使用真实商业摄影质感，柔和自然光，高级浅色环境\n- 产品居中，构图平衡，四周留白 10%\n- 背景干净，无杂物、无人物、无文字、无水印\n- 适合家居品牌广告、电商详情页、社交媒体展示`}
function translate(content){return `English optimized prompt:\n\n${content}\n\nKeep the product unchanged, preserve original shape, color, pattern, texture and proportions. Create a realistic premium commercial lifestyle scene with soft natural lighting, clean composition, high-end home catalog aesthetic, no text, no watermark, no distortion.`}
function rewrite(content){return `改写增强版：\n${content}\n\n补充要求：构图更高级、光线更自然、材质更真实、画面更适合商业广告投放；避免产品变形、颜色偏差、文字水印、背景杂乱。`}

function getFiltered(){
 let list=[...state.prompts]; const q=state.query.trim().toLowerCase();
 if(q) list=list.filter(p=>[p.title,p.model,p.folder,p.category,p.content,p.note,...(p.tags||[])].join(" ").toLowerCase().includes(q));
 if(state.folder!=="全部") list=list.filter(p=>p.folder===state.folder);
 if(state.model!=="全部") list=list.filter(p=>p.model===state.model);
 if(state.tag!=="全部") list=list.filter(p=>(p.tags||[]).includes(state.tag));
 if(state.view==="favorites") list=list.filter(p=>p.favorite);
 if(state.view==="hot"||state.sort==="popular") list.sort((a,b)=>(b.popularity||0)-(a.popularity||0)); else list.sort((a,b)=>new Date(b.updated_at)-new Date(a.updated_at));
 if(state.sort==="title") list.sort((a,b)=>a.title.localeCompare(b.title,"zh-CN"));
 return list;
}

function render(){
 const folders=uniq(state.prompts.map(p=>p.folder)); const models=uniq(state.prompts.map(p=>p.model)); const tags=uniq(state.prompts.flatMap(p=>p.tags||[]));
 const fav=state.prompts.filter(p=>p.favorite).length; const avg=state.prompts.length?Math.round(state.prompts.reduce((a,p)=>a+(p.popularity||0),0)/state.prompts.length):0;
 document.body.innerHTML=`<div id="app" class="app">
 <aside class="sidebar">
  <div class="brand"><div class="logo">MP</div><div><h1>Maya Prompt Studio</h1><p>终极 AI Prompt 管理系统</p></div></div>
  <button class="primary full" onclick="openEditor()">＋ 新建 Prompt</button>
  <div class="nav">
   ${navBtn("all","全部 Prompt","📚")}${navBtn("favorites","我的收藏","⭐")}${navBtn("hot","热门排行","📊")}
   <button class="soft" onclick="openImport()">📥 批量导入</button>
   <button class="soft" onclick="openSettings()">⚙️ 云端设置</button>
  </div>
  ${panel("📁 文件夹",folders,"folder")}${panel("🤖 AI 模型",models,"model")}${panel("🏷 标签",tags.slice(0,30),"tag")}
  <div class="syncBox"><span class="dot ${state.supabase?'ok':''}"></span>${state.supabase?"Supabase 已连接，可云端同步":"本地可用；配置 Supabase 后可登录和多设备同步"}</div>
 </aside>
 <main class="main">
  <section class="hero"><div><span class="badge">PromptHero + FlowGPT + Notion 风格</span><h2>发现、管理和优化你的 AI 提示词</h2><p>适合家居产品、AI 场景图、电商广告、品牌摄影。支持搜索、分类、收藏、版本历史、图片关联、批量导入导出、云同步和一键调用 AI 模型。</p></div><div class="heroActions"><button class="soft" onclick="exportJson()">导出 JSON</button><button class="soft" onclick="exportMd()">导出 MD</button><button class="primary" onclick="syncToCloud()">云端同步</button></div></section>
  <section class="stats">${stat("Prompt 总数",state.prompts.length)}${stat("收藏",fav)}${stat("文件夹",folders.length-1)}${stat("平均热度",avg)}</section>
  <section class="searchBar">🔍<input value="${esc(state.query)}" placeholder="搜索标题、标签、内容、模型、场景..." oninput="state.query=this.value;renderCardsOnly()"><select onchange="state.sort=this.value;renderCardsOnly()"><option value="newest" ${state.sort==="newest"?"selected":""}>最新更新</option><option value="popular" ${state.sort==="popular"?"selected":""}>热度最高</option><option value="title" ${state.sort==="title"?"selected":""}>标题排序</option></select></section>
  <section class="workspace"><div id="cards" class="grid"></div><aside id="detail" class="detail"></aside></section>
 </main>
 </div>`;
 renderCardsOnly();
 if(state.modal==="editor") renderEditor();
 if(state.modal==="import") renderImport();
 if(state.modal==="settings") renderSettings();
}
function navBtn(v,label,icon){return `<button class="${state.view===v?'primary':'soft'}" onclick="state.view='${v}';renderCardsOnly()">${icon} ${label}</button>`}
function panel(title,items,key){return `<section class="panel"><h3>${title}</h3><div class="chips">${items.map(x=>`<button class="chip ${state[key]===x?'active':''}" onclick="state.${key}='${esc(x)}';render()">${esc(x)}</button>`).join("")}</div></section>`}
function stat(label,value){return `<div class="stat"><p>${label}</p><strong>${value}</strong></div>`}

function renderCardsOnly(){
 const cards=$("cards"); if(!cards)return; const list=getFiltered();
 cards.innerHTML=list.length?list.map(p=>`<article class="card" onclick="selectPrompt('${p.id}')"><div class="cardTop"><div><span class="pill">${esc(p.model)}</span><h3>${esc(p.title)}</h3></div><button class="soft" onclick="event.stopPropagation();toggleFav('${p.id}')">${p.favorite?"★":"☆"}</button></div><div class="preview">${esc(p.content)}</div><div class="tags">${(p.tags||[]).slice(0,5).map(t=>`<span class="tag">#${esc(t)}</span>`).join("")}</div><footer class="cardFooter"><span>${esc(p.folder)}</span><span>v${p.version||1} · 🔥 ${p.popularity||0}</span></footer></article>`).join(""):`<div class="empty">没有找到匹配结果。</div>`;
 renderDetail();
}
function renderDetail(){
 const d=$("detail"); if(!d)return; const p=state.active;
 if(!p){d.innerHTML=`<div class="empty"><h3>选择一条 Prompt</h3><p>查看详情、复制、优化、翻译、调用模型。</p></div>`;return}
 d.innerHTML=`<div class="detailCard"><span class="pill">${esc(p.model)}</span><h2>${esc(p.title)}</h2><p class="muted">${esc(p.folder)} / ${esc(p.category)}</p><div class="imageBox">${p.image_url?`<img src="${esc(p.image_url)}" alt="">`:`<div>🖼<br>图片 + Prompt 关联区域</div>`}</div><div class="promptText">${esc(p.content)}</div><div class="tags">${(p.tags||[]).map(t=>`<span class="tag">#${esc(t)}</span>`).join("")}</div><div class="actions"><button class="soft" onclick="copyPrompt()">复制 Prompt</button><button class="soft" onclick="openModel()">调用模型</button><button class="soft" onclick="copy(optimize(state.active.content))">AI 优化</button><button class="soft" onclick="copy(translate(state.active.content))">英文翻译</button><button class="soft" onclick="copy(rewrite(state.active.content))">改写增强</button><button class="soft" onclick="openEditor('${p.id}')">编辑</button><button class="danger" onclick="deletePrompt('${p.id}')">删除</button><button class="soft" onclick="duplicatePrompt('${p.id}')">复制为新 Prompt</button></div><section class="history"><h3>版本历史</h3>${(p.history||[]).map((h,i)=>`<p class="muted">v${i+1} · ${esc(h)}</p>`).join("")}</section></div>`;
}
function selectPrompt(id){state.active=state.prompts.find(p=>p.id===id);renderDetail()}
function toggleFav(id){state.prompts=state.prompts.map(p=>p.id===id?{...p,favorite:!p.favorite,updated_at:now()}:p);state.active=state.prompts.find(p=>p.id===(state.active?.id));savePrompts();render()}
function copyPrompt(){copy(state.active?.content||"")}
function openModel(){copyPrompt();window.open(modelLinks[state.active.model]||"https://chatgpt.com","_blank")}
function deletePrompt(id){if(!confirm("确定删除这条 Prompt 吗？"))return;state.prompts=state.prompts.filter(p=>p.id!==id);state.active=state.prompts[0]||null;savePrompts();render()}
function duplicatePrompt(id){const p=state.prompts.find(x=>x.id===id);if(!p)return;const n={...p,id:uid(),title:p.title+" 副本",version:1,history:["复制创建"],created_at:now(),updated_at:now()};state.prompts.unshift(n);state.active=n;savePrompts();render()}

function openEditor(id){state.editing=id?state.prompts.find(p=>p.id===id):null;state.modal="editor";render()}
function renderEditor(){
 const p=state.editing||{}; const tags=(p.tags||[]).join(", ");
 document.body.insertAdjacentHTML("beforeend",`<div class="modal"><form class="modalCard" onsubmit="saveEditor(event)"><div class="modalHead"><h2>${p.id?"编辑 Prompt":"新建 Prompt"}</h2><button class="x" type="button" onclick="closeModal()">×</button></div><label class="field"><span>标题</span><input id="f_title" required value="${esc(p.title||"")}"></label><div class="cols"><label class="field"><span>模型</span><select id="f_model">${Object.keys(modelLinks).map(m=>`<option ${p.model===m?"selected":""}>${m}</option>`).join("")}</select></label><label class="field"><span>文件夹</span><input id="f_folder" value="${esc(p.folder||"家居产品")}"></label></div><div class="cols"><label class="field"><span>分类</span><input id="f_category" value="${esc(p.category||"产品摄影")}"></label><label class="field"><span>标签</span><input id="f_tags" value="${esc(tags)}" placeholder="厨房, 产品摄影, 浅色环境"></label></div><label class="field"><span>Prompt 内容</span><textarea id="f_content" required>${esc(p.content||"")}</textarea></label><label class="field"><span>备注</span><textarea id="f_note" class="small">${esc(p.note||"")}</textarea></label><label class="field"><span>图片链接 / Base64</span><input id="f_image" value="${esc(p.image_url||"")}" placeholder="https://..."></label><label class="field"><span>上传本地图片</span><input type="file" accept="image/*" onchange="readImage(this)"></label><div class="modalActions"><button class="soft" type="button" onclick="closeModal()">取消</button><button class="primary" type="submit">保存 Prompt</button></div></form></div>`)
}
function readImage(input){const file=input.files?.[0];if(!file)return;const r=new FileReader();r.onload=()=>{$("f_image").value=r.result};r.readAsDataURL(file)}
function saveEditor(e){e.preventDefault();const old=state.editing;const item={id:old?.id||uid(),title:$("f_title").value.trim(),model:$("f_model").value,folder:$("f_folder").value.trim()||"默认文件夹",category:$("f_category").value.trim()||"未分类",tags:parseTags($("f_tags").value),content:$("f_content").value.trim(),note:$("f_note").value.trim(),image_url:$("f_image").value.trim(),favorite:old?.favorite||false,popularity:old?.popularity||Math.floor(Math.random()*50)+50,version:old?.id?(old.version||1)+1:1,history:[...(old?.history||[]),old?.id?"手动更新":"新建 Prompt"],created_at:old?.created_at||now(),updated_at:now()};state.prompts=old?.id?state.prompts.map(p=>p.id===old.id?item:p):[item,...state.prompts];state.active=item;savePrompts();closeModal();render()}
function closeModal(){state.modal=null;state.editing=null;state.importRows=[];render()}

function openImport(){state.modal="import";render()}
function renderImport(){document.body.insertAdjacentHTML("beforeend",`<div class="modal"><div class="modalCard"><div class="modalHead"><h2>批量导入 / 导出</h2><button class="x" onclick="closeModal()">×</button></div><div class="drop"><h3>支持 CSV / JSON / Markdown / TXT</h3><p class="muted">CSV 字段建议：title, model, folder, category, tags, content, note, image_url</p><input type="file" accept=".csv,.json,.md,.txt" onchange="handleImport(this.files[0])"></div><div id="importPreview"></div><div class="modalActions"><button class="soft" onclick="closeModal()">关闭</button><button class="primary" onclick="confirmImport()">确认导入</button></div></div></div>`)}
function handleImport(file){if(!file)return;const r=new FileReader();r.onload=()=>{const text=r.result;let rows=[];if(file.name.endsWith(".json"))rows=JSON.parse(text);else if(file.name.endsWith(".csv"))rows=Papa.parse(text,{header:true,skipEmptyLines:true}).data;else rows=String(text).split(/\n#{1,3}\s+/).filter(Boolean).map((content,i)=>({title:content.split("\n")[0]||`Markdown Prompt ${i+1}`,content,model:"ChatGPT",folder:"Markdown 导入",category:"导入"}));state.importRows=rows.map(normalizeImport);$("importPreview").innerHTML=`<h3>预览 ${state.importRows.length} 条</h3><div class="tableWrap"><table class="table"><thead><tr><th>标题</th><th>模型</th><th>文件夹</th><th>标签</th><th>内容</th></tr></thead><tbody>${state.importRows.slice(0,20).map(x=>`<tr><td>${esc(x.title)}</td><td>${esc(x.model)}</td><td>${esc(x.folder)}</td><td>${esc((x.tags||[]).join(","))}</td><td>${esc(x.content)}</td></tr>`).join("")}</tbody></table></div>`};r.readAsText(file,"utf-8")}
function normalizeImport(row){return{id:uid(),title:row.title||row.标题||"未命名 Prompt",model:row.model||row.模型||"ChatGPT",folder:row.folder||row.文件夹||"导入 Prompt",category:row.category||row.分类||"未分类",tags:Array.isArray(row.tags)?row.tags:parseTags(row.tags||row.标签),content:row.content||row.prompt||row.Prompt||row.内容||"",note:row.note||row.备注||"",image_url:row.image_url||row.image||row.图片||"",favorite:false,popularity:Math.floor(Math.random()*50)+50,version:1,history:["批量导入"],created_at:now(),updated_at:now()}}
function confirmImport(){if(!state.importRows.length){toast("请先选择文件");return}state.prompts=[...state.importRows,...state.prompts];state.active=state.prompts[0];savePrompts();toast("导入成功");closeModal()}
function exportJson(){download("maya-prompt-backup.json",JSON.stringify(state.prompts,null,2),"application/json")}
function exportMd(){download("maya-prompt-export.md",state.prompts.map(p=>`# ${p.title}\n\n模型：${p.model}\n文件夹：${p.folder}\n标签：${(p.tags||[]).join(", ")}\n\n${p.content}\n\n备注：${p.note||""}\n\n---`).join("\n\n"),"text/markdown")}

function openSettings(){state.modal="settings";render()}
function renderSettings(){document.body.insertAdjacentHTML("beforeend",`<div class="modal"><div class="modalCard"><div class="modalHead"><h2>云端同步 / 登录设置</h2><button class="x" onclick="closeModal()">×</button></div><p class="muted">本系统本地即可完整使用；填写 Supabase 信息后可启用登录和云端同步。</p><label class="field"><span>Supabase URL</span><input id="s_url" value="${esc(state.settings.url||"")}" placeholder="https://xxxx.supabase.co"></label><label class="field"><span>Supabase Anon Key</span><input id="s_key" value="${esc(state.settings.key||"")}" placeholder="eyJ..."></label><div class="cols"><label class="field"><span>登录邮箱</span><input id="s_email" value="${esc(state.settings.email||"")}"></label><label class="field"><span>密码</span><input id="s_pass" type="password"></label></div><div class="tabs"><button class="soft" onclick="saveCloudSettings()">保存配置</button><button class="soft" onclick="cloudSignUp()">注册</button><button class="soft" onclick="cloudSignIn()">登录</button><button class="primary" onclick="syncToCloud()">同步到云端</button><button class="soft" onclick="loadFromCloud()">从云端读取</button></div><h3>Supabase 数据库</h3><p class="muted">请在 Supabase SQL Editor 里执行压缩包中的 <b>supabase-schema.sql</b>。</p></div></div>`)}
function initSupabase(){if(!state.settings.url||!state.settings.key||!window.supabase)return null;state.supabase=window.supabase.createClient(state.settings.url,state.settings.key);return state.supabase}
function saveCloudSettings(){state.settings.url=$("s_url").value.trim();state.settings.key=$("s_key").value.trim();state.settings.email=$("s_email").value.trim();saveSettings();initSupabase();toast("配置已保存");render()}
async function cloudSignUp(){saveCloudSettings();const sb=initSupabase();if(!sb)return toast("请先配置 Supabase");const {error}=await sb.auth.signUp({email:state.settings.email,password:$("s_pass").value});toast(error?error.message:"注册成功，请查看邮箱确认")}
async function cloudSignIn(){saveCloudSettings();const sb=initSupabase();if(!sb)return toast("请先配置 Supabase");const {data,error}=await sb.auth.signInWithPassword({email:state.settings.email,password:$("s_pass").value});if(error)toast(error.message);else{state.user=data.user;toast("登录成功");render()}}
async function syncToCloud(){const sb=initSupabase();if(!sb)return toast("请先在设置中配置 Supabase");const {data:{user}}=await sb.auth.getUser();if(!user)return toast("请先登录");const rows=state.prompts.map(p=>({...p,user_id:user.id}));const {error}=await sb.from("prompts").upsert(rows);toast(error?error.message:"已同步到云端")}
async function loadFromCloud(){const sb=initSupabase();if(!sb)return toast("请先配置 Supabase");const {data:{user}}=await sb.auth.getUser();if(!user)return toast("请先登录");const {data,error}=await sb.from("prompts").select("*").order("updated_at",{ascending:false});if(error)toast(error.message);else{state.prompts=data||[];state.active=state.prompts[0]||null;savePrompts();toast("已从云端读取");render()}}

initSupabase();render();
