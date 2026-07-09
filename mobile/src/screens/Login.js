import React, { useState } from 'react';
import { StyleSheet, View, KeyboardAvoidingView, ScrollView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { Text, TextInput, Button, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../hooks/useAuth';

const Login = ({ navigation }) => {
  const theme = useTheme();
  const { login, error: authError } = useAuth();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const validateForm = () => {
    if (!username.trim()) {
      setErrorMsg('Username is required');
      return false;
    }
    if (!password) {
      setErrorMsg('Password is required');
      return false;
    }
    setErrorMsg('');
    return true;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    Keyboard.dismiss();
    setLoading(true);
    setErrorMsg('');

    const result = await login(username.trim(), password);
    setLoading(false);

    if (result.success) {
      navigation.replace('Home');
    } else {
      setErrorMsg(result.error || 'Invalid credentials');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[style.container, { backgroundColor: theme.colors.background }]}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={style.scrollContainer} keyboardShouldPersistTaps="handled">
          
          <View style={style.headerContainer}>
            <View style={[style.iconWrapper, { backgroundColor: theme.colors.primary }]}>
              <MaterialCommunityIcons name="flash" size={44} color="#ffffff" />
            </View>
            <Text variant="headlineMedium" style={[style.title, { color: theme.colors.text }]}>
              Welcome back
            </Text>
            <Text variant="bodyMedium" style={[style.subtitle, { color: theme.colors.onSurfaceVariant }]}>
              Log in to your ChatPulse account to continue
            </Text>
          </View>

          <View style={style.formContainer}>
            {/* Form Validation Errors or Auth Errors */}
            {(errorMsg || authError) ? (
              <View style={[style.errorContainer, { backgroundColor: theme.colors.errorContainer }]}>
                <MaterialCommunityIcons name="alert-circle-outline" size={20} color={theme.colors.error} />
                <Text style={[style.errorText, { color: theme.colors.onErrorContainer }]}>
                  {errorMsg || authError}
                </Text>
              </View>
            ) : null}

            <TextInput
              label="Username"
              value={username}
              onChangeText={setUsername}
              mode="outlined"
              autoCapitalize="none"
              left={<TextInput.Icon icon="account" />}
              style={style.input}
              outlineColor={theme.colors.outline}
              activeOutlineColor={theme.colors.primary}
            />

            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              autoCapitalize="none"
              secureTextEntry={!showPassword}
              left={<TextInput.Icon icon="lock" />}
              right={
                <TextInput.Icon 
                  icon={showPassword ? "eye-off" : "eye"} 
                  onPress={() => setShowPassword(!showPassword)}
                />
              }
              style={style.input}
              outlineColor={theme.colors.outline}
              activeOutlineColor={theme.colors.primary}
            />

            <Button
              mode="contained"
              loading={loading}
              disabled={loading}
              onPress={handleLogin}
              style={style.loginButton}
              labelStyle={style.buttonLabel}
            >
              Log In
            </Button>

            <View style={style.registerLinkContainer}>
              <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                Don't have an account?{' '}
              </Text>
              <TouchableWithoutFeedback onPress={() => navigation.navigate('Register')}>
                <Text variant="bodyMedium" style={{ color: theme.colors.primary, fontWeight: '700' }}>
                  Register
                </Text>
              </TouchableWithoutFeedback>
            </View>
          </View>

        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconWrapper: {
    width: 72,
    height: 72,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 16,
  },
  title: {
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  formContainer: {
    width: '100%',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  errorText: {
    marginLeft: 8,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  input: {
    marginBottom: 16,
    backgroundColor: 'transparent',
  },
  loginButton: {
    marginTop: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  buttonLabel: {
    fontWeight: '700',
    fontSize: 16,
  },
  registerLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
});

export default Login;
