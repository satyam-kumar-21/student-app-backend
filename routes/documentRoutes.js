import express from "express";
import { getDocuments, addDocument, updateDocument, deleteDocument } from "../controllers/documentController.js";
import { protect } from "../middleware/authMiddleware.js"; // JWT auth middleware

const router = express.Router();

router.route("/")
    .get(protect, getDocuments)
    .post(protect, addDocument);

router.route("/:id")
    .put(protect, updateDocument)
    .delete(protect, deleteDocument);

export default router;