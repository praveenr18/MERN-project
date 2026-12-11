
const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema({

    teamName: {
        type: String,
        required: [true, "Team name is required"],
        trim: true
    },

    description: {
        type: String,
        required: [true, "Team description is required"],
        trim: true
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    members: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ]

}, { timestamps: true });

module.exports = mongoose.model("Team", teamSchema);
