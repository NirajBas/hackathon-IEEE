const db = require("../config/firebase");
const logger = require("../utils/logger");

const ensureDb = () => {
  if (!db) {
    throw new Error("Firestore is not initialized. Check Firebase environment variables.");
  }
};

// Returns the first available ambulance with govt preference.
const findAvailableAmbulance = async () => {
  ensureDb();
  const snapshot = await db
    .collection("ambulances")
    .where("available", "==", true)
    .get();

  if (snapshot.empty) {
    return null;
  }

  const ambulances = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  const govt = ambulances.find((amb) => amb.type === "govt");

  return govt || ambulances.find((amb) => amb.type === "private") || ambulances[0];
};

// Assigns ambulance to emergency and marks it unavailable.
const assignAmbulance = async (ambulanceId, emergencyId) => {
  ensureDb();

  const ambulanceRef = db.collection("ambulances").doc(ambulanceId);
  const emergencyRef = db.collection("emergencies").doc(emergencyId);

  await ambulanceRef.update({
    available: false,
    status: "unavailable",
    updatedAt: new Date().toISOString()
  });

  await emergencyRef.update({
    assignedAmbulance: ambulanceId,
    updatedAt: new Date().toISOString()
  });

  logger.log(`Ambulance ${ambulanceId} assigned to emergency ${emergencyId}`);
  return true;
};

module.exports = {
  findAvailableAmbulance,
  assignAmbulance
};
