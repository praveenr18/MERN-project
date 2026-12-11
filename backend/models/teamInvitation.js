
const mongoose = require("mongoose");

const teamInvitationSchema = new mongoose.Schema({

    team: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Team",
        required: true
    },

    invitedUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    invitedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    status: {
        type: String,
        enum: ["Pending", "Accepted", "Rejected"],
        default: "Pending"
    }

}, { timestamps: true });

module.exports = mongoose.model(
    "TeamInvitation",
    teamInvitationSchema
);
