import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { ref, onValue } from 'firebase/database';
import { auth, database } from './firebase';
import Dashboard from './Dashboard';
import LoginView from './views/Login';
import SignupView from './views/Signup';
import SplashScreen from './components/SplashScreen';
import { User, Church } from './types';

type AuthPage = 'login' | 'signup';

const App: React.FC = () => {
    const [authPage, setAuthPage] = useState<AuthPage>('login');
    const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
    const [userData, setUserData] = useState<User | null>(null);
    const [churchData, setChurchData] = useState<Church | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setCurrentUser(user);
            if (!user) {
                // Delay setting loading to false to avoid flicker on logout
                setTimeout(() => setIsLoading(false), 500);
                setUserData(null);
                setChurchData(null);
            }
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        let userUnsubscribe = () => {};
        let churchUnsubscribe = () => {};

        if (currentUser) {
            const userRef = ref(database, `users/${currentUser.uid}`);
            userUnsubscribe = onValue(userRef, (snapshot) => {
                const data = snapshot.val();
                if (data) {
                    const loadedUserData = { id: currentUser.uid, ...data };
                    setUserData(loadedUserData);
                    
                    // Now fetch church data
                    if (loadedUserData.churchId) {
                        const churchRef = ref(database, `churches/${loadedUserData.churchId}`);
                        churchUnsubscribe = onValue(churchRef, (churchSnapshot) => {
                            const churchDataPayload = churchSnapshot.val();
                            if(churchDataPayload) {
                                setChurchData({ id: loadedUserData.churchId, ...churchDataPayload });
                            }
                             // Delay setting loading to false to allow splash screen to show
                            setTimeout(() => setIsLoading(false), 1000);
                        });
                    } else {
                         setTimeout(() => setIsLoading(false), 1000);
                    }
                } else {
                     setTimeout(() => setIsLoading(false), 1000);
                }
            });
        } else {
            setIsLoading(false);
        }

        return () => {
            userUnsubscribe();
            churchUnsubscribe();
        };
    }, [currentUser]);

    const handleLogout = () => {
        auth.signOut();
    };

    if (isLoading) {
        return <SplashScreen />;
    }

    if (!currentUser || !userData) {
        switch (authPage) {
            case 'login':
                return <LoginView onSwitchToSignup={() => setAuthPage('signup')} />;
            case 'signup':
                return <SignupView onSwitchToLogin={() => setAuthPage('login')} />;
            default:
                return <LoginView onSwitchToSignup={() => setAuthPage('signup')} />;
        }
    }

    return <Dashboard user={userData} church={churchData} onLogout={handleLogout} />;
};

export default App;