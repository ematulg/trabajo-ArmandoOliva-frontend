import api from "../lib/axios";

export const getInventoryMovements = async () => {
  const res = await api.get("/inventory");
  return res.data;
};

export const createInventoryMovement = async (payload: {
  product_id: number;
  movement_type: "ENTRY" | "EXIT" | "ADJUSTMENT" | "TRANSFER";
  quantity: number;
  description?: string;
  reason?: string;
  user_id?: number;
}) => {
  const res = await api.post("/inventory", payload);
  return res.data;
};
