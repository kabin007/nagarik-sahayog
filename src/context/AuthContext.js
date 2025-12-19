import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    // Check if user is already authenticated on app start
    useEffect(() => {
        // For demo purposes, we can auto-authenticate on web to avoid redirect issues
        // In a real app, this would check for stored tokens
        const isWeb = typeof window !== 'undefined' && window.location;
        console.log('AuthProvider - isWeb:', isWeb, 'user:', user);

        // Auto-authenticate web users
        if (isWeb && user === null) {
            // Auto-login demo user on web
            console.log('Auto-authenticating web user');
            // Set user immediately without timeout for faster response
            setUser({ name: 'Demo User', phone: '98XXXXXXXX' });
        }
    }, []); // Only run once on mount

    const login = (phone, password) => {
        setIsLoading(true);
        setTimeout(() => {
            setUser({ name: 'Demo User', phone });
            setIsLoading(false);
        }, 1000);
    };

    const register = (data) => {
        setIsLoading(true);
        setTimeout(() => {
            setUser({ ...data });
            setIsLoading(false);
        }, 1000);
    };

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
