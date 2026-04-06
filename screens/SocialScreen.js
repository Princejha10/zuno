import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../theme';

import SocialChats from '../components/SocialChats';
import SocialFriends from '../components/SocialFriends';

export default function SocialScreen() {
  const [activeTab, setActiveTab] = useState('chats'); // 'chats' | 'friends'

  return (
    <View style={styles.container}>
      {/* Top Level Navigation Container */}
      <View style={styles.topTabBar}>
        <TouchableOpacity style={[styles.tab, activeTab === 'chats' && styles.activeTab]} onPress={() => setActiveTab('chats')}>
          <Text style={[styles.tabText, activeTab === 'chats' && styles.activeTabText]}>Chats</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'friends' && styles.activeTab]} onPress={() => setActiveTab('friends')}>
          <Text style={[styles.tabText, activeTab === 'friends' && styles.activeTabText]}>Friends</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flex: 1 }}>
        {activeTab === 'chats' ? <SocialChats /> : <SocialFriends />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topTabBar: { flexDirection: 'row', backgroundColor: '#fff', padding: 5, margin: SIZES.padding, borderRadius: 25, ...SHADOWS.card },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 20 },
  activeTab: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 16, fontWeight: 'bold', color: COLORS.textLight },
  activeTabText: { color: '#fff' }
});
