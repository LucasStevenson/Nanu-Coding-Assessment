import React, { useState } from 'react';
import { Alert, StyleSheet, View, TouchableOpacity, Text } from 'react-native';
import { supabase } from '../lib/supabase';
import { Button, Input } from '@rneui/themed';
import { useAuth } from "../contexts/AuthContext";
import { Picker } from "@react-native-picker/picker";
import { useNavigation } from '@react-navigation/native';

export default function SignUpScreen() {
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [userType, setUserType] = useState('patient');
  const navigation = useNavigation();
  const passwordsMatch = password === passwordConfirm;

  async function signUpWithEmail() {
    if (password.length === 0 || email.length === 0) {
        Alert.alert("Please fill in all fields");
        return;
    }
    setLoading(true)
    try {
        await signUp(email.trim(), password, userType);
    } catch (err) {
        Alert.alert(err.message);
    }
    setLoading(false);
  }

  return (
    <View style={styles.container}>
      <View style={[styles.verticallySpaced, styles.mt20]}>
        <Input
          label="Email"
          leftIcon={{ type: 'font-awesome', name: 'envelope' }}
          onChangeText={(text) => setEmail(text)}
          value={email}
          placeholder="email@address.com"
          autoCapitalize={'none'}
        />
      </View>
      <View style={styles.verticallySpaced}>
        <Input
          label="Password"
          leftIcon={{ type: 'font-awesome', name: 'lock' }}
          onChangeText={(text) => setPassword(text)}
          value={password}
          secureTextEntry={true}
          placeholder="Password"
          autoCapitalize={'none'}
        />
      </View>
      <View style={styles.verticallySpaced}>
        <Input
          label="Confirm Password"
          leftIcon={{ type: 'font-awesome', name: 'lock' }}
          onChangeText={(text) => setPasswordConfirm(text)}
          value={passwordConfirm}
          secureTextEntry={true}
          placeholder="Password"
          autoCapitalize={'none'}
        />
        {(passwordConfirm.length > 0 && !passwordsMatch) && (
        <Text style={styles.pwMatchErrorText}>Passwords do not match</Text>
      )}
      </View>
      <View style={[styles.verticallySpaced, styles.mb20]}>
        <Text style={styles.pickerLabel}>User Type</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={userType}
            onValueChange={(itemValue) => setUserType(itemValue)}
            style={styles.picker}
            dropdownIconColor="#86939e"  // RNEUI default icon color greyish
          >
            <Picker.Item label="Patient" value="Patient" />
            <Picker.Item label="Expert" value="Expert" />
          </Picker>
        </View>
      </View>
      <View style={styles.verticallySpaced}>
        <Button title="Sign up" disabled={loading || !passwordsMatch} onPress={() => signUpWithEmail()} />
      </View>

      {/* New text below the button */}
      <View style={styles.signInTextContainer}>
        <Text style={styles.normalText}>Already have an account? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('SignIn')}>
          <Text style={styles.signInLink}>Sign in here</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
  },
  verticallySpaced: {
    paddingTop: 4,
    paddingBottom: 4,
    alignSelf: 'stretch',
  },
  mt20: {
    marginTop: 20,
  },
  mb20: {
    marginBottom: 10,
  },
  signInTextContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
  },
  normalText: {
    fontSize: 14,
    color: '#444',
  },
  signInLink: {
    fontSize: 14,
    color: '#007AFF',
    textDecorationLine: 'underline',
  },

  pickerLabel: {
    fontSize: 15.5,        // Match Input label font size
    fontWeight: '700',     // Typically semi-bold for labels
    color: '#86939e',      // RNEUI default label color (a soft grey)
    marginBottom: 6,
    paddingHorizontal: 10, // To align with Input horizontal padding
  },

  pickerContainer: {
    borderWidth: 1,
    borderColor: '#d1d5db',   // Light border like Input
    borderRadius: 10,         // Match Input border radius
    backgroundColor: 'white', // Same as Input background
    overflow: 'hidden',       // Important for Android borderRadius clipping
    marginHorizontal: 10,     // same horizontal margin as Inputs
  },

  picker: {
    height: 52,               // Similar height as Input default 
    width: '100%',
    color: '#212121',         // Input text default color (dark grey/black)
    fontSize: 16,             // Input text font size
    paddingHorizontal: 10,    // Same horizontal padding as Inputs
    paddingVertical: 0,      // Vertical padding to center text vertically
  },
  pwMatchErrorText: {
    color: 'red',
    marginBottom: 4,
    marginLeft: 10,
    fontSize: 13,
    fontWeight: '600',
  },
})
