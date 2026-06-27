import { useState, useEffect, useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, TextInput, View, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';

import { api } from '../services/api';
import { colors } from '../theme/colors';

export function ChatScreen() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConv, setActiveConv] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [typedMessage, setTypedMessage] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const scrollViewRef = useRef<ScrollView>(null);

  const fetchConversations = async () => {
    try {
      const convList = await api.getConversations();
      setConversations(convList);
      
      // Auto-select the first conversation if none selected
      if (convList.length > 0 && !activeConv) {
        setActiveConv(convList[0]);
      }
    } catch (err) {
      console.error('Fetch conversations error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (convId: string) => {
    try {
      const msgList = await api.getMessages(convId);
      setMessages(msgList);
    } catch (err) {
      console.error('Fetch messages error:', err);
    }
  };

  useEffect(() => {
    // Determine candidate profile profile
    api.getCandidateProfile().then((profile) => {
      if (profile) setCurrentUser(profile.user);
    });
    fetchConversations();

    const interval = setInterval(fetchConversations, 5000);
    return () => clearInterval(interval);
  }, []);

  // Poll messages for active conversation
  useEffect(() => {
    if (!activeConv) return;
    fetchMessages(activeConv.id);

    const interval = setInterval(() => {
      fetchMessages(activeConv.id);
    }, 3000);

    return () => clearInterval(interval);
  }, [activeConv]);

  const handleSendMessage = async () => {
    if (!typedMessage.trim() || !activeConv) return;
    const body = typedMessage;
    setTypedMessage('');

    try {
      const newMsg = await api.sendMessage(activeConv.id, body);
      setMessages((prev) => [...prev, newMsg]);
      // Scroll to end
      scrollViewRef.current?.scrollToEnd({ animated: true });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <View style={[styles.screen, styles.center]}>
        <ActivityIndicator size="large" color={colors.secondary} />
      </View>
    );
  }

  if (conversations.length === 0) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Ionicons name="chatbubbles-outline" size={64} color={colors.muted} />
        <Text style={styles.emptyText}>Nenhum match ainda</Text>
        <Text style={styles.emptySubtext}>Dê like em vagas e aguarde o interesse da empresa!</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.screen}>
        <Text style={styles.title}>Deu Match!</Text>
        <Text style={styles.subtitle}>Conversando com {activeConv?.match?.job?.company?.name || 'Recrutador'}</Text>
        
        <ScrollView 
          ref={scrollViewRef}
          style={styles.thread}
          contentContainerStyle={styles.threadContent}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((msg) => {
            const isMine = msg.sender?.id === currentUser?.id;
            return (
              <Message 
                key={msg.id} 
                text={msg.body} 
                mine={isMine} 
                time={new Date(msg.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
              />
            );
          })}
        </ScrollView>
        
        <View style={styles.composer}>
          <TextInput 
            placeholder="Digite uma mensagem" 
            placeholderTextColor={colors.muted} 
            value={typedMessage}
            onChangeText={setTypedMessage}
            style={styles.input} 
          />
          <Pressable style={styles.send} onPress={handleSendMessage}>
            <Ionicons name="send" color={colors.text} size={20} />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function Message({ text, mine = false, time }: { text: string; mine?: boolean; time: string }) {
  return (
    <View style={[styles.message, mine && styles.messageMine]}>
      <Text style={styles.messageText}>{text}</Text>
      <Text style={styles.messageTime}>{time}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    gap: 12
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900'
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14
  },
  thread: {
    flex: 1
  },
  threadContent: {
    gap: 12,
    paddingVertical: 10
  },
  message: {
    alignSelf: 'flex-start',
    maxWidth: '82%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: colors.surface
  },
  messageMine: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary
  },
  messageText: {
    color: colors.text,
    fontWeight: '700'
  },
  messageTime: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 10,
    textAlign: 'right',
    marginTop: 4
  },
  composer: {
    flexDirection: 'row',
    gap: 10,
    paddingBottom: 12,
    alignItems: 'center'
  },
  input: {
    flex: 1,
    minHeight: 48,
    borderRadius: 8,
    paddingHorizontal: 14,
    color: colors.text,
    backgroundColor: colors.surface
  },
  send: {
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary
  },
  emptyText: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800'
  },
  emptySubtext: {
    color: colors.muted,
    textAlign: 'center',
    paddingHorizontal: 20
  }
});

