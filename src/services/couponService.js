import api from "./api";

export const getAllCoupons = async () => {
  const { data } = await api.get("/auth/all-coupon");
  return data;
};

export const getSingleCoupon = async (id) => {
  const { data } = await api.get(`/auth/singlecoupon/${id}`);
  return data;
};

export const createCoupon = async (couponData) => {
  const { data } = await api.post("/auth/create-coupon", couponData);
  return data;
};

export const updateCoupon = async (id, couponData) => {
  const { data } = await api.put(`/auth/update-coupon/${id}`, couponData);
  return data;
};

export const deleteCoupon = async (id) => {
  const { data } = await api.delete(`/auth/delete-coupon/${id}`);
  return data;
};
