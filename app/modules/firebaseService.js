import { ref, set, get, onValue, push } from 'firebase/database';
import { database } from '../../firebaseConfig';

// Example: Save diagnosis result to Firebase
export const saveDiagnosisResult = async (userId, diagnosisData) => {
  try {
    const diagnosisRef = ref(database, `users/${userId}/diagnoses`);
    const newDiagnosisRef = push(diagnosisRef);
    await set(newDiagnosisRef, {
      ...diagnosisData,
      timestamp: Date.now()
    });
    return { success: true, id: newDiagnosisRef.key };
  } catch (error) {
    console.error('Error saving diagnosis:', error);
    return { success: false, error: error.message };
  }
};

// Example: Get user's diagnosis history
export const getDiagnosisHistory = async (userId) => {
  try {
    const diagnosisRef = ref(database, `users/${userId}/diagnoses`);
    const snapshot = await get(diagnosisRef);
    
    if (snapshot.exists()) {
      const data = snapshot.val();
      return Object.keys(data).map(key => ({
        id: key,
        ...data[key]
      }));
    }
    return [];
  } catch (error) {
    console.error('Error getting history:', error);
    return [];
  }
};

// Example: Listen to real-time updates
export const listenToDiagnosisUpdates = (userId, callback) => {
  const diagnosisRef = ref(database, `users/${userId}/diagnoses`);
  
  return onValue(diagnosisRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      const diagnoses = Object.keys(data).map(key => ({
        id: key,
        ...data[key]
      }));
      callback(diagnoses);
    } else {
      callback([]);
    }
  });
};

// Example: Save water schedule
export const saveWaterSchedule = async (userId, scheduleData) => {
  try {
    const scheduleRef = ref(database, `users/${userId}/waterSchedules`);
    await set(scheduleRef, scheduleData);
    return { success: true };
  } catch (error) {
    console.error('Error saving schedule:', error);
    return { success: false, error: error.message };
  }
};

// Example: Get water schedule
export const getWaterSchedule = async (userId) => {
  try {
    const scheduleRef = ref(database, `users/${userId}/waterSchedules`);
    const snapshot = await get(scheduleRef);
    return snapshot.exists() ? snapshot.val() : null;
  } catch (error) {
    console.error('Error getting schedule:', error);
    return null;
  }
};
