"use client";
import React,{useRef,useState} from "react";
export function TaskForm(){
 const key=useRef(""),busy=useRef(false);
 const [sending,setSending]=useState(false),[status,report]=useState(""),[title,edit]=useState("");
 return <details><summary>Nueva tarea de Dirección</summary>
 <form onSubmit={async e=>{
  e.preventDefault();if(busy.current||!title.trim())return;
  busy.current=true;setSending(true);report("Guardando…");
  try{
   key.current ||= crypto.randomUUID();
   const res=await fetch("/api/brain/internal-work",{method:"POST",redirect:"error",headers:{"Content-Type":"application/json","X-Toro-Action":"create-task"},body:JSON.stringify({title,requestId:key.current})});
   const data=await res.json();
   if(!res.ok||!["created","replayed"].includes(data.state))throw Error();
   report(data.state==="created"?"Tarea guardada en Dirección.":"La tarea ya estaba guardada.");edit("");key.current="";
  }catch{report("Sin confirmación. Reintenta sin cambiar el título para evitar duplicados.")}
  finally{busy.current=false;setSending(false)}
 }}>
 <label>Tarea para Dirección<input required minLength={3} maxLength={180} value={title} disabled={sending} onChange={e=>{key.current="";edit(e.target.value);report("")}}/></label>
 <button disabled={sending||title.trim().length<3} type="submit">Guardar tarea</button><p role="status">{status}</p>
 </form></details>;
}
