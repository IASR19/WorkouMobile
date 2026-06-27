import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

interface DeuMatchScreenProps {
  visible: boolean;
  onClose: () => void;
  onGoToChat: () => void;
  candidateName?: string;
  jobTitle?: string;
}

export function DeuMatchScreen({ visible, onClose, onGoToChat, candidateName, jobTitle }: DeuMatchScreenProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.container}>
          {/* Overlapping circles */}
          <View style={styles.circleRow}>
            <View style={[styles.circle, styles.circleLeft]}>
              <Ionicons name="person" size={40} color="#fff" />
            </View>
            <View style={styles.checkBadge}>
              <Ionicons name="checkmark" size={22} color={colors.success} />
            </View>
            <View style={[styles.circle, styles.circleRight]}>
              <Ionicons name="business" size={40} color="#fff" />
            </View>
          </View>

          <Text style={styles.title}>Deu Match!</Text>
          <Text style={styles.subtitle}>O interesse é mútuo. A conversa começa agora.</Text>

          {(candidateName || jobTitle) && (
            <Text style={styles.names}>
              {candidateName && <Text style={{ color: colors.secondary }}>{candidateName}</Text>}
              {candidateName && jobTitle && ' × '}
              {jobTitle && <Text style={{ color: colors.primary }}>{jobTitle}</Text>}
            </Text>
          )}

          {/* Chat badge */}
          <View style={styles.chatBadge}>
            <Ionicons name="lock-open-outline" size={20} color={colors.secondary} />
            <View>
              <Text style={styles.chatBadgeTitle}>Chat Liberado!</Text>
              <Text style={styles.chatBadgeSub}>O canal está aberto. Converse agora mesmo!</Text>
            </View>
          </View>

          <Pressable style={styles.btnPrimary} onPress={onGoToChat}>
            <Ionicons name="chatbubbles-outline" size={20} color="#fff" />
            <Text style={styles.btnText}>Ver Conversa</Text>
          </Pressable>

          <Pressable style={styles.btnSecondary} onPress={onClose}>
            <Text style={styles.btnSecondaryText}>Continuar triagem</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(6,19,39,0.95)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  container: { width: '100%', maxWidth: 380, backgroundColor: colors.surface, borderRadius: 20, padding: 28, alignItems: 'center', gap: 16, borderWidth: 1, borderColor: 'rgba(0,211,176,0.3)' },
  circleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, position: 'relative', height: 80, width: 160, justifyContent: 'center' },
  circle: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', position: 'absolute' },
  circleLeft: { backgroundColor: colors.primary, left: 0, shadowColor: colors.primary, shadowOpacity: 0.6, shadowRadius: 16, elevation: 8 },
  circleRight: { backgroundColor: colors.secondary, right: 0, shadowColor: colors.secondary, shadowOpacity: 0.6, shadowRadius: 16, elevation: 8 },
  checkBadge: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', zIndex: 2, borderWidth: 2, borderColor: colors.success },
  title: { color: colors.text, fontSize: 32, fontWeight: '900', textAlign: 'center' },
  subtitle: { color: colors.muted, textAlign: 'center', fontSize: 14, marginTop: -8 },
  names: { fontSize: 15, textAlign: 'center' },
  chatBadge: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(0,211,176,0.08)', borderWidth: 1, borderColor: 'rgba(0,211,176,0.3)', borderRadius: 12, padding: 14, width: '100%' },
  chatBadgeTitle: { color: colors.text, fontWeight: '800', fontSize: 15 },
  chatBadgeSub: { color: colors.muted, fontSize: 12 },
  btnPrimary: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 28, width: '100%', justifyContent: 'center' },
  btnText: { color: colors.text, fontWeight: '800', fontSize: 16 },
  btnSecondary: { paddingVertical: 10 },
  btnSecondaryText: { color: colors.muted, fontWeight: '700', textAlign: 'center' }
});
