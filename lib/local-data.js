const STORAGE_KEYS = {
  users: 'glory_users',
  notifications: 'glory_notifications',
  trainerRequests: 'glory_trainer_requests',
  enquiries: 'glory_enquiries',
};

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readStorage(key, fallback = []) {
  if (!canUseStorage()) return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function makeId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeEntity(entity) {
  if (!entity) return entity;
  const id = entity.id || entity.uid || makeId('item');
  const uid = entity.uid || id;
  return { ...entity, id, uid };
}

function getLocalUsers() {
  return readStorage(STORAGE_KEYS.users, []).map(normalizeEntity);
}

function getLocalUser(userId) {
  return getLocalUsers().find((item) => item.id === userId || item.uid === userId) || null;
}

function saveLocalUsers(users) {
  writeStorage(STORAGE_KEYS.users, users.map(normalizeEntity));
}

function upsertLocalUser(user) {
  const normalized = normalizeEntity(user);
  const users = getLocalUsers();
  const index = users.findIndex((item) => item.id === normalized.id || item.uid === normalized.uid);

  if (index >= 0) {
    users[index] = { ...users[index], ...normalized };
  } else {
    users.push(normalized);
  }

  saveLocalUsers(users);
  return normalized;
}

function getLocalUsersByRole(role) {
  return getLocalUsers().filter((item) => item.role === role);
}

function getLocalNotifications() {
  return readStorage(STORAGE_KEYS.notifications, []);
}

function saveLocalNotifications(items) {
  writeStorage(STORAGE_KEYS.notifications, items);
}

function addLocalNotification(notification) {
  const items = getLocalNotifications();
  const nextItem = {
    id: notification.id || makeId('notice'),
    createdAt: notification.createdAt || new Date().toISOString(),
    read: false,
    ...notification,
  };
  items.unshift(nextItem);
  saveLocalNotifications(items);
  return nextItem;
}

function getLocalNotificationsForUser(memberUid, role = 'member') {
  return getLocalNotifications().filter(
    (item) =>
      item.memberUid === memberUid ||
      item.targetScope === 'all' ||
      item.targetScope === role
  );
}

function getLocalNotificationsForMember(memberUid) {
  return getLocalNotificationsForUser(memberUid, 'member');
}

function getLocalTrainerRequests() {
  return readStorage(STORAGE_KEYS.trainerRequests, []);
}

function saveLocalTrainerRequests(items) {
  writeStorage(STORAGE_KEYS.trainerRequests, items);
}

function addLocalTrainerRequest(request) {
  const items = getLocalTrainerRequests();
  const nextItem = {
    id: request.id || makeId('trainer_request'),
    createdAt: request.createdAt || new Date().toISOString(),
    status: 'pending',
    ...request,
  };
  items.unshift(nextItem);
  saveLocalTrainerRequests(items);
  return nextItem;
}

function updateLocalTrainerRequest(requestId, updates) {
  const items = getLocalTrainerRequests().map((item) =>
    item.id === requestId ? { ...item, ...updates } : item
  );
  saveLocalTrainerRequests(items);
  return items.find((item) => item.id === requestId) || null;
}

function getLocalEnquiries() {
  return readStorage(STORAGE_KEYS.enquiries, []);
}

function saveLocalEnquiries(items) {
  writeStorage(STORAGE_KEYS.enquiries, items);
}

function addLocalEnquiry(enquiry) {
  const items = getLocalEnquiries();
  const nextItem = {
    id: enquiry.id || makeId('enquiry'),
    createdAt: enquiry.createdAt || new Date().toISOString(),
    status: enquiry.status || 'new',
    ...enquiry,
  };
  items.unshift(nextItem);
  saveLocalEnquiries(items);
  return nextItem;
}

function updateLocalEnquiry(enquiryId, updates) {
  const items = getLocalEnquiries().map((item) =>
    item.id === enquiryId ? { ...item, ...updates } : item
  );
  saveLocalEnquiries(items);
  return items.find((item) => item.id === enquiryId) || null;
}

function toDisplayDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export {
  addLocalEnquiry,
  addLocalNotification,
  addLocalTrainerRequest,
  getLocalEnquiries,
  getLocalNotificationsForMember,
  getLocalNotificationsForUser,
  getLocalTrainerRequests,
  getLocalUser,
  getLocalUsers,
  getLocalUsersByRole,
  makeId,
  toDisplayDate,
  updateLocalEnquiry,
  updateLocalTrainerRequest,
  upsertLocalUser,
};
