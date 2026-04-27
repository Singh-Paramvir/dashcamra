import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  PermissionsAndroid,
  Platform,
  NativeModules,Dimensions 
} from 'react-native';

const { RecordingModule } = NativeModules;
const { width, height } = Dimensions.get('window');
const BUTTON_SIZE = width * 0.4;
const INNER_SIZE = width * 0.3;

const HomeScreen = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [cameraSide, setCameraSide] = useState('back');
  const [isMicOn, setIsMicOn] = useState(true);
  const [quality, setQuality] = useState('high');



  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        const grants = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.CAMERA,
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ]);
        return (
          grants['android.permission.CAMERA'] === PermissionsAndroid.RESULTS.GRANTED &&
          grants['android.permission.RECORD_AUDIO'] === PermissionsAndroid.RESULTS.GRANTED
        );
      } catch (err) {
        return false;
      }
    }
    return true;
  };

  const startRecording = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) {
      Alert.alert('Permission Error', 'Camera aur Mic permission zaroori hai');
      return;
    }

    try {
      // ✅ Dynamic values pass ho rahi hain ab
      RecordingModule.startRecordingWithConfig({
        cameraType: cameraSide,
        quality: quality, 
        micEnabled: isMicOn,
      });
      setIsRecording(true);
    } catch (e) {
      Alert.alert('Error', 'Recording start nahi hui');
    }
  };

  const stopRecording = () => {
    try {
      RecordingModule.stopRecording();
      setIsRecording(false);
    } catch (e) {
      console.log(e);
    }
  };

  // Helper function for reusable buttons
  const OptionBtn = ({ label, active, onPress }) => (
    <TouchableOpacity 
      style={[styles.miniBtn, active && styles.activeBtn]} 
      onPress={onPress}
      disabled={isRecording}
    >
      <Text style={[styles.btnText, active && styles.activeBtnText]}>{label}</Text>
    </TouchableOpacity>
  );

return (
  <View style={styles.container}>
    <StatusBar barStyle="light-content" backgroundColor="#0A0D0C" />

    {/* REC AREA */}
    <View style={styles.controlArea}>

      <TouchableOpacity
        activeOpacity={0.85}
        style={[
          styles.recOuter,
          isRecording && styles.recOuterActive
        ]}
        onPress={isRecording ? stopRecording : startRecording}
      >
        <View style={styles.recInner}>
          <Text style={styles.recText}>
            {isRecording ? 'STOP' : 'REC'}
          </Text>
        </View>
      </TouchableOpacity>

      <Text style={styles.tapText}>
        TAP TO START RECORDING
      </Text>

    </View>

    {/* BULB */}
    <View
      style={[
        styles.bulb,
        { backgroundColor: isRecording ? '#FFD700' : '#2a2a2a' },
      ]}
    />

    {/* CARD */}
    <View style={styles.mainCard}>
      <Text style={styles.sectionTitle}>CONFIGURATIONS</Text>

      <View style={styles.settingRow}>
        <Text style={styles.label}>Lens</Text>
        <View style={styles.btnGroup}>
          <OptionBtn label="BACK" active={cameraSide === 'back'} onPress={() => setCameraSide('back')} />
          <OptionBtn label="FRONT" active={cameraSide === 'front'} onPress={() => setCameraSide('front')} />
        </View>
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.label}>Audio</Text>
        <View style={styles.btnGroup}>
          <OptionBtn label="ON" active={isMicOn} onPress={() => setIsMicOn(true)} />
          <OptionBtn label="OFF" active={!isMicOn} onPress={() => setIsMicOn(false)} />
        </View>
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.label}>Format</Text>
        <View style={styles.btnGroup}>
          <OptionBtn label="1080P" active={quality === 'high'} onPress={() => setQuality('high')} />
          <OptionBtn label="720P" active={quality === 'low'} onPress={() => setQuality('low')} />
        </View>
      </View>
    </View>

  </View>
);
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0D0C',
    paddingHorizontal: width * 0.06,
    paddingTop: height * 0.05,
  },

  controlArea: {
    alignItems: 'center',
    marginBottom: height * 0.04,
  },

  // 🔥 REC BUTTON
  recOuter: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F1413',

    shadowColor: '#00E676',
    shadowOpacity: 0.25,
    shadowRadius: 25,
    elevation: 15,
  },

  recOuterActive: {
    shadowColor: '#ff3b3b',
  },

  recInner: {
    width: INNER_SIZE,
    height: INNER_SIZE,
    borderRadius: INNER_SIZE / 2,
    backgroundColor: '#1DB954',
    alignItems: 'center',
    justifyContent: 'center',
  },

  recText: {
    color: '#fff',
    fontSize: width * 0.065,
    fontWeight: '900',
    letterSpacing: 1,
  },

  tapText: {
    color: '#8a9a95',
    marginTop: 20,
    fontSize: width * 0.032,
    letterSpacing: 1,
  },

  // 🔥 BULB (FIXED POSITION)
  bulb: {
    position: 'absolute',
    top: height * 0.12,
    right: 20,
    width: 14,
    height: 14,
    borderRadius: 7,

    shadowColor: '#FFD700',
    shadowOpacity: 0.9,
    shadowRadius: 12,
    elevation: 10,
  },

  // 🔥 CARD
  mainCard: {
    backgroundColor: '#161616',
    borderRadius: 20,
    padding: width * 0.05,
    borderWidth: 1,
    borderColor: '#222',

    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },

  sectionTitle: {
    color: '#444',
    fontSize: width * 0.03,
    fontWeight: 'bold',
    marginBottom: 20,
    letterSpacing: 2,
  },

  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 25,
  },

  label: {
    color: '#888',
    fontSize: width * 0.035,
    fontWeight: '600',
  },

  // 🔥 FIXED BIG ISSUE (responsive width)
  btnGroup: {
    flexDirection: 'row',
    backgroundColor: '#0D0D0D',
    borderRadius: 12,
    padding: 4,
    width: width * 0.4,
  },

  miniBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },

  activeBtn: {
    backgroundColor: '#222',
  },

  btnText: {
    color: '#555',
    fontSize: width * 0.03,
    fontWeight: 'bold',
  },

  activeBtnText: {
    color: '#00E676',
  },
});

export default HomeScreen;


