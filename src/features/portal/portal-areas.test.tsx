import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { catalogueItemsFromLinks, projectCompleteCatalogueRows } from "@/features/tools/directory";
import { authorizedContext, completeCatalogueRows } from "@/features/tools/fixtures.test-utils";
import { directoryByArea, PortalAreas } from "./portal-areas";

it("separates advertising from social and marketing with only sanitized directory records", () => {
  const rows = completeCatalogueRows();
  const [template] = projectCompleteCatalogueRows(authorizedContext(), rows);
  const areas = directoryByArea([
    { ...template, id: "LINK-009", name: "Instagram", provider: "Canal de ejemplo", category: "Red social" },
    { ...template, id: "LINK-010", name: "Instagram Ads", category: "Publicidad" },
    { ...template, id: "LINK-011", name: "Contenido", category: "Marketing", url: null },
    { ...template, id: "LINK-012", name: "Pago", category: "Contabilidad" },
  ]);
  expect(areas.Social.map(item => item.id)).toEqual(["LINK-009"]);
  expect(areas.Publicidad.map(item => item.id)).toEqual(["LINK-010"]);
  expect(areas.Marketing.map(item => item.id)).toEqual(["LINK-011"]);
  const html = renderToStaticMarkup(<PortalAreas links={[]} bookingAssist={false} controls={false} areas={areas} openArea={() => {}} openOperations={() => {}} />);
  expect(html).toContain("Publicidad");
  expect(html).not.toContain(template.url!);
  expect(html).not.toContain("Instagram");
});

it("omits every destination in an empty scope", () => {
  expect(renderToStaticMarkup(<PortalAreas links={[]} bookingAssist={false} controls={false}
    areas={directoryByArea(catalogueItemsFromLinks([]))} openArea={() => {}} openOperations={() => {}} />)).toBe("");
});
