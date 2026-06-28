import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme';
import { ChoiceGroup } from '../../src/components/ui/ChoiceChip';
import { useOnboardingStore } from '../../src/stores/onboardingStore';
import { AnalyticsService } from '../../src/services/AnalyticsService';
import type { OnboardingAnswers } from '../../src/types';

type QuestionKey = keyof OnboardingAnswers;

interface Question {
  key: QuestionKey;
  label: string;
  hint: string;
  optional?: boolean;
  options: Array<{ label: string; subtitle?: string; value: string | number }>;
}

const QUESTIONS: Question[] = [
  {
    key: 'goal',
    label: 'What brings you here?',
    hint: "We'll shape your plan around this.",
    options: [
      { label: 'Lose weight', value: 'lose', subtitle: 'Burn fat, feel lighter' },
      { label: 'Tone up', value: 'tone', subtitle: 'Look and feel stronger' },
      { label: 'Build muscle', value: 'build', subtitle: 'Get genuinely stronger' },
      { label: 'Just move more', value: 'move', subtitle: 'Feel better every day' },
    ],
  },
  {
    key: 'experience',
    label: 'How active have you been lately?',
    hint: 'No judgement — this helps us pitch things right.',
    options: [
      { label: 'Starting fresh', value: 'beginner', subtitle: 'Never really worked out' },
      { label: 'Getting back into it', value: 'returning', subtitle: 'Used to be more active' },
      { label: 'Pretty active', value: 'intermediate', subtitle: 'Work out regularly' },
    ],
  },
  {
    key: 'days_per_week',
    label: 'How many days a week can you commit?',
    hint: 'Pick what feels achievable, not aspirational.',
    options: [
      { label: '2 days', value: 2, subtitle: 'Gentle start' },
      { label: '3 days', value: 3, subtitle: 'The sweet spot' },
      { label: '4 days', value: 4, subtitle: 'Ready to push' },
    ],
  },
  {
    key: 'equipment',
    label: 'What do you have to work with?',
    hint: 'No equipment? No problem — we have a plan.',
    options: [
      { label: 'Just my body', value: 'none', subtitle: 'No equipment needed' },
      { label: 'A few things at home', value: 'home', subtitle: 'Dumbbells, bands, maybe a mat' },
      { label: 'Full gym access', value: 'gym', subtitle: 'Barbells, cables, machines' },
    ],
  },
  {
    key: 'session_minutes',
    label: 'How long can you work out?',
    hint: 'Short sessions count. Really.',
    options: [
      { label: '10 minutes', value: 10, subtitle: 'Quick and effective' },
      { label: '20 minutes', value: 20, subtitle: 'The standard' },
      { label: '30 minutes', value: 30, subtitle: 'Full session' },
    ],
  },
  {
    key: 'why',
    label: "What's your reason?",
    hint: "Optional. We'll use this to encourage you when it counts.",
    optional: true,
    options: [
      { label: 'More energy', value: 'more-energy', subtitle: 'Feel alive every day' },
      { label: 'Feel confident', value: 'feel-confident', subtitle: 'Like what I see' },
      { label: 'Be healthier', value: 'be-healthier', subtitle: 'Long-term health' },
      { label: 'Build a habit', value: 'build-habit', subtitle: 'Make it stick this time' },
    ],
  },
];

export default function QuestionsScreen() {
  const router = useRouter();
  const { colors, spacing, typography } = useTheme();
  const { answers, currentStep, setAnswer, setStep } = useOnboardingStore();
  const [localStep, setLocalStep] = useState(currentStep);

  const question = QUESTIONS[localStep];
  const isLast = localStep === QUESTIONS.length - 1;
  const currentValue = answers[question.key];

  const handleSelect = (value: string | number) => {
    setAnswer(question.key as keyof OnboardingAnswers, value as never);
    AnalyticsService.track('onboarding_step_completed', {
      step: localStep,
      question: question.key,
    });

    // Auto-advance after a brief moment
    setTimeout(() => {
      if (isLast) {
        router.replace('/onboarding/plan-reveal');
      } else {
        const next = localStep + 1;
        setLocalStep(next);
        setStep(next);
      }
    }, 200);
  };

  const handleBack = () => {
    if (localStep === 0) {
      router.back();
    } else {
      const prev = localStep - 1;
      setLocalStep(prev);
      setStep(prev);
    }
  };

  const handleSkip = () => {
    AnalyticsService.track('onboarding_step_completed', {
      step: localStep,
      question: question.key,
      skipped: true,
    });
    router.replace('/onboarding/plan-reveal');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Header with back + progress */}
      <View style={[styles.header, { paddingHorizontal: spacing[6], paddingTop: spacing[4] }]}>
        <TouchableOpacity
          onPress={handleBack}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Text style={[typography.styles.body, { color: colors.ember }]}>←</Text>
        </TouchableOpacity>

        {/* Progress dots */}
        <View style={styles.dots}>
          {QUESTIONS.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i <= localStep ? colors.ember : colors.divider,
                  width: i === localStep ? 20 : 8,
                  borderRadius: 4,
                },
              ]}
            />
          ))}
        </View>

        {question.optional ? (
          <TouchableOpacity
            onPress={handleSkip}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityLabel="Skip this question"
            accessibilityRole="button"
          >
            <Text style={[typography.styles.bodySmall, { color: colors.textMuted }]}>Skip</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing[6], paddingTop: spacing[8] }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={[
            typography.styles.heading2,
            { color: colors.textPrimary, marginBottom: spacing[2] },
          ]}
        >
          {question.label}
        </Text>
        <Text
          style={[
            typography.styles.body,
            { color: colors.textSecondary, marginBottom: spacing[7] },
          ]}
        >
          {question.hint}
        </Text>

        <ChoiceGroup
          options={question.options}
          selected={currentValue}
          onSelect={handleSelect}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  dots: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  dot: {
    height: 8,
  },
});
