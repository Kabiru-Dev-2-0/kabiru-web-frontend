"use client";

import { PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts";

import type { ResultRadarChartProps } from "@/types/practiceStudyCaseResult";

export default function ResultRadarChart({ criteria }: ResultRadarChartProps) {
  const chartData = criteria.map((item) => ({
    subject: item.chartLabel,
    score: item.score,
  }));

  return (
    <div className="mx-auto h-[280px] w-full max-w-[300px] lg:h-[260px] lg:max-w-[280px]" role="img" aria-label="Grafik radar enam indikator penilaian">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart
          data={chartData}
          outerRadius="67%"
          margin={{
            top: 15,
            right: 25,
            bottom: 15,
            left: 25,
          }}
        >
          <PolarGrid gridType="polygon" stroke="#3674B5" strokeOpacity={0.45} />

          <PolarAngleAxis
            dataKey="subject"
            tick={{
              fill: "#3F3F46",
              fontSize: 10,
              fontWeight: 600,
            }}
            tickLine={false}
          />

          <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} tickCount={6} />

          <Radar
            name="Nilai"
            dataKey="score"
            stroke="#3674B5"
            strokeWidth={2}
            fill="#3674B5"
            fillOpacity={0.25}
            dot={{
              r: 3,
              fill: "#3674B5",
              stroke: "#FFFFFF",
              strokeWidth: 1,
            }}
            isAnimationActive={true}
            animationDuration={800}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
