
import React, { useEffect, useState } from "react";
import API from "../components/api";

// Get logged-in user ID from JWT
const getLoggedInUserId = () => {
    try {
        const token = localStorage.getItem("token");

        if (!token) return null;

        const payload = JSON.parse(
            atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
        );

        return (
            payload.id ||
            payload._id ||
            payload.userId ||
            payload.user?.id ||
            payload.user?._id ||
            null
        );
    } catch {
        return null;
    }
};

const Team = () => {
    const [teams, setTeams] = useState([]);
    const [users, setUsers] = useState([]);
    const [invitations, setInvitations] = useState([]);
    const [selectedTeam, setSelectedTeam] = useState(null);

    const [teamName, setTeamName] = useState("");
    const [description, setDescription] = useState("");
    const [selectedUser, setSelectedUser] = useState("");

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [showTeamDetails, setShowTeamDetails] = useState(false);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState(false);

    const currentUserId = getLoggedInUserId();

    const config = {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    };

    // CHECK TEAM OWNER
    const isTeamOwner = (team) => {
        const ownerId =
            typeof team?.createdBy === "object"
                ? team.createdBy?._id
                : team?.createdBy;

        return ownerId?.toString() === currentUserId?.toString();
    };

    // SHOW MESSAGE
    const showMessage = (text, isError = false) => {
        setMessage(text);
        setError(isError);
    };

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return "Not specified";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    // PROJECT STATUS COLORS
    const getProjectStatusStyle = (status) => {
        switch (status) {
            case "Completed":
                return "bg-green-100 text-green-700";

            case "In Progress":
                return "bg-blue-100 text-blue-700";

            case "On Hold":
                return "bg-orange-100 text-orange-700";

            case "Planning":
                return "bg-purple-100 text-purple-700";

            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    // GET ALL TEAMS WITH PROJECTS
    const fetchTeams = async () => {
        try {
            setLoading(true);

            const response = await API.get(
                "/api/teams/all",
                config
            );

            setTeams(response.data.data || []);

        } catch (err) {
            showMessage(
                err.response?.data?.message || "Failed to fetch teams",
                true
            );
        } finally {
            setLoading(false);
        }
    };

    // GET REGISTERED USERS
    const fetchUsers = async () => {
        try {
            const response = await API.get(
                "/api/teams/users",
                config
            );

            setUsers(response.data.data || []);

        } catch (err) {
            showMessage(
                err.response?.data?.message || "Failed to fetch users",
                true
            );
        }
    };

    // GET RECEIVED INVITATIONS
    const fetchInvitations = async () => {
        try {
            const response = await API.get(
                "/api/teams/invitations/received",
                config
            );

            setInvitations(response.data.data || []);

        } catch (err) {
            showMessage(
                err.response?.data?.message || "Failed to fetch invitations",
                true
            );
        }
    };

    useEffect(() => {
        fetchTeams();
        fetchUsers();
        fetchInvitations();
    }, []);

    // CREATE TEAM
    const handleCreateTeam = async (e) => {
        e.preventDefault();

        try {
            const response = await API.post(
                "/api/teams/create",
                { teamName, description },
                config
            );

            showMessage(response.data.message);

            setTeamName("");
            setDescription("");
            setShowCreateForm(false);

            fetchTeams();

        } catch (err) {
            showMessage(
                err.response?.data?.message || "Failed to create team",
                true
            );
        }
    };

    // VIEW TEAM DETAILS
    const handleViewTeam = async (teamId) => {
        try {
            const response = await API.get(
                `/api/teams/${teamId}`,
                config
            );

            setSelectedTeam(response.data.data);
            setSelectedUser("");
            setShowTeamDetails(true);

        } catch (err) {
            showMessage(
                err.response?.data?.message || "Failed to fetch team details",
                true
            );
        }
    };

    // SEND TEAM INVITATION
    const handleSendInvitation = async () => {
        if (!selectedUser) {
            showMessage("Please select a user", true);
            return;
        }

        try {
            const response = await API.post(
                `/api/teams/${selectedTeam._id}/invite`,
                { userId: selectedUser },
                config
            );

            showMessage(response.data.message);
            setSelectedUser("");

        } catch (err) {
            showMessage(
                err.response?.data?.message || "Failed to send invitation",
                true
            );
        }
    };

    // ACCEPT INVITATION
    const handleAcceptInvitation = async (invitationId) => {
        try {
            const response = await API.patch(
                `/api/teams/invitations/${invitationId}/accept`,
                {},
                config
            );

            showMessage(response.data.message);

            fetchInvitations();
            fetchTeams();

        } catch (err) {
            showMessage(
                err.response?.data?.message || "Failed to accept invitation",
                true
            );
        }
    };

    // REJECT INVITATION
    const handleRejectInvitation = async (invitationId) => {
        if (!window.confirm("Are you sure you want to reject this invitation?")) {
            return;
        }

        try {
            const response = await API.patch(
                `/api/teams/invitations/${invitationId}/reject`,
                {},
                config
            );

            showMessage(response.data.message);
            fetchInvitations();

        } catch (err) {
            showMessage(
                err.response?.data?.message || "Failed to reject invitation",
                true
            );
        }
    };

    // REMOVE TEAM MEMBER
    const handleRemoveMember = async (userId) => {
        if (!window.confirm("Are you sure you want to remove this member?")) {
            return;
        }

        try {
            const response = await API.delete(
                `/api/teams/${selectedTeam._id}/members/${userId}`,
                config
            );

            setSelectedTeam(response.data.data);
            showMessage(response.data.message);

            fetchTeams();

        } catch (err) {
            showMessage(
                err.response?.data?.message || "Failed to remove member",
                true
            );
        }
    };

    // DELETE TEAM
    const handleDeleteTeam = async (teamId) => {
        if (!window.confirm("Are you sure you want to delete this team?")) {
            return;
        }

        try {
            const response = await API.delete(
                `/api/teams/${teamId}`,
                config
            );

            showMessage(response.data.message);

            if (selectedTeam?._id === teamId) {
                setShowTeamDetails(false);
                setSelectedTeam(null);
            }

            fetchTeams();

        } catch (err) {
            showMessage(
                err.response?.data?.message || "Failed to delete team",
                true
            );
        }
    };

    // USERS WHO ARE NOT ALREADY MEMBERS
    const availableUsers = users.filter(user =>
        !selectedTeam?.members?.some(
            member => member._id === user._id
        )
    );

    // PROJECT DISPLAY COMPONENT
    const ProjectCard = ({ project }) => (
        <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="flex flex-col sm:flex-row justify-between gap-2">
                <h4 className="font-semibold text-gray-800">
                    {project.projectName}
                </h4>

                <span className={`text-xs px-3 py-1 rounded-full font-medium w-fit ${getProjectStatusStyle(project.status)}`}>
                    {project.status || "Planning"}
                </span>
            </div>

            <p className="text-sm text-gray-600 mt-2">
                {project.description || "No description available"}
            </p>

            <div className="flex flex-wrap justify-between gap-2 mt-3 text-xs text-gray-500">
                <span>
                    Deadline: {formatDate(project.deadline)}
                </span>

                <span>
                    Created by: {project.createdBy?.name || "Unknown"}
                </span>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-100 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">

                {/* HEADER */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">
                            Team Management
                        </h1>

                        <p className="text-gray-500 mt-2">
                            Manage your teams, projects, invitations and members.
                        </p>
                    </div>

                    <button
                        onClick={() => setShowCreateForm(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-semibold"
                    >
                        + Create Team
                    </button>
                </div>

                {/* MESSAGE */}
                {message && (
                    <div className={`mb-5 p-3 rounded-lg ${
                        error
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                    }`}>
                        <div className="flex justify-between">
                            <span>{message}</span>

                            <button onClick={() => setMessage("")}>
                                ×
                            </button>
                        </div>
                    </div>
                )}

                {/* SUMMARY */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-5 mb-8">

                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <p className="text-gray-500">My Teams</p>

                        <h2 className="text-3xl font-bold text-blue-600 mt-2">
                            {teams.length}
                        </h2>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <p className="text-gray-500">Registered Users</p>

                        <h2 className="text-3xl font-bold text-purple-600 mt-2">
                            {users.length}
                        </h2>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <p className="text-gray-500">Pending Invitations</p>

                        <h2 className="text-3xl font-bold text-orange-600 mt-2">
                            {invitations.length}
                        </h2>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <p className="text-gray-500">Assigned Projects</p>

                        <h2 className="text-3xl font-bold text-green-600 mt-2">
                            {teams.reduce(
                                (total, team) =>
                                    total + (team.projects?.length || 0),
                                0
                            )}
                        </h2>
                    </div>

                </div>

                {/* RECEIVED INVITATIONS */}
                <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
                    <div className="flex justify-between items-center mb-5">
                        <h2 className="text-xl font-bold text-gray-800">
                            Team Invitations
                        </h2>

                        <button
                            onClick={fetchInvitations}
                            className="text-blue-600 hover:underline text-sm"
                        >
                            Refresh
                        </button>
                    </div>

                    {invitations.length === 0 ? (
                        <p className="text-gray-500 text-center py-6">
                            You don't have any pending invitations.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {invitations.map(invitation => (
                                <div
                                    key={invitation._id}
                                    className="border rounded-lg p-4 flex flex-col md:flex-row justify-between gap-4"
                                >
                                    <div>
                                        <h3 className="font-bold text-gray-800">
                                            {invitation.team?.teamName || "Team"}
                                        </h3>

                                        <p className="text-gray-600 text-sm mt-1">
                                            {invitation.team?.description}
                                        </p>

                                        <p className="text-gray-500 text-sm mt-2">
                                            Invited by: {invitation.invitedBy?.name}
                                        </p>

                                        <p className="text-gray-500 text-sm">
                                            {invitation.invitedBy?.email}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleAcceptInvitation(invitation._id)}
                                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
                                        >
                                            Accept
                                        </button>

                                        <button
                                            onClick={() => handleRejectInvitation(invitation._id)}
                                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
                                        >
                                            Reject
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* TEAM LIST */}
                <div className="flex justify-between items-center mb-5">
                    <h2 className="text-xl font-bold text-gray-800">
                        My Teams
                    </h2>

                    <button
                        onClick={fetchTeams}
                        className="text-blue-600 hover:underline"
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="text-center py-12 text-gray-500">
                        Loading teams...
                    </div>
                ) : teams.length === 0 ? (
                    <div className="bg-white rounded-xl p-12 text-center shadow-sm">
                        <h3 className="text-xl font-semibold text-gray-700">
                            No Teams Found
                        </h3>

                        <p className="text-gray-500 mt-2">
                            Create a team or accept an invitation to join one.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {teams.map(team => (
                            <div
                                key={team._id}
                                className="bg-white rounded-xl shadow-sm border p-6"
                            >
                                <h3 className="text-xl font-bold text-gray-800">
                                    {team.teamName}
                                </h3>

                                <p className="text-sm text-gray-500 mt-1">
                                    Created by {team.createdBy?.name || "Unknown"}
                                </p>

                                <p className="text-gray-600 mt-4">
                                    {team.description}
                                </p>

                                <div className="flex justify-between items-center mt-5 pt-4 border-t">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Accepted Members
                                        </p>

                                        <p className="font-bold text-gray-800">
                                            {team.members?.length || 0}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Projects
                                        </p>

                                        <p className="font-bold text-green-600">
                                            {team.projects?.length || 0}
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => handleViewTeam(team._id)}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
                                    >
                                        View Details
                                    </button>
                                </div>

                                {/* ASSIGNED PROJECTS */}
                                <div className="mt-5 border-t pt-4">
                                    <div className="flex justify-between items-center mb-3">
                                        <h4 className="font-bold text-gray-800">
                                            Assigned Projects
                                        </h4>

                                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                                            {team.projects?.length || 0} Projects
                                        </span>
                                    </div>

                                    {team.projects?.length > 0 ? (
                                        <div className="space-y-3">
                                            {team.projects.slice(0, 2).map(project => (
                                                <div
                                                    key={project._id}
                                                    className="bg-gray-50 border rounded-lg p-3"
                                                >
                                                    <div className="flex justify-between items-start gap-2">
                                                        <p className="font-semibold text-gray-800 text-sm">
                                                            {project.projectName}
                                                        </p>

                                                        <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${getProjectStatusStyle(project.status)}`}>
                                                            {project.status || "Planning"}
                                                        </span>
                                                    </div>

                                                    <p className="text-xs text-gray-500 mt-2">
                                                        Deadline: {formatDate(project.deadline)}
                                                    </p>
                                                </div>
                                            ))}

                                            {team.projects.length > 2 && (
                                                <p className="text-sm text-blue-600 text-center">
                                                    + {team.projects.length - 2} more projects
                                                </p>
                                            )}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-400 text-center py-3">
                                            No projects assigned to this team yet.
                                        </p>
                                    )}
                                </div>

                                {isTeamOwner(team) && (
                                    <button
                                        onClick={() => handleDeleteTeam(team._id)}
                                        className="mt-4 w-full border border-red-300 text-red-600 hover:bg-red-50 py-2 rounded-lg text-sm"
                                    >
                                        Delete Team
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* CREATE TEAM MODAL */}
            {showCreateForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <div className="flex justify-between mb-5">
                            <h2 className="text-xl font-bold">
                                Create New Team
                            </h2>

                            <button
                                onClick={() => setShowCreateForm(false)}
                                className="text-2xl text-gray-500"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleCreateTeam}>
                            <label className="block mb-2 font-medium">
                                Team Name
                            </label>

                            <input
                                type="text"
                                value={teamName}
                                onChange={e => setTeamName(e.target.value)}
                                placeholder="Enter team name"
                                className="w-full border rounded-lg p-3 mb-4"
                                required
                            />

                            <label className="block mb-2 font-medium">
                                Description
                            </label>

                            <textarea
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder="Enter team description"
                                className="w-full border rounded-lg p-3 mb-5"
                                rows="4"
                                required
                            />

                            <button
                                type="submit"
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-semibold"
                            >
                                Create Team
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* TEAM DETAILS MODAL */}
            {showTeamDetails && selectedTeam && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">

                        <div className="flex justify-between items-start mb-5">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">
                                    {selectedTeam.teamName}
                                </h2>

                                <p className="text-gray-500 mt-1">
                                    {selectedTeam.description}
                                </p>
                            </div>

                            <button
                                onClick={() => setShowTeamDetails(false)}
                                className="text-gray-500 text-2xl"
                            >
                                ×
                            </button>
                        </div>

                        {/* TEAM OWNER */}
                        <div className="bg-blue-50 p-4 rounded-lg mb-6">
                            <p className="text-sm text-blue-600 font-semibold">
                                TEAM LEADER
                            </p>

                            <p className="font-bold text-gray-800 mt-1">
                                {selectedTeam.createdBy?.name}
                            </p>

                            <p className="text-sm text-gray-500">
                                {selectedTeam.createdBy?.email}
                            </p>
                        </div>

                        {/* ASSIGNED PROJECTS */}
                        <div className="mb-8">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-lg">
                                    Assigned Projects
                                </h3>

                                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                                    {selectedTeam.projects?.length || 0} Projects
                                </span>
                            </div>

                            {selectedTeam.projects?.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {selectedTeam.projects.map(project => (
                                        <ProjectCard
                                            key={project._id}
                                            project={project}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-gray-50 border rounded-lg p-6 text-center">
                                    <p className="text-gray-500">
                                        No projects have been assigned to this team yet.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* INVITE USERS - OWNER ONLY */}
                        {isTeamOwner(selectedTeam) && (
                            <div className="mb-6">
                                <h3 className="font-bold text-lg mb-3">
                                    Invite a Member
                                </h3>

                                <div className="flex flex-col sm:flex-row gap-3">
                                    <select
                                        value={selectedUser}
                                        onChange={e => setSelectedUser(e.target.value)}
                                        className="flex-1 border rounded-lg p-3"
                                    >
                                        <option value="">
                                            Select a registered user
                                        </option>

                                        {availableUsers
                                            .filter(user => user._id !== currentUserId)
                                            .map(user => (
                                                <option
                                                    key={user._id}
                                                    value={user._id}
                                                >
                                                    {user.name} - {user.email}
                                                </option>
                                            ))}
                                    </select>

                                    <button
                                        onClick={handleSendInvitation}
                                        disabled={!selectedUser}
                                        className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-5 py-3 rounded-lg"
                                    >
                                        Send Invitation
                                    </button>
                                </div>

                                <p className="text-xs text-gray-500 mt-2">
                                    The selected user will join only after accepting.
                                </p>
                            </div>
                        )}

                        {/* MEMBERS */}
                        <div>
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="font-bold text-lg">
                                    Accepted Members
                                </h3>

                                <span className="bg-gray-100 px-3 py-1 rounded-full text-sm">
                                    {selectedTeam.members?.length || 0} Members
                                </span>
                            </div>

                            <div className="space-y-3">
                                {selectedTeam.members?.map(member => (
                                    <div
                                        key={member._id}
                                        className="flex justify-between items-center border rounded-lg p-3 gap-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-semibold text-gray-800">
                                                {member.name}
                                            </p>

                                            <p className="text-sm text-gray-500 break-all">
                                                {member.email}
                                            </p>
                                        </div>

                                        <div>
                                            {member._id === selectedTeam.createdBy?._id ? (
                                                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs">
                                                    Leader
                                                </span>
                                            ) : isTeamOwner(selectedTeam) ? (
                                                <button
                                                    onClick={() => handleRemoveMember(member._id)}
                                                    className="text-red-600 border border-red-200 hover:bg-red-50 px-3 py-2 rounded-lg text-sm"
                                                >
                                                    Remove
                                                </button>
                                            ) : null}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
};

export default Team;
