"use client";

import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: "What is SkillBridge AI?",
    answer:
      "SkillBridge AI is an intelligent skill-to-career discovery and transition platform. It helps you understand your existing skills, explore career opportunities, identify skill gaps, and plan your next career move with a personalized learning roadmap.",
  },
  {
    question: "How does SkillBridge AI help with career discovery?",
    answer:
      "SkillBridge AI analyzes your skills and experience to suggest career paths that align with your abilities. You can explore different roles, see how your skills match, and understand what you need to develop to qualify for target positions.",
  },
  {
    question: "Can I explore careers outside my current field?",
    answer:
      "Yes. The transferable skills analysis helps you understand how abilities from your current role can apply to different industries and career paths you may not have considered.",
  },
  {
    question: "What are transferable skills?",
    answer:
      "Transferable skills are abilities you&apos;ve developed in one context that are valuable in another — such as communication, problem-solving, project management, or technical skills that apply across multiple roles.",
  },
  {
    question: "What is skill-gap analysis?",
    answer:
      "Skill-gap analysis compares your current skills against the skills required for a target career. It shows which skills you already have, which need improvement, and which you need to develop from scratch.",
  },
  {
    question: "How does the Career Pathway Graph work?",
    answer:
      "The Career Pathway Graph visualizes relationships between different careers. It shows how one role can lead to another, helping you understand possible transition routes and plan your career progression.",
  },
  {
    question: "Can I plan a career transition?",
    answer:
      "Yes. The Career Transition Simulator lets you compare different transition paths, see skill requirements, and estimate the learning effort needed to move toward a new role.",
  },
  {
    question: "Does SkillBridge AI provide personalized learning roadmaps?",
    answer:
      "Yes. The learning roadmap organizes your skill development into structured milestones with clear steps, helping you progress toward your target career one step at a time.",
  },
];

function FAQItem({ question, answer }: FAQItem) {
  const [isOpen, setIsOpen] = React.useState(false);
  const id = `faq-${question.replace(/\s+/g, "-").toLowerCase()}`;

  return (
    <div className="border border-border rounded-xl bg-card">
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls={`${id}-answer`}
        className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-blue-soft/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <span className="text-base font-medium text-text-primary">
          {question}
        </span>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 text-text-muted transition-transform duration-200" />
        ) : (
          <ChevronDown className="h-4 w-4 text-text-muted transition-transform duration-200" />
        )}
      </button>
      <div
        id={`${id}-answer`}
        hidden={!isOpen}
        className="border-t border-border px-6 pb-4"
      >
        <p className="text-sm text-text-secondary leading-relaxed">
          {answer}
        </p>
      </div>
    </div>
  );
}

export function FAQSection() {
  return (
    <section id="faq" className="py-20 sm:py-28 lg:py-36 bg-blue-soft">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2
            {...FADE_IN_UP}
            className="text-[2rem] font-semibold leading-[1.3] tracking-tight text-text-primary sm:text-[2.5rem]"
          >
            Frequently Asked Questions
          </motion.h2>
          <motion.p
            {...FADE_IN_UP}
            className="mt-6 text-base text-text-secondary leading-relaxed max-w-xl mx-auto"
          >
            Answers to common questions about SkillBridge AI and how it can help
            your career journey.
          </motion.p>
        </div>

        <div className="max-w-3xl mx-auto space-y-3">
          {FAQ_ITEMS.map((item, index) => (
            <motion.div
              key={item.question}
              {...FADE_IN_UP}
              custom={index * 0.08}
            >
              <FAQItem question={item.question} answer={item.answer} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

FAQSection.displayName = "FAQSection";
