import { newDocument, type Scene, type BoardFile } from '../documents/domain/document';
import { makeElement, makeConnector } from '../editor/sceneCommands';
import { originalTemplateScene, type OriginalTemplateId } from './originalTemplates';
export type TemplateName = 'blank' | 'flowchart' | 'brainstorm' | 'mixed' | OriginalTemplateId;
export const templates: { id: TemplateName; name: string; description: string; color: string }[] = [
  {
    id: 'blank',
    name: 'Blank canvas',
    description: 'A little space for your next big idea.',
    color: 'blue',
  },
  {
    id: 'flowchart',
    name: 'Map a process',
    description: 'Turn a complex flow into a clear path.',
    color: 'mint',
  },
  {
    id: 'brainstorm',
    name: 'Gather your ideas',
    description: 'Get everything out. Connect it later.',
    color: 'yellow',
  },
  {
    id: 'mixed',
    name: 'Plan something great',
    description: 'From a spark of an idea to a plan.',
    color: 'pink',
  },
];
export function templateFile(type: TemplateName): BoardFile {
  if (!['blank', 'flowchart', 'brainstorm', 'mixed'].includes(type))
    return {
      document: newDocument('Untitled board', originalTemplateScene(type as OriginalTemplateId), 1),
      assets: [],
    };
  const scene: Scene = { elements: [], connectors: [] };
  const add = (
    kind: Parameters<typeof makeElement>[0],
    x: number,
    y: number,
    text: string,
    fill?: string,
  ) => {
    let el = makeElement(kind, x, y);
    el.zIndex = scene.elements.length;
    if ('text' in el) el = { ...el, text, style: { ...el.style, ...(fill ? { fill } : {}) } };
    scene.elements.push(el);
    return el;
  };
  if (type === 'flowchart' || type === 'mixed') {
    const a = add('ellipse', 140, 170, 'An idea starts here', '#e5edff');
    const b = add('rectangle', 420, 170, 'Explore the possibilities');
    const c = add('diamond', 700, 150, 'Ready to build?', '#e4f4ee');
    c.width = 200;
    c.height = 140;
    scene.connectors.push(makeConnector(a.id, b.id), {
      ...makeConnector(b.id, c.id),
      label: 'Make it clear',
    });
  }
  if (type === 'brainstorm' || type === 'mixed') {
    const y = type === 'mixed' ? 400 : 160;
    add('note', 160, y, 'What if we made\nthings simpler?', '#fff0a8');
    add('note', 390, y + 30, 'A fresh perspective\nchanges everything.', '#e3e8ff');
    add('note', 620, y - 10, 'Start small.\nKeep going.', '#fce1df');
  }
  if (type !== 'blank') {
    const header = add(
      'text',
      140,
      50,
      type === 'flowchart'
        ? 'Every great idea has a next step.'
        : type === 'brainstorm'
          ? 'Good ideas start with a little space.'
          : 'Make room for what’s next.',
    );
    header.width = 820;
    header.height = 80;
  }
  const title =
    type === 'blank'
      ? 'Untitled board'
      : type === 'flowchart'
        ? 'A clearer process'
        : type === 'brainstorm'
          ? 'A space for ideas'
          : 'The next big thing';
  return { document: newDocument(title, scene, 1), assets: [] };
}
