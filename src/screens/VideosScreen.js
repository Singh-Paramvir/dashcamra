import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, Image,
  TouchableOpacity, RefreshControl, Modal, Alert, Dimensions
} from 'react-native';
import { CameraRoll } from "@react-native-camera-roll/camera-roll";
import Video from 'react-native-video';
import { useFocusEffect } from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import RNFS from 'react-native-fs';
import { BlurView } from '@react-native-community/blur';  

const { width, height } = Dimensions.get('window');

const VideosScreen = () => {
  const [videos, setVideos] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [sizes, setSizes] = useState({});
  const [deleteUri, setDeleteUri] = useState(null);

  const loadVideos = async () => {
    try {
      const result = await CameraRoll.getPhotos({
        first: 50,
        assetType: 'Videos',
      });
      setVideos(result.edges);
      const sizeMap = {};

    for (let item of result.edges) {
      const uri = item.node.image.uri;
      sizeMap[uri] = await getFileSize(uri);
    }

    setSizes(sizeMap);
    } catch (error) {
      Alert.alert("Error", "Gallery se videos nahi mil rahi hain.");
    }
  };

  useFocusEffect(
  useCallback(() => {
    loadVideos();
  }, [])
);

const getFileSize = async (uri) => {
  try {
    const stat = await RNFS.stat(uri);
    const sizeInMB = (stat.size / (1024 * 1024)).toFixed(2);
    return sizeInMB + ' MB';
  } catch (e) {
    return 'N/A';
  }
};

  const deleteVideo = (uri) => {
  setDeleteUri(uri);
};
const confirmDelete = async () => {
  try {
    await CameraRoll.deletePhotos([deleteUri]);
    setDeleteUri(null);
    loadVideos();
  } catch {
    setDeleteUri(null);
    // Alert.alert("Error", "Delete failed.");
  }
};

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadVideos().then(() => setRefreshing(false));
  }, []);

  const renderVideoItem = ({ item }) => {
    const uri = item.node.image.uri;
   const fileSize = item.node.image.fileSize;



    return (
      <View style={styles.card}>

        <TouchableOpacity
          style={styles.cardContent}
          onPress={() => setSelectedVideo(uri)}
        >
          <Image source={{ uri }} style={styles.thumb} />

          <View style={styles.details}>
            <Text style={styles.videoName} numberOfLines={1}>
              Dashcam_{new Date(item.node.timestamp * 1000).toLocaleTimeString()}
            </Text>
            <Text style={styles.videoSize}>
  {sizes[uri] || 'Loading...'}
</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => deleteVideo(uri)}
        >
          <Text style={styles.deleteIcon}>🗑</Text>
        </TouchableOpacity>

      </View>
    );
  };

  return (
    <View style={styles.container}>

      {/* <Text style={styles.header}>My Recordings</Text> */}

      <FlatList
        data={videos}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderVideoItem}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#1DB954"
          />
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No recordings found. Start recording from Dashcam.
          </Text>
        }
      />

      {/* PLAYER */}
      <Modal visible={!!selectedVideo} animationType="fade">
        <View style={styles.modalBody}>
          {selectedVideo && (
            <Video
              source={{ uri: selectedVideo }}
              style={styles.fullVideo}
              controls
              resizeMode="contain"
              onEnd={() => setSelectedVideo(null)}
            />
          )}

          <TouchableOpacity
  style={styles.closeButton}
  onPress={() => setSelectedVideo(null)}
>
  <Feather name="arrow-left" size={22} color="#000" />
</TouchableOpacity>
        </View>
      </Modal>


      <Modal transparent animationType="fade" visible={!!deleteUri}>

  <View style={styles.modalOverlay}>

    {/* 🔥 BLUR BACKGROUND */}
    <BlurView
      style={StyleSheet.absoluteFill}
      blurType="dark"
      blurAmount={8}
      reducedTransparencyFallbackColor="rgba(0,0,0,0.7)"
    />

    <View style={styles.deleteCard}>

      {/* 🔥 TOP ACCENT LINE */}
      <View style={styles.topLine} />

      <Text style={styles.deleteTitle}>Delete Video?</Text>

      <Text style={styles.deleteText}>
        This action cannot be undone.
      </Text>

      <View style={styles.deleteActions}>

        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => setDeleteUri(null)}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteConfirmBtn}
          onPress={confirmDelete}
        >
          <Text style={styles.deleteConfirmText}>Delete</Text>
        </TouchableOpacity>

      </View>

    </View>

  </View>
</Modal>

    </View>
  );
};

const styles = StyleSheet.create({

  container: {
  flex: 1,
  backgroundColor: '#0A0D0C',
  paddingHorizontal: width * 0.05,
  paddingTop: height * 0.03, // 🔥 ye add karo
},

  // header: {
  //   color: '#1DB954',
  //   fontSize: width * 0.065,
  //   fontWeight: '800',
  //   marginVertical: height * 0.02,
  // },

  // 🔥 CARD
  card: {
    flexDirection: 'row',
    backgroundColor: '#161616',
    borderRadius: 16,
    marginBottom: 12,
    alignItems: 'center',

    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },

  cardContent: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'center',
    padding: width * 0.03,
  },

  thumb: {
    width: width * 0.22,
    height: width * 0.14,
    borderRadius: 8,
    backgroundColor: '#222',
  },

  details: {
    marginLeft: 12,
    flex: 1,
  },

  videoName: {
    color: '#fff',
    fontWeight: '600',
    fontSize: width * 0.035,
  },

  videoSize: {
    color: '#7c8b87',
    fontSize: width * 0.03,
    marginTop: 4,
  },

  deleteBtn: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },

  deleteIcon: {
    fontSize: width * 0.05,
  },

  emptyText: {
    color: '#666',
    textAlign: 'center',
    marginTop: height * 0.2,
    fontSize: width * 0.04,
  },

  modalBody: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
  },

  fullVideo: {
    width: width,
    height: height * 0.75,
  },
closeButton: {
  position: 'absolute',
  top: 50,
  left: 20,
  backgroundColor: '#1DB954',
  width: 40,
  height: 40,
  borderRadius: 20,
  alignItems: 'center',
  justifyContent: 'center',

  shadowColor: '#1DB954',
  shadowOpacity: 0.4,
  shadowRadius: 10,
  elevation: 8,
},

  closeText: {
    color: '#000',
    fontWeight: '700',
  },
  modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.6)',
  justifyContent: 'center',
  alignItems: 'center',
},

modalOverlay: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
},

deleteCard: {
  width: width * 0.88,
  minHeight: height * 0.22, // 🔥 height increase
  backgroundColor: '#161616',
  borderRadius: 22,
  padding: 22,

  borderWidth: 1,
  borderColor: '#1DB95430',

  shadowColor: '#000',
  shadowOpacity: 0.5,
  shadowRadius: 15,
  elevation: 12,
},

// 🔥 green accent
topLine: {
  height: 4,
  width: 50,
  backgroundColor: '#1DB954',
  borderRadius: 10,
  alignSelf: 'center',
  marginBottom: 15,
},

deleteTitle: {
  color: '#fff',
  fontSize: width * 0.048,
  fontWeight: '700',
  textAlign: 'center',
  marginBottom: 10,
},

deleteText: {
  color: '#8a9a95',
  fontSize: width * 0.034,
  textAlign: 'center',
  marginBottom: 25,
},

deleteActions: {
  flexDirection: 'row',
  justifyContent: 'space-between',
},

cancelBtn: {
  flex: 1,
  marginRight: 10,
  paddingVertical: 14,
  borderRadius: 14,
  backgroundColor: '#0F1413',
  alignItems: 'center',
},

cancelText: {
  color: '#8a9a95',
  fontWeight: '600',
},

deleteConfirmBtn: {
  flex: 1,
  marginLeft: 10,
  paddingVertical: 14,
  borderRadius: 14,
  backgroundColor: '#ff3b3b',
  alignItems: 'center',
},

deleteConfirmText: {
  color: '#fff',
  fontWeight: '700',
},
});

export default VideosScreen;