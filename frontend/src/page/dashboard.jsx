
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import API from "../components/api.js";

function Dashboard() {

    const location = useLocation();
    const navigate = useNavigate();

    const [userdata, setUserdata] = useState("");

    useEffect(() => {
        setUserdata(location.state);
    }, [location.state]);

    const checkendpoint = async () => {
        try {
            const response = await API.get("/api/get");
            console.log(response.data);
        } catch (error) {
            console.log(error);
        }
    };

    const dashboardItems = [
        {
            title: "Tasks",
            description: "Create, manage and track your tasks",
            icon: "📋",
            path: "/task",
            color: "#dbeafe"
        },
        {
            title: "Teams",
            description: "Create teams and manage team members",
            icon: "👥",
            path: "/team",
            color: "#dcfce7"
        },
        {
            title: "Projects",
            description: "Create projects and track project progress",
            icon: "📁",
            path: "/project",
            color: "#f3e8ff"
        }
    ];

    return (
        <div style={{
            minHeight: "100vh",
            background: "#f8fafc",
            padding: "40px"
        }}>

            <h1>Dashboard</h1>

            <h3>
                Welcome {userdata?.username || "User"}!
            </h3>

            <p>Select a section to get started.</p>

            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "25px",
                marginTop: "35px"
            }}>

                {dashboardItems.map((item) => (

                    <div
                        key={item.path}
                        onClick={() => navigate(item.path)}
                        style={{
                            background: "white",
                            padding: "30px",
                            borderRadius: "15px",
                            cursor: "pointer",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                            transition: "0.2s"
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "translateY(-5px)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateY(0)";
                        }}
                    >

                        <div style={{
                            background: item.color,
                            width: "60px",
                            height: "60px",
                            borderRadius: "12px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "30px"
                        }}>
                            {item.icon}
                        </div>

                        <h2>{item.title}</h2>

                        <p style={{ color: "#64748b" }}>
                            {item.description}
                        </p>

                        <button style={{
                            background: "#2563eb",
                            color: "white",
                            border: "none",
                            padding: "10px 18px",
                            borderRadius: "7px",
                            cursor: "pointer"
                        }}>
                            Open {item.title} →
                        </button>

                    </div>

                ))}

            </div>

            <button
                onClick={checkendpoint}
                style={{
                    marginTop: "30px",
                    padding: "10px 20px",
                    cursor: "pointer"
                }}
            >
                Check API
            </button>

        </div>
    );
}

export default Dashboard;
