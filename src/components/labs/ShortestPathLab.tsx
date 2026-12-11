import React from 'react';
import { RotateCcw } from 'lucide-react';
import { evaluateShortestPath, getEdgeWeight } from '../../utils/interactiveEngine';
import type { ShortestPathConfig } from '../../types/learning';

interface ShortestPathLabProps {
  config: ShortestPathConfig;
  path: string[];
  onChangePath: (next: string[]) => void;
  disabled?: boolean;
}

export function ShortestPathLab({
  config,
  path,
  onChangePath,
  disabled = false,
}: ShortestPathLabProps) {
  const result = evaluateShortestPath(path, config);
  const currentNode = path[path.length - 1];

  const handleNodeClick = (nodeId: string) => {
    if (disabled) return;
    if (nodeId === config.startId) {
      onChangePath([config.startId]);
      return;
    }
    if (nodeId === currentNode && path.length > 1) {
      onChangePath(path.slice(0, -1));
      return;
    }
    if (!path.includes(nodeId) && getEdgeWeight(config.edges, currentNode, nodeId) !== null) {
      onChangePath([...path, nodeId]);
    }
  };

  const isEdgeSelected = (a: string, b: string) => {
    for (let i = 0; i < path.length - 1; i += 1) {
      if (
        (path[i] === a && path[i + 1] === b) ||
        (path[i] === b && path[i + 1] === a)
      ) {
        return true;
      }
    }
    return false;
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#141414] border border-[#2B2B2B] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#9A9A9A]">
          <span className="font-semibold text-white">
            Route: <span className="font-mono text-[#60A5FA]">{path.join(' → ')}</span>
          </span>
          <div className="flex items-center gap-4 font-mono tabular-nums">
            <span>
              Total Cost: <strong className="text-white">{result.totalCost}</strong>
            </span>
            <span>Optimal Target: {config.optimalCost}</span>
            <button
              type="button"
              disabled={disabled || path.length <= 1}
              onClick={() => onChangePath([config.startId])}
              className="inline-flex items-center gap-1.5 text-[#A1A1AA] hover:text-white disabled:opacity-40 font-sans font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Route
            </button>
          </div>
        </div>

        <svg
          viewBox="0 0 520 240"
          className="w-full max-w-[520px] mx-auto h-auto bg-[#0F0F0F] rounded-xl border border-[#262626]"
          role="img"
          aria-label="Interactive weighted network graph"
        >
          {config.edges.map((edge, idx) => {
            const fromNode = config.nodes.find((n) => n.id === edge.from);
            const toNode = config.nodes.find((n) => n.id === edge.to);
            if (!fromNode || !toNode) return null;
            const selected = isEdgeSelected(edge.from, edge.to);
            const midX = (fromNode.x + toNode.x) / 2;
            const midY = (fromNode.y + toNode.y) / 2;
            return (
              <g key={idx}>
                <line
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke={selected ? '#3B66FF' : '#3A3A3A'}
                  strokeWidth={selected ? 4 : 2}
                />
                <rect
                  x={midX - 13}
                  y={midY - 11}
                  width="26"
                  height="22"
                  rx="6"
                  fill={selected ? '#1E2A4A' : '#181818'}
                  stroke={selected ? '#60A5FA' : '#3D3D3D'}
                  strokeWidth="1.5"
                />
                <text
                  x={midX}
                  y={midY + 4}
                  textAnchor="middle"
                  className="font-mono text-xs font-semibold"
                  fill={selected ? '#93C5FD' : '#D4D4D8'}
                >
                  {edge.weight}
                </text>
              </g>
            );
          })}

          {config.nodes.map((node) => {
            const inPath = path.includes(node.id);
            const isCurrent = node.id === currentNode;
            const isReachable =
              !inPath && getEdgeWeight(config.edges, currentNode, node.id) !== null;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => handleNodeClick(node.id)}
                className={isReachable || inPath ? 'cursor-pointer' : 'cursor-default'}
              >
                <circle
                  r={isCurrent ? 25 : 22}
                  fill={
                    node.id === config.endId && inPath
                      ? '#16A34A'
                      : inPath
                        ? '#3B66FF'
                        : isReachable
                          ? '#1E2A4A'
                          : '#181818'
                  }
                  stroke={
                    isReachable
                      ? '#60A5FA'
                      : inPath
                        ? '#93C5FD'
                        : '#525252'
                  }
                  strokeWidth={isCurrent || isReachable ? 2.5 : 1.5}
                  strokeDasharray={isReachable ? '4 3' : undefined}
                />
                <text
                  x="0"
                  y="5"
                  textAnchor="middle"
                  className="font-mono text-sm font-bold"
                  fill="#FFFFFF"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-[#9A9A9A] mr-1">Next hop:</span>
          {config.nodes.map((node) => {
            const weight = getEdgeWeight(config.edges, currentNode, node.id);
            const canAdd = !path.includes(node.id) && weight !== null;
            if (!canAdd) return null;
            return (
              <button
                key={node.id}
                type="button"
                disabled={disabled}
                onClick={() => handleNodeClick(node.id)}
                className="px-3.5 py-2 rounded-xl bg-[#1A1A1A] border border-b-[3px] border-[#333333] border-b-[#0A0A0A] hover:border-[#3B66FF] text-xs font-bold text-white whitespace-nowrap transition-all active:translate-y-[2px]"
              >
                Go to {node.label} (+{weight})
              </button>
            );
          })}
          {path.length > 1 && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChangePath(path.slice(0, -1))}
              className="px-3.5 py-2 rounded-xl bg-[#222222] border border-[#333333] hover:bg-[#2A2A2A] text-xs font-bold text-[#D4D4D8] whitespace-nowrap"
            >
              Step Back
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
