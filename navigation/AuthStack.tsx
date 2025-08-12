import {createStaticNavigation} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import SignInScreen from '../screens/SignIn';
import SignUpScreen from '../screens/SignUp';

const AuthStack = createNativeStackNavigator({
    screenOptions: {
    headerStyle: {
      backgroundColor: 'white',
      shadowColor: 'transparent',
      elevation: 0,
      borderBottomWidth: 1,
      borderBottomColor: '#e9ecef',
    },
    headerTitleStyle: {
      fontWeight: 'bold',
      fontSize: 24,
      color: '#333',
    },
    headerTitleAlign: 'left',
  },
  screens: {
    SignIn: {
      screen: SignInScreen,
      options: {
          title: 'Login',
          headerBackVisible: false
      }
    },
    SignUp: {
      screen: SignUpScreen,
      options: {
          title: 'Create an account',
          headerBackVisible: false
      }
    },
  },
});

const AuthNavigation = createStaticNavigation(AuthStack);
export default AuthNavigation;
