import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme';
import { Button } from '../../src/components/ui/Button';
import { useOnboardingStore } from '../../src/stores/onboardingStore';
import { ProfileRepository } from '../../src/data/repositories/ProfileRepository';
import { AssignmentRepository } from '../../src/data/repositories/AssignmentRepository';
import { ProgressionEngine } from '../../src/engine/ProgressionEngine';
import { PlanSelector } from '../../src/engine/PlanSelector';
import { Store } from '../../src/data/mmkv/store';
import { AnalyticsService } from '../../src/services/AnalyticsService';
import type { Plan } from '../../src/types';

type Phase = 'thinking' | 'reveal';

export default function PlanRevealScreen() {
  const router = useRouter();
  const { colors, spacing, typography, radius } = useTheme();
  const { answers, reset } = useOnboardingStore();

  const [phase, setPhase] = useState<Phase>('thinking');
  const [plan, setPlan] = useState<Plan | null>(null);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    // Brief "thinking" moment — feels considered, not instant
    const timer = setTimeout(() => {
      // Persist profile + assignment
      const filledAnswers = {
        goal: answers.goal ?? 'move',
        experience: answers.experience ?? 'beginner',
        days_per_week: answers.days_per_week ?? 3,
        equipment: answers.equipment ?? 'none',
        session_minutes: answers.session_minutes ?? 20,
        why: answers.why,
      } as const;

      ProfileRepository.save(filledAnswers);

      const planId = PlanSelector.select(answers);
      const foundPlan = ProgressionEngine.getPlan(planId);

      if (!foundPlan) {
        // Fallback to default — should not happen
        const defaultPlan = ProgressionEngine.getPlan(PlanSelector.defaultPlanId);
        setPlan(defaultPlan ?? null);
        const assignment = AssignmentRepository.create(PlanSelector.defaultPlanId, 1);
        Store.setActiveAssignmentId(assignment.id);
      } else {
        setPlan(foundPlan);
        const assignment = AssignmentRepository.create(planId, foundPlan.version);
        Store.setActiveAssignmentId(assignment.id);
      }

      AnalyticsService.track('onboarding_finished');
      AnalyticsService.track('plan_assigned', { plan_id: planId });

      setPhase('reveal');

      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 7, useNativeDriver: true }),
      ]).start();
    }, 1200);

    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStart = () => {
    Store.setOnboardingComplete(true);
    reset();
    router.replace('/(tabs)');
  };

  if (phase === 'thinking') {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.ember} />
          <Text
            style={[typography.styles.body, { color: colors.textSecondary, marginTop: spacing[5] }]}
          >
            Building your plan…
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!plan) return null;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.content, { padding: spacing[6] }]}>
        <Animated.View
          style={{
            flex: 1,
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
            justifyContent: 'center',
          }}
        >
          <Text
            style={[
              typography.styles.label,
              { color: colors.ember, marginBottom: spacing[2], textTransform: 'uppercase', letterSpacing: 1 },
            ]}
          >
            Your plan
          </Text>

          <Text
            style={[
              typography.styles.heading1,
              { color: colors.textPrimary, marginBottom: spacing[3] },
            ]}
          >
            {plan.name}
          </Text>

          <Text
            style={[
              typography.styles.body,
              { color: colors.textSecondary, marginBottom: spacing[8] },
            ]}
          >
            {plan.description}
          </Text>

          {/* Plan details */}
          <View
            style={[
              styles.detailsCard,
              {
                backgroundColor: colors.surfaceElevated,
                borderRadius: radius.xl,
                padding: spacing[6],
                marginBottom: spacing[8],
              },
            ]}
          >
            <DetailRow
              icon="📅"
              label={`${plan.days_per_week} days / week`}
              colors={colors}
              typography={typography}
            />
            <DetailRow
              icon="⏱"
              label={`~${plan.session_minutes} min per session`}
              colors={colors}
              typography={typography}
            />
            <DetailRow
              icon="💪"
              label={`${plan.sessions.length} different sessions`}
              colors={colors}
              typography={typography}
            />
            <DetailRow
              icon="🏠"
              label="No equipment needed"
              colors={colors}
              typography={typography}
              isLast
            />
          </View>

          <Text
            style={[
              typography.styles.bodySmall,
              { color: colors.textMuted, textAlign: 'center', marginBottom: spacing[6] },
            ]}
          >
            {"We'll adapt this as you go. You can always change it later."}
          </Text>
        </Animated.View>

        {/* CTAs */}
        <Animated.View style={{ opacity: fadeAnim, paddingBottom: spacing[4] }}>
          <Button label="Start today's workout" onPress={handleStart} style={{ marginBottom: spacing[3] }} />
          <Button
            label="Set my schedule first"
            onPress={handleStart}
            variant="ghost"
          />
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

function DetailRow({
  icon,
  label,
  colors,
  typography,
  isLast = false,
}: {
  icon: string;
  label: string;
  colors: ReturnType<typeof useTheme>['colors'];
  typography: ReturnType<typeof useTheme>['typography'];
  isLast?: boolean;
}) {
  return (
    <View
      style={[
        styles.detailRow,
        { borderBottomWidth: isLast ? 0 : 1, borderColor: colors.divider, paddingVertical: 12 },
      ]}
    >
      <Text style={{ fontSize: 20, marginRight: 12 }} accessibilityHidden>{icon}</Text>
      <Text style={[typography.styles.bodyMedium, { color: colors.textPrimary }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  detailsCard: {},
  detailRow: { flexDirection: 'row', alignItems: 'center' },
});
