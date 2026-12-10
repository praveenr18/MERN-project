
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({

    title: {
        type: String,
        required: [true, "Task title is required"],
        trim: true
    },

    description: {
        type: String,
        required: [true, "Task description is required"]
    },

    deadline: {
        type: Date,
        required: [true, "Deadline is required"]
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    status: {
        type: String,
        enum: ["Pending", "In Progress", "Completed"],
        default: "Pending"
    }

}, { timestamps: true });

module.exports = mongoose.model("Task", taskSchema);
