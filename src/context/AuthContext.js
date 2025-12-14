import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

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
