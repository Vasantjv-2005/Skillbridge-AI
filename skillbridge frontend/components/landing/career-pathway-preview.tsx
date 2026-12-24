"use client";

import * as React from "react";
import { ReactFlow, Controls, Background, BackgroundVariant, type ReactFlowInstance } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ArrowRight, Info } from "lucide-react";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";

const CAREER_NODES = [
  {
    id: "1",
    position: { x: 250, y: 50 },
    data: { label: "Software Developer" },
  },
  {
    id: "2",
    position: { x: 0, y: 200 },
    data: { label: "Frontend Engineer" },
  },
  {
    id: "3",
    position: { x: 500, y: 200 },
    data: { label: "Backend Developer" },
  },
  {
    id: "4",
    position: { x: -200, y: 400 },
    data: { label: "UI/UX Designer" },
  },
  {
    id: "5",
    position: { x: 250, y: 400 },
    data: { label: "Full Stack Engineer" },
  },
  {
    id: "6",
    position: { x: 700, y: 400 },
    data: { label: "DevOps Engineer" },
  },
  {
    id: "7",
    position: { x: 250, y: 600 },
    data: { label: "Engineering Manager" },
  },
  {
    id: "8",
    position: { x: 700, y: 600 },
    data: { label: "Cloud Architect" },
  },
];

const CAREER_EDGES = [
  { id: "e1-2", source: "1", target: "2", label: "learn" },
  { id: "e1-3", source: "1", target: "3", label: "learn" },
  { id: "e2-5", source: "2", target: "5", label: "expand" },
  { id: "e3-5", source: "3", target: "5", label: "expand" },
  { id: "e3-6", source: "3", target: "6", label: "specialize" },
  { id: "e5-7", source: "5", target: "7", label: "lead" },
  { id: "e6-8", source: "6", target: "8", label: "specialize" },
];

export function CareerPathwayPreview() {
  const handleInit = React.useCallback((instance: unknown) => {
    (instance as ReactFlowInstance).fitView({ duration: 0.8, padding: 0.25 });
  }, []);

  return (
    <section
      id="career-pathways-preview"
      className="py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <motion.h2
            {...FADE_IN_UP}
            className="text-[2rem] font-semibold leading-[1.3] tracking-tight text-text-primary sm:text-[2.5rem]"
          >
            See How One Career Can Lead to Another.
          </motion.h2>
          <motion.p
            {...FADE_IN_UP}
            className="mt-6 text-base text-text-secondary leading-relaxed max-w-xl mx-auto"
          >
            Explore career connections and discover different routes toward your
            professional goals. Visualize the relationships between roles and
            plan your transition path.
          </motion.p>
        </div>

        <div className="rounded-2xl border border-border bg-card shadow-[var(--shadow-xs)] overflow-hidden">
          <div className="w-full h-[400px] sm:h-[480px] lg:h-[560px] max-h-[60vh]">
            <ReactFlow
              nodes={CAREER_NODES}
              edges={CAREER_EDGES}
              panOnScroll={true}
              minZoom={0.5}
              maxZoom={2}
              onInit={handleInit}
            >
              <Controls position="top-right" />
              <Background variant={BackgroundVariant.Dots} gap={4} size={1} />
            </ReactFlow>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-blue-soft flex items-center justify-center text-primary">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-sm text-text-secondary">
              Illustrative career path data — sample visualization
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <Info className="h-3 w-3" aria-hidden="true" />
            <span>Not live labour-market data</span>
          </div>
        </div>
      </div>
    </section>
  );
}

CareerPathwayPreview.displayName = "CareerPathwayPreview";
