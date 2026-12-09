import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/AuthContext';
import { brand, logos, radius, spacing } from '@/theme';

export default function SignInScreen() {
  const theme = useTheme();
  const { signIn, authError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = email.trim().length > 0 && password.length > 0 && !submitting;

  async function handleSignIn() {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await signIn(email, password);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={[styles.root, { backgroundColor: brand.blue }]}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <View style={styles.hero}>
              <Image
                source={logos.nomadasEmblem}
                style={styles.emblem}
                contentFit="contain"
                tintColor="#FFFFFF"
                accessibilityLabel="Nómadas Scout"
              />
              <Text variant="displaySmall" style={styles.title}>
                Rumbo
              </Text>
              <Text variant="titleMedium" style={styles.subtitle}>
                Progresión de la Comunidad de Nómadas Scout
              </Text>
            </View>

            <Surface style={styles.card} elevation={2}>
              <TextInput
                label="Correo"
                mode="outlined"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                textContentType="username"
                returnKeyType="next"
                left={<TextInput.Icon icon="email-outline" />}
              />
              <TextInput
                label="Contraseña"
                mode="outlined"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoComplete="password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={handleSignIn}
                left={<TextInput.Icon icon="lock-outline" />}
                right={
                  <TextInput.Icon
                    icon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    onPress={() => setShowPassword((v) => !v)}
                    accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  />
                }
              />
              <HelperText type="error" visible={authError !== null}>
                {authError}
              </HelperText>
              <Button
                mode="contained"
                onPress={handleSignIn}
                loading={submitting}
                disabled={!canSubmit}
                contentStyle={styles.submit}
              >
                Ingresar
              </Button>
              <Text variant="bodySmall" style={[styles.help, { color: theme.colors.onSurfaceVariant }]}>
                Las cuentas las crea el equipo de la Región para los dirigentes de comunidad.
              </Text>
            </Surface>

            <View style={styles.footer}>
              <Image
                source={logos.scoutsColombia}
                style={styles.scouts}
                contentFit="contain"
                tintColor="#FFFFFF"
                accessibilityLabel="Asociación Scouts de Colombia"
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.lg },
  hero: { alignItems: 'center', gap: spacing.xs },
  emblem: { width: 96, height: 82, marginBottom: spacing.sm },
  title: { color: '#FFFFFF' },
  subtitle: { color: '#DCE1FF', textAlign: 'center' },
  card: { borderRadius: radius.xl, padding: spacing.lg, gap: spacing.sm },
  submit: { minHeight: 48 },
  help: { textAlign: 'center', marginTop: spacing.xs },
  footer: { alignItems: 'center', marginTop: spacing.md },
  scouts: { width: 160, height: 66, opacity: 0.9 },
});
