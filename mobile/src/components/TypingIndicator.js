import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

const TypingIndicator = ({ typingUsers = [] }) => {
  const theme = useTheme();
  
  // Animation values for the 3 bouncing dots
  const dot1Y = useRef(new Animated.Value(0)).current;
  const dot2Y = useRef(new Animated.Value(0)).current;
  const dot3Y = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (typingUsers.length === 0) return;

    // Bouncing dots animation function
    const bounceDot = (animValue, delay) => {
      return Animated.sequence([
        Animated.delay(delay),
        Animated.loop(
          Animated.sequence([
            Animated.timing(animValue, {
              toValue: -6,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(animValue, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.delay(400),
          ])
        ),
      ]);
    };

    const anim1 = bounceDot(dot1Y, 0);
    const anim2 = bounceDot(dot2Y, 150);
    const anim3 = bounceDot(dot3Y, 300);

    anim1.start();
    anim2.start();
    anim3.start();

    return () => {
      dot1Y.setValue(0);
      dot2Y.setValue(0);
      dot3Y.setValue(0);
      anim1.stop();
      anim2.stop();
      anim3.stop();
    };
  }, [typingUsers, dot1Y, dot2Y, dot3Y]);

  if (typingUsers.length === 0) return null;

  let text = '';
  if (typingUsers.length === 1) {
    text = `${typingUsers[0]} is typing`;
  } else if (typingUsers.length === 2) {
    text = `${typingUsers[0]} and ${typingUsers[1]} are typing`;
  } else {
    text = 'Several people are typing';
  }

  return (
    <View style={[style.container, { backgroundColor: theme.colors.surface }]}>
      <View style={style.dotsContainer}>
        <Animated.View style={[style.dot, { backgroundColor: theme.colors.secondary, transform: [{ translateY: dot1Y }] }]} />
        <Animated.View style={[style.dot, { backgroundColor: theme.colors.secondary, transform: [{ translateY: dot2Y }] }]} />
        <Animated.View style={[style.dot, { backgroundColor: theme.colors.secondary, transform: [{ translateY: dot3Y }] }]} />
      </View>
      <Text variant="labelMedium" style={[style.text, { color: theme.colors.secondary }]}>
        {text}
      </Text>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    minHeight: 32,
  },
  dotsContainer: {
    flexDirection: 'row',
    marginRight: 8,
    width: 24,
    height: 12,
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontWeight: '700',
    fontSize: 12,
  },
});

export default React.memo(TypingIndicator);
