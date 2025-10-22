import Document from "../models/documentModel.js";

// Get all documents for logged-in user
export const getDocuments = async(req, res) => {
    try {
        const documents = await Document.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(documents);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Add new document
export const addDocument = async(req, res) => {
    try {
        const { title, fileUrl, fileType } = req.body;

        if (!title || !fileUrl) {
            return res.status(400).json({ message: "Title and file URL are required" });
        }

        const document = await Document.create({
            user: req.user.id,
            title,
            fileUrl,
            fileType: fileType || "other",
        });

        res.status(201).json(document);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Update document
export const updateDocument = async(req, res) => {
    try {
        const { title, fileUrl, fileType } = req.body;

        const document = await Document.findById(req.params.id);
        if (!document) return res.status(404).json({ message: "Document not found" });

        if (document.user.toString() !== req.user.id) {
            return res.status(401).json({ message: "Not authorized" });
        }

        document.title = title || document.title;
        document.fileUrl = fileUrl || document.fileUrl;
        document.fileType = fileType || document.fileType;

        const updatedDocument = await document.save();
        res.status(200).json(updatedDocument);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Delete document
export const deleteDocument = async(req, res) => {
    try {
        const document = await Document.findById(req.params.id);
        if (!document) return res.status(404).json({ message: "Document not found" });

        if (document.user.toString() !== req.user.id) {
            return res.status(401).json({ message: "Not authorized" });
        }

        await document.remove();
        res.status(200).json({ message: "Document removed" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};