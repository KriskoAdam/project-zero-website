import { createPublicKey, verify } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getTasks, saveTasks } from '@/lib/tasks-store';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const PREFIX=Buffer.from('302a300506032b6570032100','hex');
function valid(raw:string,timestamp:string,signature:string){
 const hex=process.env.DISCORD_PUBLIC_KEY??'';
 if(!/^[0-9a-f]{64}$/i.test(hex)||!/^[0-9a-f]{128}$/i.test(signature)||!timestamp)return false;
 try{const key=createPublicKey({key:Buffer.concat([PREFIX,Buffer.from(hex,'hex')]),format:'der',type:'spki'});return verify(null,Buffer.from(timestamp+raw),key,Buffer.from(signature,'hex'));}catch{return false;}
}
export async function POST(request:Request){
 const raw=await request.text();
 if(!valid(raw,request.headers.get('x-signature-timestamp')??'',request.headers.get('x-signature-ed25519')??''))return NextResponse.json({error:'invalid_signature'},{status:401});
 let body:any;try{body=JSON.parse(raw)}catch{return NextResponse.json({error:'bad_json'},{status:400})}
 if(body.type===1)return NextResponse.json({type:1});
 if(body.type!==2||body.data?.name!=='review-task')return NextResponse.json({type:4,data:{content:'Unsupported command.',flags:64}});
 const user=String(body.member?.user?.id??body.user?.id??'');
 const allow=new Set((process.env.DISCORD_REVIEWER_USER_IDS??'').split(',').map(v=>v.trim()).filter(Boolean));
 if(!allow.size||!allow.has(user))return NextResponse.json({type:4,data:{content:'You are not allowed to mark tasks as reviewed.',flags:64}});
 const id=String(body.data?.options?.find((o:any)=>o.name==='task_id')?.value??'').trim().slice(0,80);
 if(!id)return NextResponse.json({type:4,data:{content:'A task ID is required.',flags:64}});
 const tasks=await getTasks();const index=tasks.findIndex(t=>t.id===id);
 if(index<0)return NextResponse.json({type:4,data:{content:'Task ID not found.',flags:64}});
 const already=Boolean(tasks[index].reviewed);
 if(!already){const updated=tasks.map((t,i)=>i===index?{...t,reviewed:true}:t);try{await saveTasks(updated)}catch{return NextResponse.json({type:4,data:{content:'Could not update the task.',flags:64}})}}
 return NextResponse.json({type:4,data:{content:already?`Task ${id} was already Reviewed.`:`Task ${id} marked Reviewed.`,flags:64}});
}
