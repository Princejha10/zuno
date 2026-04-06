import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, ActivityIndicator, Alert, Modal } from 'react-native';
import { listenToAllGroups, createGroup, joinGroup, fetchGroupMembers, listenToFriends, sendInvite, MOCK_USER } from '../services/firebaseService';
import { COLORS, SIZES, SHADOWS } from '../theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const GroupItem = ({ group, isMember, onJoin, onShowMembers }) => (
  <View style={[styles.groupCard, SHADOWS.card]}>
    <View style={styles.groupInfo}>
      <View style={styles.groupIconWrapper}>
        <Ionicons name="people" size={24} color={COLORS.primary} />
      </View>
      <Text style={styles.groupName}>{group.name}</Text>
    </View>
    <View style={styles.groupActions}>
      {isMember ? (
        <TouchableOpacity style={styles.btnSecondary} onPress={() => onShowMembers(group.id, group.name)}>
          <Text style={styles.btnSecondaryText}>View</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.btnPrimary} onPress={() => onJoin(group.id)}>
          <Text style={styles.btnText}>Join</Text>
        </TouchableOpacity>
      )}
    </View>
  </View>
);

export default function GroupsScreen() {
  const [groups, setGroups] = useState([]);
  const [newGroupName, setNewGroupName] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [selectedGroupName, setSelectedGroupName] = useState('');
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  // Invite Modal State
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [friends, setFriends] = useState([]);

  useEffect(() => {
    const unsubscribe = listenToAllGroups((data) => {
      setGroups(data);
      setLoading(false);
    });
    const unsubFriends = listenToFriends(MOCK_USER.id, setFriends);
    return () => {
      unsubscribe();
      unsubFriends();
    };
  }, []);

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    try {
      await createGroup(newGroupName, MOCK_USER.id);
      setNewGroupName('');
    } catch (e) {
      console.error(e);
    }
  };

  const handleJoin = async (groupId) => {
    try {
      await joinGroup(groupId, MOCK_USER.id);
    } catch (e) {
      console.error(e);
    }
  };

  const handleShowMembers = (groupId, groupName) => {
    setSelectedGroupId(groupId);
    setSelectedGroupName(groupName);
    setLoadingMembers(true);
    fetchGroupMembers(groupId, (membersData) => {
      setMembers(membersData);
      setLoadingMembers(false);
    });
  };

  const handleInviteFriend = async (friendId) => {
    try {
      await sendInvite(friendId, MOCK_USER.id, 'group', selectedGroupId);
      Alert.alert('Sent', 'Invite sent to friend!');
      setShowInviteModal(false);
    } catch(e) {
      console.error(e);
    }
  };

  if (loading) return <ActivityIndicator size="large" color={COLORS.primary} style={styles.center} />;

  if (selectedGroupId) {
    return (
      <View style={styles.container}>
        <View style={styles.topRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setSelectedGroupId(null)}>
            <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
            <Text style={styles.backBtnText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.inviteTopBtn} onPress={() => setShowInviteModal(true)}>
             <Ionicons name="person-add" size={18} color="#fff" />
             <Text style={{color: '#fff', marginLeft: 5, fontWeight: 'bold'}}>Invite</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>{selectedGroupName}</Text>
        
        {loadingMembers ? (
          <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 20 }} />
        ) : (
          <FlatList
            data={members}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <View style={[styles.memberCard, SHADOWS.card]}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={styles.avatarHolder}>
                    <Text style={{color: '#fff', fontWeight: 'bold'}}>{item.name[0]}</Text>
                    {item.status === 'online' && <View style={styles.onlineDot} />}
                  </View>
                  <View>
                    <Text style={styles.memberName}>{item.name}</Text>
                    <Text style={styles.memberDetails}>{item.college}</Text>
                  </View>
                </View>
                <View style={[styles.badge, item.comingTomorrow ? styles.badgeSuccess : styles.badgeDanger]}>
                  <Text style={[styles.badgeText, item.comingTomorrow ? {color: COLORS.success} : {color: COLORS.danger}]}>
                    {item.comingTomorrow ? 'Coming' : 'Not Coming'}
                  </Text>
                </View>
              </View>
            )}
          />
        )}

        {/* Invite Friends Modal */}
        <Modal visible={showInviteModal} transparent animationType="slide">
          <View style={styles.modalBg}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                 <Text style={styles.modalTitle}>Invite Friends</Text>
                 <TouchableOpacity onPress={() => setShowInviteModal(false)}><Ionicons name="close" size={24} color={COLORS.textDark} /></TouchableOpacity>
              </View>
              <FlatList
                data={friends}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                  <View style={styles.friendRow}>
                    <Text style={styles.memberName}>{item.name}</Text>
                    <TouchableOpacity style={styles.btnPrimarySmall} onPress={() => handleInviteFriend(item.id)}>
                      <Text style={styles.btnText}>Invite</Text>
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

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Campus Groups</Text>
      <View style={[styles.createRow, SHADOWS.card]}>
        <TextInput style={styles.input} placeholder="New Group Name" value={newGroupName} onChangeText={setNewGroupName} placeholderTextColor={COLORS.textLight} />
        <TouchableOpacity onPress={handleCreateGroup}>
          <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={styles.createBtn} start={{x:0, y:0}} end={{x:1, y:0}}>
            <Ionicons name="add" size={24} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
      <FlatList
        data={groups}
        keyExtractor={item => item.id}
        renderItem={({ item }) => {
          const isMember = item.members && item.members[MOCK_USER.id];
          return <GroupItem group={item} isMember={isMember} onJoin={handleJoin} onShowMembers={handleShowMembers} />;
        }}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: SIZES.padding, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: COLORS.textDark },
  createRow: { flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: SIZES.radius, padding: 10, alignItems: 'center', marginBottom: 20 },
  input: { flex: 1, fontSize: 16, color: COLORS.textDark, paddingHorizontal: 10 },
  createBtn: { width: 45, height: 45, borderRadius: 22.5, justifyContent: 'center', alignItems: 'center' },
  
  groupCard: { backgroundColor: COLORS.surface, padding: 15, borderRadius: SIZES.radius, marginBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  groupInfo: { flexDirection: 'row', alignItems: 'center' },
  groupIconWrapper: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(74, 144, 226, 0.1)', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  groupName: { fontSize: 16, fontWeight: 'bold', color: COLORS.textDark },
  
  btnPrimary: { backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  btnPrimarySmall: { backgroundColor: COLORS.primary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  btnText: { color: '#fff', fontWeight: 'bold' },
  btnSecondary: { backgroundColor: COLORS.background, paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border },
  btnSecondaryText: { color: COLORS.textDark, fontWeight: '600' },
  
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  backBtn: { flexDirection: 'row', alignItems: 'center' },
  backBtnText: { color: COLORS.primary, fontSize: 16, fontWeight: '600', marginLeft: 8 },
  inviteTopBtn: { flexDirection: 'row', backgroundColor: COLORS.secondary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15, alignItems: 'center' },
  
  memberCard: { backgroundColor: COLORS.surface, padding: 15, borderRadius: SIZES.radius, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  avatarHolder: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.secondary, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  onlineDot: { width: 12, height: 12, backgroundColor: COLORS.success, borderRadius: 6, position: 'absolute', bottom: 0, right: 0, borderWidth: 2, borderColor: COLORS.surface },
  memberName: { fontWeight: 'bold', fontSize: 16, color: COLORS.textDark },
  memberDetails: { color: COLORS.textLight, fontSize: 13, marginTop: 2 },
  
  badge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, backgroundColor: 'transparent' },
  badgeSuccess: { backgroundColor: 'rgba(34, 197, 94, 0.1)' },
  badgeDanger: { backgroundColor: 'rgba(239, 68, 68, 0.1)' },
  badgeText: { fontSize: 12, fontWeight: 'bold' },

  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', backgroundColor: '#fff', borderRadius: 20, padding: 20, maxHeight: '60%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  friendRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border }
});
