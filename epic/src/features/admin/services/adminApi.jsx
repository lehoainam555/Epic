import { api } from '../../../core/api';

// Publisher APIs
export const AddPublisher = async (publisher) => {
  try {
    const response = await api.post('/Store/Dashboard/Publisher/Create', publisher);
    return response.data;
  } catch (error) {
    console.error('Error adding publisher:', error.response || error.message);
    return null;
  }
};

export const GetAllPublisher = async () => {
  try {
    const response = await api.get('/Store/Dashboard/Publisher/GetAll');
    return response.data;
  } catch (error) {
    console.error('Error:', error.response || error.message);
    return [];
  }
};

export const UpdatePublisher = async (publisherId, data) => {
  try {
    const response = await api.put(`/Store/Dashboard/Publisher/Update/${publisherId}`, data);
    return response.data;
  } catch (error) {
    console.error('Error updating publisher:', error.response || error.message);
    return null;
  }
};

// Account APIs
export const AddAccountu = async (account) => {
  try {
    const response = await api.post('/Store/Dashboard/Account/Add', account);
    if (response.status === 200) return response.data;
  } catch (error) {
    if (error.response?.status === 400) {
      return { success: false, message: error.response.data.message };
    }
  }
};

export const GetAccount = async () => {
  try {
    const response = await api.get('/Store/Dashboard/Account/GetAll');
    return response.data;
  } catch (error) {
    console.error('Error:', error.response || error.message);
    return [];
  }
};

export const UpdateAccount = async (accountId, data) => {
  try {
    const response = await api.put(`/Store/Dashboard/Account/Update/${accountId}`, data);
    if (response.status === 200) {
      return { success: true, message: response.data.message || 'Cập nhật tài khoản thành công.' };
    }
    return { success: false, message: response.data.message || 'Dữ liệu không hợp lệ.' };
  } catch (error) {
    return { success: false, message: error.response?.data?.message || 'Có lỗi xảy ra.' };
  }
};

// Account Game APIs
export const AddAccountgame = async (accountGame) => {
  try {
    const response = await api.post('/Store/Dashboard/AccountGame/Add', accountGame);
    if (response.status === 200) {
      return { success: true, message: response.data.message || 'Thêm tài khoản game thành công.' };
    }
    return { success: false, message: response.data.message || 'Dữ liệu không hợp lệ.' };
  } catch (error) {
    return { success: false, message: error.response?.data?.message || 'Có lỗi xảy ra.' };
  }
};

export const GetAllAccountgame = async () => {
  try {
    const response = await api.get('/Store/Dashboard/AccountGame/GetAll');
    return response.data;
  } catch (error) {
    console.error('Error:', error.response || error.message);
    return [];
  }
};

export const DeleteAccountgame = async (accountGameId) => {
  try {
    const response = await api.delete(`/Store/Dashboard/AccountGame/Delete/${accountGameId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting:', error.response || error.message);
    throw new Error('Xóa không thành công');
  }
};

// Discount APIs
export const AddDiscount = async (discount) => {
  try {
    const response = await api.post('/Store/Dashboard/Discount/Add', discount);
    if (response.status === 200) return response.data;
  } catch (error) {
    if (error.response?.status === 400) {
      return { success: false, message: error.response.data.message || 'Dữ liệu không hợp lệ.' };
    }
    if (error.response?.status === 500) {
      return { success: false, message: 'Đã xảy ra lỗi từ phía máy chủ.' };
    }
    return { success: false, message: error.message || 'Có lỗi xảy ra.' };
  }
};

export const GetAllDiscount = async () => {
  try {
    const response = await api.get('/Store/Dashboard/Discount/GetAll');
    return response.data;
  } catch (error) {
    console.error('Error:', error.response || error.message);
    return [];
  }
};

export const UpdateDiscount = async (discountId, data) => {
  try {
    const response = await api.put(`/Store/Dashboard/Discount/Update/${discountId}`, data);
    if (response.status === 200) {
      return { success: true, message: response.data.message || 'Cập nhật giảm giá thành công.' };
    }
    return { success: false, message: response.data.message || 'Dữ liệu không hợp lệ.' };
  } catch (error) {
    return { success: false, message: error.response?.data?.message || 'Có lỗi xảy ra.' };
  }
};

export const DeleteDiscount = async (discountId) => {
  try {
    const response = await api.delete(`/Store/Dashboard/Discount/Delete/${discountId}`);
    if (response.status === 200) {
      return { success: true, message: 'Discount deleted successfully', data: response.data };
    }
    return { success: false, message: 'Failed to delete discount' };
  } catch (error) {
    if (error.response?.status === 400) {
      return { success: false, message: error.response.data.message || 'Dữ liệu không hợp lệ.' };
    }
    return { success: false, message: 'Có lỗi xảy ra.' };
  }
};

// Game APIs
export const GetAllgame = async () => {
  try {
    const response = await api.get('/Store/Dashboard/Game/GetAll');
    return response.data;
  } catch (error) {
    console.error('Error:', error.response || error.message);
    return [];
  }
};

export const UpdateGame = async (gameId, data) => {
  try {
    const response = await api.put(`/Store/Dashboard/Game/Update/${gameId}`, data);
    if (response.status === 200) {
      return { success: true, message: response.data.message || 'Game updated successfully.' };
    }
    return { success: false, message: response.data.message || 'Invalid data provided.' };
  } catch (error) {
    return { success: false, message: error.response?.data?.message || 'Failed to update the game.' };
  }
};

export const DeleteGame = async (gameId) => {
  try {
    const response = await api.delete(`/Store/Dashboard/Game/Delete/${gameId}`);
    if (response.status === 200) {
      return { success: true, message: response.data.message || 'Game deleted successfully.' };
    }
    return { success: false, message: response.data.message || 'Failed to delete the game.' };
  } catch (error) {
    return { success: false, message: error.response?.data?.message || 'Failed to delete the game.' };
  }
};

// Genre APIs
export const GetAllGenre = async () => {
  try {
    const response = await api.get('/Genre/GetAllGenre');
    return response.data;
  } catch (error) {
    console.error('Error:', error.response || error.message);
    return [];
  }
};

// Role APIs
export const GetRole = async () => {
  try {
    const response = await api.get('/Role/GetAll');
    return response.data;
  } catch (error) {
    console.error('Error:', error.response || error.message);
    return [];
  }
};

// Cart APIs
export const GetAllCart = async () => {
  try {
    const response = await api.get('/Store/Dashboard/Cart/GetAll');
    return response.data;
  } catch (error) {
    console.error('Error:', error.response || error.message);
    return [];
  }
};

export const GetAllCartdetal = async () => {
  try {
    const response = await api.get('/Cartdetail/GetAllCartDetail');
    return response.data;
  } catch (error) {
    console.error('Error:', error.response || error.message);
    return [];
  }
};

// Image APIs
export const GetImgGame = async (gameId) => {
  try {
    const response = await api.get(`/Store/Dashboard/Image/GetByGameId/${gameId}`);
    return response.data;
  } catch (error) {
    console.error('Error:', error.response || error.message);
    return [];
  }
};

export const GetIMGbygameid = async (gameId) => {
  try {
    const response = await api.get(`/Store/Dashboard/Image/GetByGameId/${gameId}`);
    return response.data;
  } catch (error) {
    console.error('Error:', error.response || error.message);
    return [];
  }
};

export const DeleteIMG = async (imgId) => {
  try {
    const response = await api.delete(`/Store/Dashboard/Image/Delete/${imgId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting image:', error.response || error.message);
    throw new Error('Xóa không thành công');
  }
};

export const UpdateIMG = async (gameId, img) => {
  try {
    const response = await api.put(`/Store/Dashboard/Image/Update/${gameId}`, img);
    return response.data;
  } catch (error) {
    console.error('Error updating image:', error.response || error.message);
    return null;
  }
};

// External APIs (for demo data)
export const getCustomers = async () => {
  try {
    const response = await fetch('https://dummyjson.com/users');
    return await response.json();
  } catch (error) {
    console.error('Error fetching customers:', error);
    return null;
  }
};

export const getOrders = async () => {
  try {
    const response = await fetch('https://dummyjson.com/carts/1');
    return await response.json();
  } catch (error) {
    console.error('Error fetching orders:', error);
    return null;
  }
};

export const getRevenue = async () => {
  try {
    const response = await fetch('https://dummyjson.com/carts');
    return await response.json();
  } catch (error) {
    console.error('Error fetching revenue:', error);
    return null;
  }
};

// Export api for custom requests
export { api };
