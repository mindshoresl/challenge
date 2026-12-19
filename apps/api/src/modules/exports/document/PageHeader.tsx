import { Circle, Path, Svg, Text, View } from '@react-pdf/renderer';
import { COLORS, styles } from './theme.js';

/**
 * The mark of the web and the name, at the top right of every page. `fixed` repeats it when a
 * sheet continues on another page.
 */
export function PageHeader({ onDark = false }: { onDark?: boolean }) {
  return (
    <View fixed style={styles.header}>
      <Svg viewBox="0 0 32 32" style={styles.mark}>
        {/* The tilted ring is a path: the arcs carry the angle, with no transform. */}
        <Path
          d="M 27.78 10.51 A 13 5.5 -25 1 1 4.22 21.49 A 13 5.5 -25 1 1 27.78 10.51"
          fill="none"
          stroke={onDark ? COLORS.accent : COLORS.accentOnWhite}
          strokeWidth={2}
        />
        <Circle cx={16} cy={16} r={6.5} fill={onDark ? COLORS.ink : COLORS.canvas} />
        <Circle cx={27} cy={9} r={2.5} fill={COLORS.nebula} />
      </Svg>
      <Text style={onDark ? [styles.brand, styles.brandOnDark] : styles.brand}>Órbita</Text>
    </View>
  );
}
