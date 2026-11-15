import { memo } from 'react';
import type { Scene, BoardElement } from '../../documents/domain/document';
import { connectorPath, connectorPoints, wrapText } from '../sceneCommands';

export const ElementArtwork = memo(function ElementArtwork({ element: e, assetUrls }: {element: BoardElement; assetUrls: Record<string,string>}) {
  const transform = `translate(${e.x} ${e.y}) rotate(${e.rotation} ${e.width/2} ${e.height/2})`;
  if(e.kind === 'image') return <g transform={transform}><image href={assetUrls[e.assetId]} width={e.width} height={e.height} preserveAspectRatio="none"><title>{e.altText}</title></image></g>;
  const {style:s} = e;
  const shapeProps = {fill:s.fill,stroke:s.stroke,strokeWidth:s.strokeWidth};
  if(e.kind === 'stroke') return <g transform={transform} opacity={s.opacity}><path d={e.points.map(([x,y],i)=>`${i?'L':'M'}${x},${y}`).join(' ')} fill="none" stroke={s.stroke} strokeWidth={s.strokeWidth} strokeLinecap="round" strokeLinejoin="round" /></g>;
  const text = e.kind === 'frame' ? e.title : e.text;
  const lines = wrapText(text,e.width,s.fontSize);
  return <g transform={transform} opacity={s.opacity}>
    {e.kind === 'frame' ? <rect width={e.width} height={e.height} rx={12} {...shapeProps} fillOpacity={0.35} strokeDasharray="6 5" /> : e.kind === 'text' ? null : e.kind === 'shape' && e.shape === 'ellipse' ? <ellipse cx={e.width/2} cy={e.height/2} rx={e.width/2} ry={e.height/2} {...shapeProps} /> : e.kind === 'shape' && e.shape === 'diamond' ? <polygon points={`${e.width/2},0 ${e.width},${e.height/2} ${e.width/2},${e.height} 0,${e.height/2}`} {...shapeProps} /> : <rect width={e.width} height={e.height} rx={e.kind==='note'?2:8} {...shapeProps} />}
    {e.kind === 'note' && <path d={`M${e.width-20},${e.height} l20,-20 v20 Z`} fill="#000000" opacity="0.06"/>}
    <text fill={s.textColor} fontFamily="Inter, sans-serif" fontSize={e.kind==='frame'?12:s.fontSize} fontWeight={e.kind==='frame'?600:400}>
      {lines.map((line,i)=><tspan key={i} x={14} y={e.kind==='frame'? -10 : 22+i*s.fontSize*1.4}>{line || ' '}</tspan>)}
    </text>
  </g>;
});
export function SceneArtwork({scene,assetUrls}: {scene:Scene;assetUrls:Record<string,string>}) {
  const ordered = [...scene.elements].sort((a,b)=>(a.kind==='frame'?-1:0)-(b.kind==='frame'?-1:0) || a.zIndex-b.zIndex || a.id.localeCompare(b.id));
  return <>
    {ordered.filter(e=>e.kind==='frame').map(e=><ElementArtwork key={e.id} element={e} assetUrls={assetUrls}/>)}
    {scene.connectors.map(c=>{ const p=connectorPoints(c,scene); return <g key={c.id} opacity={c.style.opacity}>
      <defs><marker id={`end-${c.id}`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10" fill={c.style.stroke}/></marker></defs>
      <path d={connectorPath(c,scene)} fill="none" stroke={c.style.stroke} strokeWidth={c.style.strokeWidth} markerEnd={c.arrowEnd!=='none'?`url(#end-${c.id})`:undefined} markerStart={c.arrowEnd==='both'?`url(#end-${c.id})`:undefined}/>
      {p && c.label && <text x={(p.a.x+p.b.x)/2} y={(p.a.y+p.b.y)/2-8} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={c.style.fontSize} fill={c.style.textColor} stroke="white" strokeWidth={5} paintOrder="stroke">{c.label}</text>}
    </g>;})}
    {ordered.filter(e=>e.kind!=='frame').map(e=><ElementArtwork key={e.id} element={e} assetUrls={assetUrls}/>)}
  </>;
}
