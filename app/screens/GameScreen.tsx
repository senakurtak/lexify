import { useEffect, useRef } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import ProgressBar from '../../components/ProgressBar';
import TimerBar from '../../components/TimerBar';
import SwipeCard from '../../components/SwipeCard';
import { useGame } from '../../src/hooks/useGame';
import {
  BorderRadius,
  Colors,
  Duration,
  FontFamily,
  FontSize,
  LetterSpacing,
  Spacing,
} from '../../constants/tokens';

const ROUND_SIZE = 20;
const HINT_ACTIVE_AT = 60;
const FEEDBACK_DURATION = 600;

export default function GameScreen() {
  const router = useRouter();
  const { currentQuestion, score, questionIndex, isComplete, answerHistory, submitAnswer } =
    useGame();
  const hasAnsweredRef = useRef(false);
  const translateX = useSharedValue(0);
  // 0 = idle, 1 = correct feedback, -1 = wrong feedback
  const feedbackValue = useSharedValue(0);

  useEffect(() => {
    hasAnsweredRef.current = false;
    translateX.value = 0;
    feedbackValue.value = 0;
  }, [questionIndex]);

  useEffect(() => {
    if (isComplete) {
      router.replace({
        pathname: '/result',
        params: {
          score: String(score),
          history: JSON.stringify(answerHistory),
        },
      });
    }
  }, [isComplete]);

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { rotate: `${translateX.value * 0.04}deg` },
    ],
  }));

  // Direction-based and answer-agnostic: highlight the side the user is dragging toward.
  const matchHintStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, HINT_ACTIVE_AT], [0.35, 1], Extrapolation.CLAMP),
  }));

  const noMatchHintStyle = useAnimatedStyle(() => ({
    opacity: interpolate(-translateX.value, [0, HINT_ACTIVE_AT], [0.35, 1], Extrapolation.CLAMP),
  }));

  const matchTagStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, 80], [0, 1], Extrapolation.CLAMP),
  }));

  const noMatchTagStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-80, 0], [1, 0], Extrapolation.CLAMP),
  }));

  if (!currentQuestion) return null;

  // Card is already snapping back to center when this is called.
  // Show feedback badge for FEEDBACK_DURATION ms, then fly card off screen.
  function triggerFeedback(isCorrect: boolean, flyRight: boolean) {
    feedbackValue.value = isCorrect ? 1 : -1;
    Haptics.notificationAsync(
      isCorrect ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
    ).catch(() => {});
    setTimeout(() => {
      translateX.value = withTiming(flyRight ? 500 : -500, { duration: Duration.normal }, () => {
        'worklet';
        runOnJS(submitAnswer)(isCorrect);
      });
    }, FEEDBACK_DURATION);
  }

  // isCorrect = whether the answer was right; swipedRight = which direction card should fly off
  function handleSwipe(isCorrect: boolean, swipedRight: boolean) {
    if (hasAnsweredRef.current) return;
    hasAnsweredRef.current = true;
    triggerFeedback(isCorrect, swipedRight);
  }

  function handleExpire() {
    if (hasAnsweredRef.current) return;
    hasAnsweredRef.current = true;
    submitAnswer(false);
  }

  function handleButtonPress(choice: 'match' | 'noMatch') {
    if (hasAnsweredRef.current) return;
    hasAnsweredRef.current = true;
    const saidMatch = choice === 'match';
    const isCorrect = saidMatch === currentQuestion!.isMatch;
    // Card flies in the direction of the chosen button, same as a swipe would.
    triggerFeedback(isCorrect, saidMatch);
  }

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.topRow}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Feather name="chevron-left" size={16} color={Colors.textSecondary} />
        </TouchableOpacity>
        <View style={styles.progressWrapper}>
          <ProgressBar current={questionIndex} total={ROUND_SIZE} />
        </View>
        <View style={styles.scoreBox}>
          <Text style={styles.scoreLabel}>SCORE</Text>
          <Text style={styles.scoreValue}>{score}</Text>
        </View>
      </View>

      {/* Swipe direction hints */}
      <View style={styles.hintsRow}>
        <Animated.View style={[styles.hint, noMatchHintStyle]}>
          <Feather name="x" size={11} color={Colors.primaryLight} />
          <Text style={[styles.hintText, { color: Colors.primaryLight }]}>{"DOESN'T MATCH"}</Text>
        </Animated.View>
        <Animated.View style={[styles.hint, matchHintStyle]}>
          <Text style={[styles.hintText, { color: Colors.primaryLight }]}>MATCHES</Text>
          <Feather name="check" size={11} color={Colors.primaryLight} />
        </Animated.View>
      </View>

      {/* Timer */}
      <TimerBar key={questionIndex} running duration={15000} onExpire={handleExpire} />

      {/* Card area */}
      <View style={styles.cardArea}>
        <Animated.View style={animatedCardStyle}>
          <SwipeCard
            key={questionIndex}
            word={currentQuestion.word.word}
            partOfSpeech={currentQuestion.word.partOfSpeech}
            definition={currentQuestion.displayDefinition}
            isMatch={currentQuestion.isMatch}
            translateX={translateX}
            feedbackValue={feedbackValue}
            matchTagStyle={matchTagStyle}
            noMatchTagStyle={noMatchTagStyle}
            onSwipe={handleSwipe}
          />
        </Animated.View>
      </View>

      {/* Action buttons */}
      <View style={styles.bottomRow}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => handleButtonPress('noMatch')}
          activeOpacity={0.8}
        >
          <Feather name="x" size={18} color={Colors.primaryLight} />
          <Text style={styles.actionBtnText}>{"Doesn't match"}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => handleButtonPress('match')}
          activeOpacity={0.8}
        >
          <Text style={styles.actionBtnText}>Matches</Text>
          <Feather name="check" size={18} color={Colors.primaryLight} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
    paddingHorizontal: Spacing[5],
    paddingTop: Spacing[14],
    paddingBottom: Spacing[8],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[4],
    marginBottom: Spacing[4],
  },
  backButton: {
    width: 34,
    height: 34,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  progressWrapper: {
    flex: 1,
  },
  scoreBox: {
    alignItems: 'flex-end',
    paddingLeft: Spacing[4],
    borderLeftWidth: 1,
    borderLeftColor: Colors.border,
  },
  scoreLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    letterSpacing: LetterSpacing.wider,
    marginBottom: 2,
  },
  scoreValue: {
    fontFamily: FontFamily.displayBold,
    fontSize: FontSize['2xl'],
    color: Colors.textPrimary,
    letterSpacing: LetterSpacing.tight,
    lineHeight: FontSize['2xl'],
  },
  hintsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing[3],
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[1],
  },
  hintText: {
    fontFamily: FontFamily.bodySemibold,
    fontSize: FontSize.xs,
    letterSpacing: LetterSpacing.wider,
  },
  cardArea: {
    flex: 1,
    justifyContent: 'center',
    marginTop: Spacing[4],
  },
  bottomRow: {
    flexDirection: 'row',
    gap: Spacing[3],
    marginTop: Spacing[4],
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[2],
    paddingVertical: Spacing[4],
    borderRadius: BorderRadius['2xl'],
    borderWidth: 1,
    backgroundColor: Colors.primaryDim,
    borderColor: Colors.primary + '40',
  },
  actionBtnText: {
    color: Colors.primaryLight,
    fontFamily: FontFamily.displaySemibold,
    fontSize: FontSize.base,
    letterSpacing: LetterSpacing.wide,
  },
});
