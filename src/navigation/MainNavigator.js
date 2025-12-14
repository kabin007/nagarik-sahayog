import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import TabNavigator from './TabNavigator';
import ReportScreen from '../screens/ReportScreen';

import ServiceDetailScreen from '../screens/ServiceDetailScreen';
import EmergencyTrackingScreen from '../screens/EmergencyTrackingScreen';

const Stack = createStackNavigator();

const MainNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="MainTabs" component={TabNavigator} />
            <Stack.Screen
                name="Report"
                component={ReportScreen}
                options={{ presentation: 'modal' }}
            />
            <Stack.Screen name="ServiceDetail" component={ServiceDetailScreen} />
            <Stack.Screen name="EmergencyTracking" component={EmergencyTrackingScreen} />
        </Stack.Navigator>
    );
};

export default MainNavigator;
