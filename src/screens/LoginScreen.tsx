
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  Pressable,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { signIn } = useAuth();

  const handleLogin = async () => {
    if (!studentId.trim() || !password.trim()) {
      Alert.alert('Missing Information', 'Please complete all fields.');
      return;
    }

    if (!/^\d{10}$/.test(studentId.trim())) {
      Alert.alert(
        'Invalid Student ID',
        'Student ID must contain exactly 10 digits.'
      );
      return;
    }

    try {
      setSubmitting(true);
      await signIn(studentId.trim(), password);
    } catch (error) {
      Alert.alert(
        'Login Failed',
        error instanceof Error
          ? error.message
          : 'Incorrect Student ID or password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>TH</Text>
          </View>

          <Text style={styles.title}>TutorHub</Text>
          <Text style={styles.subtitle}>
            Find your perfect tutoring session.
          </Text>

          <View style={styles.form}>
            <Text style={styles.label}>Student ID</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your 10-digit Student ID"
              placeholderTextColor="#89858F"
              value={studentId}
              onChangeText={(value) =>
                setStudentId(value.replace(/[^0-9]/g, '').slice(0, 10))
              }
              keyboardType="number-pad"
              maxLength={10}
              editable={!submitting}
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor="#89858F"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              editable={!submitting}
            />

            <Pressable
              style={[styles.button, submitting && styles.disabledButton]}
              onPress={handleLogin}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Log In</Text>
              )}
            </Pressable>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account?</Text>
              <Pressable
                onPress={() => navigation.navigate('Register')}
                disabled={submitting}
              >
                <Text style={styles.link}> Register</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: '#111116',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 35,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 50,
    backgroundColor: '#641F35',
    borderWidth: 2,
    borderColor: '#87334F',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
  },
  title: {
    color: '#F3F1F3',
    fontSize: 27,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    color: '#A5A1AA',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 45,
  },
  form: {
    width: '100%',
  },
  label: {
    color: '#F3F1F3',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 9,
    marginTop: 17,
  },
  input: {
    backgroundColor: '#211E25',
    borderWidth: 1,
    borderColor: '#38313C',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: '#F3F1F3',
    fontSize: 14,
  },
  button: {
    backgroundColor: '#641F35',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 28,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 25,
    flexWrap: 'wrap',
  },
  footerText: {
    color: '#89858F',
    fontSize: 12,
  },
  link: {
    color: '#D58BA2',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
