import React from "react";
import { Button } from "antd";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Dashboard</h1>
      <Button type="primary" onClick={() => navigate("/services")}>Manage Services</Button>
      <Button style={{ marginLeft: 10 }} onClick={() => navigate("/orders")}>Manage Orders</Button>
      <Button style={{ marginLeft: 10 }} danger onClick={logout}>Logout</Button>
    </div>
  );
};

export default Dashboard;
