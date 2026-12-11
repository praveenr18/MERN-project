
const Project = require("../models/project");
const Team = require("../models/team");

// CREATE PROJECT
const createProject = async (req, res) => {
    try {

        const { projectName, description, teamId, deadline } = req.body;

        if (!projectName || !description || !teamId || !deadline) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Check team
        const team = await Team.findById(teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        // Only team leader can create project
        if (team.createdBy.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Only team leader can create projects"
            });
        }

        const project = await Project.create({
            projectName,
            description,
            team: teamId,
            createdBy: req.user.id,
            deadline
        });

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: project
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL PROJECTS
const getAllProjects = async (req, res) => {
    try {

        const userId = req.user.id;

        const projects = await Project.find()
            .populate("team", "teamName members createdBy")
            .populate("createdBy", "name email");

        // Show only projects from teams where user is a member
        const filteredProjects = projects.filter(project =>
            project.team &&
            project.team.members.some(
                member => member.toString() === userId.toString()
            )
        );

        return res.status(200).json({
            success: true,
            message: "Projects fetched successfully",
            data: filteredProjects
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET SINGLE PROJECT
const getProjectById = async (req, res) => {
    try {

        const project = await Project.findById(req.params.id)
            .populate("team", "teamName members createdBy")
            .populate("createdBy", "name email");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const isMember = project.team.members.some(
            member => member.toString() === req.user.id.toString()
        );

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to view this project"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project fetched successfully",
            data: project
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// UPDATE PROJECT
const updateProject = async (req, res) => {
    try {

        const { projectName, description, deadline, status } = req.body;

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const team = await Team.findById(project.team);

        if (!team || team.createdBy.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Only team leader can update this project"
            });
        }

        if (projectName !== undefined) project.projectName = projectName;
        if (description !== undefined) project.description = description;
        if (deadline !== undefined) project.deadline = deadline;
        if (status !== undefined) project.status = status;

        await project.save();

        return res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: project
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE PROJECT
const deleteProject = async (req, res) => {
    try {

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const team = await Team.findById(project.team);

        if (!team || team.createdBy.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Only team leader can delete this project"
            });
        }

        await Project.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Project deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    createProject,
    getAllProjects,
    getProjectById,
    updateProject,
    deleteProject
};
