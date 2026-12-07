import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { BaseEdge, Controls, Handle, PanOnScrollMode, Position, ReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import './panel.css';

function Icon({ path }) {
  return <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
    <path d={path} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
  </svg>;
}

function TurnNode({ data }) {
  return <div className="turn"><svg width="16" height="20" viewBox="0 0 240 300" fill="currentColor" aria-hidden="true">
    <path d={data.icon.inner} opacity=".42"/>
    <path d={data.icon.code}/>
  </svg><span>{data.label}</span>
    <Handle type="source" position={Position.Bottom} isConnectable={false}/>
  </div>;
}

function ToolNode({ data }) {
  return <div className="tool" title={`${data.name} · ${data.detail}`} style={{ '--status': data.color }}>
    <Handle type="target" position={Position.Top} isConnectable={false}/>
    <Icon path={data.icon}/>
    <span className="tool-copy"><strong>{data.name}</strong><small>{data.detail}</small></span>
  </div>;
}

function Packet({ path, x, y, color, delay, direction }) {
  const packet = useRef(null);
  useEffect(() => {
    const [visible, motion, radius, opacity] = packet.current.querySelectorAll('set, animateMotion, animate');
    visible.beginElementAt(delay);
    motion.beginElementAt(delay);
    radius.beginElementAt(delay + .7);
    opacity.beginElementAt(delay + .7);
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
  return <>
    <BaseEdge id={id} path={data.returned ? inbound : outbound} className={data.active ? 'active-edge' : ''}
      style={{ stroke: data.color, strokeDasharray: data.returned || data.active ? '3 5' : undefined, opacity: data.active ? .9 : .6 }}/>
    {call && <Packet key={`call-${data.revision}`} path={outbound} x={targetX} y={targetY} color={data.color} delay={data.delay} direction="call"/>}
    {reply && <Packet key={`return-${data.revision}`} path={inbound} x={sourceX} y={sourceY} color={data.color} delay={data.delay + (call ? .82 : 0)} direction="return"/>}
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

function Workflow() {
  const [graph, setGraph] = useState(pending);
  receive = setGraph;
  useEffect(() => {
    if (graph) window.opencode?.postMessage({ type: 'hub-workflow-rendered', scope: graph.scope });
  }, [graph]);
  if (!graph) return null;
  const { rows, label, rootIcon, reduced, dark, background, scope, revision, layout } = graph;
  const { nodeWidth, width } = layout;
  const nodes = [{ id: 'turn', type: 'turn', position: { x: width / 2 - 29, y: 2 }, data: { label, icon: rootIcon } }];
  const edges = [];
  for (const [index, row] of rows.entries()) {
    nodes.push({ id: row.id, type: 'tool', position: { x: row.left, y: row.top }, style: { width: nodeWidth }, data: row });
    edges.push({ id: `edge-${row.id}`, source: 'turn', target: row.id, type: 'tool', data: {
      ...row, revision, pulse: reduced ? undefined : row.pulse, delay: Math.min(index, 4) * .07,
      returned: row.status === 'completed' || row.status === 'error',
    } });
  }
  return <main key={scope} className={reduced ? 'reduced' : ''} aria-label={graph.description}
    style={{ colorScheme: dark ? 'dark' : 'light', backgroundColor: background, '--hub-workflow-background': background }}>
    <div className="canvas">
      <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes} colorMode={dark ? 'dark' : 'light'}
        nodesConnectable={false} nodesDraggable={false} elementsSelectable={false} panOnDrag
        fitView fitViewOptions={{ padding: 0.05, maxZoom: 1, nodes: nodes.slice(0, 1 + rows.filter(row => row.top === rows[0]?.top).length) }} minZoom={0.1} maxZoom={2.5}
        zoomOnDoubleClick={false} zoomOnPinch zoomOnScroll={false} zoomActivationKeyCode="Control" panOnScroll panOnScrollMode={PanOnScrollMode.Vertical}>
        <Controls orientation="horizontal" position="bottom-right" showInteractive={false} fitViewOptions={{ padding: 0.12, maxZoom: 1 }}/>
      </ReactFlow>
    </div>
  </main>;
}

flushSync(() => createRoot(document.getElementById('root')).render(<Workflow/>));