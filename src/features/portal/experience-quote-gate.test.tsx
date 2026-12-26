import {renderToStaticMarkup} from "react-dom/server";
import {it, expect} from "vitest";
import {PortalCashTools} from "./portal-cash-tools";
it("legacy callsite remains identical in visibility with no prop",()=>{const html=renderToStaticMarkup(<PortalCashTools/>);expect(html).not.toContain("Simular experiencia");expect(html).toContain("Calculadora")});
it("explicit false does not expose simulation",()=>expect(renderToStaticMarkup(<PortalCashTools experienceQuoteAllowed={false}/>)).not.toContain("Simular experiencia"));
it("explicit true renders manual proposal through same calculator",()=>{const html=renderToStaticMarkup(<PortalCashTools experienceQuoteAllowed/>);expect(html).toContain("Simular experiencia");expect(html).toContain("Sin indicar");expect(html).toContain("No se guardan")});
it("non-boolean runtime truthiness is not an opt-in",()=>expect(renderToStaticMarkup(<PortalCashTools experienceQuoteAllowed={"yes" as unknown as boolean}/>)).not.toContain("Simular experiencia"));
