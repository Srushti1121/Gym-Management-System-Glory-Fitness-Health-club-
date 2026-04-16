import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  addLocalEnquiry,
  addLocalNotification,
  addLocalTrainerRequest,
  getLocalEnquiries,
  getLocalNotificationsForUser,
  getLocalTrainerRequests,
  getLocalUsersByRole,
  makeId,
  updateLocalEnquiry,
  updateLocalTrainerRequest,
  upsertLocalUser,
} from '@/lib/local-data';

function uniqueUsers(users) {
  const map = new Map();
  users.forEach((user) => {
    if (!user?.id) return;
    if (!map.has(user.id)) {
      map.set(user.id, user);
    }
  });
  return Array.from(map.values());
}

function getTimestampValue(value) {
  if (!value) return 0;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.seconds === 'number') return value.seconds * 1000;
  return 0;
}

async function fetchUsersByRole(role) {
  try {
    const snapshot = await getDocs(query(collection(db, 'users'), where('role', '==', role)));
    const users = uniqueUsers(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
    users.forEach((user) => upsertLocalUser(user));
    return users;
  } catch {
    return uniqueUsers(getLocalUsersByRole(role));
  }
}

async function fetchNotificationsForUser(userUid, role = 'member') {
  try {
    const snapshot = await getDocs(
      query(collection(db, 'notifications'), where('memberUid', '==', userUid))
    );

    const items = snapshot.docs
      .map((docItem) => ({ id: docItem.id, ...docItem.data() }))
      .sort((left, right) => getTimestampValue(right.createdAt) - getTimestampValue(left.createdAt));

    items.forEach((item) => addLocalNotification(item));
    return items;
  } catch {
    return getLocalNotificationsForUser(userUid, role).sort(
      (left, right) => getTimestampValue(right.createdAt) - getTimestampValue(left.createdAt)
    );
  }
}

async function fetchNotificationsForMember(memberUid) {
  return fetchNotificationsForUser(memberUid, 'member');
}

async function fetchTrainerChangeRequests() {
  try {
    const snapshot = await getDocs(
      query(collection(db, 'trainerChangeRequests'), orderBy('createdAt', 'desc'))
    );
    const items = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    items.forEach((item) => addLocalTrainerRequest(item));
    return items;
  } catch {
    return getLocalTrainerRequests().sort(
      (left, right) => getTimestampValue(right.createdAt) - getTimestampValue(left.createdAt)
    );
  }
}

async function fetchAllEnquiries() {
  try {
    const snapshot = await getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(20)));
    const items = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    items.forEach((item) => addLocalEnquiry(item));
    return items;
  } catch {
    return getLocalEnquiries().sort(
      (left, right) => getTimestampValue(right.createdAt) - getTimestampValue(left.createdAt)
    );
  }
}

async function updateEnquiry(enquiryId, updates) {
  const payload = {
    ...updates,
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), payload);
  } catch {
    updateLocalEnquiry(enquiryId, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  }
}

async function fetchHomepageContent() {
  try {
    const snapshot = await getDoc(doc(db, 'siteContent', 'homepage'));
    return snapshot.exists() ? snapshot.data() : null;
  } catch {
    return null;
  }
}

async function saveHomepageContent(updates) {
  try {
    await setDoc(doc(db, 'siteContent', 'homepage'), updates, { merge: true });
  } catch {
    // no local fallback for homepage site content
  }
}

async function fetchMemberTrainerChangeRequests(memberUid) {
  try {
    const snapshot = await getDocs(
      query(collection(db, 'trainerChangeRequests'), where('memberUid', '==', memberUid))
    );

    const items = snapshot.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .sort((left, right) => getTimestampValue(right.createdAt) - getTimestampValue(left.createdAt));

    items.forEach((item) => addLocalTrainerRequest(item));
    return items;
  } catch {
    return getLocalTrainerRequests()
      .filter((item) => item.memberUid === memberUid)
      .sort((left, right) => getTimestampValue(right.createdAt) - getTimestampValue(left.createdAt));
  }
}

async function fetchAllMemberReviews() {
  try {
    const snapshot = await getDocs(query(collection(db, 'memberReviews'), orderBy('createdAt', 'desc')));
    const items = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    return items;
  } catch {
    return [];
  }
}

async function fetchMemberReview(memberUid) {
  try {
    const snapshot = await getDoc(doc(db, 'memberReviews', memberUid));
    return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
  } catch {
    return null;
  }
}

async function addMemberReview({ memberUid, memberName, reviewText, rating = 5, createdByUid, createdByName }) {
  const payload = {
    memberUid,
    memberName,
    reviewText,
    rating,
    createdByUid,
    createdByName,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'memberReviews', memberUid), payload);
    return payload;
  } catch {
    return null;
  }
}

async function sendNotification({
  title,
  message,
  type = 'info',
  createdByUid,
  createdByRole,
  memberUid = '',
  memberName = '',
  targetScope = 'member',
}) {
  const payload = {
    title,
    message,
    type,
    createdByUid,
    createdByRole,
    memberUid,
    memberName,
    targetScope,
    createdAt: serverTimestamp(),
    read: false,
  };

  try {
    return await addDoc(collection(db, 'notifications'), payload);
  } catch {
    return addLocalNotification({
      id: makeId('notice'),
      ...payload,
      createdAt: new Date().toISOString(),
    });
  }
}

async function sendBulkNotifications({
  members = [],
  recipients = members,
  title,
  message,
  type = 'info',
  createdByUid,
  createdByRole,
  targetScope = 'member',
}) {
  await Promise.all(
    recipients.map((recipient) =>
      sendNotification({
        title,
        message,
        type,
        createdByUid,
        createdByRole,
        memberUid: recipient.uid || recipient.id,
        memberName: recipient.name || '',
        targetScope,
      })
    )
  );
}

async function createTrainerChangeRequest({
  member,
  requestedTrainer,
  reason,
}) {
  const payload = {
    memberUid: member.uid,
    memberName: member.name || '',
    memberEmail: member.email || '',
    currentTrainerId: member.assignedTrainerId || '',
    currentTrainerName: member.assignedTrainerName || '',
    requestedTrainerId: requestedTrainer?.id || '',
    requestedTrainerName: requestedTrainer?.name || '',
    status: 'pending',
    reason,
    createdAt: serverTimestamp(),
  };

  try {
    return await addDoc(collection(db, 'trainerChangeRequests'), payload);
  } catch {
    return addLocalTrainerRequest({
      id: makeId('trainer_request'),
      ...payload,
      createdAt: new Date().toISOString(),
    });
  }
}

async function approveTrainerChangeRequest(requestDoc, trainer) {
  try {
    await updateDoc(doc(db, 'users', requestDoc.memberUid), {
      assignedTrainerId: trainer.id,
      assignedTrainerName: trainer.name,
      updatedAt: serverTimestamp(),
    });

    await updateDoc(doc(db, 'trainerChangeRequests', requestDoc.id), {
      status: 'approved',
      reviewedAt: serverTimestamp(),
    });
  } catch {
    upsertLocalUser({
      id: requestDoc.memberUid,
      uid: requestDoc.memberUid,
      assignedTrainerId: trainer.id,
      assignedTrainerName: trainer.name,
    });
    updateLocalTrainerRequest(requestDoc.id, {
      status: 'approved',
      reviewedAt: new Date().toISOString(),
    });
  }
}

async function rejectTrainerChangeRequest(requestId) {
  try {
    await updateDoc(doc(db, 'trainerChangeRequests', requestId), {
      status: 'rejected',
      reviewedAt: serverTimestamp(),
    });
  } catch {
    updateLocalTrainerRequest(requestId, {
      status: 'rejected',
      reviewedAt: new Date().toISOString(),
    });
  }
}

async function fetchPendingMemberRequests() {
  try {
    const snapshot = await getDocs(query(collection(db, 'users'), where('role', '==', 'pending')));
    const users = snapshot.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .filter((user) => user.requestStatus !== 'rejected');
    users.forEach((user) => upsertLocalUser(user));
    return users;
  } catch {
    return getLocalUsersByRole('pending').filter((user) => user.requestStatus !== 'rejected');
  }
}

async function approvePendingMemberRequest(userId) {
  try {
    await updateDoc(doc(db, 'users', userId), {
      role: 'member',
      requestStatus: 'approved',
      reviewedAt: serverTimestamp(),
    });
  } catch {
    upsertLocalUser({ id: userId, role: 'member', requestStatus: 'approved', reviewedAt: new Date().toISOString() });
  }
}

async function rejectPendingMemberRequest(userId) {
  try {
    await updateDoc(doc(db, 'users', userId), {
      requestStatus: 'rejected',
      reviewedAt: serverTimestamp(),
    });
  } catch {
    upsertLocalUser({ id: userId, requestStatus: 'rejected', reviewedAt: new Date().toISOString() });
  }
}

export {
  approveTrainerChangeRequest,
  approvePendingMemberRequest,
  createTrainerChangeRequest,
  fetchAllEnquiries,
  fetchAllMemberReviews,
  fetchHomepageContent,
  fetchMemberReview,
  fetchMemberTrainerChangeRequests,
  fetchNotificationsForMember,
  fetchNotificationsForUser,
  fetchPendingMemberRequests,
  fetchTrainerChangeRequests,
  fetchUsersByRole,
  rejectPendingMemberRequest,
  rejectTrainerChangeRequest,
  saveHomepageContent,
  updateEnquiry,
  addMemberReview,
  sendBulkNotifications,
  sendNotification,
};
