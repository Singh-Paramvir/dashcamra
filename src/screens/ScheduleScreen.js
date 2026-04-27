import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';

const { width, height } = Dimensions.get('window');

const ScheduleScreen = () => {

  // 🔥 subtle animation
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <View style={styles.container}>

      <Animated.View style={{ opacity: fadeAnim, alignItems: 'center' }}>

        {/* 🔥 ICON (emoji simple & clean) */}
        <Text style={styles.icon}>⏳</Text>

        {/* TITLE */}
        <Text style={styles.title}>Coming Soon</Text>

        {/* SUBTEXT */}
        <Text style={styles.subtitle}>
          Auto recording & scheduling features will be available soon.
        </Text>

      </Animated.View>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0D0C',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: width * 0.1,
  },

  icon: {
    fontSize: width * 0.18,
    marginBottom: 20,
  },

  title: {
    color: '#1DB954',
    fontSize: width * 0.07,
    fontWeight: '800',
    marginBottom: 10,
  },

  subtitle: {
    color: '#8a9a95',
    fontSize: width * 0.035,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default ScheduleScreen;

// import React, { useState, useEffect } from 'react';
// import {
//   View, Text, StyleSheet, TouchableOpacity,
//   Alert, NativeModules, TextInput, ScrollView, Keyboard
// } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// const { RecordingModule } = NativeModules;

// const ScheduleScreen = () => {
//   const [hour, setHour] = useState('');
//   const [minute, setMinute] = useState('');
//   const [ampm, setAmpm] = useState('AM');

//   const [duration, setDuration] = useState('1');
//   const [customDuration, setCustomDuration] = useState('');

//   const [cameraSide, setCameraSide] = useState('back');
//   const [isMicOn, setIsMicOn] = useState(true);

//   const [schedules, setSchedules] = useState([]);

//   useEffect(() => {
//     loadSchedules();
//   }, []);

//   const loadSchedules = async () => {
//     try {
//       const saved = await AsyncStorage.getItem('dash_schedules');
//       if (saved) setSchedules(JSON.parse(saved));
//     } catch (e) {
//       console.log("Load error", e);
//     }
//   };

//  const addSchedule = async () => {
//   if (!hour || !minute) {
//     Alert.alert("Error", "Time daal bhai");
//     return;
//   }

//   let h = parseInt(hour);
//   const m = parseInt(minute);

//   if (ampm === 'PM' && h < 12) h += 12;
//   if (ampm === 'AM' && h === 12) h = 0;

//   const scheduledDate = new Date();
//   scheduledDate.setHours(h, m, 0, 0);

//   if (scheduledDate <= new Date()) {
//     scheduledDate.setDate(scheduledDate.getDate() + 1);
//   }

//   const timestamp = scheduledDate.getTime();

//   // ✅ AB YAHAN LOGS LAGAO
//   console.log("🕒 Selected Time:", hour, minute, ampm);
//   console.log("🕒 Final Date:", scheduledDate.toString());
//   console.log("🕒 Timestamp:", timestamp);

//   const finalDur = customDuration
//     ? parseInt(customDuration)
//     : parseInt(duration);

//   try {
//     await RecordingModule.scheduleRecording(
//       timestamp,
//       {
//         cameraType: cameraSide,
//         quality: 'high',
//         micEnabled: isMicOn,
//         duration: finalDur
//       }
//     );

//     console.log("✅ Native schedule called");

//     const newEntry = {
//       id: Date.now().toString(),
//       displayTime: `${hour.padStart(2, '0')}:${minute.padStart(2, '0')} ${ampm}`,
//       duration: finalDur,
//       config: { cameraType: cameraSide }
//     };

//     const updated = [...schedules, newEntry];
//     setSchedules(updated);
//     await AsyncStorage.setItem('dash_schedules', JSON.stringify(updated));

//     Alert.alert("✅ Scheduled successfully");

//     setHour('');
//     setMinute('');
//     setCustomDuration('');
//     Keyboard.dismiss();

//   } catch (e) {
//     console.log("❌ Schedule error:", e);
//     Alert.alert("Error", "Schedule failed");
//   }
// };

//   const checkPermissionAndSchedule = async () => {
//   try {
//     const canSchedule = await RecordingModule.canScheduleExactAlarms();

//     if (!canSchedule) {
//       Alert.alert(
//         "Permission Required",
//         "Allow Exact Alarm for scheduling",
//         [
//           {
//             text: "Allow",
//             onPress: () => RecordingModule.requestExactAlarmPermission()
//           }
//         ]
//       );
//       return;
//     }

//     addSchedule(); // 👈 yahi tera original function

//   } catch (e) {
//     console.log(e);
//   }
// };

//   const removeSchedule = async (id) => {
//     const filtered = schedules.filter(s => s.id !== id);
//     setSchedules(filtered);
//     await AsyncStorage.setItem('dash_schedules', JSON.stringify(filtered));
//   };

//   const OptionBtn = ({ label, active, onPress }) => (
//     <TouchableOpacity
//       style={[styles.miniBtn, active && styles.activeBtn]}
//       onPress={onPress}
//     >
//       <Text style={[styles.btnText, active && styles.activeBtnText]}>
//         {label}
//       </Text>
//     </TouchableOpacity>
//   );

//   return (
//     <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">

//       <Text style={styles.headerText}>SCHEDULE DASHCAM</Text>

//       <View style={styles.card}>

//         {/* TIME */}
//         <View style={styles.timeInputRow}>
//           <TextInput
//             style={styles.input}
//             placeholder="12"
//             placeholderTextColor="#333"
//             keyboardType="numeric"
//             maxLength={2}
//             value={hour}
//             onChangeText={setHour}
//           />

//           <Text style={styles.colon}>:</Text>

//           <TextInput
//             style={styles.input}
//             placeholder="00"
//             placeholderTextColor="#333"
//             keyboardType="numeric"
//             maxLength={2}
//             value={minute}
//             onChangeText={setMinute}
//           />

//           <TouchableOpacity
//             style={styles.ampmBtn}
//             onPress={() => setAmpm(ampm === 'AM' ? 'PM' : 'AM')}
//           >
//             <Text style={styles.ampmText}>{ampm}</Text>
//           </TouchableOpacity>
//         </View>

//         {/* DURATION */}
//         <Text style={styles.labelTitle}>Duration</Text>
//         <View style={styles.settingRow}>
//           {['1', '2', '5', '10'].map(d => (
//             <OptionBtn
//               key={d}
//               label={`${d} MIN`}
//               active={duration === d && !customDuration}
//               onPress={() => {
//                 setDuration(d);
//                 setCustomDuration('');
//               }}
//             />
//           ))}
//         </View>

//         {/* CUSTOM */}
//         <TextInput
//           style={styles.customInput}
//           placeholder="Custom Minutes"
//           placeholderTextColor="#444"
//           keyboardType="numeric"
//           value={customDuration}
//           onChangeText={setCustomDuration}
//         />

//         {/* CAMERA + MIC */}
//         <View style={[styles.settingRow, { marginTop: 15 }]}>
//           <OptionBtn
//             label="BACK"
//             active={cameraSide === 'back'}
//             onPress={() => setCameraSide('back')}
//           />
//           <OptionBtn
//             label="FRONT"
//             active={cameraSide === 'front'}
//             onPress={() => setCameraSide('front')}
//           />
//           <OptionBtn
//             label="MIC ON"
//             active={isMicOn}
//             onPress={() => setIsMicOn(true)}
//           />
//           <OptionBtn
//             label="MIC OFF"
//             active={!isMicOn}
//             onPress={() => setIsMicOn(false)}
//           />
//         </View>

//         {/* BUTTON */}
//         <TouchableOpacity style={styles.addBtn} onPress={checkPermissionAndSchedule}>
//           <Text style={styles.addBtnText}>SET SCHEDULE</Text>
//         </TouchableOpacity>

//       </View>

//       {/* LIST */}
//       <Text style={styles.subHeader}>QUEUED RECORDINGS</Text>

//       {schedules.map(item => (
//         <View key={item.id} style={styles.scheduleItem}>
//           <View>
//             <Text style={styles.itemTime}>{item.displayTime}</Text>
//             <Text style={styles.itemDetail}>
//               {item.duration} MIN • {item.config.cameraType.toUpperCase()}
//             </Text>
//           </View>

//           <TouchableOpacity onPress={() => removeSchedule(item.id)}>
//             <Text style={{ color: '#ff4444', fontWeight: 'bold' }}>
//               CANCEL
//             </Text>
//           </TouchableOpacity>
//         </View>
//       ))}

//       <View style={{ height: 40 }} />
//     </ScrollView>
//   );
// };

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#000', padding: 20 },

//   headerText: {
//     color: '#00E676',
//     fontSize: 22,
//     textAlign: 'center',
//     marginBottom: 20,
//     fontWeight: 'bold'
//   },

//   card: {
//     backgroundColor: '#111',
//     borderRadius: 20,
//     padding: 20
//   },

//   timeInputRow: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center'
//   },

//   input: {
//     backgroundColor: '#000',
//     width: 60,
//     height: 60,
//     color: '#00E676',
//     fontSize: 24,
//     textAlign: 'center',
//     borderRadius: 10
//   },

//   colon: { color: '#fff', marginHorizontal: 5 },

//   ampmBtn: {
//     backgroundColor: '#00E676',
//     padding: 10,
//     marginLeft: 10,
//     borderRadius: 10
//   },

//   ampmText: { color: '#000', fontWeight: 'bold' },

//   labelTitle: {
//     color: '#666',
//     textAlign: 'center',
//     marginTop: 15
//   },

//   settingRow: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     gap: 6,
//     marginTop: 10,
//     flexWrap: 'wrap'
//   },

//   miniBtn: {
//     padding: 8,
//     backgroundColor: '#000',
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: '#333'
//   },

//   activeBtn: {
//     borderColor: '#00E676'
//   },

//   btnText: { color: '#555', fontSize: 10 },
//   activeBtnText: { color: '#00E676' },

//   customInput: {
//     backgroundColor: '#000',
//     marginTop: 10,
//     padding: 10,
//     color: '#fff',
//     borderRadius: 10
//   },

//   addBtn: {
//     backgroundColor: '#00E676',
//     padding: 15,
//     marginTop: 20,
//     borderRadius: 12
//   },

//   addBtnText: {
//     textAlign: 'center',
//     color: '#000',
//     fontWeight: 'bold'
//   },

//   subHeader: {
//     color: '#666',
//     marginTop: 25,
//     marginBottom: 10
//   },

//   scheduleItem: {
//     backgroundColor: '#111',
//     padding: 15,
//     borderRadius: 10,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 10
//   },

//   itemTime: { color: '#fff', fontSize: 18 },
//   itemDetail: { color: '#666', fontSize: 12 }
// });

// export default ScheduleScreen;