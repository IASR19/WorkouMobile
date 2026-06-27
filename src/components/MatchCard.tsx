import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';

type MatchCardProps = {
  title: string;
  subtitle: string;
  score: number;
  tags: string[];
  details: string[];
};

export function MatchCard({ title, subtitle, score, tags, details }: MatchCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.score}>
        <Text style={styles.scoreText}>{score}% match</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      <View style={styles.tags}>
        {tags.map((tag) => (
          <Text key={tag} style={styles.tag}>{tag}</Text>
        ))}
      </View>
      <View style={styles.details}>
        {details.map((detail) => (
          <Text key={detail} style={styles.detail}>{detail}</Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 360,
    borderRadius: 8,
    padding: 22,
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.secondary
  },
  score: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(16,217,155,0.18)'
  },
  scoreText: {
    color: colors.secondary,
    fontWeight: '900'
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
    marginTop: 22
  },
  subtitle: {
    color: colors.secondary,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 6
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 20
  },
  tag: {
    color: colors.text,
    backgroundColor: colors.surfaceSoft,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    overflow: 'hidden'
  },
  details: {
    gap: 8,
    marginTop: 24
  },
  detail: {
    color: colors.muted,
    fontWeight: '700'
  }
});

