import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, Animated } from 'react-native';
import { listenToChat, sendMessage, likeMessage, MOCK_USER } from '../services/firebaseService';
import { COLORS, SIZES, SHADOWS } from '../theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function WorldChatScreen() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [activeTab, setActiveTab] = useState('recent'); // 'recent' | 'top'
  
  const flatListRef = useRef();

  useEffect(() => {
    const unsubscribe = listenToChat((data) => {
      setMessages(data);
    });
    return () => unsubscribe();
  }, []);

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    try {
      await sendMessage(MOCK_USER.username, newMessage);
      setNewMessage('');
      // Auto-scroll on send in recent tab
      if (activeTab === 'recent' && flatListRef.current) {
        setTimeout(() => flatListRef.current.scrollToEnd({ animated: true }), 200);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLike = async (messageId) => {
    try {
      await likeMessage(messageId, MOCK_USER.id);
    } catch (e) {
      console.error(e);
    }
  };

  const getDisplayedMessages = () => {
    if (activeTab === 'top') {
      return [...messages].sort((a, b) => (b.likes || 0) - (a.likes || 0)).filter(m => m.likes > 0);
    }
    return messages;
  };

  const displayedMessages = getDisplayedMessages();

  // Helper for simple scaling animation on the Send button
  const scaleValue = useRef(new Animated.Value(1)).current;
  const animateButton = () => {
    Animated.sequence([
      Animated.timing(scaleValue, { toValue: 0.9, duration: 50, useNativeDriver: true }),
      Animated.timing(scaleValue, { toValue: 1, duration: 50, useNativeDriver: true })
    ]).start();
  };

  const renderMessage = ({ item }) => {
    const isMe = item.username === MOCK_USER.username;
    const isLikedByMe = item.likedBy && item.likedBy[MOCK_USER.id];

    return (
      <View style={[styles.messageWrapper, isMe ? styles.messageWrapperMe : styles.messageWrapperOther]}>
        {!isMe && <View style={styles.avatarHolder}><Text style={styles.avatarLetter}>{item.username[0]?.toUpperCase()}</Text></View>}
        <View style={[styles.messageBubble, isMe ? styles.messageBubbleMe : styles.messageBubbleOther, SHADOWS.card]}>
          <View style={styles.messageHeader}>
            <Text style={[styles.messageUser, isMe && {color: '#fff'}]}>{isMe ? 'You' : `@${item.username}`}</Text>
            <Text style={[styles.messageTime, isMe && {color: 'rgba(255,255,255,0.7)'}]}>
              {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <Text style={[styles.messageText, isMe && {color: '#fff'}]}>{item.message}</Text>
          
          <TouchableOpacity style={styles.likeRow} onPress={() => handleLike(item.id)}>
            <Ionicons name={isLikedByMe ? "heart" : "heart-outline"} size={16} color={isLikedByMe ? COLORS.danger : (isMe ? '#fff' : COLORS.textLight)} />
            <Text style={[styles.likeCount, isMe && {color: '#fff'}]}>{item.likes || 0}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={90}>
      
      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity style={[styles.tab, activeTab === 'recent' && styles.activeTab]} onPress={() => setActiveTab('recent')}>
          <Text style={[styles.tabText, activeTab === 'recent' && styles.activeTabText]}>Recent Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'top' && styles.activeTab]} onPress={() => setActiveTab('top')}>
          <Text style={[styles.tabText, activeTab === 'top' && styles.activeTabText]}>Top Confessions 🔥</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={flatListRef}
        data={displayedMessages}
        keyExtractor={item => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={() => {
          if (activeTab === 'recent' && flatListRef.current) {
            flatListRef.current.scrollToEnd({ animated: true });
          }
        }}
        ListEmptyComponent={<Text style={styles.emptyText}>No messages here yet. Be the first!</Text>}
      />

      {/* Input Area */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Say something to the campus..."
          value={newMessage}
          onChangeText={setNewMessage}
          multiline
        />
        <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
          <TouchableOpacity onPress={() => { animateButton(); handleSend(); }}>
            <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={styles.sendButton}>
              <Ionicons name="send" size={20} color="#fff" style={{ marginLeft: 3 }} />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  tabContainer: { flexDirection: 'row', backgroundColor: '#fff', padding: 5, margin: SIZES.padding, borderRadius: 25, ...SHADOWS.card },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 20 },
  activeTab: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 14, fontWeight: '600', color: COLORS.textLight },
  activeTabText: { color: '#fff' },
  listContent: { paddingHorizontal: SIZES.padding, paddingBottom: 20 },
  emptyText: { textAlign: 'center', marginTop: 50, color: COLORS.textLight },
  
  messageWrapper: { flexDirection: 'row', marginBottom: 15, alignItems: 'flex-end' },
  messageWrapperMe: { justifyContent: 'flex-end' },
  messageWrapperOther: { justifyContent: 'flex-start' },
  avatarHolder: { width: 30, height: 30, borderRadius: 15, backgroundColor: COLORS.secondary, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  avatarLetter: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  
  messageBubble: { maxWidth: '80%', padding: 15, borderRadius: SIZES.radius},
  messageBubbleMe: { backgroundColor: COLORS.primary, borderBottomRightRadius: 4 },
  messageBubbleOther: { backgroundColor: COLORS.surface, borderBottomLeftRadius: 4 },
  messageHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  messageUser: { fontSize: 12, fontWeight: 'bold', color: COLORS.primary, marginRight: 15 },
  messageTime: { fontSize: 10, color: COLORS.textLight },
  messageText: { fontSize: 15, color: COLORS.textDark, lineHeight: 22 },
  
  likeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, alignSelf: 'flex-end' },
  likeCount: { fontSize: 12, color: COLORS.textLight, marginLeft: 4 },

  inputContainer: { flexDirection: 'row', padding: 15, backgroundColor: COLORS.surface, alignItems: 'center', borderTopWidth: 1, borderTopColor: COLORS.border },
  textInput: { flex: 1, backgroundColor: COLORS.background, borderRadius: 20, paddingHorizontal: 15, paddingTop: 12, paddingBottom: 12, minHeight: 45, maxHeight: 100, marginRight: 10, color: COLORS.textDark },
  sendButton: { width: 45, height: 45, borderRadius: 22.5, justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 3, elevation: 4 }
});
