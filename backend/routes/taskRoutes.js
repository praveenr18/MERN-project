
const express = require("express");
const router = express.Router();

const {
    createTask,
    getAllTasks,
    updateTask,
    updateTaskStatus,
    deleteTask
} = require("../controller/taskController");

const authmiddleware = require("../middleware/authmiddleware");

// CREATE TASK
router.post("/create", authmiddleware, createTask);

// GET ALL TASKS
router.get("/all", authmiddleware, getAllTasks);

// EDIT TASK
router.put("/update/:id", authmiddleware, updateTask);

// UPDATE TASK STATUS
router.patch("/status/:id", authmiddleware, updateTaskStatus);

// DELETE TASK
router.delete("/delete/:id", authmiddleware, deleteTask);

module.exports = router;
