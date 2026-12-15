
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ActivityIndicator,
  Image,
  ScrollView,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoLoaded, setPhotoLoaded] = useState(false);

  const photoKey = user?.id
    ? `tutorhub:profile-photo:${user.id}`
    : null;

  useEffect(() => {
    let active = true;

    const loadPhoto = async () => {
      if (!photoKey) {
        setPhotoUri(null);
        setPhotoLoaded(true);
        return;
      }

      setPhotoLoaded(false);

      try {
        const savedPhoto = await AsyncStorage.getItem(photoKey);

        if (active) {
          setPhotoUri(savedPhoto);
        }
      } catch (error) {
        Alert.alert(
          'Photo Error',
          'Unable to load your saved profile photo.'
        );
      } finally {
        if (active) {
          setPhotoLoaded(true);
        }
      }
    };

    void loadPhoto();

    return () => {
      active = false;
    };
  }, [photoKey]);

  const savePhoto = async (uri: string) => {
    if (!photoKey) {
      Alert.alert('Error', 'Unable to identify your account.');
      return;
    }

    try {
      await AsyncStorage.setItem(photoKey, uri);
      setPhotoUri(uri);
      Alert.alert('Success', 'Your profile photo has been saved.');
    } catch (error) {
      Alert.alert(
        'Save Failed',
        error instanceof Error
          ? error.message
          : 'Unable to save your profile photo.'
      );
    }
  };

  const chooseFromGallery = async () => {
    try {
      setPhotoLoading(true);

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow TutorHub to access your photo library.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        await savePhoto(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        'Gallery Error',
        error instanceof Error
          ? error.message
          : 'Unable to open your gallery.'
      );
    } finally {
      setPhotoLoading(false);
    }
  };

  const takePhoto = async () => {
    try {
      setPhotoLoading(true);

      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow TutorHub to use your camera.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        await savePhoto(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        'Camera Error',
        error instanceof Error
          ? error.message
          : 'Unable to open your camera.'
      );
    } finally {
      setPhotoLoading(false);
    }
  };

  const showPhotoOptions = () => {
    Alert.alert(
      'Profile Photo',
      'Choose where you want to get your photo.',
      [
        {
          text: 'Choose from Gallery',
          onPress: () => {
            void chooseFromGallery();
          },
        },
        {
          text: 'Take a Photo',
          onPress: () => {
            void takePhoto();
          },
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoggingOut(true);
              await signOut();
            } catch (error) {
              Alert.alert(
                'Logout Failed',
                error instanceof Error
                  ? error.message
                  : 'Unable to log out. Please try again.'
              );
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  const fullName = user?.user_metadata?.full_name || 'Student';
  const studentId = user?.user_metadata?.student_id || 'Not available';
  const initial = fullName.charAt(0).toUpperCase();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        style={styles.avatarContainer}
        onPress={showPhotoOptions}
        disabled={photoLoading || !photoLoaded}
      >
        {photoLoading || !photoLoaded ? (
          <View style={styles.avatar}>
            <ActivityIndicator color="#FFFFFF" size="large" />
          </View>
        ) : photoUri ? (
          <Image
            source={{ uri: photoUri }}
            style={styles.avatarImage}
          />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
        )}

        <View style={styles.cameraBadge}>
          <Text style={styles.cameraBadgeText}>+</Text>
        </View>
      </Pressable>

      <Text style={styles.photoHint}>Tap to change profile photo</Text>

      <Text style={styles.title}>Student Profile</Text>
      <Text style={styles.subtitle}>Welcome to TutorHub!</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Full Name</Text>
        <Text style={styles.value}>{fullName}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>Student ID</Text>
        <Text style={styles.value}>{studentId}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>Account</Text>
        <Text style={styles.value}>Student</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>Application</Text>
        <Text style={styles.value}>TutorHub</Text>
      </View>

      <Pressable
        style={[
          styles.logoutButton,
          loggingOut && styles.disabledButton,
        ]}
        onPress={handleLogout}
        disabled={loggingOut}
      >
        {loggingOut ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.logoutText}>Log Out</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111116',
  },
  content: {
    alignItems: 'center',
    padding: 25,
    paddingBottom: 40,
  },
  avatarContainer: {
    marginTop: 25,
    marginBottom: 8,
    position: 'relative',
  },
  avatar: {
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: '#641F35',
    borderWidth: 2,
    borderColor: '#87334F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: 'bold',
  },
  avatarImage: {
    width: 105,
    height: 105,
    borderRadius: 53,
    borderWidth: 2,
    borderColor: '#87334F',
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#191747',
    borderWidth: 2,
    borderColor: '#111116',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadgeText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    lineHeight: 25,
  },
  photoHint: {
    color: '#C17A91',
    fontSize: 11,
    marginBottom: 18,
  },
  title: {
    color: '#F3F1F3',
    fontSize: 23,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#A5A1AA',
    marginTop: 6,
    marginBottom: 25,
  },
  card: {
    width: '100%',
    backgroundColor: '#211E25',
    borderWidth: 1,
    borderColor: '#38313C',
    borderRadius: 15,
    padding: 20,
  },
  label: {
    color: '#A5A1AA',
    fontSize: 13,
    marginBottom: 5,
  },
  value: {
    color: '#F3F1F3',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#38313C',
    marginVertical: 15,
  },
  logoutButton: {
    width: '100%',
    backgroundColor: '#641F35',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 30,
  },
  disabledButton: {
    opacity: 0.6,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
