import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, ActivityIndicator, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { listenToUser, updateAttendanceStatus, MOCK_USER } from '../services/firebaseService';
import { COLORS, SIZES, SHADOWS } from '../theme';

export default function HomeScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Animation for toggle
  const toggleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const unsubscribe = listenToUser(MOCK_USER.id, (data) => {
      setUser(data);
      setLoading(false);
      // Animate Toggle based on initial fetch
      Animated.timing(toggleAnim, {
        toValue: data?.comingTomorrow ? 1 : 0,
        duration: 300,
        useNativeDriver: false
      }).start();
    });
    return () => unsubscribe();
  }, []);

  const handleToggle = async () => {
    const newValue = !user?.comingTomorrow;
    Animated.timing(toggleAnim, {
      toValue: newValue ? 1 : 0,
      duration: 300,
      useNativeDriver: false
    }).start();
    try {
      await updateAttendanceStatus(MOCK_USER.id, newValue);
    } catch(e) {
      console.error(e);
      // Revert if error
      Animated.timing(toggleAnim, {
        toValue: user?.comingTomorrow ? 1 : 0,
        duration: 300,
        useNativeDriver: false
      }).start();
    }
  };

  const toggleBackgroundColor = toggleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#E2E8F0', COLORS.success]
  });

  const toggleCirclePosition = toggleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 26]
  });

  if (loading) {
    return <ActivityIndicator size="large" color={COLORS.primary} style={styles.center} />;
  }

  return (
    <View style={styles.container}>
      {/* Greeting Card */}
      <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={[styles.greetingCard, SHADOWS.light]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <View style={styles.greetingHeader}>
          <View>
            <Text style={styles.greetingText}>Good Morning,</Text>
            <Text style={styles.nameText}>{user?.name} 👋</Text>
          </View>
          <Image source={{ uri: 'https://ui-avatars.com/api/?name=Kundan+Jha&background=random' }} style={styles.avatar} />
        </View>
        <Text style={styles.collegeText}>{user?.college} • {user?.branch}</Text>
      </LinearGradient>

      {/* Attendance Widget */}
      <View style={[styles.card, SHADOWS.card]}>
        <View style={styles.attendanceRow}>
          <View>
            <Text style={styles.cardTitle}>Campus Attendance</Text>
            <Text style={styles.cardSubtitle}>Are you coming tomorrow?</Text>
          </View>
          <TouchableOpacity activeOpacity={0.8} onPress={handleToggle}>
            <Animated.View style={[styles.toggleBackground, { backgroundColor: toggleBackgroundColor }]}>
              <Animated.View style={[styles.toggleCircle, { transform: [{ translateX: toggleCirclePosition }] }]} />
            </Animated.View>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionGrid}>
        <TouchableOpacity style={[styles.actionCard, SHADOWS.card]} onPress={() => navigation.navigate('Groups')}>
          <LinearGradient colors={['#fff', '#f8fafc']} style={styles.actionGradient}>
            <Ionicons name="people" size={32} color={COLORS.primary} />
            <Text style={styles.actionText}>Groups</Text>
          </LinearGradient>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.actionCard, SHADOWS.card]} onPress={() => navigation.navigate('Rides')}>
          <LinearGradient colors={['#fff', '#f8fafc']} style={styles.actionGradient}>
            <Ionicons name="car" size={32} color={COLORS.secondary} />
            <Text style={styles.actionText}>Rides</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionCard, SHADOWS.card]} onPress={() => navigation.navigate('Chat')}>
          <LinearGradient colors={['#fff', '#f8fafc']} style={styles.actionGradient}>
            <Ionicons name="chatbubbles" size={32} color={COLORS.success} />
            <Text style={styles.actionText}>World Chat</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('Chat')}>
        <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={styles.fabInner}>
          <Ionicons name="add" size={30} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SIZES.padding },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  greetingCard: { padding: 20, borderRadius: SIZES.radius, marginBottom: 20 },
  greetingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  greetingText: { color: 'rgba(255,255,255,0.8)', fontSize: 16 },
  nameText: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  avatar: { width: 50, height: 50, borderRadius: 25, borderWidth: 2, borderColor: '#fff' },
  collegeText: { color: '#fff', fontSize: 14, opacity: 0.9 },
  
  card: { backgroundColor: COLORS.surface, padding: 20, borderRadius: SIZES.radius, marginBottom: 25 },
  attendanceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.textDark, marginBottom: 4 },
  cardSubtitle: { fontSize: 14, color: COLORS.textLight },
  
  toggleBackground: { width: 54, height: 30, borderRadius: 15, justifyContent: 'center' },
  toggleCircle: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 2, elevation: 2 },

  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.textDark, marginBottom: 15 },
  actionGrid: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' },
  actionCard: { width: '31%', borderRadius: SIZES.radius, overflow: 'hidden', backgroundColor: COLORS.surface },
  actionGradient: { padding: 15, alignItems: 'center', justifyContent: 'center' },
  actionText: { marginTop: 8, fontSize: 13, fontWeight: '600', color: COLORS.textDark, textAlign: 'center' },

  fab: { position: 'absolute', bottom: 20, right: 20, borderRadius: 30, elevation: 5, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5 },
  fabInner: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' }
});
