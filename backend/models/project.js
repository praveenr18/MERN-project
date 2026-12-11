
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({

    projectName: {
        type: String,
        required: [true, "Project name is required"],
        trim: true
    },

    description: {
        type: String,
        required: [true, "Project description is required"],
        trim: true
    },

    team: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Team",
        required: true
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    deadline: {
        type: Date,
        required: true
    },

    status: {
        type: String,
        enum: ["Planning", "In Progress", "On Hold", "Completed"],
        default: "Planning"
    }

}, { timestamps: true });

module.exports = mongoose.model("Project", projectSchema);
