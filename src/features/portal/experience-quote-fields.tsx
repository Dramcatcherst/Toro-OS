"use client";
import { useState } from "react";
import { formatCashMoney, formatCashMargin, type CashCurrency } from "./cash-calculation";
import { evaluateExperienceQuoteForm } from "./experience-quote-form";
import styles from "./portal.module.css";

const textField=(name:string,label:string,integer=false)=><label className={styles.utilityField}><span>{label}</span>
  <input name={name} type="text" inputMode={integer?"numeric":"decimal"} maxLength={12} placeholder="Sin indicar"/></label>;
function selectField(name:string,label:string,options:readonly (readonly [string,string])[],onChange?:(v:string)=>void) {
  return <label className={styles.utilityField}><span>{label}</span><select name={name} defaultValue="" onChange={e=>onChange?.(e.target.value)}>
    <option value="">Sin indicar</option>{options.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>;
}
export function ExperienceQuoteFields({currency}:{currency:CashCurrency}){
  const [fulfillment,setFulfillment]=useState("");
  const [recipesMode,setRecipesMode]=useState("");
  const [recipeCount,setRecipeCount]=useState(1);
  const [result,setResult]=useState<ReturnType<typeof evaluateExperienceQuoteForm>|null>(null);
  const formatted=(value:number|null)=>value===null?"No disponible":formatCashMoney(value,currency);
  return <details className={styles.utilityField}>
    <summary>Rentabilidad de una experiencia o evento</summary>
    <p className={styles.utilityNote}>Escenario manual privado. Incluye catering, cenas y servicios externos de reventa. Usa costos y condiciones comprobados; si faltan, déjalos vacíos. 0 significa ausencia confirmada del costo. No cotiza ni reserva al huésped, no consulta disponibilidad, ni publica precios.</p>
    <form onChange={()=>setResult(null)} onSubmit={e=>{e.preventDefault();setResult(evaluateExperienceQuoteForm(currency,new FormData(e.currentTarget),recipeCount));}}>
      <div className={styles.calcGrid}>
        {textField("guests","Invitados",true)}{textField("unitPrice","Precio por invitado")}
        {selectField("taxMode","Impuestos en el precio",[["included","Incluidos"],["excluded","Adicionales"]])}{textField("taxRate","Impuesto (%)")}
        {selectField("commissionBasis","Comisión calculada sobre",[["net","Neto"],["gross","Bruto"]])}{textField("commissionRate","Comisión (%)")}
        {textField("staff","Personal · total")}{textField("transport","Transporte · total")}{textField("setup","Montaje · total")}{textField("other","Otros costos fijos · total")}
        {textField("otherPerGuest","Otros costos por invitado")}{textField("target","Margen objetivo (%) · opcional")}
        {selectField("fulfillment","Prestación del servicio",[["own","Propio"],["external-resale","Reventa de proveedor"],["external-share","Liquidación porcentual al operador"]],v=>{setFulfillment(v);setRecipesMode("");setRecipeCount(1)})}
      </div>
      {fulfillment==="own"&&<div>
        {selectField("recipesMode","Receta o preparación",[["recipe","Con preparaciones"],["none","Sin preparación (confirmado)"]],v=>{setRecipesMode(v);setRecipeCount(1)})}
        {recipesMode==="recipe"&&<div>{Array.from({length:recipeCount},(_,i)=><fieldset key={i}>
          <legend>Preparación {i+1}</legend>
          <div className={styles.calcGrid}>{textField("batch"+i,"Costo por lote")}{textField("yield"+i,"Porciones utilizables por lote",true)}
          {textField("portions"+i,"Porciones por invitado",true)}
          {selectField("quantityMode"+i,"Rendimiento",[["whole_batches","Lotes completos"],["proportional","Proporcional"]])}</div>
        </fieldset>)}
          <button type="button" disabled={recipeCount>=20} onClick={()=>{setRecipeCount(v=>v+1);setResult(null)}}>Agregar preparación</button>
          <button type="button" disabled={recipeCount<=1} onClick={()=>{setRecipeCount(v=>v-1);setResult(null)}}>Quitar última preparación</button>
        </div>}
      </div>}
      {fulfillment==="external-resale"&&<div className={styles.calcGrid}>
        {selectField("supplierBasis","Costo del proveedor",[["per_guest","Por invitado"],["total","Total"]])}{textField("supplierCost","Monto del proveedor")}
      </div>}
      {fulfillment==="external-share"&&<div className={styles.calcGrid}>
        <p className={styles.utilityNote}>Indica la proporción contractual confirmada. Por ejemplo, 2 de 3 partes; no se presupone ningún porcentaje ni costo del operador.</p>
        {selectField("supplierShareBasis","Liquidación sobre",[["net","Ingresos sin impuestos"],["gross","Total al cliente"]])}
        {textField("supplierShareNumerator","Partes del operador",true)}{textField("supplierShareDenominator","Partes totales",true)}
      </div>}
      <button className={styles.utilityButton} type="submit">Simular experiencia</button>
    </form>
    <div aria-live="polite">{!result?<p>Completa los datos y simula. No se guardan.</p>:result.status==="calculated"?<>
      <p>Escenario; no es un precio aprobado ni una utilidad realizada.</p>
      {([["Total al cliente",result.customerTotalMinor],["Ingresos sin impuestos",result.netRevenueMinor],["Impuestos",result.taxMinor],
      ["Costos directos",result.directCostMinor],["Liquidación al proveedor (incluida en costos directos)",result.supplierCostMinor],["Comisión",result.commissionMinor],["Contribución estimada",result.profitability.profitMinor],
      ["Precio mínimo por invitado para la meta",result.minimumUnitPriceMinor]] as const).map(([label,amount])=><div key={label} className={styles.cashTotal}><span>{label}</span><output>{formatted(amount)}</output></div>)}
      <p>Margen estimado: {formatCashMargin(result.profitability.marginPercent)??"No disponible"}.</p>
      {result.minimumStatus!=="calculated"&&<p>No hay precio mínimo verificable para la meta con estos datos.</p>}
    </>:<p>Faltan datos o hay valores inválidos. Revisa los campos; no se presume costo cero.</p>}</div>
  </details>;
}
