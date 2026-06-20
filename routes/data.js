const express = require("express");
const db = require("../db");
const C = require("../constants");

const router = express.Router();

router.get("/clinics", (req, res) => res.json(db.listClinics()));
router.get("/doctors", (req, res) => {
  const { specialty, clinic } = req.query;
  let list = db.listDoctors();
  if (specialty) list = list.filter((d) => d.specialty === specialty);
  if (clinic) list = list.filter((d) => d.clinic === clinic);
  res.json(list);
});
router.get("/packages", (req, res) => res.json(C.PACKAGES));
router.get("/meta", (req, res) => res.json({
  specialties: C.SPECIALTIES,
  districts: C.DISTRICTS,
  distMatrix: C.DIST_MATRIX,
  symptomMap: C.SYMPTOM_MAP,
  consultFee: C.CONSULT_FEE,
}));
router.get("/handbook", (req, res) => res.json({ diseases: C.DISEASES, vaxChild: C.VAX_CHILD, vaxAdult: C.VAX_ADULT }));

module.exports = router;
