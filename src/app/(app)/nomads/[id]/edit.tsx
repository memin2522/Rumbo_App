import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Surface, Text, useTheme } from 'react-native-paper';

import { NomadForm } from '@/components/NomadForm';
import { ScreenState } from '@/components/ScreenState';
import { nomadRepository, useNomad, type NomadInput } from '@/features/nomads';
import { getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { radius, screenPadding, spacing } from '@/theme';

export default function EditNomadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const nomad = useNomad(id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (nomad.data === undefined) return <ScreenState kind="loading" />;
  if (nomad.data === null) {
    return <ScreenState kind="empty" title="Este Nómada ya no existe" actionLabel="Volver a la lista" onAction={() => router.dismissTo('/')} />;
  }
  const n = nomad.data;
  const retired = n.status === 'retired';

  function toggleStatus() {
    if (retired) {
      void run(() => nomadRepository.reactivate(id));
      return;
    }
    Alert.alert(
      'Retirar Nómada',
      `${n.firstName} dejará de aparecer entre los activos. Su información se conserva y puede reactivarse.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Retirar', onPress: () => void run(() => nomadRepository.retire(id)) },
      ],
    );
  }

  function remove() {
    Alert.alert(
      'Eliminar definitivamente',
      `Se borrará toda la información de ${n.firstName} ${n.lastName}, incluida su progresión, en todos los dispositivos. No se puede deshacer.\n\nUsa esta opción cuando el Nómada o su acudiente pidan suprimir sus datos (Ley 1581 de 2012). Si solo dejó la comunidad, mejor retíralo.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () =>
            void run(async () => {
              await nomadRepository.remove(id);
              router.dismissTo('/');
            }),
        },
      ],
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <NomadForm
        initialValues={{ firstName: n.firstName, lastName: n.lastName }}
        submitLabel="Guardar cambios"
        onSubmit={(input: NomadInput) =>
          run(async () => {
            await nomadRepository.update(id, input);
            router.back();
          })
        }
      />
      <HelperText type="error" visible={error !== null}>
        {error}
      </HelperText>

      <Surface style={styles.section} elevation={1}>
        <Text variant="titleSmall">{retired ? 'Nómada retirado' : 'Estado'}</Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {retired
            ? `Retirado el ${formatDate(n.retiredAt ?? n.updatedAt)}. Puedes reactivarlo si vuelve a la comunidad.`
            : 'Retíralo cuando deje la comunidad. Su historial se conserva.'}
        </Text>
        <Button mode="outlined" onPress={toggleStatus} disabled={busy} style={styles.button}>
          {retired ? 'Reactivar' : 'Retirar'}
        </Button>
      </Surface>

      <Surface style={[styles.section, { borderColor: theme.colors.error, borderWidth: 1 }]} elevation={0}>
        <Text variant="titleSmall" style={{ color: theme.colors.error }}>
          Eliminar datos
        </Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          Borra al Nómada y toda su progresión de forma permanente.
        </Text>
        <View>
          <Button
            mode="contained"
            buttonColor={theme.colors.error}
            textColor={theme.colors.onError}
            onPress={remove}
            disabled={busy}
            style={styles.button}
          >
            Eliminar definitivamente
          </Button>
        </View>
      </Surface>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: screenPadding, gap: spacing.md, paddingBottom: spacing.xxl },
  section: { padding: spacing.md, borderRadius: radius.lg, gap: spacing.xs },
  button: { marginTop: spacing.sm, alignSelf: 'flex-start' },
});
