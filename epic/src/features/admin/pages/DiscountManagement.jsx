import { Button, Space, Table, Typography, Modal, Input, Select } from 'antd';
import { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { CiSearch } from 'react-icons/ci';
import { GetAllgame, GetAllDiscount, DeleteDiscount, UpdateDiscount, AddDiscount } from '../services/adminApi';
import '../styles/table.css';

const { Text } = Typography;
const { Option } = Select;

const DiscountManagement = () => {
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState([]);
  const [dataGame, setDataGame] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [status, setStatus] = useState('');
  const [discountRecord, setDiscountRecord] = useState({ id: '', gameid: '', percent: 0, code: '', starton: null, endon: null });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [res, game] = await Promise.all([GetAllDiscount(), GetAllgame()]);
        setDataSource(res || []);
        setDataGame(game || []);
      } catch (error) {
        console.log('Error loading data');
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const isAdmin = () => {
    const token = localStorage.getItem('authToken');
    const decodedToken = jwtDecode(token);
    return decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] === 'Admin';
  };

  const checkDiscountValidity = (startOn, endOn) => {
    const currentDate = new Date();
    return currentDate >= new Date(startOn) && currentDate <= new Date(endOn);
  };

  const handleSearch = async () => {
    const updatedDataSource = await GetAllDiscount();
    let filteredData = updatedDataSource;
    if (status) {
      filteredData = filteredData.filter((item) => {
        const isValid = checkDiscountValidity(item.startOn, item.endOn);
        return status === 'active' ? isValid : !isValid;
      });
    }
    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      filteredData = filteredData.filter((item) =>
        item.discountId.toString().includes(searchText) ||
        item.gameId.toString().includes(searchText) ||
        item.code.toLowerCase().includes(searchLower) ||
        item.game?.title.toLowerCase().includes(searchLower)
      );
    }
    setDataSource(filteredData);
  };

  const openModal = async (record = null) => {
    if (record) {
      setDiscountRecord({
        id: record.discountId || '', gameid: record.game?.gameId || '', percent: record.percent || 0,
        code: record.code || '', starton: record.startOn?.split('T')[0] || null, endon: record.endOn?.split('T')[0] || null,
      });
      setIsEditing(true);
    } else {
      const updatedDataSource = await GetAllDiscount();
      const maxId = dataSource.length > 0 ? Math.max(...dataSource.map((item) => item.discountId)) : 0;
      setDiscountRecord({ id: maxId + 1, gameid: '', percent: 0, code: '', starton: null, endon: null });
      setIsEditing(false);
    }
    setIsModalOpen(true);
  };

  const validateDiscountRecord = () => {
    const { gameid, percent, code, starton, endon } = discountRecord;
    if (!gameid) { Modal.error({ title: 'Lỗi', content: 'Vui lòng chọn game.' }); return false; }
    if (percent <= 0 || percent > 100) { Modal.error({ title: 'Lỗi', content: 'Percent phải từ 1-100.' }); return false; }
    if (!code || !/^[A-Z]{6}$/.test(code)) { Modal.error({ title: 'Lỗi', content: 'Code phải là 6 chữ in hoa.' }); return false; }
    if (!starton || !endon) { Modal.error({ title: 'Lỗi', content: 'Vui lòng chọn ngày.' }); return false; }
    if (new Date(starton) > new Date(endon)) { Modal.error({ title: 'Lỗi', content: 'Ngày kết thúc phải sau ngày bắt đầu.' }); return false; }
    return true;
  };

  const handleSave = async () => {
    if (!validateDiscountRecord()) return;
    setLoading(true);
    try {
      const result = isEditing
        ? await UpdateDiscount(discountRecord.id, discountRecord)
        : await AddDiscount(discountRecord);
      if (result.success) {
        const updatedDataSource = await GetAllDiscount();
        setDataSource(updatedDataSource);
        Modal.success({ title: 'Success', content: result.message });
      } else {
        Modal.error({ title: 'Error', content: result.message });
      }
    } catch (error) {
      Modal.error({ title: 'Error', content: 'Có lỗi xảy ra.' });
    } finally {
      setLoading(false);
      setIsModalOpen(false);
    }
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: 'Are you sure?', okText: 'Delete', okType: 'danger',
      onOk: async () => {
        const result = await DeleteDiscount(record.discountId);
        if (result.success) {
          setDataSource((prev) => prev.filter((item) => item.discountId !== record.discountId));
          Modal.success({ title: 'Thành công', content: 'Đã xóa.' });
        } else {
          Modal.error({ title: 'Lỗi', content: result.message });
        }
      },
    });
  };

  const columns = [
    { title: 'Discount ID', dataIndex: 'discountId', key: 'discountId', render: (id) => <Text>{id}</Text> },
    { title: 'Game Title', key: 'gameTitle', render: (record) => {
      const game = dataGame.find((g) => g.gameId === record.gameId);
      return <Text>{game ? game.title : 'Unknown'}</Text>;
    }},
    { title: 'Percent', dataIndex: 'percent', key: 'percent', render: (p) => `${p.toFixed(2)}%` },
    { title: 'Code', dataIndex: 'code', key: 'code', render: (c) => <Text>{c}</Text> },
    { title: 'Start on', dataIndex: 'startOn', key: 'startOn', render: (d) => new Date(d).toLocaleDateString() },
    { title: 'End on', dataIndex: 'endOn', key: 'endOn', render: (d) => new Date(d).toLocaleDateString() },
    { title: 'Actions', render: (record) => (
      <Space size="middle">
        <Button onClick={() => openModal(record)} type="primary">Edit</Button>
        {isAdmin() && <Button danger onClick={() => handleDelete(record)}>Delete</Button>}
      </Space>
    )},
  ];

  return (
    <Space className="size_table" size={10} direction="vertical">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '20px' }}>
        <Select placeholder="Select status" value={status} onChange={setStatus} style={{ width: '150px' }}>
          <Option value="">All</Option>
          <Option value="active">Còn hạn</Option>
          <Option value="expired">Hết hạn</Option>
        </Select>
        <Input placeholder="Tìm kiếm..." value={searchText} onChange={(e) => setSearchText(e.target.value)} style={{ height: '30px', width: '300px' }} />
        <Button onClick={handleSearch}><CiSearch /></Button>
        {isAdmin() && <Button type="primary" onClick={() => openModal()} style={{ marginLeft: 'auto' }}>Add</Button>}
      </div>
      <Table className="data" loading={loading} columns={columns} dataSource={dataSource.map((item) => ({ ...item, key: item.discountId }))} rowKey="discountId" pagination={{ pageSize: 7, position: ['bottomCenter'] }} scroll={{ x: 'max-content' }} />
      <Modal title={isEditing ? 'Sửa discount' : 'Thêm discount'} open={isModalOpen} onCancel={() => setIsModalOpen(false)} onOk={handleSave}>
        <label>ID Discount</label>
        <Input value={discountRecord.id} disabled />
        <label>Chọn game</label>
        <Select placeholder="Chọn Game" value={discountRecord.gameid} onChange={(value) => setDiscountRecord({ ...discountRecord, gameid: value })} style={{ width: '100%', height: '47px' }}>
          {dataGame.map((game) => <Option key={game.gameId} value={game.gameId}>{game.title}</Option>)}
        </Select>
        <label>Percent</label>
        <Input type="number" value={discountRecord.percent} onChange={(e) => setDiscountRecord({ ...discountRecord, percent: parseFloat(e.target.value) })} />
        <label>Code</label>
        <Input value={discountRecord.code} onChange={(e) => setDiscountRecord({ ...discountRecord, code: e.target.value })} />
        <label>Start date</label>
        <Input type="date" value={discountRecord.starton || ''} onChange={(e) => setDiscountRecord({ ...discountRecord, starton: e.target.value })} style={{ width: '100%', height: '52px' }} />
        <label>End date</label>
        <Input type="date" value={discountRecord.endon || ''} onChange={(e) => setDiscountRecord({ ...discountRecord, endon: e.target.value })} style={{ width: '100%', height: '52px' }} />
      </Modal>
    </Space>
  );
};

export default DiscountManagement;
