// Hooks de módulos de Node para `npm run check:data`: permiten importar los componentes .tsx tal como los ve Next
// (alias `@/`, imports sin extensión, JSX y JSON) y renderizarlos en el servidor sin dependencias extra.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const SRC = new URL("../src/", import.meta.url);

function withExtension(url) {
  if (/\.(tsx?|mts|json|mjs|js)$/.test(url.pathname)) return url;
  for (const ext of [".ts", ".tsx"]) {
    const candidate = new URL(url.href + ext);
    if (existsSync(fileURLToPath(candidate))) return candidate;
  }
  return url;
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    return { url: withExtension(new URL(specifier.slice(2), SRC)).href, shortCircuit: true };
  }
  if (specifier.startsWith(".") && context.parentURL?.startsWith(SRC.href)) {
    return { url: withExtension(new URL(specifier, context.parentURL)).href, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.endsWith(".json") && url.startsWith(SRC.href)) {
    return { format: "module", source: `export default ${readFileSync(fileURLToPath(url), "utf8")};`, shortCircuit: true };
  }
  if (url.endsWith(".tsx") && url.startsWith(SRC.href)) {
    const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
      fileName: fileURLToPath(url),
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  }
  return nextLoad(url, context);
}
