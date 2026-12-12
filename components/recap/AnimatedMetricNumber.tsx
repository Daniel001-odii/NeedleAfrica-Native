import React, { useEffect, useState } from 'react';
import { StyleProp, Text, TextStyle, View, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface StaggeredRevealProps {
  isActive: boolean;
  delay?: number;
  translateYOffset?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

export const StaggeredReveal: React.FC<StaggeredRevealProps> = ({
  isActive,
  delay = 0,
  translateYOffset = 22,
  style,
  children,
}) => {
  const opacity = useSharedValue(isActive ? 1 : 0);
  const translateY = useSharedValue(isActive ? 0 : translateYOffset);
  const scale = useSharedValue(isActive ? 1 : 0.96);

  useEffect(() => {
    if (isActive) {
      opacity.value = 0;
      translateY.value = translateYOffset;
      scale.value = 0.96;

      opacity.value = withDelay(
        delay,
        withTiming(1, { duration: 450, easing: Easing.out(Easing.cubic) })
      );
      translateY.value = withDelay(
        delay,
        withSpring(0, { damping: 18, stiffness: 150 })
      );
      scale.value = withDelay(
        delay,
        withSpring(1, { damping: 18, stiffness: 160 })
      );
    }
  }, [isActive, delay, translateYOffset, opacity, translateY, scale]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  return <Animated.View style={[style, animStyle]}>{children}</Animated.View>;
};

/**
 * Masked line-by-line vertical rise animation for multi-line editorial headlines.
 */
interface KineticHeadlineProps {
  lines: Array<{ text: string; color?: string }>;
  isActive: boolean;
  delay?: number;
  lineDelay?: number;
  textStyle?: StyleProp<TextStyle>;
}

export const KineticHeadline: React.FC<KineticHeadlineProps> = ({
  lines,
  isActive,
  delay = 140,
  lineDelay = 95,
  textStyle,
}) => {
  return (
    <View>
      {lines.map((line, idx) => (
        <KineticMaskedLine
          key={`${idx}-${line.text}`}
          text={line.text}
          color={line.color}
          isActive={isActive}
          delay={delay + idx * lineDelay}
          textStyle={textStyle}
        />
      ))}
    </View>
  );
};

const KineticMaskedLine: React.FC<{
  text: string;
  color?: string;
  isActive: boolean;
  delay: number;
  textStyle?: StyleProp<TextStyle>;
}> = ({ text, color, isActive, delay, textStyle }) => {
  const translateY = useSharedValue(isActive ? 0 : 48);
  const opacity = useSharedValue(isActive ? 1 : 0);

  useEffect(() => {
    if (isActive) {
      translateY.value = 48;
      opacity.value = 0;
      translateY.value = withDelay(
        delay,
        withTiming(0, {
          duration: 540,
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        })
      );
      opacity.value = withDelay(delay, withTiming(1, { duration: 360 }));
    }
  }, [isActive, delay, translateY, opacity]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={{ overflow: 'hidden' }}>
      <Animated.Text
        style={[textStyle, color ? { color } : undefined, style]}
        numberOfLines={2}
      >
        {text}
      </Animated.Text>
    </View>
  );
};

/**
 * Bouncy spring pop + slight tilt settle for hero words, months, styles, and personas.
 */
interface KineticWordPopProps {
  isActive: boolean;
  delay?: number;
  tiltDeg?: number;
  triggerKey?: string | number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

export const KineticWordPop: React.FC<KineticWordPopProps> = ({
  isActive,
  delay = 160,
  tiltDeg = -2.2,
  triggerKey,
  style,
  children,
}) => {
  const scale = useSharedValue(isActive ? 1 : 0.78);
  const opacity = useSharedValue(isActive ? 1 : 0);
  const rotate = useSharedValue(isActive ? 0 : tiltDeg);

  useEffect(() => {
    if (isActive) {
      scale.value = 0.78;
      opacity.value = 0;
      rotate.value = tiltDeg;

      opacity.value = withDelay(delay, withTiming(1, { duration: 240 }));
      scale.value = withDelay(
        delay,
        withSequence(
          withSpring(1.04, { damping: 11, stiffness: 210 }),
          withSpring(1, { damping: 15, stiffness: 180 })
        )
      );
      rotate.value = withDelay(
        delay,
        withSpring(0, { damping: 14, stiffness: 160 })
      );
    }
  }, [isActive, delay, tiltDeg, triggerKey, scale, opacity, rotate]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }],
  }));

  return <Animated.View style={[style, animStyle]}>{children}</Animated.View>;
};

/**
 * Horizontal kinetic glide for kickers, rows, and secondary labels.
 */
interface KineticSlideSideProps {
  isActive: boolean;
  from?: 'left' | 'right';
  distance?: number;
  delay?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

export const KineticSlideSide: React.FC<KineticSlideSideProps> = ({
  isActive,
  from = 'left',
  distance = 32,
  delay = 80,
  style,
  children,
}) => {
  const startX = from === 'left' ? -distance : distance;
  const translateX = useSharedValue(isActive ? 0 : startX);
  const opacity = useSharedValue(isActive ? 1 : 0);

  useEffect(() => {
    if (isActive) {
      translateX.value = startX;
      opacity.value = 0;
      opacity.value = withDelay(delay, withTiming(1, { duration: 360 }));
      translateX.value = withDelay(
        delay,
        withTiming(0, {
          duration: 500,
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        })
      );
    }
  }, [isActive, startX, delay, translateX, opacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  return <Animated.View style={[style, animStyle]}>{children}</Animated.View>;
};

/**
 * Word-by-word rhythmic reveal for editorial subtitles and taglines.
 */
interface KineticWordSequenceProps {
  text: string;
  isActive: boolean;
  delay?: number;
  wordStepMs?: number;
  textStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
}

export const KineticWordSequence: React.FC<KineticWordSequenceProps> = ({
  text,
  isActive,
  delay = 260,
  wordStepMs = 36,
  textStyle,
  containerStyle,
}) => {
  const words = text.split(' ').filter(Boolean);

  return (
    <View style={[{ flexDirection: 'row', flexWrap: 'wrap' }, containerStyle]}>
      {words.map((word, idx) => (
        <KineticSequenceWord
          key={`${idx}-${word}`}
          word={idx < words.length - 1 ? `${word} ` : word}
          isActive={isActive}
          delay={delay + idx * wordStepMs}
          textStyle={textStyle}
        />
      ))}
    </View>
  );
};

const KineticSequenceWord: React.FC<{
  word: string;
  isActive: boolean;
  delay: number;
  textStyle?: StyleProp<TextStyle>;
}> = ({ word, isActive, delay, textStyle }) => {
  const opacity = useSharedValue(isActive ? 1 : 0);
  const translateY = useSharedValue(isActive ? 0 : 10);

  useEffect(() => {
    if (isActive) {
      opacity.value = 0;
      translateY.value = 10;
      opacity.value = withDelay(delay, withTiming(1, { duration: 280 }));
      translateY.value = withDelay(
        delay,
        withTiming(0, { duration: 320, easing: Easing.out(Easing.cubic) })
      );
    }
  }, [isActive, delay, opacity, translateY]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.Text style={[textStyle, style]}>{word}</Animated.Text>;
};

interface AnimatedMetricNumberProps {
  value: number;
  isActive: boolean;
  duration?: number;
  delay?: number;
  formatter?: (n: number) => string;
  style?: StyleProp<TextStyle>;
}

export const AnimatedMetricNumber: React.FC<AnimatedMetricNumberProps> = ({
  value,
  isActive,
  duration = 920,
  delay = 120,
  formatter = (n) => Math.round(n).toLocaleString(),
  style,
}) => {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (!isActive) return;

    let rafId: number | null = null;
    const timeoutId = setTimeout(() => {
      const startTime = Date.now();
      const step = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayValue(value * eased);
        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setDisplayValue(value);
        }
      };
      setDisplayValue(0);
      rafId = requestAnimationFrame(step);
    }, delay);

    return () => {
      clearTimeout(timeoutId);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [value, isActive, duration, delay]);

  return <Text style={style}>{formatter(displayValue)}</Text>;
};

interface AnimatedProgressRingProps {
  percent: number;
  isActive: boolean;
  size?: number;
  strokeWidth?: number;
  trackColor?: string;
  progressColor?: string;
  delay?: number;
  children?: React.ReactNode;
}

export const AnimatedProgressRing: React.FC<AnimatedProgressRingProps> = ({
  percent,
  isActive,
  size = 86,
  strokeWidth = 7,
  trackColor = 'rgba(255,255,255,0.14)',
  progressColor = '#00D1FF',
  delay = 280,
  children,
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = useSharedValue(0);

  useEffect(() => {
    if (isActive) {
      progress.value = 0;
      progress.value = withDelay(
        delay,
        withTiming(clamped / 100, {
          duration: 900,
          easing: Easing.out(Easing.cubic),
        })
      );
    }
  }, [isActive, clamped, delay, progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeLinecap="round"
          fill="none"
          animatedProps={animatedProps}
        />
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </View>
    </View>
  );
};

interface AnimatedFillBarProps {
  ratio: number;
  isActive: boolean;
  color: string;
  trackColor?: string;
  height?: number;
  borderRadius?: number;
  delay?: number;
  children?: React.ReactNode;
}

export const AnimatedFillBar: React.FC<AnimatedFillBarProps> = ({
  ratio,
  isActive,
  color,
  trackColor = '#111111',
  height = 48,
  borderRadius = 14,
  delay = 300,
  children,
}) => {
  const clamped = Math.max(0.08, Math.min(1, ratio));
  const fill = useSharedValue(0.06);

  useEffect(() => {
    if (isActive) {
      fill.value = 0.06;
      fill.value = withDelay(
        delay,
        withTiming(clamped, { duration: 780, easing: Easing.out(Easing.cubic) })
      );
    }
  }, [isActive, clamped, delay, fill]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${Math.round(fill.value * 100)}%`,
  }));

  return (
    <View
      style={{
        height,
        borderRadius,
        backgroundColor: trackColor,
        overflow: 'hidden',
        width: '100%',
        justifyContent: 'center',
      }}
    >
      <Animated.View
        style={[
          {
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            borderRadius,
            backgroundColor: color,
          },
          fillStyle,
        ]}
      />
      {children}
    </View>
  );
};
