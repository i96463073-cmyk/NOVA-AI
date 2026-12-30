import React,{useEffect,useRef,useState} from 'react';
import{createRoot}from'react-dom/client';
import{Sparkles,Plus,Image as ImageIcon,Send,Mic,Menu,Settings,Brain,Code2,Globe2,Trash2,ArrowUp,PanelLeftClose,LoaderCircle,Paperclip}from'lucide-react';
import'./style.css';

function App(){
 const [messages,setMessages]=useState([{role:'assistant',content:'Hello. I’m NOVA, your AI workspace. Ask me a question, plan a project, write code, or create an image.'}]);
 const [text,setText]=useState(''); const [busy,setBusy]=useState(false); const [imageBusy,setImageBusy]=useState(false);
 const [showSettings,setShowSettings]=useState(false); const [health,setHealth]=useState(null); const [memories,setMemories]=useState([]);
 const [mobileMenu,setMobileMenu]=useState(false); const endRef=useRef(null);
 useEffect(()=>{fetch('/api/health').then(r=>r.json()).then(setHealth).catch(()=>setHealth({ok:false}));fetch('/api/memory').then(r=>r.json()).then(setMemories).catch(()=>{});},[]);
 useEffect(()=>endRef.current?.scrollIntoView({behavior:'smooth'}),[messages,busy,imageBusy]);
 async function send(){
  const q=text.trim(); if(!q||busy)return; const next=[...messages,{role:'user',content:q}];setMessages(next);setText('');setBusy(true);
  try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q,history:messages.slice(-12)})});const d=await r.json();if(!r.ok)throw Error(d.error||'Request failed');setMessages(v=>[...v,{role:'assistant',content:d.reply}]);}
  catch(e){setMessages(v=>[...v,{role:'assistant',content:`I couldn't complete that request: ${e.message}`}]);}finally{setBusy(false);}
 }
 async function createImage(){
  const q=text.trim();if(!q||imageBusy)return;setMessages(v=>[...v,{role:'user',content:`Create an image: ${q}`}]);setText('');setImageBusy(true);
  try{const r=await fetch('/api/image',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:q})});const d=await r.json();if(!r.ok)throw Error(d.error||'Image request failed');setMessages(v=>[...v,{role:'assistant',content:'Your image is ready.',image:d.url||(d.b64?`data:image/png;base64,${d.b64}`:null)}]);}
  catch(e){setMessages(v=>[...v,{role:'assistant',content:`Image generation failed: ${e.message}`}]);}finally{setImageBusy(false);}
 }
 async function saveMemory(){const value=prompt('What should NOVA remember?');if(!value?.trim())return;const r=await fetch('/api/memory',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:value})});const d=await r.json();if(r.ok)setMemories(d.items);}
 async function clearMemory(){if(!confirm('Delete all saved memories?'))return;await fetch('/api/memory',{method:'DELETE'});setMemories([]);}
 return <div className="app-shell">
  <aside className={`sidebar ${mobileMenu?'open':''}`}><div className="brand"><div className="brand-icon"><Sparkles size={21}/></div><div><b>NOVA AI</b><small>PERSONAL INTELLIGENCE</small></div><button className="icon-btn mobile-close" onClick={()=>setMobileMenu(false)}><PanelLeftClose/></button></div>
   <button className="new-chat" onClick={()=>{setMessages([{role:'assistant',content:'New conversation. What shall we work on?'}]);setMobileMenu(false)}}><Plus size={18}/> New conversation</button>
   <div className="nav-label">WORKSPACE</div><button className="nav-item active"><Sparkles/> Assistant</button><button className="nav-item" onClick={()=>setShowSettings(true)}><Brain/> Memory</button><button className="nav-item" onClick={()=>setShowSettings(true)}><Settings/> Settings</button>
   <div className="side-bottom"><div className="status-dot"/><span>{health?.configured?'AI provider connected':'AI provider not configured'}</span></div>
  </aside>
  <main className="main"><header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMobileMenu(!mobileMenu)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>Assistant</b></div><div className="top-actions"><span className="model-pill"><span/> AI workspace</span><button className="icon-btn" onClick={()=>setShowSettings(true)}><Settings size={19}/></button></div></header>
   <section className="conversation">
    {messages.length===1?<div className="welcome"><div className="welcome-orb"><div className="orb-core"><Sparkles size={32}/></div></div><div className="eyebrow">YOUR PERSONAL AI WORKSPACE</div><h1>Ideas into reality.<br/><em>One conversation away.</em></h1><p>Ask questions, explore ideas, create visuals and build things with your AI assistant.</p><div className="suggestions"><button onClick={()=>setText('Explain how artificial intelligence works with a simple visual concept.') }><Brain/>Explain a complex topic</button><button onClick={()=>setText('Help me plan and build a modern website from scratch.') }><Code2/>Build a website</button><button onClick={()=>setText('Create a futuristic illustration of an AI brain made of glowing glass.') }><ImageIcon/>Create an image</button><button onClick={()=>setText('Help me research and organise a new project.') }><Globe2/>Research a project</button></div></div>:<div className="message-list">{messages.map((m,i)=><div className={`message ${m.role}`} key={i}><div className="avatar">{m.role==='assistant'?<Sparkles size={17}/>:<span>Y</span>}</div><div className="message-body"><div className="message-author">{m.role==='assistant'?'NOVA':'YOU'}</div><div className="message-text">{m.content}</div>{m.image&&<img className="generated-image" src={m.image} alt="AI generated result"/>}</div></div>)}{(busy||imageBusy)&&<div className="message assistant"><div className="avatar"><Sparkles size={17}/></div><div className="message-body"><div className="message-author">NOVA</div><div className="typing"><LoaderCircle className="spin"/> {imageBusy?'Creating your image…':'Thinking through your request…'}</div></div></div>}<div ref={endRef}/></div>}
   </section>
   <div className="composer-wrap"><div className="composer"><textarea value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}} placeholder="Message NOVA… Ask anything or describe an image." rows="1"/><div className="composer-tools"><div className="tool-left"><button className="tool-btn" onClick={createImage} disabled={!text.trim()||imageBusy}><ImageIcon size={17}/> <span>Generate image</span></button><button className="tool-btn memory-tool" onClick={saveMemory}><Brain size={17}/><span>Save memory</span></button></div><div className="tool-right"><button className="send-btn" onClick={send} disabled={!text.trim()||busy}><ArrowUp size={19}/></button></div></div></div><div className="disclaimer">NOVA can make mistakes. Check important information. Your API key stays on your server.</div></div>
  </main>
  {showSettings&&<div className="modal-backdrop" onClick={()=>setShowSettings(false)}><div className="settings-modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">PERSONALISATION</div><h2>Memory & settings</h2></div><button className="icon-btn" onClick={()=>setShowSettings(false)}>✕</button></div><p className="muted">NOVA stores memories locally in this project's server data folder.</p><div className="memory-head"><b>Saved memories ({memories.length})</b><button className="danger-btn" onClick={clearMemory}><Trash2 size={15}/> Clear all</button></div><div className="memory-list">{memories.map(m=><div className="memory-item" key={m.id}><Brain size={15}/>{m.text}</div>)}{!memories.length&&<div className="empty-memory">No saved memories yet. Use “Save memory” below the chat.</div>}</div><div className="setup-note"><b>Provider setup</b><p>Set AI_API_KEY, AI_BASE_URL, AI_CHAT_MODEL and AI_IMAGE_MODEL in your server .env file, then restart NOVA.</p></div></div></div>}
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);
