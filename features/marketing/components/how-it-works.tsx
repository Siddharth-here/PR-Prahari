"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  IconBolt,
  IconBrandGithub,
  IconBrain,
  IconVector,
} from "@tabler/icons-react";

import { AnimatedBeam } from "@/components/magicui/animated-beam";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    title: "GitHub Webhook",
    icon: IconBrandGithub,
  },
  {
    title: "Inngest Worker",
    icon: IconBolt,
  },
  {
    title: "Pinecone Vector Sync",
    icon: IconVector,
  },
  {
    title: "AI PR Review",
    icon: IconBrain,
  },
] as const;

export function HowItWorks() {
  const containerRef = useRef<HTMLDivElement>(null);
  const githubRef = useRef<HTMLDivElement>(null);
  const inngestRef = useRef<HTMLDivElement>(null);
  const pineconeRef = useRef<HTMLDivElement>(null);
  const reviewRef = useRef<HTMLDivElement>(null);
  const nodeRefs = [githubRef, inngestRef, pineconeRef, reviewRef];
  const beamPairs = [
    [githubRef, inngestRef],
    [inngestRef, pineconeRef],
    [pineconeRef, reviewRef],
  ] as const;
  const [isHorizontal, setIsHorizontal] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const update = () => setIsHorizontal(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const beamOffset = isHorizontal
    ? { startXOffset: 30, endXOffset: -30, startYOffset: 0, endYOffset: 0 }
    : { startXOffset: 0, endXOffset: 0, startYOffset: 30, endYOffset: -30 };

  return (
    <section
      id="how-it-works"
      className="scroll-mt-28 border-b border-border/60 bg-background"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
          <Badge variant="secondary" className="mb-4">
            Review pipeline
          </Badge>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            From webhook to review comment
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            A pull request event is queued, matched against indexed repository
            context, and posted back to GitHub as an AI review.
          </p>
        </div>

        <div
          ref={containerRef}
          className="relative mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-16 overflow-visible py-12 md:flex-row md:items-start md:justify-between md:gap-6 md:py-20"
        >
          {STEPS.map((item, index) => (
            <PipelineNode
              key={item.title}
              nodeRef={nodeRefs[index]}
              title={item.title}
              titleSide={index % 2 === 0 ? "left" : "right"}
              icon={<item.icon className="size-6" aria-hidden="true" />}
            />
          ))}

          {beamPairs.map(([fromRef, toRef], index) => (
            <AnimatedBeam
              key={`${STEPS[index].title}-${STEPS[index + 1].title}`}
              containerRef={containerRef}
              fromRef={fromRef}
              toRef={toRef}
              wave
              amplitude={isHorizontal ? 26 : 22}
              duration={14}
              delay={index * 1.2}
              repeatDelay={1.2}
              ease="linear"
              pathWidth={2.5}
              pathOpacity={0.35}
              pathColor="var(--foreground)"
              gradientStartColor="var(--foreground)"
              gradientStopColor="var(--muted-foreground)"
              {...beamOffset}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function PipelineNode({
  nodeRef,
  title,
  titleSide,
  icon,
}: {
  nodeRef: RefObject<HTMLDivElement | null>;
  title: string;
  titleSide: "left" | "right";
  icon: ReactNode;
}) {
  return (
    <div className="relative z-10 flex w-full items-center justify-center md:max-w-44 md:flex-1 md:flex-col md:gap-3 md:text-center">
      <p
        className={cn(
          "absolute top-1/2 max-w-[38%] -translate-y-1/2 font-heading text-sm font-medium text-foreground md:static md:order-2 md:max-w-none md:translate-y-0",
          titleSide === "left"
            ? "right-[calc(50%+2.35rem)] text-right"
            : "left-[calc(50%+2.35rem)] text-left",
        )}
      >
        {title}
      </p>
      <div
        ref={nodeRef}
        className={cn(
          "flex size-14 items-center justify-center rounded-full md:order-1",
          "bg-background text-foreground ring-1 ring-border",
        )}
      >
        {icon}
      </div>
    </div>
  );
}
