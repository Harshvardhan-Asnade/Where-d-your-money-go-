import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

/**
 * MiniSparkline — renders a tiny 7-point SVG line chart suitable for use in
 * tight spaces (e.g. inside a header card).
 *
 * Props:
 *  data       — array of numbers (raw amounts, newest last)
 *  positive   — if true draws the line in green, otherwise red
 *  className  — override wrapper
 */
interface MiniSparklineProps {
    data: number[];
    positive?: boolean;
    className?: string;
    width?: number;
    height?: number;
}

export const MiniSparkline = ({ data, positive = true, className, width = 80, height = 32 }: MiniSparklineProps) => {
    if (!data || data.length < 2) return null;

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    const pad = 4;
    const w = width - pad * 2;
    const h = height - pad * 2;

    const points = data.map((v, i) => {
        const x = pad + (i / (data.length - 1)) * w;
        const y = pad + h - ((v - min) / range) * h;
        return `${x},${y}`;
    });

    const pathD = `M ${points.join(' L ')}`;
    const stroke = positive ? '#10B981' : '#EF4444';
    const fill = positive ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)';

    // Close the path for fill area
    const lastX = pad + w;
    const firstX = pad;
    const bottomY = pad + h;
    const fillD = `${pathD} L ${lastX},${bottomY} L ${firstX},${bottomY} Z`;

    return (
        <motion.div
            className={cn('flex items-center', className)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
        >
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
                {/* fill area */}
                <path d={fillD} fill={fill} />
                {/* line */}
                <motion.path
                    d={pathD}
                    stroke={stroke}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.8, ease: 'easeOut', delay: 0.4 }}
                />
                {/* dot at end */}
                <circle
                    cx={pad + w}
                    cy={parseFloat(points[points.length - 1].split(',')[1])}
                    r="3"
                    fill={stroke}
                />
            </svg>
        </motion.div>
    );
};
