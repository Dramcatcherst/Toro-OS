import React from "react";
import {it,expect} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import catalog from "../../../../data/toro_capability_catalog_seed.json";
import {Capabilities} from "./capabilities";
it("keeps each capability once and does not promise unavailable actions",()=>{
 const items=catalog.capabilities;
 expect(new Set(items.map(x=>x.key)).size).toBe(54);
 const html=renderToStaticMarkup(<Capabilities items={items}/>);
 expect(html.match(/<li /g)).toHaveLength(54);
 expect(html).not.toContain("<form");
 expect(html).toContain("Planificada");
});
