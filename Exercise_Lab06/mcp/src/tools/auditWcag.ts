import type { McpServer } from '@modelcontextprotocol/server';
import ts from 'typescript';
import { walk } from './files.js';
import { registerScanTool, toReport, type Finding } from './report.js';

const NON_INTERACTIVE = new Set(['div', 'span', 'li', 'p', 'img', 'section', 'article', 'ul', 'td', 'tr', 'h1', 'h2', 'h3', 'h4']);
const NAMING = ['aria-label', 'aria-labelledby', 'title'];

const attributes = (node: ts.JsxOpeningLikeElement) => node.attributes.properties;
const attribute = (node: ts.JsxOpeningLikeElement, name: string) =>
  attributes(node).find((item) => ts.isJsxAttribute(item) && item.name.getText() === name) as ts.JsxAttribute | undefined;

// alt="" hoặc aria-label="" không tạo ra tên.
const hasValue = (item: ts.JsxAttribute | undefined) =>
  !!item?.initializer && !(ts.isStringLiteral(item.initializer) && !item.initializer.text.trim());

const isIntrinsic = (tag: string) => /^[a-z]/.test(tag);

function givesName(child: ts.JsxChild): boolean {
  if (ts.isJsxText(child)) return child.text.trim().length > 0;
  if (ts.isJsxExpression(child)) return !!child.expression;
  if (ts.isJsxFragment(child)) return child.children.some(givesName);
  const opening = ts.isJsxElement(child) ? child.openingElement : child;
  if (attribute(opening, 'aria-hidden')) return false;
  // Component con và spread props: không đoán được, coi như có tên để tránh báo nhầm.
  if (!isIntrinsic(opening.tagName.getText()) || attributes(opening).some(ts.isJsxSpreadAttribute)) return true;
  if ([...NAMING, 'alt'].some((name) => hasValue(attribute(opening, name)))) return true;
  return ts.isJsxElement(child) && child.children.some(givesName);
}

export async function auditWcag(root: string, dir: string) {
  const files = await walk(root, dir, (name) => name.endsWith('.tsx') && !name.endsWith('.test.tsx'));
  const findings: Finding[] = [];

  for (const file of files) {
    const source = ts.createSourceFile(file.path, file.text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const report = (node: ts.JsxOpeningLikeElement, rule: string, message: string) => {
      const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
      findings.push({ rule, file: file.relative, line, message, snippet: node.getText() });
    };
    const visit = (node: ts.Node) => {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText();
        if (NON_INTERACTIVE.has(tag) && attribute(node, 'onClick')) {
          report(node, 'clickable-non-interactive', `<${tag} onClick> phải đổi thành <button>`);
        }
        const named = NAMING.some((name) => hasValue(attribute(node, name))) || attributes(node).some(ts.isJsxSpreadAttribute);
        const children = ts.isJsxOpeningElement(node) ? node.parent.children : undefined;
        if (tag === 'button' && !named && !children?.some(givesName)) {
          report(node, 'button-no-name', '<button> không có tên cho trình đọc màn hình (WCAG 4.1.2)');
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return toReport(files.length, findings);
}

export function registerWcagTool(server: McpServer, root: string) {
  registerScanTool(server, 'audit_wcag_buttons', 'Quét .tsx tìm phần tử bấm được không phải <button> và nút không có tên', (dir) =>
    auditWcag(root, dir),
  );
}
