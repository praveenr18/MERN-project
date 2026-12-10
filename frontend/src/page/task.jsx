import { useEffect, useState } from "react";
import API from "../components/api";
function Task() {
    const [tasks, setTasks] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editTaskId, setEditTaskId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        deadline: ""
    });
    const token = localStorage.getItem("token");
    const headers = {
        Authorization: `Bearer ${token}`
    };
    // FETCH ALL TASKS
    const fetchTasks = async () => {
        try {
            const response = await API.get("/api/tasks/all", {
                headers
            });
            setTasks(response.data.data);
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Failed to load tasks"
            );
        }
    };
    useEffect(() => {
        fetchTasks();
    }, []);
    // HANDLE INPUT CHANGES
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };
    // RESET FORM
    const resetForm = () => {
        setFormData({
            title: "",
            description: "",
            deadline: ""
        });
        setEditTaskId(null);
        setShowForm(false);
    };
    // CREATE OR EDIT TASK
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            setMessage("");
            let response;
            if (editTaskId) {
                response = await API.put(
                    `/api/tasks/update/${editTaskId}`,
                    formData,
                    { headers }
                );
            } else {
                response = await API.post(
                    "/api/tasks/create",
                    formData,
                    { headers }
                );
            }
            setMessage(response.data.message);
            resetForm();
            await fetchTasks();
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };
    // OPEN EDIT FORM
    const handleEdit = (task) => {
        setEditTaskId(task._id);
        setFormData({
            title: task.title,
            description: task.description,
            deadline: new Date(task.deadline)
                .toISOString()
                .split("T")[0]
        });
        setShowForm(true);
        setMessage("");
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };
    // DELETE TASK
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this task?"
        );
        if (!confirmDelete) return;
        try {
            setMessage("");
            const response = await API.delete(
                `/api/tasks/delete/${id}`,
                { headers }
            );
            setMessage(response.data.message);
            await fetchTasks();
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Failed to delete task"
            );
        }
    };
    // UPDATE TASK STATUS
    const handleStatusChange = async (id, status) => {
        try {
            setMessage("");
            const response = await API.patch(
                `/api/tasks/status/${id}`,
                { status },
                { headers }
            );
            setTasks((previousTasks) =>
                previousTasks.map((task) =>
                    task._id === id
                        ? {
                            ...task,
                            status: response.data.data.status
                        }
                        : task
                )
            );
            setMessage(response.data.message);
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Failed to update status"
            );
        }
    };
    // STATUS COLORS
    const getStatusColor = (status) => {
        switch (status) {
            case "Pending":
                return "bg-yellow-100 text-yellow-700";
            case "In Progress":
                return "bg-blue-100 text-blue-700";
            case "Completed":
                return "bg-green-100 text-green-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };
    return (
        <div className="min-h-screen bg-gray-100 p-6">
            {/* HEADER */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        Task Management
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Create, edit and manage your tasks
                    </p>
                </div>
                <button
                    onClick={() => {
                        if (showForm) {
                            resetForm();
                        } else {
                            setEditTaskId(null);
                            setFormData({
                                title: "",
                                description: "",
                                deadline: ""
                            });
                            setShowForm(true);
                            setMessage("");
                        }
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg"
                >
                    {showForm ? "Close Form" : "+ Create New Task"}
                </button>
            </div>
            {/* MESSAGE */}
            {message && (
                <div className="mb-5 bg-white p-3 rounded-lg text-blue-600">
                    {message}
                </div>
            )}
            {/* CREATE / EDIT FORM */}
            {showForm && (
                <div className="bg-white p-6 rounded-xl shadow mb-8">
                    <h2 className="text-xl font-semibold mb-5">
                        {editTaskId ? "Edit Task" : "Create New Task"}
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* TITLE */}
                        <div>
                            <label className="block mb-2 font-medium">
                                Task Title
                            </label>
                            <input
                                type="text"
                                name="title"
                                placeholder="Enter task title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                className="w-full border rounded-lg p-3"
                            />
                        </div>
                        {/* DESCRIPTION */}
                        <div>
                            <label className="block mb-2 font-medium">
                                Description
                            </label>
                            <textarea
                                name="description"
                                placeholder="Enter task description"
                                value={formData.description}
                                onChange={handleChange}
                                required
                                rows="4"
                                className="w-full border rounded-lg p-3"
                            />
                        </div>
                        {/* DEADLINE */}
                        <div>
                            <label className="block mb-2 font-medium">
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
                        {/* BUTTONS */}
                        <div className="flex gap-3">
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg disabled:opacity-50"
                            >
                                {loading
                                    ? "Please wait..."
                                    : editTaskId
                                        ? "Update Task"
                                        : "Create Task"}
                            </button>
                            <button
                                type="button"
                                onClick={resetForm}
                                className="bg-gray-500 hover:bg-gray-600 text-white px-5 py-2 rounded-lg"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}
            {/* ALL TASKS */}
            <div>
                <h2 className="text-2xl font-bold mb-5 text-gray-800">
                    All Tasks ({tasks.length})
                </h2>
                {tasks.length === 0 ? (
                    <div className="bg-white p-8 rounded-xl text-center shadow">
                        <p className="text-gray-500">
                            No tasks available.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {tasks.map((task) => (
                            <div
                                key={task._id}
                                className="bg-white p-6 rounded-xl shadow border border-gray-200"
                            >
                                {/* TASK TITLE AND STATUS */}
                                <div className="flex justify-between items-start gap-3 mb-3">
                                    <h3 className="text-lg font-bold text-gray-800">
                                        {task.title}
                                    </h3>
                                    <span className={`px-3 py-1 rounded-full text-xs whitespace-nowrap ${getStatusColor(task.status)}`}>
                                        {task.status}
                                    </span>
                                </div>
                                {/* DESCRIPTION */}
                                <p className="text-gray-600 mb-5">
                                    {task.description}
                                </p>
                                {/* TASK DETAILS */}
                                <div className="space-y-2 text-sm text-gray-600">
                                    <p>
                                        <strong>Created By:</strong>{" "}
                                        {task.createdBy?.name || "Unknown"}
                                    </p>
                                    <p>
                                        <strong>Deadline:</strong>{" "}
                                        {new Date(task.deadline).toLocaleDateString()}
                                    </p>
                                </div>
                                {/* UPDATE STATUS */}
                                <div className="mt-5">
                                    <label className="block text-sm font-semibold mb-2">
                                        Update Status
                                    </label>
                                    <select
                                        value={task.status}
                                        onChange={(e) =>
                                            handleStatusChange(
                                                task._id,
                                                e.target.value
                                            )
                                        }
                                        className="w-full border rounded-lg p-2"
                                    >
                                        <option value="Pending">
                                            Pending
                                        </option>
                                        <option value="In Progress">
                                            In Progress
                                        </option>
                                        <option value="Completed">
                                            Completed
                                        </option>
                                    </select>
                                </div>
                                {/* EDIT AND DELETE */}
                                <div className="flex gap-3 mt-5">
                                    <button
                                        onClick={() => handleEdit(task)}
                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(task._id)}
                                        className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
export default Task;
