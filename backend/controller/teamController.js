
const mongoose = require("mongoose");
const Team = require("../models/team");
const User = require("../models/user");
const TeamInvitation = require("../models/teamInvitation");
const Project = require("../models/project");

// 1. CREATE TEAM
const createTeam = async (req, res) => {
    try {
        const { teamName, description } = req.body;

        if (!teamName || !description) {
            return res.status(400).json({
                success: false,
                message: "Team name and description are required"
            });
        }

        const team = await Team.create({
            teamName,
            description,
            createdBy: req.user.id,
            members: [req.user.id]
        });

        const populatedTeam = await Team.findById(team._id)
            .populate("createdBy", "name email")
            .populate("members", "name email");

        return res.status(201).json({
            success: true,
            message: "Team created successfully",
            data: populatedTeam
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 2. GET ALL TEAMS WITH ASSIGNED PROJECTS
const getAllTeams = async (req, res) => {
    try {
        const teams = await Team.find({
            $or: [
                { createdBy: req.user.id },
                { members: req.user.id }
            ]
        })
        .populate("createdBy", "name email")
        .populate("members", "name email")
        .sort({ createdAt: -1 });

        // Get projects assigned to each team
        const teamsWithProjects = await Promise.all(
            teams.map(async (team) => {

                const projects = await Project.find({
                    team: team._id
                })
                .populate("createdBy", "name email")
                .sort({ createdAt: -1 });

                return {
                    ...team.toObject(),
                    projects
                };
            })
        );

        return res.status(200).json({
            success: true,
            message: "Teams fetched successfully",
            data: teamsWithProjects
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 3. GET SINGLE TEAM DETAILS WITH ASSIGNED PROJECTS
const getTeamById = async (req, res) => {
    try {
        const teamId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(teamId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team ID"
            });
        }

        const team = await Team.findById(teamId)
            .populate("createdBy", "name email")
            .populate("members", "name email");

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        const isMember = team.members.some(
            member =>
                member._id.toString() === req.user.id.toString()
        );

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this team"
            });
        }

        // Get projects assigned to this team
        const projects = await Project.find({
            team: teamId
        })
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Team details fetched successfully",
            data: {
                ...team.toObject(),
                projects
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 4. GET ALL REGISTERED USERS
const getRegisteredUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("name email role");

        return res.status(200).json({
            success: true,
            message: "Users fetched successfully",
            data: users
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 5. ADD TEAM MEMBER
const addTeamMember = async (req, res) => {
    try {
        const { userId } = req.body;
        const teamId = req.params.id;

        if (
            !mongoose.Types.ObjectId.isValid(teamId) ||
            !mongoose.Types.ObjectId.isValid(userId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid team ID or user ID"
            });
        }

        const team = await Team.findById(teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        if (team.createdBy.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Only the team owner can add members"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const alreadyMember = team.members.some(
            member => member.toString() === userId
        );

        if (alreadyMember) {
            return res.status(400).json({
                success: false,
                message: "User is already a team member"
            });
        }

        team.members.push(userId);
        await team.save();

        const updatedTeam = await Team.findById(teamId)
            .populate("createdBy", "name email")
            .populate("members", "name email");

        return res.status(200).json({
            success: true,
            message: "Team member added successfully",
            data: updatedTeam
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 6. REMOVE TEAM MEMBER
const removeTeamMember = async (req, res) => {
    try {
        const { id, userId } = req.params;

        if (
            !mongoose.Types.ObjectId.isValid(id) ||
            !mongoose.Types.ObjectId.isValid(userId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid team ID or user ID"
            });
        }

        const team = await Team.findById(id);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        if (team.createdBy.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Only the team owner can remove members"
            });
        }

        if (userId === team.createdBy.toString()) {
            return res.status(400).json({
                success: false,
                message: "Team owner cannot be removed"
            });
        }

        const isMember = team.members.some(
            member => member.toString() === userId
        );

        if (!isMember) {
            return res.status(404).json({
                success: false,
                message: "User is not a member of this team"
            });
        }

        team.members = team.members.filter(
            member => member.toString() !== userId
        );

        await team.save();

        const updatedTeam = await Team.findById(id)
            .populate("createdBy", "name email")
            .populate("members", "name email");

        return res.status(200).json({
            success: true,
            message: "Team member removed successfully",
            data: updatedTeam
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 7. DELETE TEAM
const deleteTeam = async (req, res) => {
    try {
        const teamId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(teamId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team ID"
            });
        }

        const team = await Team.findById(teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        if (team.createdBy.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Only the team owner can delete this team"
            });
        }

        await Team.findByIdAndDelete(teamId);

        return res.status(200).json({
            success: true,
            message: "Team deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 8. SEND TEAM INVITATION
const sendTeamInvitation = async (req, res) => {
    try {
        const { userId } = req.body;
        const teamId = req.params.id;

        if (
            !mongoose.Types.ObjectId.isValid(teamId) ||
            !mongoose.Types.ObjectId.isValid(userId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid team ID or user ID"
            });
        }

        const team = await Team.findById(teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        if (team.createdBy.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Only the team leader can send invitations"
            });
        }

        if (team.createdBy.toString() === userId) {
            return res.status(400).json({
                success: false,
                message: "You are already the team leader"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (team.members.some(member => member.toString() === userId)) {
            return res.status(400).json({
                success: false,
                message: "User is already a team member"
            });
        }

        const existingInvitation = await TeamInvitation.findOne({
            team: teamId,
            invitedUser: userId
        });

        if (existingInvitation?.status === "Pending") {
            return res.status(400).json({
                success: false,
                message: "Invitation is already pending"
            });
        }

        if (existingInvitation?.status === "Accepted") {
            return res.status(400).json({
                success: false,
                message: "Invitation was already accepted"
            });
        }

        let invitation;

        if (existingInvitation) {
            existingInvitation.status = "Pending";
            existingInvitation.invitedBy = req.user.id;
            invitation = await existingInvitation.save();
        } else {
            invitation = await TeamInvitation.create({
                team: teamId,
                invitedUser: userId,
                invitedBy: req.user.id
            });
        }

        return res.status(201).json({
            success: true,
            message: "Team invitation sent successfully",
            data: invitation
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 9. GET RECEIVED INVITATIONS
const getReceivedInvitations = async (req, res) => {
    try {
        const invitations = await TeamInvitation.find({
            invitedUser: req.user.id,
            status: "Pending"
        })
        .populate("team", "teamName description")
        .populate("invitedBy", "name email")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Received invitations fetched successfully",
            data: invitations
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 10. ACCEPT TEAM INVITATION
const acceptTeamInvitation = async (req, res) => {
    try {
        const invitationId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(invitationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid invitation ID"
            });
        }

        const invitation = await TeamInvitation.findById(invitationId);

        if (!invitation) {
            return res.status(404).json({
                success: false,
                message: "Invitation not found"
            });
        }

        if (invitation.invitedUser.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You cannot respond to this invitation"
            });
        }

        if (invitation.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "This invitation has already been processed"
            });
        }

        const team = await Team.findById(invitation.team);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team no longer exists"
            });
        }

        if (!team.members.some(member =>
            member.toString() === req.user.id.toString()
        )) {
            team.members.push(req.user.id);
            await team.save();
        }

        invitation.status = "Accepted";
        await invitation.save();

        return res.status(200).json({
            success: true,
            message: "Invitation accepted. You are now a team member.",
            data: invitation
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 11. REJECT TEAM INVITATION
const rejectTeamInvitation = async (req, res) => {
    try {
        const invitationId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(invitationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid invitation ID"
            });
        }

        const invitation = await TeamInvitation.findById(invitationId);

        if (!invitation) {
            return res.status(404).json({
                success: false,
                message: "Invitation not found"
            });
        }

        if (invitation.invitedUser.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You cannot respond to this invitation"
            });
        }

        if (invitation.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "This invitation has already been processed"
            });
        }

        invitation.status = "Rejected";
        await invitation.save();

        return res.status(200).json({
            success: true,
            message: "Invitation rejected successfully",
            data: invitation
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// EXPORT ALL FUNCTIONS
module.exports = {
    createTeam,
    getAllTeams,
    getTeamById,
    getRegisteredUsers,
    addTeamMember,
    removeTeamMember,
    deleteTeam,
    sendTeamInvitation,
    getReceivedInvitations,
    acceptTeamInvitation,
    rejectTeamInvitation
};
