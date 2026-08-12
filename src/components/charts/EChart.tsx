"use client";

import { useEffect, useRef } from "react";
import type { EChartsOption } from "echarts";

interface EChartProps {
  option: EChartsOption;
  className?: string;
  ariaLabel: string;
}

export function EChart({ option, className, ariaLabel }: EChartProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let chart: import("./echarts-runtime").EChartsType | undefined;
    let active = true;

    import("./echarts-runtime").then((echarts) => {
      if (!active || !ref.current) return;
      chart = echarts.init(ref.current, undefined, { renderer: "canvas" });
      chart.setOption(option);
    });

    const resize = () => chart?.resize();
    window.addEventListener("resize", resize);

    return () => {
      active = false;
      window.removeEventListener("resize", resize);
      chart?.dispose();
    };
  }, [option]);

  return <div ref={ref} className={className} role="img" aria-label={ariaLabel} />;
}
