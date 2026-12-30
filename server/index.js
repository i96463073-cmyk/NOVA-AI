import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();
const app = express();
const PORT = Number(process.env.PORT || 8787);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const MEMORY_FILE = path.join(DATA_DIR, 'memory.json');
app.use(cors());
app.use(express.json({limit:'20mb'}));

async function readMemory(){ try{return JSON.parse(await fs.readFile(MEMORY_FILE,'utf8'));}catch{return [];} }
async function writeMemory(items){ await fs.mkdir(DATA_DIR,{recursive:true}); await fs.writeFile(MEMORY_FILE,JSON.stringify(items.slice(-300),null,2)); }
function config(){return {key:process.env.AI_API_KEY,base:(process.env.AI_BASE_URL||'https://api.openai.com/v1').replace(/\/$/,''),chat:process.env.AI_CHAT_MODEL||'gpt-4.1-mini',image:process.env.AI_IMAGE_MODEL||'gpt-image-1'};}
app.get('/api/health',(_req,res)=>res.json({ok:true,app:'NOVA AI',configured:Boolean(config().key)}));
app.get('/api/memory',async(_req,res)=>res.json(await readMemory()));
app.delete('/api/memory',async(_req,res)=>{await writeMemory([]);res.json({ok:true});});

app.post('/api/chat',async(req,res)=>{
  const {message,history=[]}=req.body||{};
  if(!message?.trim()) return res.status(400).json({error:'Please enter a message.'});
  const c=config();
  if(!c.key) return res.status(503).json({error:'AI is not connected yet. Add AI_API_KEY to your .env file, then restart the server.'});
  try{
    const memory=await readMemory();
    const system=`You are NOVA, a capable general-purpose AI assistant. Be clear, practical and honest. You can help plan projects, explain topics, write and review code, research using information supplied by the user, and create image prompts. You do not claim to have executed code, browsed websites, or changed files unless a connected tool actually did so. For complex requests, break work into ordered steps and identify what needs external tools or approval. Use the user's saved memory only when relevant. Saved memory: ${memory.map(x=>x.text).join(' | ')}`;
    const messages=[{role:'system',content:system},...history.slice(-12).filter(x=>['user','assistant'].includes(x.role)).map(x=>({role:x.role,content:x.content})),{role:'user',content:message}];
    const r=await fetch(`${c.base}/chat/completions`,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${c.key}`},body:JSON.stringify({model:c.chat,messages,temperature:0.7})});
    const data=await r.json();
    if(!r.ok) return res.status(r.status).json({error:data.error?.message||'AI provider request failed.'});
    res.json({reply:data.choices?.[0]?.message?.content||'No response returned.'});
  }catch(e){res.status(500).json({error:e.message||'Chat request failed.'});}
});

app.post('/api/image',async(req,res)=>{
  const {prompt}=req.body||{};
  if(!prompt?.trim()) return res.status(400).json({error:'Describe the image you want.'});
  const c=config();
  if(!c.key) return res.status(503).json({error:'Image generation needs an AI_API_KEY. Add it to .env first.'});
  try{
    const r=await fetch(`${c.base}/images/generations`,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${c.key}`},body:JSON.stringify({model:c.image,prompt,size:'1024x1024'})});
    const data=await r.json();
    if(!r.ok) return res.status(r.status).json({error:data.error?.message||'Image provider request failed.'});
    const item=data.data?.[0];
    res.json({url:item?.url||null,b64:item?.b64_json||null,revised_prompt:item?.revised_prompt||prompt});
  }catch(e){res.status(500).json({error:e.message||'Image generation failed.'});}
});

app.post('/api/memory',async(req,res)=>{
  const text=req.body?.text?.trim();
  if(!text) return res.status(400).json({error:'Memory cannot be empty.'});
  const items=await readMemory(); items.push({id:Date.now(),text,createdAt:new Date().toISOString()}); await writeMemory(items); res.json({ok:true,items});
});
app.use(express.static(path.join(__dirname,'..','dist')));
app.get('*',async(req,res)=>{try{res.sendFile(path.join(__dirname,'..','dist','index.html'));}catch{res.status(404).send('Build the frontend with npm run build.');}});
app.listen(PORT,'0.0.0.0',()=>console.log(`NOVA AI server running at http://localhost:${PORT}`));
