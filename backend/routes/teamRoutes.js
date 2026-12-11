
const express = require("express");
const router = express.Router();

const {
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
} = require("../controller/teamController");

const authmiddleware = require("../middleware/authmiddleware");

// CREATE TEAM
router.post("/create", authmiddleware, createTeam);

// GET ALL TEAMS
router.get("/all", authmiddleware, getAllTeams);

// GET REGISTERED USERS
router.get("/users", authmiddleware, getRegisteredUsers);

// GET RECEIVED INVITATIONS
router.get("/invitations/received", authmiddleware, getReceivedInvitations);

// SEND INVITATION
router.post("/:id/invite", authmiddleware, sendTeamInvitation);

// ACCEPT INVITATION
router.patch("/invitations/:id/accept", authmiddleware, acceptTeamInvitation);

// REJECT INVITATION
router.patch("/invitations/:id/reject", authmiddleware, rejectTeamInvitation);

// GET SINGLE TEAM DETAILS
router.get("/:id", authmiddleware, getTeamById);

// ADD TEAM MEMBER (old API)
router.post("/:id/members", authmiddleware, addTeamMember);

// REMOVE TEAM MEMBER
router.delete("/:id/members/:userId", authmiddleware, removeTeamMember);

// DELETE TEAM
router.delete("/:id", authmiddleware, deleteTeam);

module.exports = router;
