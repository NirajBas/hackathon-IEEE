const { v4: uuidv4 } = require("uuid");
const db = require("../config/firebase");
const logger = require("../utils/logger");

const ensureDb = () => {
  if (!db) {
    throw new Error("Firestore is not initialized. Check Firebase environment variables.");
  }
};

// Picks the best hospital based on specialty and bed availability.
const selectBestHospital = async (severity, emergencyType) => {
  ensureDb();
  const snapshot = await db.collection("hospitals").get();
  const hospitals = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

  const filtered = hospitals.filter((hospital) => {
    const hasSpecialty = (hospital.specialties || []).includes(emergencyType);
    const hasICU = severity === "high" ? (hospital.icuBeds || 0) > 0 : true;
    const hasER = (hospital.erBeds || 0) > 0;
    return hasSpecialty && hasICU && hasER;
  });

  const sorted = filtered.sort((a, b) => {
    const aScore = (a.icuBeds || 0) + (a.erBeds || 0);
    const bScore = (b.icuBeds || 0) + (b.erBeds || 0);
    return bScore - aScore;
  });

  return sorted[0] || null;
};

// Logs and persists an outbound hospital notification event.
const notifyHospital = async (hospitalId, payload) => {
  ensureDb();
  const notificationId = `notif_${uuidv4()}`;
  const notification = {
    id: notificationId,
    hospitalId,
    ...payload,
    createdAt: new Date().toISOString()
  };

  logger.log("Hospital notification payload:", notification);

  await db.collection("notifications").doc(notificationId).set(notification);
  return notification;
};

module.exports = {
  selectBestHospital,
  notifyHospital
};
