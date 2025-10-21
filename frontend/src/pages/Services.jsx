import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Input, Select, message } from "antd";
import axios from "axios";

const { Option } = Select;

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [services, setServices] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);

  // Fetch semua order
  const fetchOrders = async () => {
    const res = await axios.get("http://localhost:8081/api/orders");
    setOrders(res.data);
  };

  // Fetch semua layanan untuk select dropdown
  const fetchServices = async () => {
    const res = await axios.get("http://localhost:8081/api/services");
    setServices(res.data);
  };

  useEffect(() => {
    fetchOrders();
    fetchServices();
  }, []);

  // Submit create/update order
  const onFinish = async (values) => {
    try {
      if (editingOrder) {
        await axios.put(`http://localhost:8081/api/orders/${editingOrder.id}`, values);
        message.success("Order updated!");
      } else {
        await axios.post("http://localhost:8081/api/orders", values);
        message.success("Order created!");
      }
      setModalVisible(false);
      fetchOrders();
    } catch (err) {
      message.error("Error: " + err.message);
    }
  };

  const columns = [
    { title: "Customer Name", dataIndex: "customer_name", key: "customer_name" },
    { title: "Service", dataIndex: "service_name", key: "service_name" },
    { title: "Quantity", dataIndex: "quantity", key: "quantity" },
    { title: "Status", dataIndex: "status", key: "status" },
    {
      title: "Action",
      render: (_, record) => (
        <>
          <Button type="link" onClick={() => { setEditingOrder(record); setModalVisible(true); }}>Edit</Button>
          <Button type="link" danger onClick={async () => {
            await axios.delete(`http://localhost:8081/api/orders/${record.id}`);
            fetchOrders();
          }}>Delete</Button>
        </>
      )
    }
  ];

  return (
    <div style={{ padding: 20 }}>
      <Button type="primary" onClick={() => { setEditingOrder(null); setModalVisible(true); }}>Add Order</Button>
      <Table columns={columns} dataSource={orders} rowKey="id" style={{ marginTop: 20 }} />

      <Modal
        visible={modalVisible}
        title={editingOrder ? "Edit Order" : "Add Order"}
        footer={null}
        onCancel={() => setModalVisible(false)}
      >
        <Form
          initialValues={editingOrder}
          onFinish={onFinish}
          layout="vertical"
        >
          <Form.Item name="customer_name" label="Customer Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="service_id" label="Service" rules={[{ required: true }]}>
            <Select placeholder="Select service">
              {services.map(service => (
                <Option key={service.id} value={service.id}>{service.name}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>

          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select placeholder="Select status">
              <Option value="pending">Pending</Option>
              <Option value="completed">Completed</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit">Submit</Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Orders;
