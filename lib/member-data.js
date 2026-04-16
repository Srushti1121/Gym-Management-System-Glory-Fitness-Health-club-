import {
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
  where,
  query,
  collection,
  getDocs,
  deleteField,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getLocalUser, getLocalUsers, upsertLocalUser } from '@/lib/local-data';

const defaultWorkoutPlan = {
  title: 'Starter Strength Split',
  duration: '4 weeks',
  goal: 'Build consistency and full-body strength',
  days: [
    {
      day: 'Monday',
      focus: 'Chest & Triceps',
      duration: '60 min',
      calories: '450',
      exercises: [
        { name: 'Bench Press', sets: '4', reps: '10', rest: '90s' },
        { name: 'Incline Dumbbell Press', sets: '3', reps: '12', rest: '60s' },
        { name: 'Cable Flyes', sets: '3', reps: '15', rest: '60s' },
      ],
    },
    {
      day: 'Wednesday',
      focus: 'Back & Biceps',
      duration: '55 min',
      calories: '420',
      exercises: [
        { name: 'Deadlifts', sets: '4', reps: '8', rest: '120s' },
        { name: 'Lat Pulldown', sets: '3', reps: '12', rest: '60s' },
        { name: 'Barbell Curls', sets: '3', reps: '12', rest: '60s' },
      ],
    },
    {
      day: 'Friday',
      focus: 'Legs & Core',
      duration: '65 min',
      calories: '520',
      exercises: [
        { name: 'Squats', sets: '4', reps: '10', rest: '120s' },
        { name: 'Leg Press', sets: '3', reps: '12', rest: '90s' },
        { name: 'Planks', sets: '3', reps: '60s', rest: '30s' },
      ],
    },
  ],
};

const defaultDietPlan = {
  goal: 'High-protein lean muscle support',
  waterLitres: '4',
  calories: '2200',
  meals: [
    {
      name: 'Breakfast',
      time: '7:00 AM',
      calories: '450',
      protein: '25',
      carbs: '50',
      fats: '15',
      items: ['Oats', 'Eggs', 'Banana'],
    },
    {
      name: 'Lunch',
      time: '1:00 PM',
      calories: '650',
      protein: '40',
      carbs: '60',
      fats: '20',
      items: ['Chicken', 'Rice', 'Vegetables'],
    },
    {
      name: 'Dinner',
      time: '8:00 PM',
      calories: '550',
      protein: '35',
      carbs: '40',
      fats: '18',
      items: ['Fish or Paneer', 'Roti', 'Salad'],
    },
  ],
};

async function fetchMemberProfile(memberUid) {
  try {
    const snapshot = await getDoc(doc(db, 'users', memberUid));
    if (!snapshot.exists()) return getLocalUser(memberUid);
    const profile = { id: snapshot.id, ...snapshot.data() };
    upsertLocalUser(profile);
    return profile;
  } catch {
    return getLocalUser(memberUid);
  }
}

async function fetchTrainerMembers(trainerUid) {
  try {
    const snapshot = await getDocs(
      query(
        collection(db, 'users'),
        where('assignedTrainerId', '==', trainerUid),
        where('role', '==', 'member')
      )
    );

    const members = snapshot.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .filter((item) => item.role === 'member');

    const uniqueMembers = Array.from(new Map(members.map((item) => [item.id, item])).values());
    uniqueMembers.forEach((member) => upsertLocalUser(member));
    return uniqueMembers;
  } catch (error) {
    console.error('Unable to fetch trainer members from Firestore:', error);
    return [];
  }
}

async function saveMemberWorkoutPlan(memberId, payload, trainer) {
  const nextWorkoutPlan = {
    ...payload,
    updatedAt: new Date().toISOString(),
    updatedByUid: trainer.uid,
    updatedByName: trainer.name || 'Trainer',
  };

  try {
    await updateDoc(doc(db, 'users', memberId), {
      workoutPlan: nextWorkoutPlan,
      updatedAt: serverTimestamp(),
    });
  } catch {
    upsertLocalUser({
      id: memberId,
      uid: memberId,
      workoutPlan: nextWorkoutPlan,
      updatedAt: new Date().toISOString(),
    });
  }
}

async function removeMemberWorkoutPlan(memberId) {
  try {
    await updateDoc(doc(db, 'users', memberId), {
      workoutPlan: deleteField(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    const existingUser = getLocalUser(memberId) || { id: memberId, uid: memberId };
    upsertLocalUser({
      ...existingUser,
      workoutPlan: null,
      updatedAt: new Date().toISOString(),
    });
  }
}

async function saveMemberDietPlan(memberId, payload, trainer) {
  const nextDietPlan = {
    ...payload,
    updatedAt: new Date().toISOString(),
    updatedByUid: trainer.uid,
    updatedByName: trainer.name || 'Trainer',
  };

  try {
    await updateDoc(doc(db, 'users', memberId), {
      dietPlan: nextDietPlan,
      updatedAt: serverTimestamp(),
    });
  } catch {
    upsertLocalUser({
      id: memberId,
      uid: memberId,
      dietPlan: nextDietPlan,
      updatedAt: new Date().toISOString(),
    });
  }
}

async function saveMemberAttendance(memberId, attendanceEntry, trainer) {
  const nextEntry = {
    ...attendanceEntry,
    updatedAt: new Date().toISOString(),
    updatedByUid: trainer.uid,
    updatedByName: trainer.name || 'Trainer',
  };

  try {
    await updateDoc(doc(db, 'users', memberId), {
      [`attendanceRecords.${attendanceEntry.date}`]: nextEntry,
      updatedAt: serverTimestamp(),
    });
  } catch {
    const existingUser = getLocalUser(memberId) || { id: memberId, uid: memberId };
    upsertLocalUser({
      ...existingUser,
      attendanceRecords: {
        ...(existingUser.attendanceRecords || {}),
        [attendanceEntry.date]: nextEntry,
      },
      updatedAt: new Date().toISOString(),
    });
  }
}

async function saveMemberSchedule(memberId, scheduleEntry, trainer) {
  const nextEntry = {
    ...scheduleEntry,
    updatedAt: new Date().toISOString(),
    updatedByUid: trainer.uid,
    updatedByName: trainer.name || 'Trainer',
  };

  try {
    await updateDoc(doc(db, 'users', memberId), {
      [`scheduleRecords.${scheduleEntry.date}`]: nextEntry,
      updatedAt: serverTimestamp(),
    });
  } catch {
    const existingUser = getLocalUser(memberId) || { id: memberId, uid: memberId };
    upsertLocalUser({
      ...existingUser,
      scheduleRecords: {
        ...(existingUser.scheduleRecords || {}),
        [scheduleEntry.date]: nextEntry,
      },
      updatedAt: new Date().toISOString(),
    });
  }
}

async function saveMemberBodyInfo(memberId, bodyInfo, trainer) {
  const nextBodyInfo = {
    ...bodyInfo,
    updatedAt: new Date().toISOString(),
    updatedByUid: trainer.uid,
    updatedByName: trainer.name || 'Trainer',
  };

  try {
    await updateDoc(doc(db, 'users', memberId), {
      bodyInfo: nextBodyInfo,
      updatedAt: serverTimestamp(),
    });
  } catch {
    const existingUser = getLocalUser(memberId) || { id: memberId, uid: memberId };
    upsertLocalUser({
      ...existingUser,
      bodyInfo: nextBodyInfo,
      updatedAt: new Date().toISOString(),
    });
  }
}

function getMemberWorkoutPlan(profile) {
  return profile?.workoutPlan || defaultWorkoutPlan;
}

function getMemberDietPlan(profile) {
  return profile?.dietPlan || defaultDietPlan;
}

function getMemberAttendanceRecords(profile) {
  return profile?.attendanceRecords || {};
}

function getMemberScheduleRecords(profile) {
  return profile?.scheduleRecords || {};
}

export {
  defaultDietPlan,
  defaultWorkoutPlan,
  fetchMemberProfile,
  fetchTrainerMembers,
  getMemberAttendanceRecords,
  getMemberDietPlan,
  getMemberScheduleRecords,
  getMemberWorkoutPlan,
  removeMemberWorkoutPlan,
  saveMemberAttendance,
  saveMemberBodyInfo,
  saveMemberDietPlan,
  saveMemberSchedule,
  saveMemberWorkoutPlan,
};
