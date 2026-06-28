import React, { useEffect } from 'react';
import { View, Text, SafeAreaView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme';
import { Button } from '../../src/components/ui/Button';
import { useOnboardingStore } from '../../src/stores/onboardingStore';
import { AnalyticsService } from '../../src/services/AnalyticsService';

export default function WelcomeScreen() {
  const router = useRouter();
  const { colors, spacing, typography } = useTheme();
  const { hydrate } = useOnboardingStore();

  useEffect(() => {
    hydrate(); // Resume partial answers if app was closed mid-flow
    AnalyticsService.track('onboarding_started');
  }, [hydrate]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.content, { padding: spacing[6] }]}>
        {/* Brand mark */}
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 72, marginBottom: spacing[6] }} accessibilityHidden>
            🔥
          </Text>
          <Text
            style={[
              typography.styles.display,
              { color: colors.ember, textAlign: 'center', marginBottom: spacing[4] },
            ]}
          >
            Nudge
          </Text>
          <Text
            style={[
              typography.styles.heading3,
              {
                color: colors.textPrimary,
                textAlign: 'center',
                marginBottom: spacing[4],
                fontWeight: '400',
              },
            ]}
          >
            {"We'll handle the plan."}{'\n'}{"You just show up."}
          </Text>
          <Text
            style={[
              typography.styles.body,
              { color: colors.textSecondary, textAlign: 'center', maxWidth: 280 },
            ]}
          >
            {"Answer a few quick questions and we'll assign the right plan for you. No account needed."}
          </Text>
        </View>

        {/* CTA */}
        <View style={{ paddingBottom: spacing[4] }}>
          <Button
            label="Get started"
            onPress={() => router.push('/onboarding/questions')}
            style={{ marginBottom: spacing[3] }}
          />
          <Text
            style={[
              typography.styles.caption,
              { color: colors.textMuted, textAlign: 'center' },
            ]}
          >
            Takes under a minute · No account required
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { flex: 1 },
});
