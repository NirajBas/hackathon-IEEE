const db = require("../config/firebase");
const logger = require("../utils/logger");

const hospitals = [
  {
    id: "hosp_001",
    name: "City Trauma Center",
    icuBeds: 8,
    erBeds: 18,
    specialties: ["trauma", "accident"],
    location: { lat: 12.9716, lng: 77.5946 }
  },
  {
    id: "hosp_002",
    name: "Metro Cardiac Institute",
    icuBeds: 10,
    erBeds: 12,
    specialties: ["cardiac", "trauma"],
    location: { lat: 12.9352, lng: 77.6245 }
  },
  {
    id: "hosp_003",
    name: "General Emergency Hospital",
    icuBeds: 4,
    erBeds: 25,
    specialties: ["accident", "trauma", "cardiac"],
    location: { lat: 12.9141, lng: 77.6101 }
  }
];

const ambulances = [
  {
    id: "amb_001",
    type: "govt",
    available: true,
    status: "available",
    location: { lat: 12.9698, lng: 77.59 }
  },
  {
    id: "amb_002",
    type: "govt",
    available: false,
    status: "unavailable",
    location: { lat: 12.94, lng: 77.61 }
  },
  {
    id: "amb_003",
    type: "private",
    available: true,
    status: "available",
    location: { lat: 12.98, lng: 77.63 }
  },
  {
    id: "amb_004",
    type: "private",
    available: true,
    status: "available",
    location: { lat: 12.91, lng: 77.58 }
  }
];

const users = [
  {
    id: "user_001",
    name: "Demo User",
    email: "demo.user@example.com",
    phone: "+910000000001"
  }
];

const runSeed = async () => {
  if (!db) {
    throw new Error("Firestore is not initialized. Cannot seed data.");
  }

  for (const hospital of hospitals) {
    await db.collection("hospitals").doc(hospital.id).set({
      ...hospital,
      createdAt: new Date().toISOString()
    });
  }

  for (const ambulance of ambulances) {
    await db.collection("ambulances").doc(ambulance.id).set({
      ...ambulance,
      updatedAt: new Date().toISOString()
    });
  }

  for (const user of users) {
    await db.collection("users").doc(user.id).set({
      ...user,
      createdAt: new Date().toISOString()
    });
  }

  logger.log("Seed completed successfully.");
};

if (require.main === module) {
  runSeed()
    .then(() => process.exit(0))
    .catch((error) => {
      logger.error("Seed failed:", error.message);
      process.exit(1);
    });
}

module.exports = {
  hospitals,
  ambulances,
  users,
  runSeed
};
