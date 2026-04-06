import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, ActivityIndicator, Alert } from 'react-native';
import { listenToUser, updateProfile, MOCK_USER } from '../services/firebaseService';
import { COLORS, SIZES, SHADOWS } from '../theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function ProfileScreen() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  // Form State
  const [formData, setFormData] = useState({});

  useEffect(() => {
    const unsubscribe = listenToUser(MOCK_USER.id, (data) => {
      setUser(data);
      setFormData(data || {});
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSave = async () => {
    try {
      await updateProfile(MOCK_USER.id, {
        name: formData.name,
        college: formData.college,
        branch: formData.branch,
        year: formData.year,
        vehicleInfo: formData.vehicleInfo,
      });
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to update profile.');
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" color={COLORS.primary} style={styles.center} />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header Profile Info */}
      <View style={styles.header}>
        <Image style={styles.profileImage} source={{ uri: `https://ui-avatars.com/api/?name=${user?.name?.replace(' ', '+')}&size=128&background=A78BFA&color=fff` }} />
        {!isEditing ? (
          <>
            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.username}>@{user?.username}</Text>
          </>
        ) : (
          <TextInput style={styles.editInput} value={formData.name} onChangeText={(t) => setFormData({...formData, name: t})} placeholder="Full Name" />
        )}
      </View>

      {/* Stats Row */}
      <View style={styles.statsContainer}>
        <View style={[styles.statBox, SHADOWS.card]}>
          <Text style={styles.statNumber}>{user?.ridesGiven || 0}</Text>
          <Text style={styles.statLabel}>Rides Given</Text>
        </View>
        <View style={[styles.statBox, SHADOWS.card]}>
          <Text style={styles.statNumber}>{user?.ridesJoined || 0}</Text>
          <Text style={styles.statLabel}>Rides Joined</Text>
        </View>
        <View style={[styles.statBox, SHADOWS.card]}>
          <Text style={styles.statNumber}>{user?.attendanceStreak || 0} 🔥</Text>
          <Text style={styles.statLabel}>Streak</Text>
        </View>
      </View>

      {/* Details Card */}
      <View style={[styles.card, SHADOWS.card]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Academic Details</Text>
          <Ionicons name="school" size={24} color={COLORS.primary} />
        </View>
        {isEditing ? (
          <>
            <Text style={styles.label}>College</Text>
            <TextInput style={styles.input} value={formData.college} onChangeText={(t) => setFormData({...formData, college: t})} />
            <Text style={styles.label}>Branch</Text>
            <TextInput style={styles.input} value={formData.branch} onChangeText={(t) => setFormData({...formData, branch: t})} />
            <Text style={styles.label}>Year</Text>
            <TextInput style={styles.input} value={formData.year} onChangeText={(t) => setFormData({...formData, year: t})} />
          </>
        ) : (
          <>
            <Text style={styles.detailText}><Text style={styles.detailLabel}>College:</Text> {user?.college}</Text>
            <Text style={styles.detailText}><Text style={styles.detailLabel}>Branch:</Text> {user?.branch || "Not set"}</Text>
            <Text style={styles.detailText}><Text style={styles.detailLabel}>Year:</Text> {user?.year || "Not set"}</Text>
          </>
        )}
      </View>

      <View style={[styles.card, SHADOWS.card]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Vehicle Info</Text>
          <Ionicons name="car" size={24} color={COLORS.secondary} />
        </View>
        {isEditing ? (
          <TextInput style={styles.input} value={formData.vehicleInfo} onChangeText={(t) => setFormData({...formData, vehicleInfo: t})} placeholder="e.g. Honda City (White)" />
        ) : (
          <Text style={styles.detailText}>{user?.vehicleInfo || "No vehicle info added yet."}</Text>
        )}
      </View>

      {/* Action Button */}
      {isEditing ? (
        <TouchableOpacity onPress={handleSave}>
          <LinearGradient colors={[COLORS.success, '#16a34a']} style={styles.primaryBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Text style={styles.btnText}>Save Changes</Text>
          </LinearGradient>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={() => setIsEditing(true)}>
          <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={styles.primaryBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Text style={styles.btnText}>Edit Profile</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SIZES.padding },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: 20 },
  profileImage: { width: 100, height: 100, borderRadius: 50, marginBottom: 10 },
  name: { fontSize: 24, fontWeight: 'bold', color: COLORS.textDark },
  username: { fontSize: 16, color: COLORS.textLight, marginTop: 4 },
  editInput: { fontSize: 20, fontWeight: 'bold', color: COLORS.textDark, borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingBottom: 5, minWidth: 200, textAlign: 'center' },
  
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statBox: { backgroundColor: COLORS.surface, flex: 1, marginHorizontal: 5, paddingVertical: 15, borderRadius: SIZES.radius, alignItems: 'center' },
  statNumber: { fontSize: 20, fontWeight: 'bold', color: COLORS.primary },
  statLabel: { fontSize: 12, color: COLORS.textLight, marginTop: 4 },

  card: { backgroundColor: COLORS.surface, borderRadius: SIZES.radius, padding: 20, marginBottom: 20 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.textDark },
  label: { fontSize: 14, color: COLORS.textLight, marginBottom: 5 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 15, backgroundColor: COLORS.background, color: COLORS.textDark },
  detailText: { fontSize: 16, color: COLORS.textDark, marginBottom: 8 },
  detailLabel: { color: COLORS.textLight, fontWeight: '500' },

  primaryBtn: { paddingVertical: 15, borderRadius: SIZES.radius, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});
