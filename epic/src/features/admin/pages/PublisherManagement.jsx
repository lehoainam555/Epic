import { Button, Space, Table, Typography, Modal, Input } from 'antd';
import { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { GetAllPublisher, UpdatePublisher, AddPublisher } from '../services/adminApi';
import '../styles/table.css';

const { Text } = Typography;

const PublisherManagement = () => {
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [publisherRecord, setPublisherRecord] = useState({ id: '', name: '', address: '', email: '', phone: '', website: '' });

  useEffect(() => {
    const fetchPublisher = async () => {
      setLoading(true);
      const res = await GetAllPublisher();
      setDataSource(res || []);
      setLoading(false);
    };
    fetchPublisher();
  }, []);

  const isAdmin = () => {
    const token = localStorage.getItem('authToken');
    const decodedToken = jwtDecode(token);
    return decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] === 'Admin';
  };

  const openModal = async (record = null) => {
    if (record) {
      setPublisherRecord(record);
      setIsEditing(true);
    } else {
      const updatedDataSource = await GetAllPublisher();
      setDataSource(updatedDataSource);
      const maxId = Math.max(...dataSource.map((item) => item.publisherId));
      setPublisherRecord({ id: maxId + 1, name: '', address: '', email: '', phone: '', website: '' });
      setIsEditing(false);
    }
    setIsModalOpen(true);
  };

  const validatePublisherRecord = () => {
    const { name, phone, email, address, website } = publisherRecord;
    if (!name) { Modal.error({ title: 'Lỗi', content: 'Vui lòng nhập tên.' }); return false; }
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    if (!email || !emailRegex.test(email)) { Modal.error({ title: 'Lỗi', content: 'Email không hợp lệ.' }); return false; }
    const phoneRegex = /^[0-9]{10,15}$/;
    if (!phone || !phoneRegex.test(phone)) { Modal.error({ title: 'Lỗi', content: 'Số điện thoại không hợp lệ.' }); return false; }
    if (!address) { Modal.error({ title: 'Lỗi', content: 'Vui lòng nhập địa chỉ.' }); return false; }
    if (website && !/^https?:\/\/[^\s]+$/.test(website)) { Modal.error({ title: 'Lỗi', content: 'Website không hợp lệ.' }); return false; }
    return true;
  };

  const handleSave = async () => {
    if (!validatePublisherRecord()) return;
    try {
      if (isEditing) {
        await UpdatePublisher(publisherRecord.publisherId, publisherRecord);
      } else {
        await AddPublisher(publisherRecord);
      }
      const updatedDataSource = await GetAllPublisher();
      setDataSource(updatedDataSource);
      Modal.success({ title: 'Success', content: isEditing ? 'Cập nhật thành công.' : 'Thêm thành công.' });
    } catch (error) {
      Modal.error({ title: 'Error', content: 'Có lỗi xảy ra.' });
    }
    setIsModalOpen(false);
  };

  const columns = [
    { title: 'Publisher ID', dataIndex: 'publisherId', key: 'publisherId', render: (id) => <Text>{id}</Text> },
    { title: 'Name', dataIndex: 'name', key: 'name', render: (n) => <Text>{n}</Text> },
    { title: 'Address', dataIndex: 'address', key: 'address', render: (a) => <Text>{a}</Text>, width: 200 },
    { title: 'Email', dataIndex: 'email', key: 'email', render: (e) => <Text>{e}</Text> },
    { title: 'Phone', dataIndex: 'phone', key: 'phone', render: (p) => <Text>{p}</Text> },
    { title: 'Website', dataIndex: 'website', key: 'website', render: (w) => <Text>{w}</Text> },
    { title: 'Actions', render: (record) => (
      <Space size="middle">
        <Button onClick={() => openModal(record)} type="primary">Edit</Button>
      </Space>
    )},
  ];

  return (
    <Space className="size_table" size={10} direction="vertical">
      {isAdmin() && <Button onClick={() => openModal()} type="primary" style={{ marginLeft: '1450px', marginTop: '20px' }}>Add</Button>}
      <Table className="data" loading={loading} columns={columns} dataSource={dataSource.map((item) => ({ ...item, key: item.publisherId }))} rowKey="publisherId" pagination={{ pageSize: 5, position: ['bottomCenter'] }} scroll={{ x: 'max-content' }} />
      <Modal title={isEditing ? 'Sửa nhà sản xuất' : 'Thêm nhà sản xuất'} open={isModalOpen} onCancel={() => setIsModalOpen(false)} onOk={handleSave}>
        <label>Publisher ID</label>
        <Input value={publisherRecord.publisherId || publisherRecord.id} disabled />
        <label>Name</label>
        <Input placeholder="Name" value={publisherRecord.name} onChange={(e) => setPublisherRecord({ ...publisherRecord, name: e.target.value })} />
        <label>Phone</label>
        <Input placeholder="Phone" value={publisherRecord.phone} onChange={(e) => setPublisherRecord({ ...publisherRecord, phone: e.target.value })} />
        <label>Email</label>
        <Input placeholder="Email" value={publisherRecord.email} onChange={(e) => setPublisherRecord({ ...publisherRecord, email: e.target.value })} />
        <label>Address</label>
        <Input placeholder="Address" value={publisherRecord.address} onChange={(e) => setPublisherRecord({ ...publisherRecord, address: e.target.value })} />
        <label>Website</label>
        <Input placeholder="Website" value={publisherRecord.website} onChange={(e) => setPublisherRecord({ ...publisherRecord, website: e.target.value })} />
      </Modal>
    </Space>
  );
};

export default PublisherManagement;
