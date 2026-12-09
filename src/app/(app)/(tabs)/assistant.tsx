import { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import {
  HelperText,
  Icon,
  IconButton,
  Surface,
  Text,
  TextInput,
  TouchableRipple,
  useTheme,
} from 'react-native-paper';

import { ScreenState } from '@/components/ScreenState';
import { AssistantError, askAssistant, type AssistantSource, type AssistantTurn } from '@/features/assistant/api';
import { useSync } from '@/features/sync/SyncContext';
import { radius, screenPadding, spacing } from '@/theme';

interface Message extends AssistantTurn {
  id: number;
  sources?: AssistantSource[];
  failed?: boolean;
}

const SUGGESTIONS = [
  '¿Qué necesita un Nómada para ser Pionero de la Montaña?',
  '¿Cuál es el papel del dirigente en el nivel de Aplicación?',
  '¿Qué es la Hoja de Travesía?',
];

export default function AssistantScreen() {
  const theme = useTheme();
  const { status } = useSync();
  const offline = status === 'offline';
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const nextId = useRef(1);
  const list = useRef<FlatList<Message>>(null);

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy || offline) return;
    const history: AssistantTurn[] = messages
      .filter((m) => !m.failed)
      .map(({ role, content }) => ({ role, content }));
    setMessages((m) => [...m, { id: nextId.current++, role: 'user', content: question }]);
    setDraft('');
    setBusy(true);
    try {
      const reply = await askAssistant(question, history);
      setMessages((m) => [
        ...m,
        { id: nextId.current++, role: 'assistant', content: reply.answer, sources: reply.sources },
      ]);
    } catch (error) {
      const message = error instanceof AssistantError ? error.message : 'Ocurrió un error inesperado.';
      // Keep the question out of the history sent next time, and give it back to edit.
      setMessages((m) => [
        ...m.slice(0, -1),
        { ...m[m.length - 1], failed: true },
        { id: nextId.current++, role: 'assistant', content: message, failed: true },
      ]);
      setDraft(question);
    } finally {
      setBusy(false);
    }
  }

  const header = (
    <View style={styles.intro}>
      <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
        Pregunta sobre el programa: rumbos, competencias, fases, insignias y el papel del dirigente. Las
        respuestas salen de la Guía del Dirigente, la Cartografía Nómada y el Proyecto Educativo, con la página
        de cada fuente.
      </Text>
      <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
        No escribas nombres ni datos personales de los jóvenes. Esta conversación no se guarda.
      </Text>
      {messages.length === 0 && !offline ? (
        <View style={styles.suggestions}>
          {SUGGESTIONS.map((s) => (
            <TouchableRipple
              key={s}
              onPress={() => send(s)}
              accessibilityRole="button"
              borderless
              style={[styles.suggestion, { borderColor: theme.colors.outlineVariant, backgroundColor: theme.colors.surface }]}
            >
              <View style={styles.sourceRow}>
                <Icon source="chat-question-outline" size={18} color={theme.colors.primary} />
                <Text variant="bodyMedium" style={styles.sourceText}>
                  {s}
                </Text>
              </View>
            </TouchableRipple>
          ))}
        </View>
      ) : null}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(m) => String(m.id)}
        ListHeaderComponent={header}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => {
          const mine = item.role === 'user';
          return (
            <View style={[styles.bubbleRow, mine && styles.mine]}>
              <Surface
                elevation={mine ? 0 : 1}
                style={[
                  styles.bubble,
                  {
                    backgroundColor: mine
                      ? theme.colors.primaryContainer
                      : item.failed
                        ? theme.colors.errorContainer
                        : theme.colors.surface,
                  },
                ]}
              >
                <Text
                  variant="bodyMedium"
                  selectable
                  style={{
                    color: mine
                      ? theme.colors.onPrimaryContainer
                      : item.failed
                        ? theme.colors.onErrorContainer
                        : theme.colors.onSurface,
                  }}
                >
                  {item.content}
                </Text>
                {item.sources && item.sources.length > 0 ? (
                  <View style={styles.sources}>
                    {item.sources.map((s) => {
                      const key = `${item.id}-${s.n}`;
                      return (
                        <View key={key} style={styles.source}>
                          {/* Not a Chip: long titles must wrap inside the bubble. */}
                          <TouchableRipple
                            onPress={() => setExpanded(expanded === key ? null : key)}
                            accessibilityRole="button"
                            accessibilityHint="Muestra el fragmento citado"
                            accessibilityState={{ expanded: expanded === key }}
                            borderless
                            style={[styles.sourceButton, { backgroundColor: theme.colors.secondaryContainer }]}
                          >
                            <View style={styles.sourceRow}>
                              <Icon
                                source="book-open-page-variant-outline"
                                size={18}
                                color={theme.colors.onSecondaryContainer}
                              />
                              <Text
                                variant="labelLarge"
                                style={[styles.sourceText, { color: theme.colors.onSecondaryContainer }]}
                              >
                                {`[${s.n}] ${s.title}, p. ${s.page}`}
                              </Text>
                              <Icon
                                source={expanded === key ? 'chevron-up' : 'chevron-down'}
                                size={18}
                                color={theme.colors.onSecondaryContainer}
                              />
                            </View>
                          </TouchableRipple>
                          {expanded === key ? (
                            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                              {`“${s.excerpt}…”`}
                            </Text>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                ) : null}
              </Surface>
            </View>
          );
        }}
        ListFooterComponent={
          busy ? (
            <Text variant="bodySmall" style={[styles.thinking, { color: theme.colors.onSurfaceVariant }]}>
              Buscando en los documentos…
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          offline ? (
            <ScreenState
              kind="offline"
              title="Sin conexión"
              message="El asistente necesita internet. El resto de la app sigue funcionando sin conexión."
            />
          ) : undefined
        }
      />
      <Surface style={styles.composer} elevation={2}>
        <TextInput
          mode="outlined"
          placeholder={offline ? 'Sin conexión' : 'Escribe tu pregunta'}
          value={draft}
          onChangeText={setDraft}
          multiline
          maxLength={1000}
          disabled={offline}
          style={styles.input}
          dense
        />
        <IconButton
          icon="send"
          mode="contained"
          size={24}
          disabled={busy || offline || draft.trim() === ''}
          onPress={() => send(draft)}
          accessibilityLabel="Enviar pregunta"
        />
      </Surface>
      {draft.length > 900 ? (
        <HelperText type="info" style={styles.counter}>{`${draft.length}/1000`}</HelperText>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: screenPadding, gap: spacing.md, flexGrow: 1 },
  intro: { gap: spacing.sm, marginBottom: spacing.sm },
  suggestions: { gap: spacing.sm, marginTop: spacing.sm },
  suggestion: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth },
  bubbleRow: { flexDirection: 'row' },
  mine: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '88%', padding: spacing.md, borderRadius: radius.lg, gap: spacing.sm },
  sources: { gap: spacing.xs },
  source: { gap: spacing.xs },
  sourceButton: { borderRadius: radius.sm },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md - spacing.xs,
    paddingVertical: spacing.sm,
  },
  sourceText: { flex: 1 },
  thinking: { paddingVertical: spacing.sm },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  input: { flex: 1, maxHeight: 140 },
  counter: { textAlign: 'right' },
});
