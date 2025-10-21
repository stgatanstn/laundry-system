import React from "react";
import { Form, Input, Button, message } from "antd";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      const res = await axios.post("http://localhost:8081/api/login", values, { withCredentials: true });
      localStorage.setItem("token", res.data.token); // simpan token JWT
      message.success("Login berhasil!");
      navigate("/dashboard");
    } catch (err) {
      message.error("Login gagal: " + err.response?.data?.error || err.message);
    }
  };

  return (
    <div style={{ width: 300, margin: "100px auto" }}>
      <h2>Login</h2>
      <Form name="login" onFinish={onFinish} layout="vertical">
        <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
          <Input />
        </Form.Item>
        <Form.Item name="password" label="Password" rules={[{ required: true }]}>
          <Input.Password />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit">Login</Button>
        </Form.Item>
        <p>Belum punya akun? <a href="/register">Register di sini</a></p>
      </Form>
    </div>
  );
};

export default Login;
