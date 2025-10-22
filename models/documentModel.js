import mongoose from "mongoose";

// Document schema
const documentSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User", // Reference to the User model
    },
    title: {
        type: String,
        required: [true, "Please enter the document title"],
        trim: true,
    },
    fileUrl: {
        type: String,
        required: [true, "Document file URL is required"],
    },
    fileType: {
        type: String,
        enum: ["pdf", "docx", "pptx", "txt", "other"],
        default: "other",
    },
}, {
    timestamps: true,
});

// Optional: Check if a document belongs to a user
documentSchema.methods.belongsToUser = function(userId) {
    return this.user.toString() === userId.toString();
};

export default mongoose.model("Document", documentSchema);