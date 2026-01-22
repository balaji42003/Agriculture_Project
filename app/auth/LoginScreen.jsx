import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { get, ref, set } from 'firebase/database';
import { useState } from 'react';
import {
    Alert,
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { auth, database } from '../../firebaseConfig';

const { width, height } = Dimensions.get('window');

const SOUTH_INDIAN_LANGUAGES = [
  { label: 'Select Language', value: '' },
  { label: 'English', value: 'en' },
  { label: 'తెలుగు (Telugu)', value: 'te' },
  { label: 'हिंदी (Hindi)', value: 'hi' },
  { label: 'தமிழ் (Tamil)', value: 'ta' },
  { label: 'ಕನ್ನಡ (Kannada)', value: 'kn' },
  { label: 'മലയാളം (Malayalam)', value: 'ml' }
];

export default function LoginScreen() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    phoneNumber: '',
    preferredLanguage: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const generateFarmerId = async () => {
    try {
      const counterRef = ref(database, 'farmerIdCounter');
      const snapshot = await get(counterRef);
      const currentId = snapshot.exists() ? snapshot.val() : 1000;
      const newId = currentId + 1;
      await set(counterRef, newId);
      return `FRM${newId}`;
    } catch (error) {
      console.error('Error generating farmer ID:', error);
      return `FRM${Date.now()}`; // Fallback ID
    }
  };

  const handleRegister = async () => {
    const { name, location, phoneNumber, preferredLanguage, email, password } = formData;

    // Validation
    if (!name || !location || !phoneNumber || !preferredLanguage || !email || !password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    if (phoneNumber.length !== 10 || !/^\d+$/.test(phoneNumber)) {
      Alert.alert('Error', 'Please enter a valid 10-digit phone number');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    console.log('📝 Registration attempt started...');
    setLoading(true);
    try {
      // Create authentication user
      console.log('🔐 Creating user account...');
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      console.log('✅ User account created:', user.email);

      // Generate farmer ID
      console.log('🆔 Generating farmer ID...');
      const farmerId = await generateFarmerId();
      console.log('✅ Farmer ID generated:', farmerId);

      // Store farmer details in database
      console.log('💾 Storing farmer data in database...');
      await set(ref(database, `farmers/${user.uid}`), {
        farmerId: farmerId,
        name: name,
        email: email,
        location: location,
        phoneNumber: phoneNumber,
        preferredLanguage: preferredLanguage,
        createdAt: new Date().toISOString()
      });
      console.log('✅ Farmer data stored successfully!');

      Alert.alert('Success', `Registration successful! Your Farmer ID is: ${farmerId}`, [
        {
          text: 'OK',
          onPress: () => {
            console.log('📱 Navigating to home page...');
            router.replace('/');
          }
        }
      ]);
    } catch (error) {
      console.error('❌ Registration error:', error.code, error.message);
      let errorMessage = 'Registration failed. Please try again.';
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'This email is already registered. Please login instead.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak. Use at least 6 characters.';
      }
      
      Alert.alert('Registration Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    const { email, password } = formData;

    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    console.log('🔐 Login attempt started...');
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log('✅ Login successful!', userCredential.user.email);
      console.log('⏳ Waiting for auth state to update...');
      
      // Wait longer for auth state to propagate
      setTimeout(() => {
        console.log('📱 Navigating to home page...');
        router.replace('/');
      }, 500);
    } catch (error) {
      console.error('❌ Login error:', error.code, error.message);
      let errorMessage = 'Login failed. Please try again.';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = 'Invalid email or password.';
      }
      
      console.log('🚫 Error message:', errorMessage);
      Alert.alert('Login Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <LinearGradient
          colors={['#1b5e20', '#2e7d32', '#43a047']}
          style={styles.container}
        >
          {/* Hero Image Section */}
          <View style={styles.heroSection}>
            <Image
              source={require('../../assets/farm-logo.jpg')}
              style={styles.heroImage}
              resizeMode="cover"
            />
            <View style={styles.overlay}>
              <Text style={styles.heroTitle}>🌾 AgriTech</Text>
              <Text style={styles.heroSubtitle}>Empowering Farmers with Technology</Text>
            </View>
          </View>

          {/* Form Section */}
          <View style={styles.formContainer}>
            {/* Toggle Buttons */}
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                style={[styles.toggleButton, isLogin && styles.activeToggle]}
                onPress={() => setIsLogin(true)}
              >
                <Text style={[styles.toggleText, isLogin && styles.activeToggleText]}>
                  Login
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleButton, !isLogin && styles.activeToggle]}
                onPress={() => setIsLogin(false)}
              >
                <Text style={[styles.toggleText, !isLogin && styles.activeToggleText]}>
                  Register
                </Text>
              </TouchableOpacity>
            </View>

            {/* Registration Form */}
            {!isLogin && (
              <>
                <View style={styles.inputContainer}>
                  <Ionicons name="person-outline" size={20} color="#2e7d32" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Full Name"
                    placeholderTextColor="#999"
                    value={formData.name}
                    onChangeText={(text) => updateFormData('name', text)}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Ionicons name="location-outline" size={20} color="#2e7d32" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Location (Village/City)"
                    placeholderTextColor="#999"
                    value={formData.location}
                    onChangeText={(text) => updateFormData('location', text)}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Ionicons name="call-outline" size={20} color="#2e7d32" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Phone Number (10 digits)"
                    placeholderTextColor="#999"
                    keyboardType="phone-pad"
                    maxLength={10}
                    value={formData.phoneNumber}
                    onChangeText={(text) => updateFormData('phoneNumber', text)}
                  />
                </View>

                <View style={styles.pickerContainer}>
                  <Ionicons name="language-outline" size={20} color="#2e7d32" style={styles.icon} />
                  <Picker
                    selectedValue={formData.preferredLanguage}
                    style={styles.picker}
                    onValueChange={(value) => updateFormData('preferredLanguage', value)}
                  >
                    {SOUTH_INDIAN_LANGUAGES.map((lang) => (
                      <Picker.Item key={lang.value} label={lang.label} value={lang.value} />
                    ))}
                  </Picker>
                </View>
              </>
            )}

            {/* Common Fields (Email & Password) */}
            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color="#2e7d32" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
                value={formData.email}
                onChangeText={(text) => updateFormData('email', text)}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#2e7d32" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#999"
                secureTextEntry
                value={formData.password}
                onChangeText={(text) => updateFormData('password', text)}
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={isLogin ? handleLogin : handleRegister}
              disabled={loading}
            >
              {loading ? (
                <Text style={styles.submitButtonText}>Processing...</Text>
              ) : (
                <Text style={styles.submitButtonText}>
                  {isLogin ? 'Login' : 'Register'}
                </Text>
              )}
            </TouchableOpacity>

            {/* Info Text */}
            {!isLogin && (
              <View style={styles.infoBox}>
                <Ionicons name="information-circle-outline" size={20} color="#2e7d32" />
                <Text style={styles.infoText}>
                  Your Farmer ID will be auto-generated after registration
                </Text>
              </View>
            )}
          </View>
        </LinearGradient>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: height,
  },
  heroSection: {
    height: height * 0.35,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(27, 94, 32, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  heroSubtitle: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
    paddingHorizontal: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  formContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 40,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    borderRadius: 25,
    padding: 4,
    marginBottom: 24,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 20,
  },
  activeToggle: {
    backgroundColor: '#2e7d32',
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  activeToggleText: {
    color: '#fff',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  icon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: '#333',
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  picker: {
    flex: 1,
    height: 50,
  },
  submitButton: {
    backgroundColor: '#2e7d32',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  submitButtonDisabled: {
    backgroundColor: '#81c784',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f5e9',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  infoText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 13,
    color: '#2e7d32',
  },
});
