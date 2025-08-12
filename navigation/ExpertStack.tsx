import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ClientsDashboard from '../screens/ClientsDashboard';

const ExpertStack = createNativeStackNavigator({
  screenOptions: {
    headerShown: false,
  },
  screens: {
    Clients: {
      screen: ClientsDashboard,
    },
  },
});

const ExpertNavigation = createStaticNavigation(ExpertStack);
export default ExpertNavigation;
