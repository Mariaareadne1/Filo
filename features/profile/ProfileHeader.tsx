import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Knot } from '../../design/Thread';
import { Icon, PressableScale, Text } from '../../design/primitives';
import { makeStyles, useTheme } from '../../design/theme';
import { GUTTER, KNOT, SPACE } from '../../design/tokens';

export interface CountItem {
  label: string;
  onPress?: () => void;
}

interface ProfileHeaderProps {
  displayName: string;
  username: string;
  avatarUrl?: string | null;
  isPrivate: boolean;
  isOwn: boolean;
  counts: CountItem[];
  /** Joined during the spring 2026 beta: a quiet founding-member caption. */
  sinceBeta?: boolean;
}

const RING = 3;
const COUNT_HIT_SLOP = SPACE.md;

/** Knot, name, handle and one quiet caption line of counts (docs/design-language.md §8). */
export function ProfileHeader({ displayName, username, avatarUrl, isPrivate, isOwn, counts, sinceBeta }: ProfileHeaderProps) {
  const s = useStyles();
  const { colors } = useTheme();
  const ring = isOwn ? colors.thread : colors.threadFriend;
  return (
    <View style={s.header}>
      {avatarUrl ? (
        <Image source={{ uri: avatarUrl }} style={[s.photo, { borderColor: ring }]} contentFit="cover" accessibilityIgnoresInvertColors />
      ) : (
        <Knot name={displayName || username} mine={isOwn} size={KNOT.profile} />
      )}
      <View style={s.text}>
        <Text variant="title" numberOfLines={2} accessibilityRole="header">{displayName}</Text>
        <View style={s.handleRow}>
          <Text variant="callout" tone="secondary">@{username}</Text>
          {isPrivate ? <Icon name="lock.fill" fallback="🔒" size={12} color={colors.inkTertiary} /> : null}
          {sinceBeta ? <Text variant="caption" tone="tertiary" accessibilityLabel="Here since the spring 2026 beta">· since the beta</Text> : null}
        </View>
        <View style={s.counts}>
          {counts.map((c, i) => (
            <Fragment key={c.label}>
              {i > 0 ? <Text variant="caption" tone="tertiary"> · </Text> : null}
              {c.onPress ? (
                <PressableScale onPress={c.onPress} hitSlop={COUNT_HIT_SLOP} accessibilityLabel={c.label}>
                  <Text variant="caption" tone="secondary">{c.label}</Text>
                </PressableScale>
              ) : (
                <Text variant="caption" tone="secondary">{c.label}</Text>
              )}
            </Fragment>
          ))}
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', gap: SPACE.lg, paddingHorizontal: GUTTER, marginTop: SPACE.md },
    photo: { width: KNOT.profile, height: KNOT.profile, borderRadius: KNOT.profile / 2, borderWidth: RING },
    text: { flex: 1, gap: SPACE.xxs },
    handleRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs },
    counts: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: SPACE.xs },
  }),
);
