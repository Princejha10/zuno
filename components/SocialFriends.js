import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, TextInput, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { 
  MOCK_USER, 
  searchUserByUsername, 
  sendFriendRequest, 
  acceptFriendRequest, 
  rejectFriendRequest, 
  removeFriend, 
  listenToFriends, 
  listenToFriendRequests,
  listenToInvites,
  acceptInvite,
  rejectInvite
} from '../services/firebaseService';
import { COLORS, SIZES, SHADOWS } from '../theme';

export default function SocialFriends() {
  const [activeSubTab, setActiveSubTab] = useState('friends'); // friends | requests | invites | search

  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [invites, setInvites] = useState([]);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const unsubFriends = listenToFriends(MOCK_USER.id, setFriends);
    const unsubRequests = listenToFriendRequests(MOCK_USER.id, setRequests);
    const unsubInvites = listenToInvites(MOCK_USER.id, setInvites);

    return () => {
      unsubFriends();
      unsubRequests();
      unsubInvites();
    };
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setSearchResult(null);
    try {
      const userResult = await searchUserByUsername(searchQuery.trim().toLowerCase());
      setSearchResult(userResult || 'NOT_FOUND');
    } catch (e) {
      console.error(e);
    }
    setIsSearching(false);
  };

  const onSendRequest = async (targetId) => {
    if (targetId === MOCK_USER.id) {
      Alert.alert("Notice", "You cannot send a friend request to yourself.");
      return;
    }
    try {
      await sendFriendRequest(MOCK_USER.id, targetId);
      Alert.alert("Success", "Friend request sent!");
    } catch (e) {
      console.error(e);
    }
  };

  const renderSubTabs = () => (
    <View style={styles.subTabBar}>
      {['friends', 'requests', 'invites', 'search'].map(tab => (
        <TouchableOpacity 
          key={tab} 
          style={[styles.subTab, activeSubTab === tab && styles.activeSubTab]} 
          onPress={() => setActiveSubTab(tab)}
        >
          <Text style={[styles.subTabText, activeSubTab === tab && styles.activeSubTabText]}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
            {tab === 'requests' && requests.length > 0 && ` (${requests.length})`}
            {tab === 'invites' && invites.length > 0 && ` (${invites.length})`}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderFriends = () => (
    <FlatList
      data={friends}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
        <View style={[styles.userCard, SHADOWS.card]}>
          <View style={styles.userInfo}>
            <View style={styles.avatarHolder}>
              <Text style={styles.avatarLetter}>{item.name[0]}</Text>
              {item.status === 'online' && <View style={styles.onlineDot} />}
            </View>
            <View>
              <Text style={styles.userName}>{item.name}</Text>
              <Text style={styles.userSubName}>@{item.username}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.btnDangerOutline} onPress={() => removeFriend(MOCK_USER.id, item.id)}>
            <Text style={styles.btnDangerText}>Remove</Text>
          </TouchableOpacity>
        </View>
      )}
      contentContainerStyle={styles.listContent}
      ListEmptyComponent={<Text style={styles.emptyText}>You haven't added any friends yet.</Text>}
    />
  );

  const renderRequests = () => (
    <FlatList
      data={requests}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
        <View style={[styles.userCard, SHADOWS.card]}>
          <View style={styles.userInfo}>
            <View style={styles.avatarHolder}><Text style={styles.avatarLetter}>{item.name[0]}</Text></View>
            <View>
              <Text style={styles.userName}>{item.name}</Text>
              <Text style={styles.userSubName}>@{item.username}</Text>
            </View>
          </View>
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.btnPrimary} onPress={() => acceptFriendRequest(MOCK_USER.id, item.id)}>
              <Text style={styles.btnPrimaryText}>Accept</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btnDangerOutline, {marginLeft: 8}]} onPress={() => rejectFriendRequest(MOCK_USER.id, item.id)}>
              <Text style={styles.btnDangerText}>Reject</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      contentContainerStyle={styles.listContent}
      ListEmptyComponent={<Text style={styles.emptyText}>No pending friend requests.</Text>}
    />
  );

  const renderInvites = () => (
    <FlatList
      data={invites}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
        <View style={[styles.userCard, SHADOWS.card, { flexDirection: 'column', alignItems: 'flex-start' }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Ionicons name={item.type === 'ride' ? 'car' : 'people'} size={24} color={COLORS.primary} style={{marginRight: 10}} />
            <View>
              <Text style={styles.userName}>{item.fromUser} invited you</Text>
              <Text style={styles.userSubName}>To join: {item.itemName}</Text>
            </View>
          </View>
          <View style={[styles.actionRow, {alignSelf: 'flex-end'}]}>
            <TouchableOpacity style={styles.btnPrimary} onPress={() => acceptInvite(MOCK_USER.id, item.id, item.type, item.itemId)}>
              <Text style={styles.btnPrimaryText}>Accept</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btnDangerOutline, {marginLeft: 8}]} onPress={() => rejectInvite(MOCK_USER.id, item.id)}>
              <Text style={styles.btnDangerText}>Reject</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      contentContainerStyle={styles.listContent}
      ListEmptyComponent={<Text style={styles.emptyText}>No invites right now.</Text>}
    />
  );

  const renderSearch = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color={COLORS.textLight} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Enter exact username..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity style={styles.btnPrimary} onPress={handleSearch}>
          <Text style={styles.btnPrimaryText}>Find</Text>
        </TouchableOpacity>
      </View>

      {isSearching && <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />}
      
      {!isSearching && searchResult === 'NOT_FOUND' && (
        <Text style={styles.emptyText}>User not found. Try another username.</Text>
      )}

      {!isSearching && typeof searchResult === 'object' && searchResult !== null && (
        <View style={[styles.userCard, SHADOWS.card, { marginTop: 20 }]}>
          <View style={styles.userInfo}>
            <View style={styles.avatarHolder}><Text style={styles.avatarLetter}>{searchResult.name[0]}</Text></View>
            <View>
              <Text style={styles.userName}>{searchResult.name}</Text>
              <Text style={styles.userSubName}>@{searchResult.username}</Text>
            </View>
          </View>
          {friends.some(f => f.id === searchResult.id) ? (
            <Text style={{color: COLORS.success, fontWeight: 'bold'}}>Friends</Text>
          ) : (
            <TouchableOpacity style={styles.btnPrimary} onPress={() => onSendRequest(searchResult.id)}>
              <Text style={styles.btnPrimaryText}>Add Friend</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {renderSubTabs()}
      {activeSubTab === 'friends' && renderFriends()}
      {activeSubTab === 'requests' && renderRequests()}
      {activeSubTab === 'invites' && renderInvites()}
      {activeSubTab === 'search' && renderSearch()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  subTabBar: { flexDirection: 'row', justifyContent: 'center', marginBottom: 10, paddingHorizontal: SIZES.padding },
  subTab: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15, marginRight: 8, backgroundColor: COLORS.border },
  activeSubTab: { backgroundColor: COLORS.secondary },
  subTabText: { fontSize: 13, fontWeight: 'bold', color: COLORS.textDark },
  activeSubTabText: { color: '#fff' },
  
  listContent: { paddingHorizontal: SIZES.padding, paddingBottom: 20 },
  emptyText: { textAlign: 'center', marginTop: 30, color: COLORS.textLight, fontSize: 15 },
  
  userCard: { backgroundColor: COLORS.surface, padding: 15, borderRadius: SIZES.radius, marginBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  userInfo: { flexDirection: 'row', alignItems: 'center' },
  avatarHolder: { width: 45, height: 45, borderRadius: 22.5, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  avatarLetter: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  onlineDot: { width: 12, height: 12, backgroundColor: COLORS.success, borderRadius: 6, position: 'absolute', bottom: 0, right: -2, borderWidth: 2, borderColor: COLORS.surface },
  userName: { fontSize: 16, fontWeight: 'bold', color: COLORS.textDark },
  userSubName: { fontSize: 13, color: COLORS.textLight },
  
  actionRow: { flexDirection: 'row' },
  btnPrimary: { backgroundColor: COLORS.primary, paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8 },
  btnPrimaryText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  btnDangerOutline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: COLORS.danger, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  btnDangerText: { color: COLORS.danger, fontWeight: 'bold', fontSize: 13 },

  searchContainer: { paddingHorizontal: SIZES.padding },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: 12, paddingHorizontal: 15, paddingVertical: 10, ...SHADOWS.card },
  searchInput: { flex: 1, fontSize: 16, color: COLORS.textDark }
});
