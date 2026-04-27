import React, { useEffect } from 'react';
import {
  StatusBar,
  Platform,
  Alert,
  View,
  Text,
  Image,
  Dimensions,
} from 'react-native';

import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import Icon from 'react-native-vector-icons/Feather';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import VideosScreen from './src/screens/VideosScreen';
import ScheduleScreen from './src/screens/ScheduleScreen';

const Tab = createBottomTabNavigator();

// 🔥 FULL RESPONSIVE SETUP
const { width, height } = Dimensions.get('window');

const ICON_SIZE = width * 0.065;
const HEADER_ICON = width * 0.09;
const FONT_SIZE = width * 0.04;
const TAB_HEIGHT = height * 0.085;

export default function App() {

  useEffect(() => {
    askPermissions();
  }, []);

  const askPermissions = async () => {
    if (Platform.OS === 'android') {
      const cameraStatus = await request(PERMISSIONS.ANDROID.CAMERA);
      const micStatus = await request(PERMISSIONS.ANDROID.RECORD_AUDIO);

      if (cameraStatus !== RESULTS.GRANTED || micStatus !== RESULTS.GRANTED) {
        Alert.alert(
          "Permissions Required",
          "Settings mein jaakar Camera/Mic allow karo."
        );
      }
    }
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor="#0A0D0C" />

      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({

            headerShown: true,

            // 🔥 HEADER STYLE
            headerStyle: {
              backgroundColor: '#0E1312',
              elevation: 0,
              shadowOpacity: 0,
            },

            // 🔥 RESPONSIVE HEADER TITLE
            headerTitle: () => {

              let title = 'SafeBox Recorder';

              if (route.name === 'My Videos') {
                title = 'My Videos';
              } else if (route.name === 'Schedule') {
                title = 'Schedule Video';
              }

              return (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Image
                    source={require('./src/assets/icon.png')}
                    style={{
                      width: HEADER_ICON,
                      height: HEADER_ICON,
                      marginRight: width * 0.025,
                      borderRadius: 8,
                    }}
                  />
                  <Text
                    style={{
                      color: '#cfd8d6',
                      fontSize: FONT_SIZE,
                      fontWeight: '600',
                    }}
                  >
                    {title}
                  </Text>
                </View>
              );
            },

            headerTitleAlign: 'left',

            // 🔥 RESPONSIVE TAB BAR
            tabBarStyle: {
              backgroundColor: '#0E1312',
              borderTopWidth: 0,
              height: TAB_HEIGHT,
              paddingBottom: height * 0.01,
            },

            tabBarLabelStyle: {
              fontSize: width * 0.028,
              marginTop: -4,
            },

            tabBarActiveTintColor: '#1DB954',
            tabBarInactiveTintColor: '#5c6663',
          })}
        >

          {/* RECORD */}
          <Tab.Screen
            name="Record"
            component={HomeScreen}
            options={{
              title: 'Dashcam',
              tabBarIcon: ({ color }) => (
                <Icon name="circle" color={color} size={ICON_SIZE} />
              ),
            }}
          />

          {/* VIDEOS */}
          <Tab.Screen
            name="My Videos"
            component={VideosScreen}
            options={{
              title: 'Gallery',
              tabBarIcon: ({ color }) => (
                <Icon name="video" color={color} size={ICON_SIZE} />
              ),
            }}
          />

          {/* SCHEDULE */}
          <Tab.Screen
            name="Schedule"
            component={ScheduleScreen}
            options={{
              title: 'Auto-Record',
              tabBarIcon: ({ color }) => (
                <Icon name="clock" color={color} size={ICON_SIZE} />
              ),
            }}
          />

        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}