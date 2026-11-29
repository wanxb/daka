import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

/** Exercise the actual startup imports with the missing regex capability reported by Android.
 * Rewriting literals through RegExp makes the engine restriction observable without an Android emulator.
 */
test('不支持Unicode属性正则的安卓引擎仍可注册首页与记录面板', () => {
  const root = fileURLToPath(new URL('../miniprogram/', import.meta.url));
  let pages = 0,
    components = 0;
  const context = vm.createContext({
    wx: {},
    Page: () => pages++,
    Component: () => components++,
  });
  const NativeRegExp = vm.runInContext('RegExp', context);
  context.RegExp = new Proxy(NativeRegExp, {
    construct(target, args) {
      if (/\\[pP]\{/.test(String(args[0])) || String(args[1]).includes('u'))
        throw new SyntaxError('Invalid regular expression: Invalid property name');
      return Reflect.construct(target, args);
    },
  });
  const modules = new Map<string, { exports: unknown }>();
  const load = (file: string): unknown => {
    if (modules.has(file)) return modules.get(file)!.exports;
    const module = { exports: {} };
    modules.set(file, module);
    const compiled = ts.transpileModule(readFileSync(file, 'utf8'), {
      compilerOptions: { target: ts.ScriptTarget.ES2017, module: ts.ModuleKind.CommonJS },
      transformers: {
        before: [
          (ctx) => (source) => {
            const visit: ts.Visitor = (node) => {
              if (ts.isRegularExpressionLiteral(node)) {
                const end = node.text.lastIndexOf('/');
                return ts.factory.createNewExpression(
                  ts.factory.createIdentifier('RegExp'),
                  undefined,
                  [
                    ts.factory.createStringLiteral(node.text.slice(1, end)),
                    ts.factory.createStringLiteral(node.text.slice(end + 1)),
                  ],
                );
              }
              return ts.visitEachChild(node, visit, ctx);
            };
            return ts.visitNode(source, visit) as ts.SourceFile;
          },
        ],
      },
    }).outputText;
    const execute = vm.runInContext(
      `(function(require, module, exports) {${compiled}\n})`,
      context,
      {
        filename: file,
      },
    );
    execute((name: string) => load(resolve(dirname(file), name + '.ts')), module, module.exports);
    return module.exports;
  };
  load(resolve(root, 'pages/home/index.ts'));
  load(resolve(root, 'components/record-sheet/index.ts'));
  assert.equal(pages, 1);
  assert.equal(components, 1);
});
