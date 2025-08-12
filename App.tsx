import AuthNavigation from './navigation/AuthStack';
import PatientNavigation from './navigation/PatientStack';
import ExpertNavigation from './navigation/ExpertStack';
import Navbar from './components/Navbar';
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { View, Text } from 'react-native';

const Main = () => {
    const { session } = useAuth();
    /*
    Example output of session

    {
        "access_token": "TOKEN HERE",
        "expires_at": 1754692664,
        ...
        "user": {
            "app_metadata": {...}
            ...
            "user_metadata": {
                "email": "test@test.com",
                "email_verified": true,
                "phone_verified": false,
                "sub": "88fb42c0-986d-4703-bf08-acc15bf967d9",
                "user_type": "patient"
            }
        }
    }
    */

    let content = <AuthNavigation />;
    if (session) {
        let userType: string = session.user.user_metadata.user_type?.toLowerCase();
        if (userType === "patient") {
            content = <PatientNavigation />
        } else if (userType === "expert") {
            content = <ExpertNavigation />
        }
    } 
    return (
        <View style={{ flex: 1 }}>
          {content}
        </View>
    );
}

export default function App() {
    return (
      <AuthProvider>
          <Navbar />
          <Main />
      </AuthProvider>
    );
}
