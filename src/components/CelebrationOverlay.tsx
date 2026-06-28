import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Animated,
  Pressable,
  AccessibilityInfo,
} from 'react-native';
import { useTheme } from '../theme';
import type { CelebrationConfig } from '../types';
import { Button } from './ui/Button';

interface CelebrationOverlayProps {
  visible: boolean;
  config: CelebrationConfig | null;
  onDismiss: () => void;
}

export function CelebrationOverlay({ visible, config, onDismiss }: CelebrationOverlayProps) {
  const { colors, spacing, typography } = useTheme();
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible && config) {
      // Entrance animation
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 60,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();

      // Glow pulse
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 800, useNativeDriver: false }),
          Animated.timing(glowAnim, { toValue: 0.4, duration: 800, useNativeDriver: false }),
        ])
      ).start();

      // Announce for accessibility
      AccessibilityInfo.announceForAccessibility(
        `${config.title} ${config.subtitle}. Streak: ${config.streakCount} days.`
      );
    } else {
      scaleAnim.setValue(0.8);
      opacityAnim.setValue(0);
      glowAnim.setValue(0);
    }
  }, [visible, config, scaleAnim, opacityAnim, glowAnim]);

  if (!visible || !config) return null;

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.7] });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onDismiss}
      accessibilityViewIsModal
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: 'rgba(26,22,18,0.92)' }]}
        onPress={onDismiss}
        accessibilityLabel="Dismiss celebration"
      >
        <Animated.View
          style={[styles.content, { opacity: opacityAnim, transform: [{ scale: scaleAnim }] }]}
          // Prevent backdrop press from propagating through card
          pointerEvents="box-none"
        >
          <Pressable onPress={() => {}} style={{ width: '100%' }}>
            {/* Glow ring */}
            <Animated.View
              style={[
                styles.glowRing,
                {
                  backgroundColor: colors.amber,
                  opacity: glowOpacity,
                },
              ]}
            />

            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.surface,
                  padding: spacing[8],
                },
              ]}
            >
              {/* Flame emoji — big, warm */}
              <Text style={styles.emoji} accessibilityHidden>
                {config.isMilestone ? '🌟' : '🔥'}
              </Text>

              <Text
                style={[
                  typography.styles.heading1,
                  { color: colors.textPrimary, textAlign: 'center', marginBottom: spacing[2] },
                ]}
              >
                {config.title}
              </Text>

              <Text
                style={[
                  typography.styles.body,
                  { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing[6] },
                ]}
              >
                {config.subtitle}
              </Text>

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: spacing[8] }}>
                <Text style={{ fontSize: 24 }} accessibilityHidden>🔥</Text>
                <Text
                  style={[typography.styles.heading2, { color: colors.amber }]}
                  accessibilityLabel={`${config.streakCount} day streak`}
                >
                  {config.streakCount}
                </Text>
                <Text style={[typography.styles.body, { color: colors.textSecondary }]}>
                  {config.streakCount === 1 ? 'day' : 'days'}
                </Text>
              </View>

              <Button label="Keep it going" onPress={onDismiss} />
            </View>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    width: '100%',
    alignItems: 'center',
    position: 'relative',
  },
  glowRing: {
    position: 'absolute',
    top: -20,
    left: -20,
    right: -20,
    bottom: -20,
    borderRadius: 36,
  },
  card: {
    width: '100%',
    borderRadius: 24,
    alignItems: 'center',
    zIndex: 1,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 16,
    textAlign: 'center',
  },
});
