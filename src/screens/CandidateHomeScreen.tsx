import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { CardStack } from '../components/CardStack';
import { SwipeActions } from '../components/SwipeActions';
import { DeuMatchScreen } from './DeuMatchScreen';
import { api, getCurrentUser } from '../services/api';
import { colors } from '../theme/colors';

function JobCard({ match, isActive }: { match: any; isActive: boolean }) {
  const job = match.job;
  const score = match.score;

  return (
    <View style={[styles.card, isActive && styles.cardActive]}>
      <View style={styles.scoreRow}>
        {score >= 90 && (
          <View style={styles.featuredBadge}>
            <Text style={styles.featuredText}>Destaque</Text>
          </View>
        )}
        <View style={[styles.scoreBadge, { backgroundColor: score >= 90 ? 'rgba(16,217,155,0.18)' : 'rgba(124,77,255,0.18)' }]}>
          <Ionicons name="star" size={12} color={score >= 90 ? colors.success : colors.primary} />
          <Text style={[styles.scoreText, { color: score >= 90 ? colors.success : colors.primary }]}>{score}% match</Text>
        </View>
      </View>

      <View style={styles.companyRow}>
        <View style={styles.companyLogo}>
          <Text style={styles.companyInitial}>{job?.company?.name?.[0] ?? 'E'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.jobTitle}>{job?.title}</Text>
          <Text style={styles.companyName}>{job?.company?.name ?? 'Empresa'}</Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        {job?.workModel && (
          <View style={styles.metaChip}>
            <Text style={styles.metaText}>{job.workModel}</Text>
          </View>
        )}
        {job?.seniority && (
          <View style={styles.metaChip}>
            <Text style={styles.metaText}>{job.seniority}</Text>
          </View>
        )}
        {job?.salaryMin && (
          <View style={styles.metaChip}>
            <Text style={styles.metaText}>R$ {job.salaryMin.toLocaleString('pt-BR')} – {job.salaryMax?.toLocaleString('pt-BR')}</Text>
          </View>
        )}
      </View>

      {job?.requiredSkills?.length > 0 && (
        <View style={styles.tagsRow}>
          {job.requiredSkills.slice(0, 4).map((s: string) => (
            <View key={s} style={styles.tag}>
              <Text style={styles.tagText}>{s}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

export function CandidateHomeScreen() {
  const [queue, setQueue] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastAction, setLastAction] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [matchModal, setMatchModal] = useState<{ jobTitle: string; company: string } | null>(null);

  const user = getCurrentUser();

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const data = await api.getCandidateQueue();
      setQueue(data);
      setCurrentIndex(0);
    } catch (err) {
      console.error('Candidate queue error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSwipe = async (decision: 'approved' | 'skipped') => {
    if (currentIndex >= queue.length) return;
    const match = queue[currentIndex];
    try {
      const res = await api.swipeJob(match.id, decision);
      setLastAction({ matchId: match.id, index: currentIndex });
      setCurrentIndex(p => p + 1);
      if (res.isMutual) {
        setMatchModal({ jobTitle: match.job?.title ?? 'Vaga', company: match.job?.company?.name ?? 'Empresa' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUndo = async () => {
    if (!lastAction) return;
    try {
      await api.undoSwipe(lastAction.matchId, 'candidate');
      setCurrentIndex(lastAction.index);
      setLastAction(null);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.secondary} />
      </View>
    );
  }

  const currentMatch = currentIndex < queue.length ? queue[currentIndex] : null;

  return (
    <View style={styles.screen}>
      <Text style={styles.greeting}>Olá, {user?.name?.split(' ')[0] ?? 'Candidato'}!</Text>
      <Text style={styles.subtitle}>Vagas recomendadas para você</Text>

      {currentMatch ? (
        <>
          <CardStack
            items={queue.slice(currentIndex)}
            activeIndex={0}
            height={380}
            renderCard={(match, isActive) => <JobCard match={match} isActive={isActive} />}
          />
          <SwipeActions
            onSkip={() => handleSwipe('skipped')}
            onApprove={() => handleSwipe('approved')}
            onUndo={handleUndo}
            undoDisabled={!lastAction}
          />
          <Text style={styles.remaining}>{queue.length - currentIndex} vagas restantes</Text>
        </>
      ) : (
        <View style={styles.emptyCard}>
          <Ionicons name="checkmark-circle" size={48} color={colors.secondary} />
          <Text style={styles.emptyText}>Tudo limpo!</Text>
          <Text style={styles.emptySubtext}>Você respondeu a todas as vagas disponíveis.</Text>
          {lastAction && (
            <Pressable style={styles.undoBtn} onPress={handleUndo}>
              <Text style={styles.undoBtnText}>Desfazer última ação</Text>
            </Pressable>
          )}
        </View>
      )}

      <DeuMatchScreen
        visible={!!matchModal}
        onClose={() => setMatchModal(null)}
        onGoToChat={() => setMatchModal(null)}
        candidateName={user?.name}
        jobTitle={matchModal ? `${matchModal.jobTitle} na ${matchModal.company}` : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, gap: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  greeting: { color: colors.text, fontSize: 24, fontWeight: '900' },
  subtitle: { color: colors.muted, fontSize: 14, marginTop: -8 },
  remaining: { color: colors.muted, fontSize: 12, textAlign: 'center' },
  card: { flex: 1, backgroundColor: colors.surface, borderRadius: 12, padding: 20, gap: 16, borderWidth: 1, borderColor: colors.border },
  cardActive: { borderColor: colors.secondary, borderWidth: 2 },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  featuredBadge: { backgroundColor: 'rgba(255,193,7,0.15)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  featuredText: { color: '#ffc107', fontWeight: '800', fontSize: 12 },
  scoreBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  scoreText: { fontWeight: '900', fontSize: 13 },
  companyRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  companyLogo: { width: 48, height: 48, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  companyInitial: { color: colors.text, fontSize: 22, fontWeight: '900' },
  jobTitle: { color: colors.text, fontSize: 20, fontWeight: '900', lineHeight: 24 },
  companyName: { color: colors.secondary, fontWeight: '700', fontSize: 14, marginTop: 2 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  metaChip: { borderRadius: 8, backgroundColor: colors.surfaceSoft, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: colors.border },
  metaText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { backgroundColor: 'rgba(124,77,255,0.12)', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5 },
  tagText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  emptyCard: { flex: 1, maxHeight: 380, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  emptyText: { color: colors.text, fontSize: 22, fontWeight: '900' },
  emptySubtext: { color: colors.muted, textAlign: 'center', fontSize: 14 },
  undoBtn: { marginTop: 8, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8, backgroundColor: colors.surfaceSoft },
  undoBtnText: { color: colors.secondary, fontWeight: '700' }
});
