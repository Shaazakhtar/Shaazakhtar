import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
  ActivityIndicator,
  ScrollView,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { loginUser, registerUser, clearError } from '../store/authSlice';
import { isValidEmail, validatePasswordStrength } from '../utils/encryption';
import { AuthService } from '../services/AuthService';

type AuthMode = 'login' | 'register';

interface Props {
  navigation: any;
}

export default function AuthScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { isLoading, error, isLockedOut } = useAppSelector(s => s.auth);

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<'fingerprint' | 'face' | 'iris' | 'none'>('none');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 10, useNativeDriver: true }),
    ]).start();

    // Check biometric availability
    AuthService.isBiometricAvailable().then(result => {
      setBiometricAvailable(result.available);
      setBiometricType(result.type);
    });

    return () => { dispatch(clearError()); };
  }, []);

  useEffect(() => {
    if (error) {
      // Shake animation on error
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 80, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 80, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 80, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 80, useNativeDriver: true }),
      ]).start();
    }
  }, [error]);

  const switchMode = () => {
    dispatch(clearError());
    setMode(m => m === 'login' ? 'register' : 'login');
    setEmailError('');
    setPasswordError('');
    setPassword('');
    setConfirmPassword('');
    setUsername('');
  };

  const validateForm = (): boolean => {
    let valid = true;
    setEmailError('');
    setPasswordError('');

    if (!isValidEmail(email)) {
      setEmailError('Please enter a valid email address');
      valid = false;
    }

    if (mode === 'register') {
      const strength = validatePasswordStrength(password);
      if (!strength.isValid) {
        setPasswordError(`Password needs: ${strength.feedback.join(', ')}`);
        valid = false;
      }
      if (password !== confirmPassword) {
        setPasswordError('Passwords do not match');
        valid = false;
      }
    } else {
      if (password.length < 6) {
        setPasswordError('Password must be at least 6 characters');
        valid = false;
      }
    }

    return valid;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    if (mode === 'login') {
      const result = await dispatch(loginUser({ email, password }));
      if (loginUser.fulfilled.match(result)) {
        navigation.replace('Main');
      }
    } else {
      const result = await dispatch(registerUser({ email, password, username: username || email.split('@')[0] }));
      if (registerUser.fulfilled.match(result)) {
        navigation.replace('Main');
      }
    }
  };

  const handleBiometricAuth = async () => {
    const result = await AuthService.authenticateWithBiometrics(
      'Sign in to ShieldVPN'
    );
    if (result.success) {
      navigation.replace('Main');
    }
  };

  const getBiometricIcon = () => {
    if (biometricType === 'face') return '🪪';
    if (biometricType === 'fingerprint') return '👆';
    return '🔐';
  };

  return (
    <LinearGradient colors={[Colors.background, Colors.backgroundSecondary]} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header */}
            <Animated.View
              style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
            >
              <Text style={styles.logoIcon}>🛡️</Text>
              <Text style={styles.logoText}>ShieldVPN</Text>
              <Text style={styles.tagline}>
                {mode === 'login' ? 'Welcome back' : 'Create your account'}
              </Text>
            </Animated.View>

            {/* Form Card */}
            <Animated.View
              style={[
                styles.card,
                { opacity: fadeAnim, transform: [{ translateX: shakeAnim }, { translateY: slideAnim }] },
              ]}
            >
              {/* Error Banner */}
              {error && (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>⚠️  {error}</Text>
                </View>
              )}

              {isLockedOut && (
                <View style={styles.lockoutBanner}>
                  <Text style={styles.lockoutText}>🔒  Too many failed attempts. Try again in 5 minutes.</Text>
                </View>
              )}

              {/* Username (register only) */}
              {mode === 'register' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Username</Text>
                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputIcon}>👤</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Choose a username"
                      placeholderTextColor={Colors.textTertiary}
                      value={username}
                      onChangeText={setUsername}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                </View>
              )}

              {/* Email */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email</Text>
                <View style={[styles.inputWrapper, emailError ? styles.inputError : null]}>
                  <Text style={styles.inputIcon}>✉️</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="your@email.com"
                    placeholderTextColor={Colors.textTertiary}
                    value={email}
                    onChangeText={text => { setEmail(text); setEmailError(''); }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                </View>
                {emailError ? <Text style={styles.fieldError}>{emailError}</Text> : null}
              </View>

              {/* Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Password</Text>
                <View style={[styles.inputWrapper, passwordError ? styles.inputError : null]}>
                  <Text style={styles.inputIcon}>🔑</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your password"
                    placeholderTextColor={Colors.textTertiary}
                    value={password}
                    onChangeText={text => { setPassword(text); setPasswordError(''); }}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                    <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
                  </TouchableOpacity>
                </View>
                {passwordError ? <Text style={styles.fieldError}>{passwordError}</Text> : null}
              </View>

              {/* Confirm Password (register only) */}
              {mode === 'register' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Confirm Password</Text>
                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputIcon}>🔑</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Confirm your password"
                      placeholderTextColor={Colors.textTertiary}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                  </View>
                </View>
              )}

              {/* Forgot Password (login only) */}
              {mode === 'login' && (
                <TouchableOpacity style={styles.forgotButton}>
                  <Text style={styles.forgotText}>Forgot password?</Text>
                </TouchableOpacity>
              )}

              {/* Submit Button */}
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={isLoading || isLockedOut}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={isLockedOut ? [Colors.textDisabled, Colors.textDisabled] : Colors.gradientPrimary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.submitButton}
                >
                  {isLoading ? (
                    <ActivityIndicator color={Colors.textPrimary} />
                  ) : (
                    <Text style={styles.submitText}>
                      {mode === 'login' ? 'Sign In' : 'Create Account'}
                    </Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Biometric Login */}
              {mode === 'login' && biometricAvailable && (
                <TouchableOpacity
                  style={styles.biometricButton}
                  onPress={handleBiometricAuth}
                >
                  <View style={styles.biometricDivider}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>or</Text>
                    <View style={styles.dividerLine} />
                  </View>
                  <View style={styles.biometricContent}>
                    <Text style={styles.biometricIcon}>{getBiometricIcon()}</Text>
                    <Text style={styles.biometricText}>
                      Sign in with {biometricType === 'face' ? 'Face ID' : biometricType === 'fingerprint' ? 'Touch ID' : 'Biometrics'}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            </Animated.View>

            {/* Switch Mode */}
            <TouchableOpacity onPress={switchMode} style={styles.switchMode}>
              <Text style={styles.switchText}>
                {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                <Text style={styles.switchHighlight}>
                  {mode === 'login' ? 'Sign Up Free' : 'Sign In'}
                </Text>
              </Text>
            </TouchableOpacity>

            {/* Terms */}
            {mode === 'register' && (
              <Text style={styles.terms}>
                By creating an account, you agree to our{' '}
                <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
                <Text style={styles.termsLink}>Privacy Policy</Text>.
              </Text>
            )}

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  keyboardView: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
    paddingTop: Spacing.xl,
  },
  logoIcon: { fontSize: 48, marginBottom: Spacing.sm },
  logoText: {
    fontSize: Typography.size.xxl,
    fontWeight: Typography.weight.extrabold,
    color: Colors.textPrimary,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: Typography.size.md,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.lg,
  },
  errorBanner: {
    backgroundColor: 'rgba(255,68,68,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,68,68,0.3)',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  errorBannerText: {
    color: Colors.error,
    fontSize: Typography.size.sm,
    textAlign: 'center',
  },
  lockoutBanner: {
    backgroundColor: 'rgba(255,179,0,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,179,0,0.3)',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  lockoutText: {
    color: Colors.warning,
    fontSize: Typography.size.sm,
    textAlign: 'center',
  },
  inputGroup: { marginBottom: Spacing.md },
  inputLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.medium,
    marginBottom: Spacing.xs,
    marginLeft: Spacing.xs,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundTertiary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 52,
  },
  inputError: {
    borderColor: Colors.error,
  },
  inputIcon: { fontSize: 16, marginRight: Spacing.sm },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: Typography.size.md,
  },
  eyeButton: { padding: Spacing.xs },
  eyeIcon: { fontSize: 18 },
  fieldError: {
    color: Colors.error,
    fontSize: Typography.size.xs,
    marginTop: Spacing.xs,
    marginLeft: Spacing.xs,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginBottom: Spacing.lg,
    marginTop: -Spacing.xs,
  },
  forgotText: {
    color: Colors.primary,
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.medium,
  },
  submitButton: {
    height: 56,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.sm,
    ...Shadows.primary,
  },
  submitText: {
    color: Colors.textPrimary,
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    letterSpacing: 0.5,
  },
  biometricButton: { marginTop: Spacing.md },
  biometricDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    color: Colors.textTertiary,
    fontSize: Typography.size.sm,
    marginHorizontal: Spacing.md,
  },
  biometricContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.backgroundTertiary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  biometricIcon: { fontSize: 24 },
  biometricText: {
    color: Colors.textSecondary,
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.medium,
  },
  switchMode: {
    alignItems: 'center',
    marginTop: Spacing.xl,
    paddingVertical: Spacing.sm,
  },
  switchText: {
    color: Colors.textSecondary,
    fontSize: Typography.size.md,
  },
  switchHighlight: {
    color: Colors.primary,
    fontWeight: Typography.weight.semibold,
  },
  terms: {
    color: Colors.textTertiary,
    fontSize: Typography.size.xs,
    textAlign: 'center',
    marginTop: Spacing.md,
    lineHeight: Typography.size.xs * 1.6,
    paddingHorizontal: Spacing.sm,
  },
  termsLink: {
    color: Colors.primaryLight,
    fontWeight: Typography.weight.medium,
  },
});
