
const express = require("express");
const router = express.Router();

const {
    createProject,
    getAllProjects,
    getProjectById,
    updateProject,
    deleteProject
} = require("../controller/projectController");

const authmiddleware = require("../middleware/authmiddleware");

// CREATE PROJECT
router.post("/create", authmiddleware, createProject);

// GET ALL PROJECTS
router.get("/all", authmiddleware, getAllProjects);

// GET SINGLE PROJECT
router.get("/:id", authmiddleware, getProjectById);

// UPDATE PROJECT
router.put("/update/:id", authmiddleware, updateProject);

// DELETE PROJECT
router.delete("/delete/:id", authmiddleware, deleteProject);

module.exports = router;
