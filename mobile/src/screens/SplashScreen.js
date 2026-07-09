import React, { useEffect } from 'react';
import { StyleSheet, View, Animated, Easing } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';

const SplashScreen = ({ navigation }) => {
  const theme = useTheme();
  const { user, loading } = useAuth();
  
  // Animation values
  const scaleAnim = React.useRef(new Animated.Value(0.7)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Start splash screen animation
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1000,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacityAnim, scaleAnim]);

  useEffect(() => {
    // Redirect once initialization in AuthContext finishes
    if (!loading) {
      const timer = setTimeout(() => {
        if (user) {
          navigation.replace('Home');
        } else {
          navigation.replace('Login');
        }
      }, 1000); // Small delay to enjoy the animation
      
      return () => clearTimeout(timer);
    }
  }, [loading, user, navigation]);

  return (
    <View style={[style.container, { backgroundColor: theme.colors.background }]}>
      <Animated.View 
        style={[
          style.logoContainer, 
          { 
            opacity: opacityAnim,
            transform: [{ scale: scaleAnim }]
          }
        ]}
      >
        <View style={[style.iconWrapper, { backgroundColor: theme.colors.primary }]}>
          <MaterialCommunityIcons name="flash" size={54} color="#ffffff" />
        </View>
        <Text variant="headlineLarge" style={[style.appName, { color: theme.colors.text }]}>
          ChatPulse
        </Text>
        <Text variant="bodyMedium" style={[style.tagline, { color: theme.colors.onSurfaceVariant }]}>
          Connect instantly, communicate seamlessly
        </Text>
      </Animated.View>
      
      <View style={style.loaderContainer}>
        <LoadingSpinner size="small" />
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    width: 96,
    height: 96,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 20,
  },
  appName: {
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  tagline: {
    marginTop: 6,
    opacity: 0.8,
  },
  loaderContainer: {
    position: 'absolute',
    bottom: 64,
  },
});

export default SplashScreen;
