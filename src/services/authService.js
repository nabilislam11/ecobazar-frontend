import api from "./api";

export const registerUser = async (userData) => {
  const response = await api.post("/auth/registration", userData);

  return response.data;
};
export const loginUser = async (data) => {
  const response = await api.post("/auth/login", data);
  return response.data;
};

// // Fetch latest user information from backend
// export const getUserById = async (id) => {
//   const response = await api.get(`/auth/get/user/${id}`);
//   return response.data;
// };
export const updateProfile = async (id, data) => {
  const response = await api.put(`/auth/updateuser/${id}`, data);
  return response.data;
};
export const forgotPassword = async (email) => {
  const response = await api.post("/auth/forgotpassword", {
    email,
  });
  return response.data;
};
export const resetPassword = async (token, data) => {
  const response = await api.post(`/auth/resetpassword/${token}`, data);

  return response.data;
};
export const getAllUsers = async (id) => {
  const response = await api.get("/auth/alluser");
  return response.data;
};
export const deleteUser = async (id) => {
  const response = await api.delete(`/auth/deletuser/${id}`);
  return response.data;
};
export const holdUser = async (id) => {
  const response = await api.put(`/auth/holduser/${id}`);
  return response.data;
};
export const searchUser = async (searchText) => {
  const response = await api.post("/auth/searchuser", {
    value: searchText,
  });

  return response.data;
};
export const getUserOrders = async (userId) => {
  const response = await api.get(`/auth/user-orders/${userId}`);
  return response.data;
};
