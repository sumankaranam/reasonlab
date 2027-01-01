import {authConfig} from '../public/auth-config.js';
import {catalog} from '../public/catalog.js';
import {dayKey} from './day.js';

export const sections=['algorithms','maths','science'];
const signals=new Set(['first','return','same-day','direct','search-engine','referral',
 ...catalog.flatMap(([id])=>['open','start','finish','seconds'].map(action=>action+'.'+id))]);
export function validSignal(e){
 return e && Object.keys(e).length===2 && signals.has(e.metric) &&
 (e.metric.startsWith('seconds.') ? Number.isInteger(e.count)&&e.count>=1&&e.count<=1800 : e.count===1);
}
export async function ensureStats(db){
 await db.prepare('CREATE TABLE IF NOT EXISTS lab_counts(day TEXT NOT NULL, page TEXT NOT NULL, page_views INTEGER DEFAULT 0, visits INTEGER DEFAULT 0, PRIMARY KEY(day,page))').bind().run();
}
export async function increment(db,e){
 await ensureStats(db);
 await db.prepare('INSERT INTO lab_counts(day,page,page_views,visits) VALUES(?,?,?,?) ON CONFLICT(day,page) DO UPDATE SET page_views=page_views+excluded.page_views, visits=visits+excluded.visits').bind(dayKey(),e.metric||e.page,e.count||1,e.visit?1:0).run();
}
export async function dashboard(req,env,fetcher=fetch){
 const reply=(status,data={})=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 if(req.method!=='GET')return reply(405);
 const auth=req.headers.get('Authorization')||'';
 if(!/^Bearer [A-Za-z0-9._-]{1,8192}$/.test(auth))return reply(401);
 try{
  const res=await fetcher(new URL('/auth/v1/user',authConfig.url),{headers:{Authorization:auth,apikey:authConfig.publishableKey},redirect:'error',signal:AbortSignal.timeout(8000)});
  if(!res.ok)return reply(res.status>=500?503:401);
  const user=await res.json();
  const owner='sumanmighty@gmail.com';
  if(!user.email_confirmed_at || user.email!==owner ||
    !user.identities?.some(i=>i.provider==='google'&&i.identity_data?.email===owner&&i.identity_data.email_verified===true))return reply(403);
  const db=env.USAGE_DB;
  await ensureStats(db);
  const now=Date.now(),from=dayKey(now-89*86400000);
  const {results}=await db.prepare('SELECT day,page,page_views,visits FROM usage_totals WHERE day>=? UNION ALL SELECT day,page,page_views,visits FROM lab_counts WHERE day>=?').bind(from,from).all();
  return reply(200,{today:dayKey(now),rows:results});
 }catch{return reply(503)}
}
