import { ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

interface CardStackProps<T> {
  items: T[];
  activeIndex: number;
  renderCard: (item: T, isActive: boolean) => ReactNode;
  height?: number;
}

export function CardStack<T>({ items, activeIndex, renderCard, height = 380 }: CardStackProps<T>) {
  const visible = items.slice(activeIndex, activeIndex + 3);

  if (visible.length === 0) return null;

  const depthStyles = [
    { zIndex: 3, transform: [{ scale: 1 }, { translateY: 0 }], opacity: 1 },
    { zIndex: 2, transform: [{ scale: 0.95 as number }, { translateY: 16 }], opacity: 0.65 },
    { zIndex: 1, transform: [{ scale: 0.90 as number }, { translateY: 32 }], opacity: 0.35 }
  ];

  return (
    <View style={[styles.container, { height }]}>
      {[...visible].reverse().map((item, reversedIdx) => {
        const originalIdx = visible.length - 1 - reversedIdx;
        const style = depthStyles[originalIdx] ?? depthStyles[2];
        return (
          <Animated.View
            key={activeIndex + originalIdx}
            style={[StyleSheet.absoluteFill, { borderRadius: 12, overflow: 'hidden', ...style }]}
          >
            {renderCard(item, originalIdx === 0)}
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%'
  }
});
