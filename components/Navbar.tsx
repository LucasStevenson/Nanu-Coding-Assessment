import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar, Platform } from 'react-native';
import { useAuth } from "../contexts/AuthContext";

const Navbar = () => {
  const { session, signOut } = useAuth();
  
  // Set status bar to be translucent on Android
  if (Platform.OS === 'android') {
    StatusBar.setTranslucent(true);
  }
  
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#4f46e5" barStyle="light-content" translucent={Platform.OS === 'android'} />
      <View style={styles.navbar}>
        {/* Left side - App title */}
        <Text style={styles.title}>
          Nanu Assessment
        </Text>

        {/* Right side - Sign out button. Only show if user is logged in */}
        {session && 
        <TouchableOpacity
          onPress={signOut}
          style={styles.signOutButton}
          activeOpacity={0.8}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
        }
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#4f46e5',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  navbar: {
    backgroundColor: '#4f46e5',
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  signOutButton: {
    backgroundColor: '#4338ca',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  signOutText: {
    color: 'white',
    fontWeight: '500',
  },
});

export default Navbar;
