import { defaultStyle, type BoardElement, type Scene } from '../documents/domain/document';
import { makeConnector, makeElement } from '../editor/sceneCommands';

export const originalTemplates = [
  {
    id: 'org-chart',
    name: 'Org chart',
    category: 'Diagramming',
    tags: ['people', 'organization', 'hierarchy'],
    description: 'Give every role a place in the bigger picture.',
    summary:
      'Seven editable roles in three levels. Replace the role names and connect your own structure. This is a fixed starting layout, not an automatic org-chart engine.',
  },
  {
    id: 'concept-map',
    name: 'Concept map',
    category: 'Diagramming',
    tags: ['learning', 'relationships', 'ideas'],
    description: 'Explore how one idea connects to another.',
    summary:
      'One central concept, three supporting concepts and labelled relationships. All nodes and connections are editable.',
  },
  {
    id: 'mind-map',
    name: 'Mind map',
    category: 'Brainstorming',
    tags: ['ideas', 'branches', 'planning'],
    description: 'Follow an idea in every direction.',
    summary:
      'A central topic with six branches. Move, rename or duplicate branches to grow your map. Layout is manual.',
  },
  {
    id: 'ela-mind-map',
    name: 'ELA mind map',
    category: 'Education',
    tags: ['learning', 'literature', 'mind map'],
    description: 'Connect a story’s themes, characters and evidence.',
    summary:
      'A literature exploration with original prompts for theme, setting, character, vocabulary, questions and evidence.',
  },
  {
    id: 'scamper',
    name: 'SCAMPER',
    category: 'Brainstorming',
    tags: ['ideas', 'workshop', 'innovation'],
    description: 'Look at a familiar idea seven different ways.',
    summary:
      'Seven original prompt areas: Substitute, Combine, Adapt, Modify, Put to another use, Eliminate and Reverse. Add your own notes; no timer or voting is implied.',
  },
  {
    id: 'venn-two-set',
    name: 'Two-set Venn diagram',
    category: 'Analysis',
    tags: ['compare', 'sets', 'venn'],
    description: 'Find what is different, and what is shared.',
    summary:
      'Two overlapping editable circles with independent labels for each set and their intersection. This is a visual comparison, not a set calculator.',
  },
  {
    id: 'mobile-wireframe',
    name: 'Mobile wireframe',
    category: 'Product & design',
    tags: ['wireframe', 'prototype', 'mobile'],
    description: 'Sketch a small screen with a clear purpose.',
    summary:
      'Three static phone layouts for welcome, browse and detail screens. Everything is an editable shape or label; controls do not run an interactive prototype.',
  },
  {
    id: 'journey-five-stage',
    name: '5-stage user journey map',
    category: 'Product & design',
    tags: ['journey', 'customer', 'experience'],
    description: 'See the experience through someone else’s eyes.',
    summary:
      'Five stages with editable action, question and opportunity notes. Change the labels for your research; the layout is not a live table.',
  },
  {
    id: 'ai-readiness',
    name: 'AI readiness workshop',
    category: 'Analysis',
    tags: ['AI', 'assessment', 'workshop'],
    description: 'Start an honest conversation about readiness.',
    summary:
      'Five unscored areas: purpose, data, people, safeguards and experimentation. This is a discussion worksheet, not a validated assessment or automated scoring tool.',
  },
  {
    id: 'fishbone',
    name: 'Root cause analysis fishbone',
    category: 'Analysis',
    tags: ['cause', 'problem', 'fishbone'],
    description: 'Trace a problem back to its possible causes.',
    summary:
      'Six cause branches feeding a shared problem. Replace category labels with evidence and hypotheses; the diagram does not establish causation.',
  },
  {
    id: 'systems-overview',
    name: 'Company systems overview',
    category: 'Architecture',
    tags: ['system', 'application', 'architecture'],
    description: 'Map the systems behind the everyday work.',
    summary:
      'An original generic landscape of people, applications and data. Uses editable generic nodes, without suggesting live integrations or branded service support.',
  },
  {
    id: 'process-swimlane',
    name: 'Business process swimlane',
    category: 'Process',
    tags: ['workflow', 'process', 'swimlane'],
    description: 'Make the handoffs as clear as the steps.',
    summary:
      'Four flat lanes and a connected example request flow. This is a generic visual process map, not BPMN notation or a process-execution engine.',
  },
  {
    id: 'infographic-layout',
    name: 'Infographic layout',
    category: 'Layouts',
    tags: ['story', 'presentation', 'infographic'],
    description: 'Turn a few clear points into a visual story.',
    summary:
      'Three editable story panels with neutral placeholder facts and takeaways. Supply your own verified content and sources.',
  },
  {
    id: 'sales-career-path',
    name: 'Software sales career path',
    category: 'Planning',
    tags: ['people', 'career', 'path'],
    description: 'Sketch possible roles and learning milestones.',
    summary:
      'An illustrative editable path from learning the product to leading a team. Roles and milestones are examples, not career advice or promised progression.',
  },
  {
    id: 'retrospective',
    name: 'Team retrospective',
    category: 'Brainstorming',
    tags: ['workshop', 'reflection', 'planning'],
    description: 'Keep what helped. Learn from what did not.',
    summary:
      'Original reflection prompts for what worked, what was difficult and one next experiment. For personal preparation; no remote participants, voting or private-mode promises.',
  },
] as const;
export type OriginalTemplateId = (typeof originalTemplates)[number]['id'];
const colors = ['#e3e8ff', '#e0f3ec', '#fff0bd', '#fbe0e6', '#e4effb', '#eee3fc', '#dff3f4'];

export function originalTemplateScene(id: OriginalTemplateId): Scene {
  const scene: Scene = { elements: [], connectors: [] };
  const add = (
    text: string,
    x: number,
    y: number,
    width = 220,
    height = 110,
    color = colors[0],
    kind: 'rectangle' | 'ellipse' | 'text' | 'note' | 'frame' = 'rectangle',
  ): BoardElement => {
    const seed = makeElement(kind, x, y);
    const el: BoardElement = {
      ...seed,
      width,
      height,
      zIndex: scene.elements.length,
      ...('text' in seed ? { text } : {}),
      ...('title' in seed ? { title: text } : {}),
      ...('style' in seed
        ? {
            style: {
              ...defaultStyle,
              ...seed.style,
              fill: color,
              stroke: '#7f8aa5',
              strokeWidth: kind === 'note' || kind === 'text' ? 0 : 1.5,
              fontSize: kind === 'text' ? 24 : 17,
            },
          }
        : {}),
    };
    scene.elements.push(el);
    return el;
  };
  const link = (
    a: BoardElement,
    b: BoardElement,
    label = '',
    vertical = false,
    arrow = true,
    straight = false,
  ) => {
    scene.connectors.push({
      ...makeConnector(a.id, b.id),
      label,
      ...(vertical
        ? { sourceAnchor: [0.5, 1] as [number, number], targetAnchor: [0.5, 0] as [number, number] }
        : {}),
      arrowEnd: arrow ? 'target' : 'none',
      route: straight ? 'straight' : 'elbow',
      zIndex: scene.connectors.length,
      style: { ...defaultStyle, stroke: '#7f8aa5', fontSize: 14 },
    });
  };
  const entry = originalTemplates.find((t) => t.id === id);
  if (!entry) throw new Error('Unknown original template.');
  add(entry.name, 40, 25, 1100, 70, '#ffffff', 'text');
  if (id === 'org-chart') {
    const root = add('Team lead\nName / role', 440, 140);
    for (let i = 0; i < 2; i++) {
      const lead = add(
        `${i ? 'Delivery' : 'Product'} lead\nName / role`,
        200 + i * 500,
        360,
        220,
        110,
        colors[i + 1],
      );
      link(root, lead, '', true);
      for (let j = 0; j < 2; j++)
        link(
          lead,
          add(
            `Contributor ${i * 2 + j + 1}\nName / role`,
            60 + i * 540 + j * 250,
            580,
            200,
            110,
            colors[i + 3],
          ),
          '',
          true,
        );
    }
  } else if (id === 'concept-map') {
    const root = add('Central concept', 50, 320, 230, 120);
    ['Definition', 'Example', 'Application'].forEach((label, i) => {
      const n = add(label, 500, 130 + i * 230, 230, 120, colors[i + 1]);
      link(root, n, ['means', 'illustrated by', 'used for'][i]);
    });
  } else if (id === 'mind-map' || id === 'ela-mind-map') {
    const root = add(
      id === 'ela-mind-map' ? 'Book / main idea' : 'Central topic',
      470,
      350,
      230,
      150,
      colors[0],
      'ellipse',
    );
    const labels =
      id === 'ela-mind-map'
        ? ['Theme', 'Character', 'Setting', 'Evidence', 'Questions', 'Vocabulary']
        : ['Why', 'Who', 'What', 'How', 'When', 'Next step'];
    labels.forEach((label, i) => {
      const x = i < 3 ? 70 : 920,
        y = 130 + (i % 3) * 240;
      const n = add(label + '\nAdd an idea', x, y, 230, 110, colors[i + 1]);
      if (i < 3) link(n, root, '', false, false, true);
      else link(root, n, '', false, false, true);
    });
  } else if (id === 'scamper' || id === 'ai-readiness' || id === 'retrospective') {
    const prompts =
      id === 'scamper'
        ? [
            'Substitute\nWhat could take its place?',
            'Combine\nWhat belongs together?',
            'Adapt\nWhat can we borrow?',
            'Modify\nWhat could change size?',
            'Put to another use\nWhere else could this help?',
            'Eliminate\nWhat could we remove?',
            'Reverse\nWhat if the order changed?',
          ]
        : id === 'ai-readiness'
          ? [
              'Purpose\nWhat problem matters?',
              'Data\nWhat do we know and trust?',
              'People\nWho needs to learn?',
              'Safeguards\nWhat could go wrong?',
              'Experiment\nHow will we test safely?',
            ]
          : [
              'What worked\nWhat helped us move forward?',
              'What was difficult\nWhere did we get stuck?',
              'Next experiment\nWhat will we try next?',
            ];
    prompts.forEach((prompt, i) => {
      const x = 45 + (i % 3) * 330,
        y = 180 + Math.floor(i / 3) * 350;
      const frame = add(prompt, x, y, 300, 290, colors[i % colors.length], 'frame');
      // Frames have a short title; the complete prompt is an editable text object inside.
      if (frame.kind === 'frame') frame.title = prompt.split('\n')[0];
      const question = add(prompt.split('\n')[1], x + 12, y + 10, 275, 85, '#ffffff', 'text');
      question.parentFrameId = frame.id;
      if ('style' in question) question.style.fontSize = 17;
      const note = add('Your thoughts…', x + 60, y + 110, 180, 150, '#fff4c6', 'note');
      note.parentFrameId = frame.id;
    });
  } else if (id === 'venn-two-set') {
    const a = add('', 160, 210, 460, 460, '#b8b5ff', 'ellipse'),
      b = add('', 470, 210, 460, 460, '#90c8fa', 'ellipse');
    for (const el of [a, b]) if ('style' in el) el.style.opacity = 0.65;
    add('Set A', 200, 140, 280, 70, '#ffffff', 'text');
    add('Set B', 660, 140, 280, 70, '#ffffff', 'text');
    add('Only A', 230, 410, 160, 80, '#ffffff', 'text');
    add('Shared', 475, 410, 160, 80, '#ffffff', 'text');
    add('Only B', 720, 410, 160, 80, '#ffffff', 'text');
  } else if (id === 'mobile-wireframe') {
    ['Welcome', 'Browse', 'Detail'].forEach((label, i) => {
      const x = 45 + i * 350;
      add('', x, 160, 300, 600, '#ffffff');
      add(label, x + 20, 195, 260, 70, '#ffffff', 'text');
      add('Image / illustration', x + 25, 290, 250, 180, colors[i]);
      add(i ? 'Content title' : 'A simple introduction', x + 25, 500, 250, 70, '#ffffff', 'text');
      add(i ? 'Explore more' : 'Get started', x + 25, 610, 250, 65, colors[1]);
      add('Home   ·   Explore   ·   You', x + 20, 700, 260, 45, '#ffffff', 'text');
    });
  } else if (id === 'journey-five-stage') {
    ['Discover', 'Consider', 'Try', 'Use', 'Return'].forEach((label, i) => {
      const x = 170 + i * 240;
      add(label, x, 160, 220, 70, colors[i]);
      ['What do they do?', 'What do they ask?', 'How could we help?'].forEach((q, j) =>
        add(q, x, 280 + j * 190, 220, 155, colors[(i + j) % colors.length], 'note'),
      );
    });
    ['Actions', 'Questions', 'Opportunities'].forEach((label, i) =>
      add(label, 10, 320 + i * 190, 150, 90, '#ffffff', 'text'),
    );
  } else if (id === 'fishbone') {
    const spine = [0, 1, 2].map((i) => add('', 250 + i * 300, 430, 14, 14, '#8d9bbf', 'ellipse'));
    const problem = add('Problem statement\nWhat is happening?', 1060, 380, 250, 120, colors[0]);
    spine.forEach((n, i) => {
      if (i) link(spine[i - 1], n, '', false, false, true);
    });
    link(spine[2], problem, '', false, true, true);
    ['People', 'Process', 'Tools', 'Environment', 'Information', 'Measurement'].forEach(
      (label, i) => {
        const n = add(
          label + '\nPossible cause…',
          100 + (i % 3) * 300,
          i < 3 ? 180 : 640,
          210,
          110,
          colors[i],
        );
        link(n, spine[i % 3], '', false, false, true);
      },
    );
  } else if (id === 'systems-overview') {
    const users = add('Customers', 60, 180, 220, 110, colors[0], 'ellipse'),
      staff = add('Team members', 60, 490, 220, 110, colors[1], 'ellipse');
    const portal = add('Customer portal', 430, 180, 240, 110, colors[2]),
      ops = add('Operations app', 430, 490, 240, 110, colors[3]);
    const service = add('Shared service', 840, 330, 230, 110, colors[4]),
      data = add('Data store', 1220, 330, 220, 110, colors[5]);
    link(users, portal, 'uses');
    link(staff, ops, 'uses');
    link(portal, service, 'requests');
    link(ops, service, 'updates');
    link(service, data, 'reads / writes');
  } else if (id === 'process-swimlane') {
    ['Requester', 'Review', 'Delivery', 'Support'].forEach((label, i) => {
      const f = add(label, 40, 190 + i * 190, 1280, 170, colors[i], 'frame');
      if (f.kind === 'frame') f.style.opacity = 0.65;
    });
    const labels = [
      'Submit request',
      'Clarify the need',
      'Agree the next step',
      'Deliver the work',
      'Confirm outcome',
    ];
    const ys = [230, 420, 420, 610, 800];
    const xs = [120, 360, 640, 920, 1090];
    const nodes = labels.map((label, i) => add(label, xs[i], ys[i], 190, 90, '#ffffff'));
    for (let i = 1; i < nodes.length; i++) link(nodes[i - 1], nodes[i]);
    nodes.forEach((n) => {
      const frame = scene.elements.find(
        (e) => e.kind === 'frame' && n.y >= e.y && n.y + n.height <= e.y + e.height,
      );
      n.parentFrameId = frame?.id ?? null;
    });
  } else if (id === 'infographic-layout') {
    [
      '01 · The context\nAdd a verified fact or observation.',
      '02 · The insight\nExplain what the information means.',
      '03 · The next step\nGive one clear action to consider.',
    ].forEach((text, i) => {
      add('', 100, 170 + i * 300, 740, 260, colors[i]);
      add(text, 145, 220 + i * 300, 650, 180, '#ffffff', 'text');
    });
  } else if (id === 'sales-career-path') {
    let previous: BoardElement | undefined;
    [
      'Learn the product',
      'Support discovery',
      'Own opportunities',
      'Grow accounts',
      'Coach others',
      'Lead a team',
    ].forEach((label, i) => {
      const n = add(
        label + '\nSkills to explore…',
        40 + i * 260,
        180 + (i % 2) * 180,
        220,
        120,
        colors[i],
      );
      if (previous) link(previous, n);
      previous = n;
    });
  }
  return scene;
}
