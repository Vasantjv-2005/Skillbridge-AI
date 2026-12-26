"use client";

import * as React from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  Handle,
  MarkerType,
  Position,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Edge,
  type Node,
  type NodeMouseHandler,
  type NodeProps,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { X } from "lucide-react";

import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { CareerPathNode } from "@/types/pathway";
import { generateCareerPathway } from "./calculation-utils";

interface PathwayGraphProps {
  fromCareerId?: string;
  toCareerId?: string;
  onCareerSelect?: (careerId: string) => void;
}

type CareerNodeData = {
  careerNode: CareerPathNode;
};

type CareerFlowNode = Node<CareerNodeData, "careerNode">;

const nodeWidth = 260;

/**
 * Custom React Flow node card preserving the PathwayGraph node design.
 */
function CareerPathNodeCard({ data, selected }: NodeProps<CareerFlowNode>) {
  const { careerNode } = data;

  return (
    <div
      className={`relative rounded-lg border-2 bg-card px-4 py-3 shadow-sm transition-all cursor-pointer hover:shadow-md hover:border-primary ${
        selected
          ? "border-primary ring-2 ring-primary/30"
          : "border-border"
      }`}
      style={{ width: nodeWidth }}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border-0 !bg-slate-400"
      />

      {/* Node status indicator */}
      <div
        className="mx-auto mb-1.5 h-1.5 w-8 rounded-full border border-border/40"
        style={{
          background: careerNode.isCurrent
            ? "#172554"
            : careerNode.isTarget
              ? "#1E3A5F"
              : "#FFFFFF",
        }}
      />

      {/* Node title */}
      <p className="text-xs font-semibold text-primary-text text-center truncate">
        {careerNode.title}
      </p>

      {/* Node subtitle - domain and readiness */}
      <p className="mt-1 text-xs text-text-secondary text-center truncate">
        {careerNode.domain} • {careerNode.readinessScore}% readiness
      </p>

      <Handle
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border-0 !bg-slate-400"
      />
    </div>
  );
}

const NODE_TYPES: NodeTypes = {
  careerNode: CareerPathNodeCard,
};

function buildGraphElements(fromCareerId: string, toCareerId: string): {
  nodes: CareerFlowNode[];
  edges: Edge[];
} {
  const pathway = generateCareerPathway(fromCareerId, toCareerId);
  const pathwayNodes = pathway?.nodes ?? [];

  const nodes: CareerFlowNode[] = pathwayNodes.map((node) => ({
    id: node.id,
    type: "careerNode",
    position: node.position ?? { x: 0, y: 0 },
    data: { careerNode: node },
  }));

  const edges: Edge[] = (pathway?.routes ?? [])
    .map((route): Edge | null => {
      const sourceNode = pathwayNodes.find(
        (n) => n.careerId === route.fromCareerId
      );
      const targetNode = pathwayNodes.find(
        (n) => n.careerId === route.toCareerId
      );

      if (!sourceNode || !targetNode) {
        return null;
      }

      return {
        id: route.id,
        source: sourceNode.id,
        target: targetNode.id,
        type: "smoothstep",
        label: `${route.difficulty} transition (${route.matchOverlapPercentage}% match)`,
        animated: true,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "#64748b",
        },
        style: {
          stroke: "#94a3b8",
          strokeWidth: 2,
        },
        labelStyle: {
          fontSize: 11,
          fill: "#475569",
          fontWeight: 500,
        },
        labelBgStyle: {
          fill: "#ffffff",
          fillOpacity: 0.92,
        },
        labelBgPadding: [6, 3] as [number, number],
        labelBgBorderRadius: 4,
        data: {
          routeId: route.id,
          fromCareerId: route.fromCareerId,
          toCareerId: route.toCareerId,
          difficulty: route.difficulty,
          matchOverlapPercentage: route.matchOverlapPercentage,
          additionalSkillsRequired: route.additionalSkillsRequired,
          estimatedTransitionMonths: route.estimatedTransitionMonths,
          keyBridgeSkillNames: route.keyBridgeSkillNames,
        },
      };
    })
    .filter((edge): edge is Edge => edge !== null);

  return { nodes, edges };
}

interface PathwayGraphInnerProps {
  fromCareerId: string;
  toCareerId: string;
  onCareerSelect?: (careerId: string) => void;
}

/**
 * Inner graph component that consumes React Flow hooks inside ReactFlowProvider.
 */
const PathwayGraphInner: React.FC<PathwayGraphInnerProps> = ({
  fromCareerId,
  toCareerId,
  onCareerSelect,
}) => {
  const [selectedNode, setSelectedNode] = React.useState<CareerPathNode | null>(
    null
  );
  const { fitView, zoomIn, zoomOut } = useReactFlow();

  const initialGraph = React.useMemo(
    () => buildGraphElements(fromCareerId, toCareerId),
    [fromCareerId, toCareerId]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState<CareerFlowNode>(
    initialGraph.nodes
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(
    initialGraph.edges
  );

  const handleNodeClick: NodeMouseHandler<CareerFlowNode> = (
    _event,
    rfNode
  ) => {
    const careerNode = rfNode.data.careerNode;
    setSelectedNode(careerNode);
    onCareerSelect?.(careerNode.careerId);
  };

  const handlePaneClick = () => {
    setSelectedNode(null);
  };

  const fit = () => {
    void fitView({ padding: 0.25, duration: 300 });
  };

  const reset = () => {
    setSelectedNode(null);
    setNodes(initialGraph.nodes);
    setEdges(initialGraph.edges);
    requestAnimationFrame(() => {
      void fitView({ padding: 0.25, duration: 300 });
    });
  };

  const handleZoomIn = () => {
    void zoomIn({ duration: 200 });
  };

  const handleZoomOut = () => {
    void zoomOut({ duration: 200 });
  };

  if (nodes.length === 0) {
    return null;
  }

  return (
    <div className="w-full rounded-lg border border-border bg-background overflow-hidden">
      {/* Graph Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-3 sm:p-4">
        <h3 className="text-sm font-medium text-primary-text">
          Career Transition Pathway
        </h3>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={fit}
            title="Fit to Screen"
          >
            Fit
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={reset}
            title="Reset View"
          >
            Reset
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={handleZoomIn}
            title="Zoom In"
            aria-label="Zoom In"
          >
            +
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={handleZoomOut}
            title="Zoom Out"
            aria-label="Zoom Out"
          >
            -
          </Button>
        </div>
      </div>

      {/* Interactive React Flow Canvas */}
      <div className="relative h-[420px] sm:h-[520px] w-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          onPaneClick={handlePaneClick}
          fitView
          fitViewOptions={{ padding: 0.25 }}
          minZoom={0.4}
          maxZoom={2}
          nodesConnectable={false}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={16}
            size={1}
            className="border-border"
          />
        </ReactFlow>

        {/* Details panel when node is selected */}
        {selectedNode && (
          <div
            className="absolute bottom-3 left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-80 bg-card border border-border rounded-lg p-4 text-left text-sm shadow-lg z-20"
            role="region"
            aria-label="Selected career node details"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium text-primary-text truncate">
                  {selectedNode.title}
                </p>
                <p className="text-xs text-text-secondary line-clamp-2 mt-1">
                  {selectedNode.domain}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNode(null)}
                className="rounded p-1 text-text-secondary hover:bg-muted hover:text-primary-text"
                aria-label="Close details"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-text-secondary">
              <span>
                {selectedNode.isCurrent
                  ? "Starting Role"
                  : selectedNode.isTarget
                    ? "Target Role"
                    : "Intermediate Step"}
              </span>
              <span>{selectedNode.readinessScore}% readiness</span>
            </div>
            {selectedNode.readinessScore < 100 && (
              <Progress
                value={selectedNode.readinessScore}
                className="h-1.5 mt-2"
              />
            )}
          </div>
        )}

        {/* Controls overlay hint when nothing selected */}
        {!selectedNode && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-10 rounded-full border border-border bg-card/90 px-3 py-1 text-xs text-text-secondary shadow-xs whitespace-nowrap">
            Select a career node to view details
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * PathwayGraph wrapper providing ReactFlowProvider context to PathwayGraphInner.
 */
export const PathwayGraph: React.FC<PathwayGraphProps> = ({
  fromCareerId,
  toCareerId,
  onCareerSelect,
}) => {
  if (!fromCareerId || !toCareerId || fromCareerId === toCareerId) {
    return null;
  }

  return (
    <ReactFlowProvider>
      <PathwayGraphInner
        key={`${fromCareerId}-${toCareerId}`}
        fromCareerId={fromCareerId}
        toCareerId={toCareerId}
        onCareerSelect={onCareerSelect}
      />
    </ReactFlowProvider>
  );
};

export default PathwayGraph;
