import React from "react";
import { Form, Input, Button, message } from "antd";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const Register = () => {
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      // Prepare payload: ensure values contain username, full_name, email, password
      const payload = { ...values };

      // If username missing, derive from full_name or generate a fallback
      if (!payload.username || payload.username.toString().trim() === "") {
        if (payload.full_name && payload.full_name.toString().trim() !== "") {
          payload.username = payload.full_name
            .toString()
            .trim()
            .toLowerCase()
            .replace(/\s+/g, "_")
            .replace(/[^a-z0-9_]/g, "");
        } else {
          // fallback username if full_name not provided (use timestamp suffix)
          payload.username = `user${Date.now().toString().slice(-6)}`;
        }
      }

      console.log("Register submit values:", payload);
      await axios.post(
        "http://localhost:8081/api/register",
        payload,
        { withCredentials: true, headers: { "Content-Type": "application/json" } }
      );
      message.success("Register berhasil! Silakan login.");
      navigate("/login");
    } catch (err) {
      const errorMsg = err?.response?.data?.error || err?.message || "Terjadi kesalahan";
      message.error("Gagal register: " + errorMsg);
    }
  };

  return (
    <div style={{ width: 400, margin: "100px auto" }}>
      <h2>Register</h2>
      <Form name="register" onFinish={onFinish} layout="vertical">
        <Form.Item name="username" label="Username (optional)">
          <Input placeholder="Optional - will be generated from full name if left blank" />
        </Form.Item>

        <Form.Item name="full_name" label="Full name" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
          <Input />
        </Form.Item>
        <Form.Item name="password" label="Password" rules={[{ required: true, min: 6 }]}>
          <Input.Password />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit">Register</Button>
        </Form.Item>

        <p>Sudah punya akun? <Link to="/login">Login di sini</Link></p>
      </Form>
    </div>
  );
};

export default Register;
