import { isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const hooks = vi.hoisted(() => ({
  values: [] as unknown[], valueIndex: 0,
  refs: [] as { current: unknown }[], refIndex: 0,
  effects: [] as { deps?: readonly unknown[]; cleanup?: () => void }[], effectIndex: 0,
  pending: [] as (() => void)[], write: vi.fn(),
}));
vi.mock("react", async () => ({
  ...await vi.importActual<typeof import("react")>("react"),
  useState: (initial: unknown) => {
    const index = hooks.valueIndex++;
    if (index >= hooks.values.length) hooks.values[index] = typeof initial === "function" ? initial() : initial;
    return [hooks.values[index], (value: unknown) => {
      hooks.values[index] = typeof value === "function" ? value(hooks.values[index]) : value;
    }];
  },
  useReducer: (reducer: (state: unknown, action: unknown) => unknown, initial: unknown, initialize?: (value: unknown) => unknown) => {
    const index = hooks.valueIndex++;
    if (index >= hooks.values.length) hooks.values[index] = initialize ? initialize(initial) : initial;
    return [hooks.values[index], (action: unknown) => { hooks.values[index] = reducer(hooks.values[index], action); }];
  },
  useRef: (initial: unknown) => {
    const index = hooks.refIndex++;
    return hooks.refs[index] ?? (hooks.refs[index] = { current: initial });
  },
  useEffect: (setup: () => void | (() => void), deps?: readonly unknown[]) => {
    const index = hooks.effectIndex++;
    const previous = hooks.effects[index];
    if (!previous || !deps || deps.some((value, item) => !Object.is(value, previous.deps?.[item]))) {
      const entry = { deps, cleanup: previous?.cleanup };
      hooks.effects[index] = entry;
      hooks.pending.push(() => {
        entry.cleanup?.();
        const cleanup = setup();
        entry.cleanup = typeof cleanup === "function" ? cleanup : undefined;
      });
    }
  },
}));

import { PortalResponseTools } from "./portal-response-tools";

type Element = ReactElement<Record<string, unknown>>;
function nodes(value: ReactNode): Element[] {
  if (Array.isArray(value)) return value.flatMap(nodes);
  if (!isValidElement(value)) return [];
  const node = value as Element;
  return [node, ...nodes(node.props.children as ReactNode)];
}
function text(value: ReactNode): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(text).join("");
  return isValidElement(value) ? text((value.props as { children?: ReactNode }).children) : "";
}
function render() {
  hooks.valueIndex = 0; hooks.refIndex = 0; hooks.effectIndex = 0;
  const tree = PortalResponseTools({ prefix: "test" });
  hooks.pending.splice(0).forEach(effect => effect());
  return tree;
}
function button(tree: ReactNode, label: string) {
  const found = nodes(tree).find(node => node.type === "button" && text(node.props.children as ReactNode) === label);
  if (!found) throw Error(`Missing button ${label}`);
  return found;
}
function click(tree: ReactNode, label: string) {
  return (button(tree, label).props.onClick as () => void | Promise<void>)();
}
function edit(value: string) {
  const field = nodes(render()).find(node => node.type === "textarea")!;
  (field.props.onChange as (event: { target: { value: string } }) => void)({ target: { value } });
}
function chooseSecond() {
  const tree = render();
  const field = nodes(tree).find(node => node.type === "select")!;
  const option = nodes(field.props.children as ReactNode).filter(node => node.type === "option")[1];
  (field.props.onChange as (event: { target: { value: string } }) => void)({ target: { value: String(option.props.value) } });
}
function deferredCopy() {
  let resolve!: () => void;
  let reject!: () => void;
  hooks.write.mockImplementation(() => new Promise<void>((yes, no) => { resolve = yes; reject = () => no(Error("synthetic denial")); }));
  return { resolve: () => resolve(), reject: () => reject() };
}

beforeEach(() => {
  hooks.values = []; hooks.refs = []; hooks.effects = []; hooks.pending = [];
  hooks.valueIndex = 0; hooks.refIndex = 0; hooks.effectIndex = 0;
  hooks.write.mockReset(); vi.stubGlobal("navigator", { clipboard: { writeText: hooks.write } });
});
afterEach(() => { hooks.effects.forEach(effect => effect.cleanup?.()); vi.unstubAllGlobals(); });

it("states the document-only lifetime and removes the redundant update step", () => {
  const html = renderToStaticMarkup(render());
  expect(html).toContain("Solo en esta página");
  expect(html).toContain("al recargar o salir");
  expect(html).not.toContain("No se guardan datos de huéspedes");
  expect(html).not.toContain(">Actualizar<");
  expect(html).toContain('maxLength="80"');
  expect(html).toContain('maxLength="5000"');
});

it("admits one clipboard request while pending and confirms only its exact text", async () => {
  edit("Texto solicitado A");
  const pending = deferredCopy();
  const tree = render();
  const first = click(tree, "Copiar");
  const second = click(tree, "Copiar");
  expect(hooks.write).toHaveBeenCalledExactlyOnceWith("Texto solicitado A");
  expect(button(render(), "Copiar").props.disabled).toBe(true);
  expect(text(render())).toContain("Copiando el texto solicitado");
  pending.resolve(); await Promise.all([first, second]);
  expect(text(render())).toContain("Texto copiado");
});

it.each(["edit", "select", "new", "delete", "restore"] as const)("does not report stale clipboard success after %s", async transition => {
  if (transition === "restore") click(render(), "Eliminar");
  edit("Texto solicitado A");
  const pending = deferredCopy();
  const request = click(render(), "Copiar");
  if (transition === "edit") edit("Nueva edición B");
  else if (transition === "select") chooseSecond();
  else click(render(), transition === "new" ? "Nueva" : transition === "delete" ? "Eliminar" : "Deshacer eliminación");
  pending.resolve(); await request;
  expect(text(render())).not.toContain("Texto copiado");
  expect(hooks.write).toHaveBeenCalledExactlyOnceWith("Texto solicitado A");
});

it("does not replace newer feedback with an old clipboard failure", async () => {
  const pending = deferredCopy();
  const request = click(render(), "Copiar");
  edit("Edición después de solicitar copia");
  pending.reject(); await request;
  expect(text(render())).not.toContain("No se pudo copiar");
  expect(nodes(render()).find(node => node.type === "textarea")?.props.value).toBe("Edición después de solicitar copia");
});

it("leaves a selectable exact draft and useful manual recovery after a current failure", async () => {
  edit("Texto que sigue disponible");
  hooks.write.mockRejectedValue(Error("synthetic denial"));
  await click(render(), "Copiar");
  expect(text(render())).toContain("cópialo manualmente");
  expect(nodes(render()).find(node => node.type === "textarea")?.props.value).toBe("Texto que sigue disponible");
});

it.each(["resolve", "reject"] as const)("invalidates a pending clipboard callback on unmount (%s)", async result => {
  const pending = deferredCopy();
  const request = click(render(), "Copiar");
  hooks.effects.forEach(effect => effect.cleanup?.());
  const before = [...hooks.values];
  pending[result](); await request;
  expect(hooks.values).toEqual(before);
});
