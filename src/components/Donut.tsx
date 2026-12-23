import { PieChart, Pie } from 'recharts'
import type { Stats } from '../stats'

export default function Donut({
  data,
  setIndex,
}: {
  data: Stats['chart']
  setIndex: (value?: number) => void
}) {
  return (
    <PieChart width={192} height={192} accessibilityLayer={false}>
      <Pie
        data={data}
        dataKey="value"
        nameKey="name"
        outerRadius={90}
        innerRadius={66}
        startAngle={90}
        endAngle={-270}
        paddingAngle={2}
        cornerRadius={3}
        stroke="none"
        isAnimationActive={false}
        onMouseEnter={(_, i) => setIndex(i)}
        onMouseLeave={() => setIndex(undefined)}
      />
    </PieChart>
  )
}
