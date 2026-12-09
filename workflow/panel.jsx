import React, { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Background, BaseEdge, Handle, PanOnScrollMode, Position, ReactFlow, ReactFlowProvider, useNodesInitialized, useReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import './panel.css';

function Icon({ path }) {
  return <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <path d={path} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
  </svg>;
}

function TurnNode({ data }) {
  return <div className={'turn' + (data.live ? ' live' : '')}>
    <svg width="16" height="20" viewBox="0 0 240 300" fill="currentColor" aria-hidden="true">
      <path d={data.icon.inner} opacity=".42"/>
      <path d={data.icon.code}/>
    </svg>
    <span>{data.label}</span>
    <Handle type="source" position={Position.Bottom} isConnectable={false}/>
  </div>;
}

function ToolNode({ data }) {
  return <div className={'tool' + (data.active ? ' is-active' : '')} title={data.name + ' · ' + data.detail} style={{ '--status': data.color }}>
    <Handle type="target" position={Position.Top} isConnectable={false}/>
    <Icon path={data.icon}/>
    <span className="tool-copy"><strong>{data.name}</strong><small>{data.detail}</small></span>
  </div>;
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

function ToolEdge({ id, sourceX, sourceY, targetX, targetY, data }) {
  const { path: outbound, reverse: inbound } = data;
  const call = data.pulse === 'call' || data.pulse === 'both';
  const reply = data.pulse === 'return' || data.pulse === 'both';
  const dash = data.returned || data.active ? '3 5' : undefined;
  return <>
    <BaseEdge id={id} path={data.returned ? inbound : outbound} className={data.active ? 'active-edge' : ''}
      style={{ stroke: data.color, strokeDasharray: dash, opacity: data.active ? .9 : .58 }}/>
    {call && <Packet key={'call-' + data.id} path={outbound} x={targetX} y={targetY} color={data.color} delay={data.delay} direction="call"/>}
    {reply && <Packet key={'return-' + data.id} path={inbound} x={sourceX} y={sourceY} color={data.color} delay={data.delay + (call ? .82 : 0)} direction="return"/>}
  </>;
}

const nodeTypes = { turn: TurnNode, tool: ToolNode };
const edgeTypes = { tool: ToolEdge };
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
    fitView({ padding: 0.07, maxZoom: 1.1, duration: duration || 0 });
  }, [fitView]);

  useEffect(() => {
    if (graph) window.opencode?.postMessage({ type: 'hub-workflow-rendered', scope: graph.scope });
  }, [graph]);

  // Fit only when the graph itself changes shape, not when a duration label updates on
  // the five-second refresh: re-centring on every data tick would read as a twitch.
  useEffect(() => {
    if (!graph || !nodesReady) return;
    const hold = setTimeout(() => fit(graph.reduced ? 0 : 220), 140);
    return () => clearTimeout(hold);
  }, [fit, nodesReady, graph?.scope, graph?.rows?.length, graph?.layout?.columns, graph?.layout?.contentHeight, graph?.layout?.viewportHeight, graph?.reduced]);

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
  const { rows, label, rootIcon, reduced, dark, background, surface, border, textStrong, textMuted, accent, grid, scope, revision, layout } = graph;
  const { nodeWidth } = layout;
  const live = rows.some((row) => row.active);
  const nodes = [{ id: 'turn', type: 'turn', position: { x: layout.width / 2 - 29, y: 2 }, data: { label, icon: rootIcon, live } }];
  const edges = [];
  for (const [index, row] of rows.entries()) {
    const width = row.w || nodeWidth;
    nodes.push({ id: row.id, type: 'tool', position: { x: row.left, y: row.top }, style: { width }, data: row });
    edges.push({ id: 'edge-' + row.id, source: 'turn', target: row.id, type: 'tool', data: {
      ...row, revision, pulse: reduced ? undefined : row.pulse, delay: Math.min(index, 4) * .07,
      returned: row.status === 'completed' || row.status === 'error',
    } });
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
        fitView fitViewOptions={{ padding: 0.07, maxZoom: 1.1 }} minZoom={0.1} maxZoom={2.5}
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
