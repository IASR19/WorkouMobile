import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View
} from 'react-native';
import { colors } from '../theme/colors';

type AuthMode = 'login' | 'register-role' | 'register-form';
type Role = 'recruiter' | 'candidate';

interface AuthScreenProps {
  onAuth: (token: string, user: any) => void;
  apiBaseUrl: string;
}

export function AuthScreen({ onAuth, apiBaseUrl }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [role, setRole] = useState<Role>('candidate');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('recruiter@workou.dev');
  const [password, setPassword] = useState('workoudev2026');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${apiBaseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? 'Login falhou');
      onAuth(data.accessToken, data.user);
    } catch (e: any) {
      setError(e.message ?? 'Erro ao conectar');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${apiBaseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? 'Registro falhou');
      onAuth(data.accessToken, data.user);
    } catch (e: any) {
      setError(e.message ?? 'Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Logo */}
        <View style={styles.logoArea}>
          <View style={styles.logoBadgeOuter}>
            <View style={styles.logoBadgeInner}>
              <Ionicons name="people" size={36} color="#fff" />
            </View>
          </View>
          <View style={styles.logoTextRow}>
            <Text style={styles.logoWork}>Work</Text>
            <Text style={styles.logoOu}>ou</Text>
          </View>
          <View style={styles.taglineRow}>
            <Text style={styles.taglinePart}>Deu match. </Text>
            <Text style={[styles.taglinePart, { color: colors.primary, fontWeight: '700' }]}>Deu certo. </Text>
            <Text style={styles.taglinePart}>Workou.</Text>
          </View>
        </View>

        {mode === 'login' && (
          <View style={styles.card}>
            <Text style={styles.title}>Entrar</Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <TextInput
              style={styles.input}
              placeholder="E-mail"
              placeholderTextColor={colors.muted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Senha"
              placeholderTextColor={colors.muted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={handleLogin} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Entrar</Text>}
            </Pressable>
            <Pressable onPress={() => { setMode('register-role'); setEmail(''); setPassword(''); }}>
              <Text style={styles.link}>Não tem conta? <Text style={styles.linkHighlight}>Criar conta</Text></Text>
            </Pressable>
          </View>
        )}

        {mode === 'register-role' && (
          <View style={styles.card}>
            <Text style={styles.title}>Criar conta</Text>
            <Text style={styles.subtitle}>Quem é você?</Text>

            <Pressable style={[styles.roleCard, role === 'recruiter' && styles.roleCardActive]} onPress={() => setRole('recruiter')}>
              <Ionicons name="briefcase-outline" size={28} color={role === 'recruiter' ? colors.primary : colors.muted} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.roleTitle, role === 'recruiter' && { color: colors.primary }]}>Sou Recrutador</Text>
                <Text style={styles.roleSubtitle}>Publico vagas e busco talentos</Text>
              </View>
            </Pressable>

            <Pressable style={[styles.roleCard, role === 'candidate' && styles.roleCardActiveSecondary]} onPress={() => setRole('candidate')}>
              <Ionicons name="person-outline" size={28} color={role === 'candidate' ? colors.secondary : colors.muted} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.roleTitle, role === 'candidate' && { color: colors.secondary }]}>Sou Candidato</Text>
                <Text style={styles.roleSubtitle}>Busco oportunidades de trabalho</Text>
              </View>
            </Pressable>

            <Pressable style={[styles.btn, styles.btnPrimary, { marginTop: 8 }]} onPress={() => setMode('register-form')}>
              <Text style={styles.btnText}>Continuar</Text>
            </Pressable>

            <Pressable onPress={() => setMode('login')}>
              <Text style={styles.link}>Já tenho conta. <Text style={styles.linkHighlight}>Entrar</Text></Text>
            </Pressable>
          </View>
        )}

        {mode === 'register-form' && (
          <View style={styles.card}>
            <Text style={styles.title}>{role === 'recruiter' ? 'Conta de Recrutador' : 'Conta de Candidato'}</Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <TextInput
              style={styles.input}
              placeholder="Nome completo"
              placeholderTextColor={colors.muted}
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={styles.input}
              placeholder="E-mail"
              placeholderTextColor={colors.muted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Senha (mín. 6 caracteres)"
              placeholderTextColor={colors.muted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <Pressable style={[styles.btn, role === 'recruiter' ? styles.btnPrimary : styles.btnSecondary]} onPress={handleRegister} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Criar conta</Text>}
            </Pressable>
            <Pressable onPress={() => setMode('register-role')}>
              <Text style={styles.link}>Voltar</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logoArea: { alignItems: 'center', marginBottom: 36, gap: 10 },
  logoBadgeOuter: { width: 88, height: 88, borderRadius: 44, backgroundColor: 'rgba(124,77,255,0.25)', alignItems: 'center', justifyContent: 'center', shadowColor: '#7c4dff', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.7, shadowRadius: 20, elevation: 12 },
  logoBadgeInner: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.secondary },
  logoTextRow: { flexDirection: 'row', alignItems: 'baseline' },
  logoWork: { color: colors.text, fontSize: 40, fontWeight: '900', letterSpacing: -1 },
  logoOu: { color: colors.secondary, fontSize: 40, fontWeight: '900', letterSpacing: -1 },
  taglineRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  taglinePart: { color: colors.muted, fontSize: 14, fontStyle: 'italic' },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: 24, gap: 16, borderWidth: 1, borderColor: colors.border },
  title: { color: colors.text, fontSize: 22, fontWeight: '900', textAlign: 'center' },
  subtitle: { color: colors.muted, textAlign: 'center', fontSize: 14, marginTop: -8 },
  error: { color: colors.danger, textAlign: 'center', fontSize: 13, backgroundColor: 'rgba(255,93,115,0.1)', padding: 10, borderRadius: 8 },
  input: { backgroundColor: colors.surfaceSoft, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 14, color: colors.text, fontSize: 16, borderWidth: 1, borderColor: colors.border },
  btn: { borderRadius: 10, paddingVertical: 16, alignItems: 'center' },
  btnPrimary: { backgroundColor: colors.primary },
  btnSecondary: { backgroundColor: colors.secondary },
  btnText: { color: colors.text, fontWeight: '800', fontSize: 16 },
  link: { color: colors.muted, textAlign: 'center', fontSize: 14 },
  linkHighlight: { color: colors.secondary, fontWeight: '700' },
  roleCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 12, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.surfaceSoft },
  roleCardActive: { borderColor: colors.primary, backgroundColor: 'rgba(124,77,255,0.08)' },
  roleCardActiveSecondary: { borderColor: colors.secondary, backgroundColor: 'rgba(0,211,176,0.08)' },
  roleTitle: { color: colors.text, fontWeight: '800', fontSize: 16 },
  roleSubtitle: { color: colors.muted, fontSize: 13, marginTop: 2 }
});
