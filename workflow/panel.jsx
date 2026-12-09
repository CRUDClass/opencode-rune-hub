import React, { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Background, BaseEdge, Handle, PanOnScrollMode, Position, ReactFlow, ReactFlowProvider, useNodesInitialized, useReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import './panel.css';

function PromptNode({ data }) {
  return <div className={'prompt' + (data.live ? ' live' : '')} title={data.title}>
    <span className="marker" aria-hidden="true"/>
    <span className="prompt-gutter">{data.label}</span>
    <span className="prompt-copy">{data.text}</span>
    <span className="prompt-meta">{data.meta}</span>
    <Handle type="source" position={Position.Left} isConnectable={false} style={{ left: 33, top: '100%' }}/>
  </div>;
}

function StepNode({ data }) {
  return <div className={'step' + (data.active ? ' live' : '')} style={{ height: data.height }} title={data.title}>
    <span className="rail" aria-hidden="true" style={{ background: data.color }}/>
    <div className="step-gutter">
      <span className="step-index">{data.index}{data.parallel > 1 ? ' ∥' : ''}</span>
      <span className="step-meta">{data.meta}</span>
    </div>
    <div className="chips" style={{ gridTemplateColumns: 'repeat(' + data.columns + ', minmax(0, 1fr))' }}>
      {data.calls.map((call) => <ToolChip key={call.id} call={call}/>)}
    </div>
    <Handle type="target" position={Position.Left} isConnectable={false} style={{ left: 33, top: 0 }}/>
    <Handle type="source" position={Position.Left} isConnectable={false} style={{ left: 33, top: '100%' }}/>
  </div>;
}

function ToolChip({ call }) {
  const error = call.status === 'error';
  return <div className={'chip' + (call.active ? ' active' : '') + (error ? ' error' : '')} title={call.title}
    style={{ '--status': call.color }}>
    <span className="dot" aria-hidden="true"/>
    <span className="chip-copy"><strong>{call.primary}</strong><small>{call.secondary}</small></span>
  </div>;
}

function NoteNode({ data }) {
  return <div className="note">{data.text}</div>;
}

function Packet({ path, x, y, color, delay, direction }) {
  const packet = useRef(null);
  useEffect(() => {
    const marks = packet.current.querySelectorAll('set, animateMotion, animate');
    marks[0].beginElementAt(delay);
    marks[1].beginElementAt(delay);
    marks[2].beginElementAt(delay + .7);
    marks[3].beginElementAt(delay + .7);
  }, [delay]);
  return <g ref={packet} className="motion" data-direction={direction} pointerEvents="none">
    <circle r="2.6" opacity="0" fill={color}>
      <set attributeName="opacity" to="1" begin="indefinite" dur="0.7s"/>
      <animateMotion path={path} begin="indefinite" dur="0.7s"/>
    </circle>
    <circle cx={x} cy={y} r="3" opacity="0" fill="none" stroke={color}>
      <animate attributeName="r" from="3" to="9" begin="indefinite" dur="0.35s"/>
      <animate attributeName="opacity" from="0.8" to="0" begin="indefinite" dur="0.35s"/>
    </circle>
  </g>;
}

function StepEdge({ id, sourceX, sourceY, targetX, targetY, data }) {
  const outbound = 'M ' + sourceX + ' ' + sourceY + ' L ' + targetX + ' ' + targetY;
  const inbound = 'M ' + targetX + ' ' + targetY + ' L ' + sourceX + ' ' + sourceY;
  const call = data.pulse === 'call' || data.pulse === 'both';
  const reply = data.pulse === 'return' || data.pulse === 'both';
  return <>
    <BaseEdge id={id} path={outbound} className={data.active ? 'active-edge' : ''}
      style={{ stroke: data.color, strokeDasharray: data.returned ? '3 5' : undefined, opacity: data.active ? .9 : .55 }}/>
    {call && <Packet key={'call-' + id} path={outbound} x={targetX} y={targetY} color={data.color} delay={data.delay} direction="call"/>}
    {reply && <Packet key={'return-' + id} path={inbound} x={sourceX} y={sourceY} color={data.color} delay={data.delay + (call ? .82 : 0)} direction="return"/>}
  </>;
}

const nodeTypes = { prompt: PromptNode, step: StepNode, note: NoteNode };
const edgeTypes = { step: StepEdge };
let receive;
let pending;
window.addEventListener('opencode:message', ({ detail }) => {
  if (detail?.type !== 'hub-workflow') return;
  pending = detail;
  if (receive) flushSync(() => receive(detail));
});

function WorkflowCanvas() {
  const [graph, setGraph] = useState(pending);
  const wrap = useRef(null);
  const { fitView } = useReactFlow();
  const nodesReady = useNodesInitialized();
  receive = setGraph;

  const fit = useCallback((duration) => {
    fitView({ padding: 0.04, maxZoom: 1.15, duration: duration || 0 });
  }, [fitView]);

  useEffect(() => {
    if (graph) window.opencode?.postMessage({ type: 'hub-workflow-rendered', scope: graph.scope });
  }, [graph]);

  // Fit only when the shape changes, not on every duration tick: the five-second refresh
  // updates labels and must not move the canvas under the pointer.
  useEffect(() => {
    if (!graph || !nodesReady) return;
    const hold = setTimeout(() => fit(graph.reduced ? 0 : 220), 140);
    return () => clearTimeout(hold);
  }, [fit, nodesReady, graph?.scope, graph?.steps?.length, graph?.note?.count, graph?.layout?.width, graph?.layout?.contentHeight, graph?.layout?.viewportHeight, graph?.reduced]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let hold = 0;
    const observer = new ResizeObserver(() => {
      clearTimeout(hold);
      hold = setTimeout(() => fit(graph?.reduced ? 0 : 220), 120);
    });
    observer.observe(el);
    return () => {
      clearTimeout(hold);
      observer.disconnect();
    };
  }, [fit, graph?.reduced]);

  if (!graph) return null;
  const { prompt, steps, note, reduced, dark, background, surface, border, textStrong, textMuted, accent, grid, scope, revision, layout } = graph;
  const nodes = [
    { id: 'prompt', type: 'prompt', position: { x: 0, y: layout.promptTop }, style: { width: layout.width, height: layout.promptHeight }, data: prompt, draggable: false },
  ];
  const edges = [];
  if (note) nodes.push({ id: 'note', type: 'note', position: { x: layout.gutter, y: note.top }, style: { width: layout.width - layout.gutter - 2, height: note.height }, data: note, draggable: false });
  let previous = 'prompt';
  for (const [index, step] of steps.entries()) {
    nodes.push({ id: step.id, type: 'step', position: { x: 0, y: step.top }, style: { width: layout.width, height: step.height }, data: step, draggable: false });
    const active = step.active;
    const returned = step.status === 'completed' || step.status === 'error';
    edges.push({ id: 'edge-' + step.id, source: previous, target: step.id, type: 'step', data: {
      ...step, revision, pulse: reduced ? undefined : step.pulse, delay: Math.min(index, 4) * .07, active, returned,
    } });
    previous = step.id;
  }
  return <main key={scope} className={reduced ? 'reduced' : ''} aria-label={graph.description}
    style={{
      colorScheme: dark ? 'dark' : 'light',
      backgroundColor: background,
      '--hub-surface': surface,
      '--hub-border': border,
      '--hub-text': textStrong,
      '--hub-muted': textMuted,
      '--hub-accent': accent,
    }}>
    <div ref={wrap} className="canvas" onDoubleClick={(event) => {
      if (event.target.closest('.react-flow__node')) return;
      fit(reduced ? 0 : 220);
    }}>
      <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes} colorMode={dark ? 'dark' : 'light'}
        nodesConnectable={false} nodesDraggable={false} elementsSelectable={false} panOnDrag
        fitView fitViewOptions={{ padding: 0.04, maxZoom: 1.15 }} minZoom={0.1} maxZoom={2.5}
        proOptions={{ hideAttribution: true }}
        zoomOnDoubleClick={false} zoomOnPinch zoomOnScroll={false} zoomActivationKeyCode="Control" panOnScroll panOnScrollMode={PanOnScrollMode.Vertical}>
        <Background variant="dots" gap={16} size={1} color={grid}/>
      </ReactFlow>
      <button type="button" className="fit" title="Fit to canvas" aria-label="Fit to canvas"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => { event.stopPropagation(); fit(reduced ? 0 : 220); }}>
        <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
          <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
      </button>
    </div>
  </main>;
}

flushSync(() => createRoot(document.getElementById('root')).render(<ReactFlowProvider><WorkflowCanvas/></ReactFlowProvider>));
