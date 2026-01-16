import { Button, Space, Table, Modal, Select, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { GetAllAccountgame, GetAllgame, GetAccount, DeleteAccountgame, AddAccountgame } from '../services/adminApi';
import '../styles/table.css';

const { Text } = Typography;
const { Option } = Select;

const AccountGameManagement = () => {
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState([]);
  const [dataNameAccount, setNameAccount] = useState([]);
  const [dataTitleGame, setTitleGame] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [accountGameRecord, setAccountGameRecord] = useState({ accountId: '', gameId: '', dateAdded: '' });

  useEffect(() => {
    const fetchAccountGame = async () => {
      setLoading(true);
      try {
        const [res, username, title] = await Promise.all([GetAllAccountgame(), GetAccount(), GetAllgame()]);
        setDataSource(res || []);
        setNameAccount(username || []);
        setTitleGame(title || []);
      } catch (error) {
        console.log('Error loading data');
      }
      setLoading(false);
    };
    fetchAccountGame();
  }, []);

  const openModal = () => {
    setAccountGameRecord({ accountId: '', gameId: '', dateAdded: '' });
    setIsModalOpen(true);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this account game?',
      okText: 'Delete', okType: 'danger', cancelText: 'Cancel',
      onOk: () => {
        DeleteAccountgame(record.accountGameId)
          .then(() => setDataSource((prev) => prev.filter((item) => item.accountGameId !== record.accountGameId)))
          .catch((error) => console.error('Error deleting:', error));
      },
    });
  };

  const validateAccountGameRecord = () => {
    if (!accountGameRecord.accountId || !accountGameRecord.gameId) {
      Modal.error({ title: 'Lỗi', content: 'Vui lòng chọn tài khoản và game.' });
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateAccountGameRecord()) return;
    setLoading(true);
    try {
      const result = await AddAccountgame(accountGameRecord);
      if (result.success) {
        Modal.success({ title: 'Thành công', content: result.message });
      } else {
        Modal.error({ title: 'Thất bại', content: result.message });
      }
      const updatedDataSource = await GetAllAccountgame();
      setDataSource(updatedDataSource);
    } catch (error) {
      Modal.error({ title: 'Lỗi', content: 'Có lỗi xảy ra.' });
    } finally {
      setLoading(false);
      setIsModalOpen(false);
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'accountGameId', key: 'accountGameId', render: (id) => <Text>{id}</Text> },
    { title: 'Account', dataIndex: 'accountId', key: 'accountId', render: (accountId) => {
      const account = dataNameAccount.find((item) => item.accountId === accountId);
      return <Text>{account ? account.username : accountId}</Text>;
    }},
    { title: 'Game', dataIndex: 'gameId', key: 'gameId', render: (gameId) => {
      const game = dataTitleGame.find((item) => item.gameId === gameId);
      return <Text>{game ? game.title : gameId}</Text>;
    }},
    { title: 'Date Added', dataIndex: 'dateAdded', key: 'dateAdded', render: (d) => new Date(d).toLocaleDateString() },
    { title: 'Actions', render: (record) => (
      <Space size="middle">
        <Button danger onClick={() => handleDelete(record)}>Xóa</Button>
      </Space>
    )},
  ];

  return (
    <Space className="size_table" size={20} direction="vertical">
      <Button type="primary" onClick={openModal} style={{ marginLeft: '1450px', marginTop: '20px' }}>Thêm</Button>
      <Table className="data" loading={loading} columns={columns} dataSource={dataSource.map((item) => ({ ...item, key: item.accountGameId }))} rowKey="accountGameId" pagination={{ pageSize: 7, position: ['bottomCenter'] }} scroll={{ x: 'max-content' }} />
      <Modal title="Thêm tài khoản mới" open={isModalOpen} onCancel={() => setIsModalOpen(false)} onOk={handleSave}>
        <label>Chọn tài khoản</label>
        <Select placeholder="Chọn Username" value={accountGameRecord.accountId || ''} onChange={(value) => setAccountGameRecord({ ...accountGameRecord, accountId: value })} style={{ width: '100%', height: '47px' }}>
          {dataNameAccount.map((account) => <Option key={account.accountId} value={account.accountId}>{account.username}</Option>)}
        </Select>
        <label>Chọn game</label>
        <Select placeholder="Chọn Game" value={accountGameRecord.gameId || ''} onChange={(value) => setAccountGameRecord({ ...accountGameRecord, gameId: value })} style={{ width: '100%', height: '47px' }}>
          {dataTitleGame.map((game) => <Option key={game.gameId} value={game.gameId}>{game.title}</Option>)}
        </Select>
      </Modal>
    </Space>
  );
};

export default AccountGameManagement;
