import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, ActivityIndicator, Alert, Modal } from 'react-native';
import { fetchRides, createRide, joinRide, sendInvite, listenToFriends, MOCK_USER } from '../services/firebaseService';
import { COLORS, SIZES, SHADOWS } from '../theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function CompanionScreen() {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [startLocation, setStartLocation] = useState('');
  const [time, setTime] = useState('');
  const [seats, setSeats] = useState('');

  // Invite Modal State
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [friends, setFriends] = useState([]);
  const [selectedRideId, setSelectedRideId] = useState(null);

  useEffect(() => {
    const unsubscribe = fetchRides((data) => {
      setRides(data);
      setLoading(false);
    });
    const unsubFriends = listenToFriends(MOCK_USER.id, setFriends);
    return () => {
      unsubscribe();
      unsubFriends();
    };
  }, []);

  const handleCreateRide = async () => {
    if (!startLocation || !time || !seats) {
      Alert.alert('Error', 'Please fill all ride details');
      return;
    }
    try {
      await createRide(MOCK_USER.id, startLocation, time, parseInt(seats, 10));
      setStartLocation('');
      setTime('');
      setSeats('');
    } catch (e) {
      console.error(e);
    }
  };

  const handleJoinRide = async (ride) => {
    const currentJoinedCount = ride.joinedUsers ? Object.keys(ride.joinedUsers).length : 0;
    try {
      await joinRide(ride.id, MOCK_USER.id, currentJoinedCount, ride.seats);
      Alert.alert('Success', 'You have joined the ride!');
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const handleOpenInvite = (rideId) => {
    setSelectedRideId(rideId);
    setShowInviteModal(true);
  };

  const handleInviteFriend = async (friendId) => {
    try {
      await sendInvite(friendId, MOCK_USER.id, 'ride', selectedRideId);
      Alert.alert('Sent', 'Ride invite sent!');
      setShowInviteModal(false);
    } catch(e) {
      console.error(e);
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" color={COLORS.primary} style={styles.center} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Companion Mode</Text>
      
      <View style={[styles.createCard, SHADOWS.card]}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardTitle}>Offer a Ride</Text>
          <Ionicons name="car-sport" size={24} color={COLORS.primary} />
        </View>
        <TextInput 
          style={styles.input} 
          placeholder="Start Location (e.g., Campus Gate)" 
          value={startLocation} 
          onChangeText={setStartLocation} 
          placeholderTextColor={COLORS.textLight}
        />
        <View style={styles.row}>
          <View style={[styles.inputWrapper, { flex: 1, marginRight: 10 }]}>
            <Ionicons name="time-outline" size={20} color={COLORS.textLight} style={styles.inputIcon} />
            <TextInput style={styles.flexInput} placeholder="5:00 PM" value={time} onChangeText={setTime} placeholderTextColor={COLORS.textLight}/>
          </View>
          <View style={[styles.inputWrapper, { width: 100 }]}>
            <Ionicons name="person-outline" size={20} color={COLORS.textLight} style={styles.inputIcon} />
            <TextInput style={styles.flexInput} placeholder="Seats" keyboardType="numeric" value={seats} onChangeText={setSeats} placeholderTextColor={COLORS.textLight}/>
          </View>
        </View>
        <TouchableOpacity onPress={handleCreateRide}>
          <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={styles.btnPrimary} start={{x:0, y:0}} end={{x:1, y:0}}>
            <Text style={styles.btnText}>Post Ride Request</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Available Rides</Text>
      <FlatList
        data={rides}
        keyExtractor={item => item.id}
        renderItem={({ item }) => {
          const joinedCount = item.joinedUsers ? Object.keys(item.joinedUsers).length : 0;
          const isFull = joinedCount >= item.seats;
          const isJoined = item.joinedUsers && item.joinedUsers[MOCK_USER.id];

          return (
            <View style={[styles.rideCard, SHADOWS.card]}>
              <View style={styles.rideInfoLeft}>
                <Ionicons name="location" size={24} color={COLORS.danger} style={{ marginRight: 10 }} />
                <View>
                  <Text style={styles.rideLocation}>{item.startLocation}</Text>
                  <Text style={styles.rideTime}>{item.time}</Text>
                  <Text style={styles.rideSeats}>{joinedCount} / {item.seats} Seats Filled</Text>
                </View>
              </View>
              <View style={{alignItems: 'flex-end'}}>
                {isJoined && (
                  <TouchableOpacity style={styles.inviteIconBtn} onPress={() => handleOpenInvite(item.id)}>
                    <Ionicons name="person-add" size={16} color={COLORS.primary} />
                  </TouchableOpacity>
                )}
                {isJoined ? (
                  <View style={styles.badgeSuccess}>
                    <Text style={[styles.badgeText, {color: COLORS.success}]}>Joined</Text>
                  </View>
                ) : isFull ? (
                  <View style={styles.badgeDanger}>
                    <Text style={[styles.badgeText, {color: COLORS.danger}]}>Full</Text>
                  </View>
                ) : (
                  <TouchableOpacity style={styles.btnJoin} onPress={() => handleJoinRide(item)}>
                    <Text style={styles.btnJoinText}>Join</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        }}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="car-outline" size={60} color={COLORS.border} />
            <Text style={styles.emptyText}>No rides available right now.</Text>
          </View>
        }
      />

      {/* Invite Friends Modal */}
      <Modal visible={showInviteModal} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Invite to Ride</Text>
                <TouchableOpacity onPress={() => setShowInviteModal(false)}><Ionicons name="close" size={24} color={COLORS.textDark} /></TouchableOpacity>
            </View>
            <FlatList
              data={friends}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <View style={styles.friendRow}>
                  <Text style={{fontWeight: 'bold', fontSize: 16}}>{item.name}</Text>
                  <TouchableOpacity style={styles.btnPrimarySmall} onPress={() => handleInviteFriend(item.id)}>
                    <Text style={{color: '#fff', fontWeight: 'bold'}}>Invite</Text>
                  </TouchableOpacity>
                </View>
              )}
              ListEmptyComponent={<Text style={{textAlign:'center'}}>You have no friends to invite.</Text>}
            />
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: SIZES.padding, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: COLORS.textDark },
  
  createCard: { backgroundColor: COLORS.surface, padding: 20, borderRadius: SIZES.radius, marginBottom: 25 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.textDark },
  
  input: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 12, marginBottom: 15, color: COLORS.textDark, fontSize: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 10 },
  inputIcon: { marginRight: 5 },
  flexInput: { flex: 1, paddingVertical: 12, color: COLORS.textDark, fontSize: 16 },
  
  btnPrimary: { padding: 15, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, color: COLORS.textDark },
  
  rideCard: { backgroundColor: COLORS.surface, padding: 15, borderRadius: SIZES.radius, marginBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rideInfoLeft: { flexDirection: 'row', alignItems: 'center' },
  rideLocation: { fontSize: 16, fontWeight: 'bold', color: COLORS.textDark, marginBottom: 2 },
  rideTime: { color: COLORS.textLight, fontSize: 14, marginBottom: 4 },
  rideSeats: { color: COLORS.secondary, fontSize: 13, fontWeight: 'bold' },
  
  btnJoin: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  btnJoinText: { color: COLORS.primary, fontWeight: 'bold' },
  
  badgeSuccess: { backgroundColor: 'rgba(34, 197, 94, 0.1)', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  badgeDanger: { backgroundColor: 'rgba(239, 68, 68, 0.1)', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  badgeText: { fontWeight: 'bold', fontSize: 13 },

  inviteIconBtn: { padding: 5, marginBottom: 5, borderRadius: 10, backgroundColor: 'rgba(74, 144, 226, 0.1)' },

  emptyContainer: { alignItems: 'center', marginTop: 40 },
  emptyText: { fontSize: 16, color: COLORS.textLight, marginTop: 15, fontWeight: '500' },

  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', backgroundColor: '#fff', borderRadius: 20, padding: 20, maxHeight: '60%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  friendRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  btnPrimarySmall: { backgroundColor: COLORS.primary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }
});
