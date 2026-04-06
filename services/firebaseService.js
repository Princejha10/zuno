import { ref, set, update, push, onValue, get, child, remove, onDisconnect, query, orderByChild, equalTo } from 'firebase/database';
import { database } from '../firebaseConfig';

// Mock User 
export const MOCK_USER = {
  id: "user_001",
  name: "Kundan Jha",
  username: "kundanjha",
  college: "PUC",
  branch: "Computer Science",
  year: "3rd Year",
  vehicleInfo: "Yamaha R15 (Black)",
  ridesGiven: 12,
  ridesJoined: 8,
  attendanceStreak: 5,
  comingTomorrow: false,
  status: 'online'
};

/** Presence System **/
export const trackUserPresence = (userId) => {
  const connectedRef = ref(database, '.info/connected');
  const myStatusRef = ref(database, `users/${userId}/status`);

  onValue(connectedRef, (snap) => {
    if (snap.val() === true) {
      // Set to online
      set(myStatusRef, 'online');
      // When disconnected, set to offline
      onDisconnect(myStatusRef).set('offline');
    }
  });
};

/** Users & Profile **/
export const createUser = async (userId, userData) => {
  const userRef = ref(database, `users/${userId}`);
  await update(userRef, { ...MOCK_USER, ...userData });
};

export const updateAttendanceStatus = async (userId, comingTomorrow) => {
  const userRef = ref(database, `users/${userId}`);
  await update(userRef, { comingTomorrow });
};

export const updateProfile = async (userId, profileData) => {
  const userRef = ref(database, `users/${userId}`);
  await update(userRef, profileData);
};

export const listenToUser = (userId, callback) => {
  const userRef = ref(database, `users/${userId}`);
  return onValue(userRef, (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : null);
  });
};

export const searchUserByUsername = async (username) => {
  const usersRef = ref(database, 'users');
  const q = query(usersRef, orderByChild('username'), equalTo(username));
  const snap = await get(q);
  if (snap.exists()) {
    const data = snap.val();
    const id = Object.keys(data)[0];
    return { id, ...data[id] };
  }
  return null;
};

/** Friends System **/
export const sendFriendRequest = async (currentUserId, targetUserId) => {
  const reqRef = ref(database, `friendRequests/${targetUserId}/${currentUserId}`);
  await set(reqRef, true);
};

export const acceptFriendRequest = async (currentUserId, targetUserId) => {
  // Add to both lists
  const myFriendsRef = ref(database, `friends/${currentUserId}/${targetUserId}`);
  const targetFriendsRef = ref(database, `friends/${targetUserId}/${currentUserId}`);
  await set(myFriendsRef, true);
  await set(targetFriendsRef, true);
  // Remove request
  const reqRef = ref(database, `friendRequests/${currentUserId}/${targetUserId}`);
  await remove(reqRef);
};

export const rejectFriendRequest = async (currentUserId, targetUserId) => {
  const reqRef = ref(database, `friendRequests/${currentUserId}/${targetUserId}`);
  await remove(reqRef);
};

export const removeFriend = async (currentUserId, targetUserId) => {
  const myFriendsRef = ref(database, `friends/${currentUserId}/${targetUserId}`);
  const targetFriendsRef = ref(database, `friends/${targetUserId}/${currentUserId}`);
  await remove(myFriendsRef);
  await remove(targetFriendsRef);
};

export const listenToFriendRequests = (userId, callback) => {
  const reqRef = ref(database, `friendRequests/${userId}`);
  return onValue(reqRef, async (snap) => {
    const list = snap.val();
    if (!list) { callback([]); return; }
    
    const requestors = await Promise.all(Object.keys(list).map(async id => {
      const uSnap = await get(ref(database, `users/${id}`));
      return uSnap.exists() ? { id, ...uSnap.val() } : null;
    }));
    callback(requestors.filter(Boolean));
  });
};

export const listenToFriends = (userId, callback) => {
  const friendsRef = ref(database, `friends/${userId}`);
  return onValue(friendsRef, async (snap) => {
    const list = snap.val();
    if (!list) { callback([]); return; }
    
    // Subscribe to each friend to get real-time presence, but for simplicity here we just fetch once on change.
    // In a real broad app, you'd listen to specific users. We will just fetch details dynamically.
    const expandedFriends = await Promise.all(Object.keys(list).map(async id => {
      const uSnap = await get(ref(database, `users/${id}`));
      return uSnap.exists() ? { id, ...uSnap.val() } : null;
    }));
    callback(expandedFriends.filter(Boolean));
  });
};

/** Invites (Rides & Groups) **/
export const sendInvite = async (targetUserId, fromUserId, type, itemId) => {
  const invitesRef = ref(database, `invites/${targetUserId}`);
  const newInviteRef = push(invitesRef);
  await set(newInviteRef, {
    fromUserId,
    type, // 'ride' | 'group'
    itemId,
    status: 'pending',
    timestamp: Date.now()
  });
};

export const acceptInvite = async (userId, inviteId, type, itemId) => {
  if (type === 'ride') {
    // Basic logic to join, assumes seats are available for mock
    await joinRide(itemId, userId, 0, 10); 
  } else if (type === 'group') {
    await joinGroup(itemId, userId);
  }
  const inviteRef = ref(database, `invites/${userId}/${inviteId}`);
  await remove(inviteRef);
};

export const rejectInvite = async (userId, inviteId) => {
  const inviteRef = ref(database, `invites/${userId}/${inviteId}`);
  await remove(inviteRef);
};

export const listenToInvites = (userId, callback) => {
  const invitesRef = ref(database, `invites/${userId}`);
  return onValue(invitesRef, async (snap) => {
    const list = snap.val();
    if (!list) { callback([]); return; }
    
    // Enhance invites with inviter details and item details
    const enhancedInvites = await Promise.all(Object.keys(list).map(async id => {
      const inv = list[id];
      const fromSnap = await get(ref(database, `users/${inv.fromUserId}`));
      let itemName = "Item";
      
      if (inv.type === 'group') {
        const itemSnap = await get(ref(database, `groups/${inv.itemId}`));
        itemName = itemSnap.exists() ? itemSnap.val().name : "A Group";
      } else {
        const itemSnap = await get(ref(database, `rides/${inv.itemId}`));
        itemName = itemSnap.exists() ? itemSnap.val().startLocation : "A Ride";
      }

      return {
        id,
        ...inv,
        fromUser: fromSnap.exists() ? fromSnap.val().name : "Someone",
        itemName
      };
    }));
    callback(enhancedInvites);
  });
};


/** World Chat **/
export const sendMessage = async (username, messageText) => {
  const chatRef = ref(database, 'worldChat');
  const newMsgRef = push(chatRef);
  await set(newMsgRef, {
    username,
    message: messageText,
    timestamp: Date.now(),
    likes: 0,
    likedBy: {} 
  });
};

export const likeMessage = async (messageId, userId) => {
  const msgRef = ref(database, `worldChat/${messageId}`);
  const snap = await get(msgRef);
  if (snap.exists()) {
    const data = snap.val();
    const hasLiked = data.likedBy && data.likedBy[userId];
    if (!hasLiked) {
      await update(msgRef, {
        likes: (data.likes || 0) + 1,
        [`likedBy/${userId}`]: true
      });
    } else {
      await update(msgRef, {
        likes: Math.max(0, (data.likes || 1) - 1),
        [`likedBy/${userId}`]: null
      });
    }
  }
};

export const listenToChat = (callback) => {
  const chatRef = ref(database, 'worldChat');
  return onValue(chatRef, (snapshot) => {
    const messages = [];
    snapshot.forEach((childSnap) => {
      messages.push({ id: childSnap.key, ...childSnap.val() });
    });
    callback(messages.sort((a, b) => a.timestamp - b.timestamp));
  });
};


/** Groups Functions **/
export const createGroup = async (name, creatorId) => {
  const groupsRef = ref(database, 'groups');
  const newGroupRef = push(groupsRef);
  await set(newGroupRef, {
    name,
    members: { [creatorId]: true }
  });
  return newGroupRef.key;
};

export const joinGroup = async (groupId, userId) => {
  const memberRef = ref(database, `groups/${groupId}/members`);
  await update(memberRef, { [userId]: true });
};

export const fetchGroupMembers = (groupId, callback) => {
  const groupRef = ref(database, `groups/${groupId}/members`);
  return onValue(groupRef, async (snapshot) => {
    const members = snapshot.val();
    if (members) {
      const memberPromises = Object.keys(members).map(async (userId) => {
        const userSnap = await get(child(ref(database), `users/${userId}`));
        return userSnap.exists() ? { id: userId, ...userSnap.val() } : null;
      });
      const memberDetails = (await Promise.all(memberPromises)).filter(Boolean);
      callback(memberDetails);
    } else {
      callback([]);
    }
  });
};

export const listenToAllGroups = (callback) => {
  const groupsRef = ref(database, `groups`);
  return onValue(groupsRef, (snapshot) => {
    const groups = [];
    snapshot.forEach((childSnap) => {
      groups.push({ id: childSnap.key, ...childSnap.val() });
    });
    callback(groups);
  });
};

/** Ride Functions **/
export const createRide = async (createdBy, startLocation, time, seats) => {
  const ridesRef = ref(database, 'rides');
  const newRideRef = push(ridesRef);
  await set(newRideRef, {
    createdBy,
    startLocation,
    time,
    seats,
    joinedUsers: { [createdBy]: true }
  });
};

export const joinRide = async (rideId, userId, currentJoinedCount, totalSeats) => {
  if (currentJoinedCount >= totalSeats) throw new Error("Ride is full!");
  const rideUsersRef = ref(database, `rides/${rideId}/joinedUsers`);
  await update(rideUsersRef, { [userId]: true });
};

export const fetchRides = (callback) => {
  const ridesRef = ref(database, 'rides');
  return onValue(ridesRef, (snapshot) => {
    const rides = [];
    snapshot.forEach((childSnap) => {
      rides.push({ id: childSnap.key, ...childSnap.val() });
    });
    callback(rides);
  });
};
