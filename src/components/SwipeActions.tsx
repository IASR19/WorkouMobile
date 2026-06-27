import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';

type SwipeActionsProps = {
  onSkip: () => void;
  onUndo: () => void;
  onApprove: () => void;
  undoDisabled?: boolean;
};

export function SwipeActions({ onSkip, onUndo, onApprove, undoDisabled = false }: SwipeActionsProps) {
  return (
    <View style={styles.row}>
      <Pressable style={[styles.button, styles.skip]} onPress={onSkip}>
        <Ionicons name="close" size={28} color={colors.text} />
        <Text style={styles.label}>Pular</Text>
      </Pressable>
      <Pressable 
        style={[styles.button, styles.undo, undoDisabled && styles.disabled]} 
        onPress={onUndo}
        disabled={undoDisabled}
      >
        <Ionicons name="refresh" size={28} color={undoDisabled ? colors.muted : colors.text} />
        <Text style={[styles.label, undoDisabled && styles.disabledLabel]}>Desfazer</Text>
      </Pressable>
      <Pressable style={[styles.button, styles.approve]} onPress={onApprove}>
        <Ionicons name="checkmark" size={28} color={colors.text} />
        <Text style={styles.label}>Interesse</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 14,
    justifyContent: 'space-between'
  },
  button: {
    flex: 1,
    minHeight: 72,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4
  },
  skip: {
    backgroundColor: colors.danger
  },
  undo: {
    backgroundColor: colors.primary
  },
  disabled: {
    backgroundColor: colors.surface,
    opacity: 0.4
  },
  approve: {
    backgroundColor: colors.success
  },
  label: {
    color: colors.text,
    fontWeight: '800'
  },
  disabledLabel: {
    color: colors.muted
  }
});

