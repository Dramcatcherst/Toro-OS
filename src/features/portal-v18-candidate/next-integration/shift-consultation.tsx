"use client";
import {useState} from "react";
import {shiftQuery} from "./shift-query";
export function ShiftConsultation({days}:{days:Parameters<typeof shiftQuery>[0]}){
 const [result,set]=useState({index:0,text:""});
 return <details open className="work-more"><summary>Consultar el turno</summary>
 <form className="schedule-form" onSubmit={e=>{e.preventDefault();set(shiftQuery(days,String(new FormData(e.currentTarget).get("question")),result.index));e.currentTarget.reset()}}>
 <input name="question" aria-label="Pregunta del turno" maxLength={100} placeholder="¿Cuántos salen mañana?" required/>
 <button type="submit">Consultar</button></form><p role="status">{result.text}</p>
 <small>Consulta local del corte de Kross por grupos. Solo lectura.</small></details>
}