import { Button, Rate, Space, Table, Typography, Modal, Input, Select, Upload } from 'antd';
import { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { GrFormPrevious, GrFormNext } from 'react-icons/gr';
import axios from 'axios';
import {
  GetAllgame, DeleteGame, GetAllPublisher, GetAllGenre, UpdateGame,
  GetImgGame, DeleteIMG, GetIMGbygameid,
} from '../services/adminApi';
import '../styles/table.css';

const { Text } = Typography;
const { Option } = Select;

const ImageSlider = ({ imageUrls, currentSelected, setCurrentSelected }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const validImageUrls = imageUrls.filter((img) => img.filePath && img.fileName);
  if (!validImageUrls.length) return <p>No valid images available</p>;

  const imagesPerPage = 3;
  const nextImage = () => setCurrentIndex((prev) => (prev + imagesPerPage) % validImageUrls.length);
  const prevImage = () => setCurrentIndex((prev) => (prev - imagesPerPage + validImageUrls.length) % validImageUrls.length);
  const displayedImages = validImageUrls.slice(currentIndex, Math.min(currentIndex + imagesPerPage, validImageUrls.length));

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
        <button onClick={prevImage} style={{ marginTop: '25px', width: '50px', height: '50px', borderRadius: '50%', cursor: 'pointer' }}><GrFormPrevious /></button>
        {displayedImages.map((image, index) => (
          <img key={image.id || index} src={`${image.filePath}${image.fileName}`} alt={`Image ${index + 1}`}
            onClick={() => setCurrentSelected(image)}
            style={{ width: '100px', height: '100px', borderRadius: '10px', border: currentSelected === image ? '5px solid blue' : '5px solid #ccc', cursor: 'pointer' }}
          />
        ))}
        <button onClick={nextImage} style={{ marginTop: '25px', width: '50px', height: '50px', borderRadius: '50%', cursor: 'pointer' }}><GrFormNext /></button>
      </div>
    </div>
  );
};

const GameManagement = () => {
  const [fileList, setFileList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState([]);
  const [datagenre, setGenre] = useState([]);
  const [datapublisher, setPublisher] = useState([]);
  const [dataImg, setDataImg] = useState([]);
  const [currentSelectedImage, setCurrentSelectedImage] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpenIMG, setIsModalOpenIMG] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [imageType, setImageType] = useState('');
  const [gameRecord, setGameRecord] = useState({
    gameId: '', title: '', author: '', price: 0, rating: 0, release: null, description: '', genreId: '', publisherId: '',
  });

  const fetchGame = async () => {
    setLoading(true);
    try {
      const [res, genre, publisher] = await Promise.all([GetAllgame(), GetAllGenre(), GetAllPublisher()]);
      setDataSource(res || []);
      setGenre(genre || []);
      setPublisher(publisher || []);
    } catch (error) {
      console.error('Error loading data', error);
    }
    setLoading(false);
  };

  useEffect(() => { fetchGame(); }, []);

  const isAdmin = () => {
    const token = localStorage.getItem('authToken');
    const decodedToken = jwtDecode(token);
    return decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] === 'Admin';
  };

  const openModal = async (record = null) => {
    if (record) {
      setGameRecord({
        gameId: record.gameId, title: record.title, author: record.author, price: record.price,
        rating: record.rating, release: record.release.split('T')[0], description: record.description,
        genreId: record.genre.genreId, publisherId: record.publisher.publisherId,
      });
      setIsEditing(true);
    } else {
      const updatedDataSource = await GetAllgame();
      setDataSource(updatedDataSource);
      const maxId = dataSource.length > 0 ? Math.max(...dataSource.map((item) => item.gameId)) : 0;
      setGameRecord({ gameId: maxId + 1, title: '', author: '', price: 0, rating: 0, release: '', description: '', genreId: '', publisherId: '' });
      setIsEditing(false);
    }
    setIsModalOpen(true);
  };

  const openModalImg = async (record) => {
    if (record) {
      setGameRecord(record);
      try {
        const imgData = await GetImgGame(record.gameId);
        setDataImg(imgData);
      } catch (error) {
        console.error('Error fetching images:', error);
      }
    }
    setIsImageModalOpen(true);
  };

  const openModalAddUpdate = (record) => {
    if (record) setGameRecord(record);
    setIsModalOpenIMG(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validImageTypes = ['image/jpeg', 'image/png', 'image/gif'];
      if (!validImageTypes.includes(file.type)) return;
      if (file.size > 5 * 1024 * 1024) { alert('File is too large. Maximum size is 5MB.'); return; }
      setSelectedImage(file);
    }
  };

  const handleFileChangeIMG = ({ fileList }) => setFileList(fileList);

  const handleAddIMG = async (gameId) => {
    if (!imageType) { alert('Vui lòng chọn loại ảnh.'); return; }
    if (fileList.length === 0) { alert('Vui lòng chọn file.'); return; }
    const token = localStorage.getItem('authToken');
    if (!token) { alert('Bạn cần đăng nhập.'); return; }

    try {
      for (const file of fileList) {
        const formData = new FormData();
        formData.append('GameId', gameId);
        formData.append('ImageType', imageType);
        formData.append('imageFile', file.originFileObj);
        const response = await axios.post('http://localhost:5084/Store/Dashboard/Image/Add', formData, {
          headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` },
        });
        if (response.data?.success) alert('Thêm ảnh thành công');
        else alert('Thất bại khi thêm ảnh');
      }
      setFileList([]);
      setImageType('');
    } catch (error) {
      console.error('Error adding image:', error);
      alert('Đã có lỗi xảy ra.');
    }
    setIsModalOpenIMG(false);
  };

  const handleUpdateIMG = async (gameId) => {
    if (!imageType || fileList.length === 0) { alert('Vui lòng chọn loại ảnh và file.'); return; }
    const token = localStorage.getItem('authToken');
    if (!token) { alert('Bạn cần đăng nhập.'); return; }

    try {
      const imgbygameid = await GetIMGbygameid(gameId);
      const idimg = imgbygameid.filter((img) => img.imageType === imageType).map((img) => img.imageGameId);
      const formData = new FormData();
      formData.append('GameId', gameId);
      formData.append('ImageType', imageType);
      formData.append('imageFile', fileList[0].originFileObj);

      if (idimg.length > 0) {
        await axios.put(`http://localhost:5084/Store/Dashboard/Image/Update/${idimg}`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert('Thay đổi ảnh thành công');
      } else {
        await axios.post('http://localhost:5084/Store/Dashboard/Image/Add', formData, {
          headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` },
        });
        alert('Thêm ảnh thành công');
      }
      setFileList([]);
      setImageType('');
    } catch (error) {
      console.error('Error updating image:', error);
    }
    setIsModalOpenIMG(false);
  };

  const handleDeleteImg = () => {
    Modal.confirm({
      title: 'Are you sure?', okText: 'Delete', okType: 'danger',
      onOk: () => {
        DeleteIMG(currentSelectedImage.imageGameId)
          .then(() => { Modal.success({ title: 'Success', content: 'Image deleted!' }); setIsImageModalOpen(false); })
          .catch((error) => console.error('Error:', error));
      },
    });
  };

  const validateGameRecord = () => {
    const { title, author, price, rating, description, publisherId, genreId } = gameRecord;
    if (!publisherId) { Modal.error({ title: 'Error', content: 'Please select a Publisher.' }); return false; }
    if (!genreId) { Modal.error({ title: 'Error', content: 'Please select a Genre.' }); return false; }
    if (!title?.trim()) { Modal.error({ title: 'Error', content: 'Title cannot be empty.' }); return false; }
    if (!author?.trim()) { Modal.error({ title: 'Error', content: 'Author cannot be empty.' }); return false; }
    if (price < 0) { Modal.error({ title: 'Error', content: 'Price must be >= 0.' }); return false; }
    if (rating < 0 || rating > 10) { Modal.error({ title: 'Error', content: 'Rating must be 0-10.' }); return false; }
    if (!description?.trim()) { Modal.error({ title: 'Error', content: 'Description cannot be empty.' }); return false; }
    return true;
  };

  const handleSave = async () => {
    if (!validateGameRecord()) return;
    if (isEditing) {
      try {
        const result = await UpdateGame(gameRecord.gameId, gameRecord);
        if (result.success) {
          const updatedDataSource = await GetAllgame();
          setDataSource(updatedDataSource);
          Modal.success({ title: 'Success', content: result.message });
        } else {
          Modal.error({ title: 'Error', content: result.message });
        }
      } catch (error) {
        Modal.error({ title: 'Error', content: 'An error occurred.' });
      }
    } else {
      try {
        const token = localStorage.getItem('authToken');
        if (!token || !selectedImage) { Modal.error({ title: 'Error', content: 'Missing token or image.' }); return; }
        const formData = new FormData();
        formData.append('Price', gameRecord.price);
        formData.append('Author', gameRecord.author);
        formData.append('PublisherId', gameRecord.publisherId);
        formData.append('Title', gameRecord.title);
        formData.append('Description', gameRecord.description);
        formData.append('Rating', gameRecord.rating);
        formData.append('GenreId', gameRecord.genreId);
        formData.append('Release', gameRecord.release);
        formData.append('imageFile', selectedImage);
        const response = await axios.post('http://localhost:5084/Store/Dashboard/Game/Create', formData, {
          headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` },
        });
        if (response.status === 200) {
          const updatedDataSource = await GetAllgame();
          setDataSource(updatedDataSource);
          Modal.success({ title: 'Game added successfully', content: response.data.message });
        }
      } catch (error) {
        Modal.error({ title: 'Error', content: `Error: ${error.response?.data || error.message}` });
      }
    }
    setIsModalOpen(false);
    fetchGame();
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: 'Are you sure?', okText: 'Delete', okType: 'danger',
      onOk: () => {
        DeleteGame(record.gameId).then((result) => {
          if (result.success) {
            setDataSource((prev) => prev.filter((item) => item.gameId !== record.gameId));
            Modal.success({ title: 'Success', content: result.message });
          } else {
            Modal.error({ title: 'Error', content: result.message });
          }
        });
      },
    });
  };

  const columns = [
    { title: 'Game ID', dataIndex: 'gameId', key: 'gameId', render: (id) => <Text>{id}</Text> },
    { title: 'Title', dataIndex: 'title', key: 'title', render: (t) => <Text>{t}</Text>, width: 150 },
    { title: 'Publisher', dataIndex: 'publisher', key: 'publisher', render: (p) => <Text>{p?.name || 'N/A'}</Text> },
    { title: 'Genre', dataIndex: 'genre', key: 'genre', render: (g) => <Text>{g?.name || 'N/A'}</Text> },
    { title: 'Price', dataIndex: 'price', key: 'price', render: (p) => `${p.toFixed(2)}`, width: 100 },
    { title: 'Rating', dataIndex: 'rating', key: 'rating', render: (r) => <Rate value={r / 2} allowHalf disabled /> },
    { title: 'Release Date', dataIndex: 'release', key: 'release', render: (r) => new Date(r).toLocaleDateString() },
    { title: 'Description', dataIndex: 'description', key: 'description', render: (d) => <Text ellipsis style={{ maxWidth: 200 }}>{d}</Text> },
    { title: 'Actions', render: (record) => (
      <Space size="middle">
        <Button onClick={() => openModal(record)} type="primary">Edit</Button>
        {isAdmin() && <Button danger onClick={() => handleDelete(record)}>Delete</Button>}
        <Button onClick={() => openModalImg(record)} type="primary">Xem ảnh</Button>
        <Button onClick={() => openModalAddUpdate(record)} type="primary">Chỉnh sửa ảnh</Button>
      </Space>
    )},
  ];

  return (
    <Space className="size_table" size={10} direction="vertical">
      {isAdmin() && <Button onClick={() => openModal()} type="primary" style={{ marginLeft: '1450px', marginTop: '20px' }}>Add</Button>}
      <Table className="data" loading={loading} columns={columns} dataSource={dataSource} rowKey="gameId" pagination={{ pageSize: 6, position: ['bottomCenter'] }} scroll={{ x: 'max-content' }} />

      {/* Edit/Add Game Modal */}
      <Modal title={isEditing ? 'Edit Game Info' : 'Add New Game'} open={isModalOpen} onCancel={() => setIsModalOpen(false)} onOk={handleSave} okText={isEditing ? 'Update' : 'Add'}>
        <label>ID Game</label>
        <Input className="modal-input" value={gameRecord.gameId} disabled />
        <label>Genre</label>
        <Select placeholder="Select Genre" value={gameRecord.genreId} onChange={(value) => setGameRecord({ ...gameRecord, genreId: value })} style={{ width: '100%', height: '52px' }}>
          {datagenre.map((genre) => <Option key={genre.genreId} value={genre.genreId}>{genre.name}</Option>)}
        </Select>
        <label>Publisher</label>
        <Select placeholder="Select Publisher" value={gameRecord.publisherId} onChange={(value) => setGameRecord({ ...gameRecord, publisherId: value })} style={{ width: '100%', height: '52px' }}>
          {datapublisher.map((pub) => <Option key={pub.publisherId} value={pub.publisherId}>{pub.name}</Option>)}
        </Select>
        <label>Title</label>
        <Input className="modal-input" placeholder="Title" value={gameRecord.title} onChange={(e) => setGameRecord({ ...gameRecord, title: e.target.value })} />
        <label>Author</label>
        <Input className="modal-input" placeholder="Author" value={gameRecord.author} onChange={(e) => setGameRecord({ ...gameRecord, author: e.target.value })} />
        <label>Price</label>
        <Input className="modal-input" type="number" value={gameRecord.price} onChange={(e) => setGameRecord({ ...gameRecord, price: parseFloat(e.target.value) })} />
        <label>Rating</label>
        <Input className="modal-input" value={gameRecord.rating} onChange={(e) => setGameRecord({ ...gameRecord, rating: e.target.value })} />
        <label>Release Date</label>
        <Input className="modal-input" type="date" value={gameRecord.release} onChange={(e) => setGameRecord({ ...gameRecord, release: e.target.value })} />
        <label>Description</label>
        <Input className="modal-input" placeholder="Description" value={gameRecord.description} onChange={(e) => setGameRecord({ ...gameRecord, description: e.target.value })} />
        {!isEditing && <><label>Image</label><Input className="modal-input" type="file" accept="image/*" onChange={handleFileChange} /></>}
      </Modal>

      {/* View Images Modal */}
      <Modal open={isImageModalOpen} onCancel={() => setIsImageModalOpen(false)} title={`Ảnh của ${gameRecord.title || 'N/A'}`}
        footer={[<Button key="delete" onClick={handleDeleteImg} danger>Xóa</Button>, <Button key="cancel" onClick={() => setIsImageModalOpen(false)}>Hủy</Button>]}>
        {dataImg.length === 0 ? <p>Không có ảnh</p> : (
          <>
            {['Thumbnail', 'Banner', 'Background'].map((type) => (
              <div key={type}>
                <h3>{type}</h3>
                {dataImg.some((img) => img.imageType === type) ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
                    {dataImg.filter((img) => img.imageType === type).map((img, index) => (
                      <img key={index} src={`${process.env.PUBLIC_URL}${img.filePath}${img.fileName}`} alt={img.fileName}
                        onClick={() => setCurrentSelectedImage(img)}
                        style={{ width: '80px', height: '80px', borderRadius: '8px', margin: '5px', cursor: 'pointer', border: currentSelectedImage === img ? '5px solid blue' : '5px solid #ccc' }}
                      />
                    ))}
                  </div>
                ) : <p>Không có ảnh {type}</p>}
              </div>
            ))}
            <div>
              <h3>Screenshot</h3>
              {dataImg.some((img) => img.imageType === 'Screenshot') ? (
                <ImageSlider imageUrls={dataImg.filter((img) => img.imageType === 'Screenshot')} currentSelected={currentSelectedImage} setCurrentSelected={setCurrentSelectedImage} />
              ) : <p>Không có ảnh Screenshot</p>}
            </div>
          </>
        )}
      </Modal>

      {/* Add/Update Image Modal */}
      <Modal title="Chỉnh sửa ảnh" open={isModalOpenIMG} onCancel={() => setIsModalOpenIMG(false)} closable
        footer={[<Button key="Add" onClick={() => handleAddIMG(gameRecord.gameId)}>Thêm</Button>, <Button key="Update" onClick={() => handleUpdateIMG(gameRecord.gameId)}>Cập nhật</Button>, <Button key="cancel" onClick={() => setIsModalOpenIMG(false)}>Hủy</Button>]}>
        <label>Loại ảnh</label>
        <Select placeholder="Chọn loại ảnh" value={imageType} onChange={setImageType} style={{ width: '100%', marginBottom: '10px' }}>
          <Option value="Thumbnail">Thumbnail</Option>
          <Option value="Banner">Banner</Option>
          <Option value="Background">Background</Option>
          <Option value="Screenshot">Screenshot</Option>
        </Select>
        <Upload fileList={fileList} onChange={handleFileChangeIMG} beforeUpload={() => false} multiple>
          <Button>Chọn file</Button>
        </Upload>
      </Modal>
    </Space>
  );
};

export default GameManagement;
