import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { CardStack } from '../components/CardStack';
import { SwipeActions } from '../components/SwipeActions';
import { DeuMatchScreen } from './DeuMatchScreen';
import { api, getCurrentUser } from '../services/api';
import { colors } from '../theme/colors';

function CandidateCard({ match, isActive }: { match: any; isActive: boolean }) {
  const candidate = match.candidate;
  const score = match.score;

  return (
    <View style={[styles.card, isActive && styles.cardActive]}>
      <View style={styles.scoreRow}>
        <View style={[styles.scoreBadge, { backgroundColor: score >= 90 ? 'rgba(16,217,155,0.18)' : 'rgba(124,77,255,0.18)' }]}>
          <Ionicons name="star" size={12} color={score >= 90 ? colors.success : colors.primary} />
          <Text style={[styles.scoreText, { color: score >= 90 ? colors.success : colors.primary }]}>{score}% match</Text>
        </View>
      </View>

      <View style={styles.candidateRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{candidate?.user?.name?.[0] ?? 'C'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.candidateName}>{candidate?.user?.name ?? 'Candidato'}</Text>
          <Text style={styles.headline}>{candidate?.headline ?? ''}</Text>
        </View>
      </View>

      <View style={styles.tagsRow}>
        {candidate?.skills?.slice(0, 4).map((s: string) => (
          <View key={s} style={styles.tag}>
            <Text style={styles.tagText}>{s}</Text>
          </View>
        ))}
      </View>

      <View style={styles.detailsRow}>
        {candidate?.yearsExperience != null && (
          <Text style={styles.detail}>⏳ {candidate.yearsExperience} anos de exp.</Text>
        )}
        {candidate?.location && (
          <Text style={styles.detail}>📍 {candidate.location}</Text>
        )}
        {candidate?.desiredSalary && (
          <Text style={styles.detail}>💰 R$ {candidate.desiredSalary.toLocaleString('pt-BR')}</Text>
        )}
      </View>
    </View>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

export function RecruiterHomeScreen() {
  const [queue, setQueue] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastAction, setLastAction] = useState<any>(null);
  const [approvedCount, setApprovedCount] = useState(42);
  const [loading, setLoading] = useState(true);
  const [matchModal, setMatchModal] = useState<{ candidateName: string; jobTitle: string } | null>(null);

  const user = getCurrentUser();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const jobList = await api.getJobs();
      setJobs(jobList);
      if (jobList.length > 0) {
        const defaultJob = jobList[0];
        setSelectedJob(defaultJob);
        const data = await api.getRecruiterQueue(defaultJob.id);
        setQueue(data);
        setCurrentIndex(0);
      }
    } catch (err) {
      console.error('Recruiter load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSwipe = async (decision: 'approved' | 'skipped') => {
    if (currentIndex >= queue.length) return;
    const match = queue[currentIndex];
    try {
      const res = await api.swipeCandidate(match.id, decision);
      setLastAction({ matchId: match.id, index: currentIndex, decision });
      if (decision === 'approved') setApprovedCount(p => p + 1);
      setCurrentIndex(p => p + 1);
      if (res.isMutual) {
        setMatchModal({ candidateName: match.candidate?.user?.name ?? 'Candidato', jobTitle: selectedJob?.title ?? 'Vaga' });
      }
    } catch (err) { console.error(err); }
  };

  const handleUndo = async () => {
    if (!lastAction) return;
    try {
      await api.undoSwipe(lastAction.matchId, 'recruiter');
      if (lastAction.decision === 'approved') setApprovedCount(p => Math.max(0, p - 1));
      setCurrentIndex(lastAction.index);
      setLastAction(null);
    } catch (err) { console.error(err); }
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
      <Text style={styles.greeting}>Dashboard do Recrutador</Text>
      <Text style={styles.subtitle}>
        {user?.name?.split(' ')[0]} · {selectedJob?.title ?? 'Selecione uma vaga'}
      </Text>

      <View style={styles.metrics}>
        <Metric value={String(queue.length)} label="Na fila" />
        <Metric value={String(approvedCount)} label="Aprovados" />
        <Metric value={currentMatch ? `${currentMatch.score}%` : '–'} label="Match atual" />
      </View>

      {currentMatch ? (
        <>
          <CardStack
            items={queue.slice(currentIndex)}
            activeIndex={0}
            height={360}
            renderCard={(match, isActive) => <CandidateCard match={match} isActive={isActive} />}
          />
          <SwipeActions
            onSkip={() => handleSwipe('skipped')}
            onApprove={() => handleSwipe('approved')}
            onUndo={handleUndo}
            undoDisabled={!lastAction}
          />
          <Text style={styles.remaining}>{queue.length - currentIndex} candidatos restantes</Text>
        </>
      ) : (
        <View style={styles.emptyCard}>
          <Ionicons name="checkmark-circle" size={48} color={colors.secondary} />
          <Text style={styles.emptyText}>Triagem concluída!</Text>
          <Text style={styles.emptySubtext}>Não há mais candidatos para esta vaga.</Text>
          {lastAction && (
            <Pressable style={styles.undoBtn} onPress={handleUndo}>
              <Text style={styles.undoBtnText}>Desfazer última decisão</Text>
            </Pressable>
          )}
        </View>
      )}

      <DeuMatchScreen
        visible={!!matchModal}
        onClose={() => setMatchModal(null)}
        onGoToChat={() => setMatchModal(null)}
        candidateName={matchModal?.candidateName}
        jobTitle={matchModal?.jobTitle}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, gap: 14 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  greeting: { color: colors.text, fontSize: 22, fontWeight: '900' },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: -8 },
  remaining: { color: colors.muted, fontSize: 12, textAlign: 'center' },
  metrics: { flexDirection: 'row', gap: 8 },
  metric: { flex: 1, borderRadius: 10, padding: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  metricValue: { color: colors.text, fontWeight: '900', fontSize: 20 },
  metricLabel: { color: colors.muted, fontSize: 11 },
  card: { flex: 1, backgroundColor: colors.surface, borderRadius: 12, padding: 20, gap: 14, borderWidth: 1, borderColor: colors.border },
  cardActive: { borderColor: colors.secondary, borderWidth: 2 },
  scoreRow: { flexDirection: 'row', justifyContent: 'flex-end' },
  scoreBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  scoreText: { fontWeight: '900', fontSize: 13 },
  candidateRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(0,211,176,0.4)' },
  avatarText: { color: colors.text, fontSize: 22, fontWeight: '900' },
  candidateName: { color: colors.text, fontSize: 20, fontWeight: '900' },
  headline: { color: colors.secondary, fontWeight: '700', fontSize: 14, marginTop: 2 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { backgroundColor: 'rgba(0,211,176,0.1)', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5 },
  tagText: { color: colors.secondary, fontSize: 12, fontWeight: '700' },
  detailsRow: { gap: 6 },
  detail: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  emptyCard: { flex: 1, maxHeight: 360, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  emptyText: { color: colors.text, fontSize: 22, fontWeight: '900' },
  emptySubtext: { color: colors.muted, textAlign: 'center', fontSize: 14 },
  undoBtn: { marginTop: 8, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8, backgroundColor: colors.surfaceSoft },
  undoBtnText: { color: colors.secondary, fontWeight: '700' }
});
