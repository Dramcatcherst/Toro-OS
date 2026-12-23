// Dependency-injected candidate; requires authenticated caller, scoped read adapter and provider.
export async function orchestrate({question,authorized,plan,read,compose,validate,context,history=[]}){
 if(authorized!==true)return {status:"denied"};
 if(typeof question!=="string"||!question.trim()||question.length>12000)return {status:"invalid"};
 const prior=history.filter(x=>x&&["user","assistant"].includes(x.role)&&typeof x.content==="string").slice(-8).map(x=>({role:x.role,content:x.content.slice(0,1500)}));
 let p;try{p=validate(await plan({question,history:prior}))}catch{return {status:"planner_unavailable"}}
 if(!p)return {status:"invalid_plan"};
 const facts=[],failed=[];
 for(const t of p.tools){try{const r=await read(t);if(typeof r!=="string"||!r.trim())throw Error("empty");facts.push({source:t.name,text:r})}catch{failed.push(t.name)}}
 try{const answer=await compose({question,history:prior,effort:p.effort,facts:context(facts),failed});if(typeof answer!=="string"||!answer.trim())throw Error("empty");return {status:failed.length?"partial":"answered",answer,read: facts.map(x=>x.source),failed}}catch{return {status:"composition_unavailable",read:facts.map(x=>x.source),failed}}
}
