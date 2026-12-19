import path from 'node:path';

/** Lowest first: a layer may only import itself or the ones before it. */
const LAYERS = ['shared', 'features', 'pages', 'app'];

function locate(file) {
  const match = file
    .replaceAll('\\', '/')
    .match(/apps\/web\/src\/(shared|features|pages|app)(?:\/([^/]+))?(?:\/(.+))?$/);

  return match && { layer: match[1], slice: match[2], rest: match[3] };
}

/** Frontend import boundaries: app > pages > features > shared. */
export default {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      upward: '"{{from}}" no puede importar de "{{to}}".',
      crossFeature: 'Una funcionalidad no importa a otra: se combinan en una página.',
      deepImport: 'De una funcionalidad solo se importa su index.',
    },
  },
  create(context) {
    const from = locate(context.filename);
    if (!from) return {};

    function check(node) {
      const source = node.source?.value;
      if (typeof source !== 'string' || !source.startsWith('.')) return;

      const to = locate(path.resolve(path.dirname(context.filename), source));
      if (!to) return;

      if (LAYERS.indexOf(to.layer) > LAYERS.indexOf(from.layer)) {
        context.report({ node, messageId: 'upward', data: { from: from.layer, to: to.layer } });
      } else if (to.layer === 'features') {
        if (from.layer === 'features') {
          if (from.slice !== to.slice) context.report({ node, messageId: 'crossFeature' });
        } else if (to.rest && !/^index(\.tsx?)?$/.test(to.rest)) {
          context.report({ node, messageId: 'deepImport' });
        }
      }
    }

    return {
      ImportDeclaration: check,
      ImportExpression: check,
      ExportAllDeclaration: check,
      ExportNamedDeclaration: check,
    };
  },
};
