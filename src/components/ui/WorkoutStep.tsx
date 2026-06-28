import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import type { ActiveBlock, RPE } from '../../types';
import { Button } from './Button';
import { ChoiceGroup } from './ChoiceChip';

interface WorkoutStepProps {
  block: ActiveBlock;
  setIndex: number;
  totalSets: number;
  onSetComplete: (rpe: RPE) => void;
  style?: ViewStyle;
}

type Phase = 'work' | 'feedback' | 'rest';

const RPE_OPTIONS = [
  { label: 'Easy', value: 'easy', subtitle: 'Could do more' },
  { label: 'Just right', value: 'ok', subtitle: 'Challenging but done' },
  { label: 'Hard', value: 'hard', subtitle: 'Gave everything' },
];

export function WorkoutStep({ block, setIndex, totalSets, onSetComplete, style }: WorkoutStepProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const { exercise, reps, seconds, rest } = block;
  const [phase, setPhase] = useState<Phase>('work');
  const [timeLeft, setTimeLeft] = useState(seconds ?? rest);
  const [selectedRPE, setSelectedRPE] = useState<RPE | undefined>(undefined);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Work timer (only for time-based exercises)
  useEffect(() => {
    if (phase === 'work' && seconds) {
      setTimeLeft(seconds);
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timerRef.current!);
            setPhase('feedback');
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase, seconds]);

  // Rest timer
  useEffect(() => {
    if (phase === 'rest' && rest > 0) {
      setTimeLeft(rest);
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timerRef.current!);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase, rest]);

  const handleWorkDone = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase('feedback');
  };

  const handleFeedbackSelect = (rpe: RPE) => {
    setSelectedRPE(rpe);
  };

  const handleConfirmFeedback = () => {
    if (!selectedRPE) return;
    // Last set: no rest, complete immediately
    const isLastSet = setIndex >= totalSets - 1;
    if (isLastSet) {
      onSetComplete(selectedRPE);
    } else {
      setPhase('rest');
    }
  };

  const handleSkipRest = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    onSetComplete(selectedRPE ?? 'ok');
  };

  const cue = exercise.cues[setIndex % exercise.cues.length];

  return (
    <View style={[styles.container, { padding: spacing[6] }, style]}>
      {/* Exercise header */}
      <View style={{ marginBottom: spacing[5] }}>
        <Text style={[typography.styles.label, { color: colors.ember, marginBottom: spacing[1] }]}>
          Set {setIndex + 1} of {totalSets}
        </Text>
        <Text style={[typography.styles.heading2, { color: colors.textPrimary }]}>
          {exercise.name}
        </Text>
        <Text style={[typography.styles.body, { color: colors.textSecondary, marginTop: spacing[1] }]}>
          {exercise.muscle_groups.join(' · ')}
        </Text>
      </View>

      {/* Demo placeholder */}
      <View
        style={[
          styles.demoArea,
          { backgroundColor: colors.surfaceElevated, borderRadius: radius.xl, marginBottom: spacing[5] },
        ]}
        accessibilityLabel={`${exercise.name} demonstration`}
      >
        <Text style={[typography.styles.caption, { color: colors.textMuted, textAlign: 'center' }]}>
          Demo — {exercise.demo_asset}
        </Text>
      </View>

      {/* Coaching cue */}
      <Text
        style={[
          typography.styles.bodyMedium,
          { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing[6] },
        ]}
      >
        {cue}
      </Text>

      {/* Phase: Work */}
      {phase === 'work' && (
        <View style={{ alignItems: 'center', gap: spacing[5] }}>
          {seconds ? (
            <View style={{ alignItems: 'center' }}>
              <Text
                style={[typography.styles.counter, { color: colors.textPrimary }]}
                accessibilityLabel={`${timeLeft} seconds remaining`}
                accessibilityLiveRegion="polite"
              >
                {timeLeft}
              </Text>
              <Text style={[typography.styles.caption, { color: colors.textMuted }]}>seconds</Text>
            </View>
          ) : (
            <View style={{ alignItems: 'center' }}>
              <Text style={[typography.styles.counter, { color: colors.textPrimary }]}>
                × {reps}
              </Text>
              <Text style={[typography.styles.caption, { color: colors.textMuted }]}>reps</Text>
            </View>
          )}
          <Button label="Done" onPress={handleWorkDone} />
        </View>
      )}

      {/* Phase: Feedback */}
      {phase === 'feedback' && (
        <View style={{ gap: spacing[4] }}>
          <Text style={[typography.styles.heading3, { color: colors.textPrimary, textAlign: 'center' }]}>
            How was that?
          </Text>
          <ChoiceGroup
            options={RPE_OPTIONS}
            selected={selectedRPE}
            onSelect={(v) => handleFeedbackSelect(v as RPE)}
          />
          {selectedRPE && (
            <Button
              label="Continue"
              onPress={handleConfirmFeedback}
              style={{ marginTop: spacing[2] }}
            />
          )}
        </View>
      )}

      {/* Phase: Rest */}
      {phase === 'rest' && (
        <View style={{ alignItems: 'center', gap: spacing[5] }}>
          <Text style={[typography.styles.bodyMedium, { color: colors.textSecondary }]}>
            Rest
          </Text>
          <Text
            style={[typography.styles.counter, { color: colors.amber }]}
            accessibilityLabel={`${timeLeft} seconds rest`}
            accessibilityLiveRegion="polite"
          >
            {timeLeft}
          </Text>
          <Button
            label={timeLeft === 0 ? "Let's go" : 'Skip rest'}
            onPress={handleSkipRest}
            variant={timeLeft === 0 ? 'primary' : 'secondary'}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  demoArea: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
