import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface FeatureItem {
  title: string;
  description: string;
  icon: ReactNode;
}

export function FeaturesSection({
  features,
  className,
}: {
  features: readonly FeatureItem[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative z-10 mx-auto grid max-w-7xl grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
        className,
      )}
    >
      {features.map((feature, index) => (
        <Feature
          key={feature.title}
          {...feature}
          index={index}
          total={features.length}
        />
      ))}
    </div>
  );
}

const Feature = ({
  title,
  description,
  icon,
  index,
  total,
}: FeatureItem & {
  index: number;
  total: number;
}) => {
  const isFirstRowLg = index < 4;
  const isFirstColLg = index % 4 === 0;
  const isFirstColMd = index % 2 === 0;
  const isLastMdRow = index >= total - 2;
  const isLastItem = index === total - 1;

  return (
    <div
      className={cn(
        "group/feature relative flex flex-col border-border py-8 sm:py-10",
        !isLastItem && "border-b md:border-b-0",
        "md:border-r",
        isFirstColMd && "md:border-l",
        !isLastMdRow && "md:border-b",
        "lg:border-r",
        isFirstColLg && "lg:border-l",
        isFirstRowLg ? "lg:border-b" : "lg:border-b-0",
      )}
    >
      {isFirstRowLg ? (
        <div className="pointer-events-none absolute inset-0 h-full w-full bg-gradient-to-t from-muted to-transparent opacity-0 transition duration-200 group-hover/feature:opacity-100" />
      ) : (
        <div className="pointer-events-none absolute inset-0 h-full w-full bg-gradient-to-b from-muted to-transparent opacity-0 transition duration-200 group-hover/feature:opacity-100" />
      )}
      <div className="relative z-10 mb-4 px-6 text-muted-foreground sm:px-10 [&_svg]:size-6">
        {icon}
      </div>
      <div className="relative z-10 mb-2 px-6 text-lg font-bold sm:px-10">
        <div className="absolute inset-y-0 left-0 h-6 w-1 origin-center rounded-tr-full rounded-br-full bg-border transition-all duration-200 group-hover/feature:h-8 group-hover/feature:bg-foreground" />
        <span className="inline-block font-heading text-foreground transition duration-200 group-hover/feature:translate-x-2">
          {title}
        </span>
      </div>
      <p className="relative z-10 max-w-xs px-6 text-sm leading-relaxed text-muted-foreground sm:px-10">
        {description}
      </p>
    </div>
  );
};
