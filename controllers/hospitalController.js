const db = require("../config/firebase");
const hospitalService = require("../services/hospitalService");

// Returns all hospitals from Firestore.
const getHospitals = async (req, res) => {
  try {
    if (!db) {
      return res.status(500).json({ error: "Firestore not configured" });
    }

    const snapshot = await db.collection("hospitals").get();
    const hospitals = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    return res.status(200).json({ hospitals });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Failed to fetch hospitals" });
  }
};

// Selects one hospital using severity and emergency type filters.
const selectHospital = async (req, res) => {
  try {
    const { severity, emergencyType } = req.query;
    if (!severity || !emergencyType) {
      return res
        .status(400)
        .json({ error: "severity and emergencyType query params are required" });
    }

    const hospital = await hospitalService.selectBestHospital(severity, emergencyType);
    if (!hospital) {
      return res.status(404).json({ error: "No suitable hospital found" });
    }

    return res.status(200).json({ hospital });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Hospital selection failed" });
  }
};

module.exports = {
  getHospitals,
  selectHospital
};
