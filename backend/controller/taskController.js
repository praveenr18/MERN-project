
const Task = require("../models/task");

// CREATE TASK
const createTask = async (req, res) => {
    try {
        const { title, description, deadline } = req.body;

        if (!title || !description || !deadline) {
            return res.status(400).json({
                success: false,
                message: "Title, description and deadline are required"
            });
        }

        const task = await Task.create({
            title,
            description,
            deadline,
            createdBy: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: task
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL TASKS
const getAllTasks = async (req, res) => {
    try {
        const tasks = await Task.find()
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Tasks fetched successfully",
            data: tasks
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// EDIT TASK
const updateTask = async (req, res) => {
    try {
        const { title, description, deadline } = req.body;

        if (!title || !description || !deadline) {
            return res.status(400).json({
                success: false,
                message: "Title, description and deadline are required"
            });
        }

        const task = await Task.findByIdAndUpdate(
            req.params.id,
            {
                title,
                description,
                deadline
            },
            {
                new: true,
                runValidators: true
            }
        ).populate("createdBy", "name email");

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: task
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// UPDATE TASK STATUS
const updateTaskStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "In Progress",
            "Completed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task status"
            });
        }

        const task = await Task.findByIdAndUpdate(
            req.params.id,
            { status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task status updated successfully",
            data: task
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE TASK
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    createTask,
    getAllTasks,
    updateTask,
    updateTaskStatus,
    deleteTask
};
