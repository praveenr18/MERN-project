
import { useEffect, useState } from "react";
import API from "../components/api";

function Project() {

    const [projects, setProjects] = useState([]);
    const [teams, setTeams] = useState([]);

    const [showForm, setShowForm] = useState(false);
    const [editingProject, setEditingProject] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [formData, setFormData] = useState({
        projectName: "",
        description: "",
        teamId: "",
        deadline: "",
        status: "Planning"
    });

    const token = localStorage.getItem("token");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // GET LOGGED IN USER ID FROM TOKEN
    const getLoggedInUserId = () => {
        try {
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

        } catch (error) {
            return null;
        }
    };

    // CHECK TEAM LEADER
    const isTeamLeader = (team) => {
        const userId = getLoggedInUserId();

        if (!team || !userId) return false;

        const leaderId =
            typeof team.createdBy === "object"
                ? team.createdBy?._id
                : team.createdBy;

        return leaderId?.toString() === userId.toString();
    };

    // FETCH PROJECTS
    const fetchProjects = async () => {
        try {
            const response = await API.get(
                "/api/projects/all",
                config
            );

            setProjects(response.data.data || []);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to fetch projects"
            );
        }
    };

    // FETCH TEAMS
    const fetchTeams = async () => {
        try {
            const response = await API.get(
                "/api/teams/all",
                config
            );

            setTeams(response.data.data || []);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to fetch teams"
            );
        }
    };

    // LOAD DATA
    useEffect(() => {
        fetchProjects();
        fetchTeams();
    }, []);

    // HANDLE INPUT
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // OPEN CREATE FORM
    const openCreateForm = () => {
        setEditingProject(null);

        setFormData({
            projectName: "",
            description: "",
            teamId: "",
            deadline: "",
            status: "Planning"
        });

        setError("");
        setMessage("");
        setShowForm(true);
    };

    // OPEN EDIT FORM
    const openEditForm = (project) => {
        setEditingProject(project);

        setFormData({
            projectName: project.projectName,
            description: project.description,
            teamId: project.team?._id || project.team,
            deadline: project.deadline
                ? new Date(project.deadline).toISOString().split("T")[0]
                : "",
            status: project.status
        });

        setError("");
        setMessage("");
        setShowForm(true);
    };

    // CREATE / UPDATE PROJECT
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");
            setMessage("");

            if (editingProject) {

                const {
                    projectName,
                    description,
                    deadline,
                    status
                } = formData;

                await API.put(
                    `/api/projects/update/${editingProject._id}`,
                    {
                        projectName,
                        description,
                        deadline,
                        status
                    },
                    config
                );

                setMessage("Project updated successfully");

            } else {

                await API.post(
                    "/api/projects/create",
                    formData,
                    config
                );

                setMessage("Project created successfully");
            }

            setShowForm(false);
            setEditingProject(null);

            await fetchProjects();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    // DELETE PROJECT
    const deleteProject = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmDelete) return;

        try {
            setError("");
            setMessage("");

            await API.delete(
                `/api/projects/delete/${id}`,
                config
            );

            setMessage("Project deleted successfully");

            await fetchProjects();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete project"
            );
        }
    };

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return "No deadline";

        return new Date(date).toLocaleDateString("en-IN");
    };

    // STATUS COLOR
    const statusColor = (status) => {
        switch (status) {
            case "Completed":
                return "bg-green-100 text-green-700";

            case "In Progress":
                return "bg-blue-100 text-blue-700";

            case "On Hold":
                return "bg-orange-100 text-orange-700";

            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">

            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">

                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        Projects
                    </h1>

                    <p className="text-gray-500 mt-1">
                        Manage your team projects in one place.
                    </p>
                </div>

                <button
                    onClick={openCreateForm}
                    className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
                >
                    + Create Project
                </button>

            </div>

            {/* SUCCESS MESSAGE */}
            {message && (
                <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">
                    {message}
                </div>
            )}

            {/* ERROR MESSAGE */}
            {error && (
                <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
                    {error}
                </div>
            )}

            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

                <div className="bg-white p-5 rounded-xl shadow-sm">
                    <p className="text-gray-500">
                        Total Projects
                    </p>

                    <h2 className="text-3xl font-bold mt-2">
                        {projects.length}
                    </h2>
                </div>

                <div className="bg-white p-5 rounded-xl shadow-sm">
                    <p className="text-gray-500">
                        In Progress
                    </p>

                    <h2 className="text-3xl font-bold mt-2">
                        {projects.filter(
                            p => p.status === "In Progress"
                        ).length}
                    </h2>
                </div>

                <div className="bg-white p-5 rounded-xl shadow-sm">
                    <p className="text-gray-500">
                        Completed
                    </p>

                    <h2 className="text-3xl font-bold mt-2">
                        {projects.filter(
                            p => p.status === "Completed"
                        ).length}
                    </h2>
                </div>

            </div>

            {/* PROJECT LIST */}
            <div className="bg-white p-6 rounded-xl shadow-sm">

                <h2 className="text-xl font-bold mb-5">
                    All Projects
                </h2>

                {projects.length === 0 ? (

                    <p className="text-gray-500 text-center py-10">
                        No projects available yet.
                    </p>

                ) : (

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

                        {projects.map(project => (

                            <div
                                key={project._id}
                                className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition"
                            >

                                <div className="flex justify-between items-start gap-3">

                                    <h3 className="font-bold text-lg text-gray-800">
                                        {project.projectName}
                                    </h3>

                                    <span className={`text-xs px-3 py-1 rounded-full ${statusColor(project.status)}`}>
                                        {project.status}
                                    </span>

                                </div>

                                <p className="text-gray-500 text-sm mt-3 min-h-12">
                                    {project.description}
                                </p>

                                <div className="border-t mt-4 pt-4 space-y-2 text-sm">

                                    <p>
                                        <span className="text-gray-500">
                                            Team:
                                        </span>{" "}

                                        <span className="font-semibold">
                                            {project.team?.teamName || "Unknown Team"}
                                        </span>
                                    </p>

                                    <p>
                                        <span className="text-gray-500">
                                            Deadline:
                                        </span>{" "}

                                        {formatDate(project.deadline)}
                                    </p>

                                    <p>
                                        <span className="text-gray-500">
                                            Created by:
                                        </span>{" "}

                                        {project.createdBy?.name || "Unknown"}
                                    </p>

                                </div>

                                {/* LEADER ACTIONS */}
                                {isTeamLeader(project.team) && (

                                    <div className="flex gap-3 mt-5">

                                        <button
                                            onClick={() => openEditForm(project)}
                                            className="flex-1 bg-blue-50 text-blue-600 py-2 rounded-lg hover:bg-blue-100"
                                        >
                                            Edit
                                        </button>

                                        <button
                                            onClick={() => deleteProject(project._id)}
                                            className="flex-1 bg-red-50 text-red-600 py-2 rounded-lg hover:bg-red-100"
                                        >
                                            Delete
                                        </button>

                                    </div>

                                )}

                            </div>

                        ))}

                    </div>

                )}

            </div>

            {/* CREATE / EDIT MODAL */}
            {showForm && (

                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

                    <div className="bg-white w-full max-w-lg rounded-xl p-6 max-h-[90vh] overflow-y-auto">

                        <div className="flex justify-between items-center mb-6">

                            <h2 className="text-xl font-bold">
                                {editingProject
                                    ? "Edit Project"
                                    : "Create New Project"}
                            </h2>

                            <button
                                onClick={() => setShowForm(false)}
                                className="text-gray-500 text-2xl"
                            >
                                &times;
                            </button>

                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-4"
                        >

                            {/* PROJECT NAME */}
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Project Name
                                </label>

                                <input
                                    type="text"
                                    name="projectName"
                                    value={formData.projectName}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter project name"
                                    className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* DESCRIPTION */}
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                    rows="3"
                                    placeholder="Enter project description"
                                    className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* SELECT TEAM */}
                            {!editingProject && (

                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Assign to Team
                                    </label>

                                    <select
                                        name="teamId"
                                        value={formData.teamId}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg p-3"
                                    >
                                        <option value="">
                                            Select a team
                                        </option>

                                        {teams.map(team => (

                                            <option
                                                key={team._id}
                                                value={team._id}
                                            >
                                                {team.teamName}
                                            </option>

                                        ))}

                                    </select>

                                    <p className="text-xs text-gray-500 mt-2">
                                        Only the selected team's leader can create its project.
                                    </p>
                                </div>

                            )}

                            {/* DEADLINE */}
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Deadline
                                </label>

                                <input
                                    type="date"
                                    name="deadline"
                                    value={formData.deadline}
                                    onChange={handleChange}
                                    required
                                    className="w-full border rounded-lg p-3"
                                />
                            </div>

                            {/* STATUS */}
                            {editingProject && (

                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Project Status
                                    </label>

                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        className="w-full border rounded-lg p-3"
                                    >
                                        <option value="Planning">
                                            Planning
                                        </option>

                                        <option value="In Progress">
                                            In Progress
                                        </option>

                                        <option value="On Hold">
                                            On Hold
                                        </option>

                                        <option value="Completed">
                                            Completed
                                        </option>

                                    </select>
                                </div>

                            )}

                            {/* SUBMIT */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                            >
                                {loading
                                    ? "Please wait..."
                                    : editingProject
                                        ? "Update Project"
                                        : "Create Project"}
                            </button>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Project;
