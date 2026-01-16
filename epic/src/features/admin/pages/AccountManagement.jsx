import { Button, Space, Table, Modal, Input, Select, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { GetAccount, GetRole, UpdateAccount, AddAccountu } from '../services/adminApi';
import '../styles/table.css';

const { Text } = Typography;
const { Option } = Select;

const AccountManagement = () => {
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState([]);
  const [dataRole, setRole] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [accountRecord, setAccountRecord] = useState({
    id: '', role: '', username: '', email: '', createdOn: null, isActive: '', password: '',
  });

  useEffect(() => {
    const fetchAccount = async () => {
      setLoading(true);
      try {
        const [res, role] = await Promise.all([GetAccount(), GetRole()]);
        setDataSource(res || []);
        setRole(role || []);
      } catch (error) {
        console.log('Error loading data');
      }
      setLoading(false);
    };
    fetchAccount();
  }, []);

  const isAdmin = () => {
    const token = localStorage.getItem('authToken');
    const decodedToken = jwtDecode(token);
    return decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] === 'Admin';
  };

  const openModal = async (record = null) => {
    if (record) {
      const matchedRole = dataRole.find((role) => role.roleId === record.roleId);
      setAccountRecord({
        ...record,
        createdOn: record.createdOn ? record.createdOn.split('T')[0] : '',
        role: matchedRole ? matchedRole.name : '',
        id: record.accountId,
      });
      setIsEditing(true);
    } else {
      const updatedDataSource = await GetAccount();
      setDataSource(updatedDataSource);
      const maxId = dataSource.length > 0 ? Math.max(...dataSource.map((item) => item.accountId)) : 0;
      setAccountRecord({ id: maxId + 1, role: '', username: '', email: '', createdOn: null, isActive: 'Y', password: '123456' });
      setIsEditing(false);
    }
    setIsModalOpen(true);
  };

  const validateAccountRecord = () => {
    const { username, email, role, isActive } = accountRecord;
    if (!username || !email || !role || !isActive) {
      Modal.error({ title: 'Lỗi', content: 'Vui lòng điền đầy đủ thông tin.' });
      return false;
    }
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    if (!emailRegex.test(email)) {
      Modal.error({ title: 'Lỗi', content: 'Email không hợp lệ.' });
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateAccountRecord()) return;
    const roleId = dataRole.find((role) => role.name === accountRecord.role)?.roleId;
    const recordToSave = { ...accountRecord, roleId };

    try {
      const result = isEditing
        ? await UpdateAccount(accountRecord.id, recordToSave)
        : await AddAccountu(recordToSave);

      if (result.success) {
        const updatedData = await GetAccount();
        setDataSource(updatedData);
        Modal.success({ title: 'Success', content: result.message || 'Dữ liệu đã được lưu.' });
        setIsModalOpen(false);
      } else {
        Modal.error({ title: 'Error', content: result.message || 'Có lỗi xảy ra.' });
      }
    } catch (error) {
      Modal.error({ title: 'Lỗi', content: 'Không thể lưu dữ liệu.' });
    }
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this account?',
      okText: 'Delete', okType: 'danger', cancelText: 'Cancel',
      onOk: async () => {
        try {
          record.isActive = 'N';
          await UpdateAccount(record.accountId, record);
          const updatedDataSource = await GetAccount();
          setDataSource(updatedDataSource);
          Modal.success({ title: 'Account deleted successfully' });
        } catch (error) {
          Modal.error({ title: 'Error', content: 'An error occurred.' });
        }
      },
    });
  };

  const columns = [
    { title: 'ID', dataIndex: 'accountId', key: 'accountId', render: (id) => <Text>{id}</Text> },
    { title: 'Role', dataIndex: 'roleId', key: 'roleId', render: (roleId) => {
      const role = dataRole.find((item) => item.roleId === roleId);
      return <Text>{role ? role.name : roleId}</Text>;
    }},
    { title: 'Username', dataIndex: 'username', key: 'username', render: (u) => <Text>{u}</Text> },
    { title: 'Email', dataIndex: 'email', key: 'email', render: (e) => <Text>{e}</Text> },
    { title: 'Create On', dataIndex: 'createdOn', key: 'createdOn', render: (d) => new Date(d).toLocaleDateString() },
    { title: 'Is Active', dataIndex: 'isActive', key: 'isActive', render: (a) => <Text>{a}</Text> },
    { title: 'Actions', render: (record) => (
      <Space size="middle">
        <Button onClick={() => openModal(record)} type="primary">Edit</Button>
        {isAdmin() && <Button danger onClick={() => handleDelete(record)}>Delete</Button>}
      </Space>
    )},
  ];

  return (
    <Space className="size_table" size={10} direction="vertical">
      {isAdmin() && <Button onClick={() => openModal()} type="primary" style={{ marginLeft: '1450px', marginTop: '20px' }}>Add</Button>}
      <Table className="data" loading={loading} columns={columns} dataSource={dataSource.map((item) => ({ ...item, key: item.accountId }))} rowKey="accountId" pagination={{ pageSize: 7, position: ['bottomCenter'] }} scroll={{ x: 'max-content' }} />
      <Modal title={isEditing ? 'Sửa thông tin tài khoản' : 'Thêm tài khoản mới'} open={isModalOpen} onCancel={() => setIsModalOpen(false)} onOk={handleSave}>
        <label>ID</label>
        <Input placeholder="ID Account" value={accountRecord.id} disabled />
        <label>Username</label>
        <Input placeholder="Username" value={accountRecord.username} onChange={(e) => setAccountRecord({ ...accountRecord, username: e.target.value })} />
        <label>Email</label>
        <Input placeholder="Email" value={accountRecord.email} onChange={(e) => setAccountRecord({ ...accountRecord, email: e.target.value })} />
        <label>Create on</label>
        <Input type="date" value={accountRecord.createdOn} disabled />
        <label>Active</label>
        <Input value={accountRecord.isActive} onChange={(e) => setAccountRecord({ ...accountRecord, isActive: e.target.value })} disabled={!isEditing} />
        <label>Chọn quyền</label>
        <Select placeholder="Chọn quyền" value={accountRecord.role} onChange={(value) => setAccountRecord({ ...accountRecord, role: value })} style={{ width: '100%', height: '47px' }}>
          {dataRole.map((role) => <Option key={role.roleId} value={role.name}>{role.name}</Option>)}
        </Select>
      </Modal>
    </Space>
  );
};

export default AccountManagement;
