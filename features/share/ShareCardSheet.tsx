import { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { CATEGORY_META, type Category } from '../../lib/categories';
import { toUserMessage } from '../../lib/errors';
import { Button, GlassChip } from '../../design/controls';
import { Text } from '../../design/primitives';
import { LooseThread } from '../../design/Thread';
import { makeStyles } from '../../design/theme';
import { GUTTER, RADIUS, SPACE } from '../../design/tokens';
import { BeadStringCard, CARD_EXPORT } from './BeadStringCard';
import { rankedCategories, selectTopFive } from './topFive';
import { useTopRanked } from './useTopRanked';

interface ShareCardSheetProps {
  visible: boolean;
  onClose: () => void;
  userId: string;
  name: string;
  /** Categories the profile shows, used as the first choice before data loads. */
  categories: Category[];
}

/**
 * Preview and share the bead-string card for one category. The card is
 * captured at Story size (1080×1920) and handed to the system share sheet.
 * Every failure ends in an Alert; nothing here can take the profile down.
 */
export function ShareCardSheet({ visible, onClose, userId, name, categories }: ShareCardSheetProps) {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const top = useTopRanked(userId);
  const available = useMemo(() => (top.data ? rankedCategories(top.data) : categories), [top.data, categories]);
  const [picked, setPicked] = useState<Category | null>(null);
  const category = picked && available.includes(picked) ? picked : available[0];
  const places = useMemo(() => (top.data && category ? selectTopFive(top.data, category) : []), [top.data, category]);
  const card = useRef<View>(null);
  const [busy, setBusy] = useState(false);

  const share = async () => {
    if (!card.current || places.length === 0) return;
    setBusy(true);
    try {
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert("Sharing isn't available", 'This device has no share sheet.');
        return;
      }
      const uri = await captureRef(card, { format: 'png', quality: 1, result: 'tmpfile', ...CARD_EXPORT });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: 'Share your top five' });
    } catch (e) {
      Alert.alert("Couldn't share the card", toUserMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <ScrollView style={s.root} contentContainerStyle={[s.content, { paddingBottom: insets.bottom + SPACE.xl }]}>
        <View style={s.head}>
          <Text variant="title" accessibilityRole="header">Share your top five</Text>
          <Text variant="callout" tone="secondary">A card sized for Stories.</Text>
        </View>

        {available.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
            {available.map((c) => (
              <GlassChip key={c} label={CATEGORY_META[c].short} selected={c === category} onPress={() => setPicked(c)} />
            ))}
          </ScrollView>
        ) : null}

        <View style={s.stage}>
          {top.isLoading ? <ActivityIndicator /> : top.isError ? (
            <LooseThread kind="tangle" title="Couldn't load this." action={<Button label="Try again" onPress={() => top.refetch()} />} />
          ) : category && places.length > 0 ? (
            <View style={s.frame}><BeadStringCard ref={card} places={places} category={category} name={name} /></View>
          ) : (
            <LooseThread title="Your thread's still loose." body="Rank a few places and your card appears here." />
          )}
        </View>

        <View style={s.actions}>
          <Button label="Share" symbol="square.and.arrow.up" fallback="↑" onPress={share} busy={busy}
            disabled={places.length === 0} accessibilityHint="Opens the share sheet with your card" />
          <Button kind="quiet" label="Done" onPress={onClose} />
        </View>
      </ScrollView>
    </Modal>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    content: { paddingTop: SPACE.xl, gap: SPACE.lg },
    head: { paddingHorizontal: GUTTER, gap: SPACE.xs },
    chips: { paddingHorizontal: GUTTER, gap: SPACE.sm },
    stage: { alignItems: 'center', justifyContent: 'center', minHeight: 200 },
    frame: { borderRadius: RADIUS.md, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: c.hairline },
    actions: { paddingHorizontal: GUTTER, gap: SPACE.sm },
  }),
);
