
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import toast from "react-hot-toast";

import AdminTable from "../../components/admin/AdminTable";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import Button from "../../components/common/Button";
import ConfirmDialog from "../../components/common/ConfirmDialog";

import {
  getAllCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from "../../services/couponService";

const initialForm = {
  code: "",
  discountType: "percentage",
  discountValue: "",
  minOrderAmount: "0",
  maxDiscount: "",
  startDate: "",
  expiryDate: "",
  usageLimit: "",
  perUserLimit: "1",
  isActive: true,
};

export default function Coupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [open, setOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const [search, setSearch] = useState("");
  const [form, setForm] = useState(initialForm);

  // Fetch all coupons
  const fetchCoupons = async () => {
    try {
      setLoading(true);

      const response = await getAllCoupons();

      if (response.success) {
        setCoupons(response.coupons || []);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load coupons"
      );
    } finally {
      setLoading(false);
    }
  };

  // Load coupons when component mounts
  useEffect(() => {
    fetchCoupons();
  }, []);

  // Handle form input
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Reset form and open create modal
  const handleAdd = () => {
    setEditingCoupon(null);
    setForm({ ...initialForm });
    setOpen(true);
  };

  // Open edit modal
  const handleEdit = (coupon) => {
    setEditingCoupon(coupon);

    setForm({
      code: coupon.code || "",
      discountType: coupon.discountType || "percentage",
      discountValue: coupon.discountValue ?? "",
      minOrderAmount: coupon.minOrderAmount ?? "0",
      maxDiscount: coupon.maxDiscount ?? "",
      startDate: coupon.startDate
        ? new Date(coupon.startDate).toISOString().slice(0, 10)
        : "",
      expiryDate: coupon.expiryDate
        ? new Date(coupon.expiryDate).toISOString().slice(0, 10)
        : "",
      usageLimit: coupon.usageLimit ?? "",
      perUserLimit: coupon.perUserLimit ?? "1",
      isActive: coupon.isActive ?? true,
    });

    setOpen(true);
  };

  // Create or update coupon
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const couponData = {
        code: form.code.trim().toUpperCase(),
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount || 0),
        maxDiscount:
          form.maxDiscount === "" ? null : Number(form.maxDiscount),
        startDate: form.startDate,
        expiryDate: form.expiryDate,
        usageLimit:
          form.usageLimit === "" ? null : Number(form.usageLimit),
        perUserLimit: Number(form.perUserLimit || 1),
        isActive: form.isActive,
      };

      let response;

      if (editingCoupon) {
        response = await updateCoupon(
          editingCoupon._id,
          couponData
        );
      } else {
        response = await createCoupon(couponData);
      }

      if (response.success) {
        toast.success(
          editingCoupon
            ? "Coupon updated successfully"
            : "Coupon created successfully"
        );

        setOpen(false);
        setEditingCoupon(null);
        setForm({ ...initialForm });

        await fetchCoupons();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete coupon
  const handleDelete = async () => {
    if (!toDelete) return;

    try {
      const response = await deleteCoupon(toDelete._id);

      if (response.success) {
        toast.success("Coupon deleted successfully");

        setCoupons((prev) =>
          prev.filter((coupon) => coupon._id !== toDelete._id)
        );
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete coupon"
      );
    } finally {
      setToDelete(null);
    }
  };

  // Search coupons
  const filteredCoupons = coupons.filter((coupon) =>
    coupon.code?.toLowerCase().includes(search.toLowerCase())
  );

  // Coupon statistics
  const activeCoupons = coupons.filter(
    (coupon) =>
      coupon.isActive &&
      new Date(coupon.startDate) <= new Date() &&
      new Date(coupon.expiryDate) >= new Date()
  ).length;

  const expiredCoupons = coupons.filter(
    (coupon) => new Date(coupon.expiryDate) < new Date()
  ).length;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Coupons
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your store discount coupons.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 rounded-pill bg-success px-5 py-2.5 text-small font-semibold text-white"
        >
          <Plus size={16} />
          Add Coupon
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Coupons</p>
          <h2 className="mt-2 text-2xl font-bold text-gray-900">
            {coupons.length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Active Coupons</p>
          <h2 className="mt-2 text-2xl font-bold text-green-600">
            {activeCoupons}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Expired Coupons</p>
          <h2 className="mt-2 text-2xl font-bold text-red-500">
            {expiredCoupons}
          </h2>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          placeholder="Search coupon code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 outline-none focus:border-green-500"
        />
      </div>

      {/* Coupon Table */}
      <AdminTable
        columns={[
          "Code",
          "Discount",
          "Min. Order",
          "Expires",
          "Usage",
          "Status",
          "Actions",
        ]}
      >
        {loading ? (
          <tr>
            <td colSpan="7" className="py-10 text-center text-gray-500">
              Loading coupons...
            </td>
          </tr>
        ) : filteredCoupons.length === 0 ? (
          <tr>
            <td colSpan="7" className="py-10 text-center text-gray-500">
              No coupons found.
            </td>
          </tr>
        ) : (
          filteredCoupons.map((coupon) => {
            const expired =
              new Date(coupon.expiryDate) < new Date();

            const status = !coupon.isActive
              ? "Inactive"
              : expired
                ? "Expired"
                : new Date(coupon.startDate) > new Date()
                  ? "Upcoming"
                  : "Active";

            return (
              <tr key={coupon._id}>
                <td className="px-4 py-3 font-medium text-gray-900">
                  {coupon.code}
                </td>

                <td className="px-4 py-3 text-gray-700">
                  {coupon.discountValue}
                  {coupon.discountType === "percentage" ? "%" : " ৳"}
                </td>

                <td className="px-4 py-3 text-gray-700">
                  ৳{coupon.minOrderAmount}
                </td>

                <td className="px-4 py-3 text-gray-500">
                  {new Date(coupon.expiryDate).toLocaleDateString()}
                </td>

                <td className="px-4 py-3 text-gray-700">
                  {coupon.usedCount || 0}
                  {coupon.usageLimit
                    ? ` / ${coupon.usageLimit}`
                    : " / Unlimited"}
                </td>

                <td className="px-4 py-3">
                  <Badge
                    tone={status === "Active" ? "success" : "danger"}
                  >
                    {status}
                  </Badge>
                </td>

                <td className="px-4 py-3">
                  <div className="flex gap-3 text-gray-400">
                    <button
                      onClick={() => handleEdit(coupon)}
                      className="hover:text-success"
                      title="Edit coupon"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => setToDelete(coupon)}
                      className="hover:text-red-500"
                      title="Delete coupon"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })
        )}
      </AdminTable>

      {/* Add / Edit Modal */}
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          setEditingCoupon(null);
        }}
        title={editingCoupon ? "Edit Coupon" : "Add Coupon"}
      >
        <form onSubmit={handleSubmit} className="space-y-3">

          <Input
            label="Coupon Code"
            name="code"
            required
            value={form.code}
            onChange={handleChange}
          />

          <Select
            label="Discount Type"
            name="discountType"
            value={form.discountType}
            onChange={handleChange}
          >
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed Amount</option>
          </Select>

          <Input
            label="Discount Value"
            name="discountValue"
            type="number"
            min="0.01"
            max={form.discountType === "percentage" ? "100" : undefined}
            required
            value={form.discountValue}
            onChange={handleChange}
          />

          <Input
            label="Minimum Order Amount (৳)"
            name="minOrderAmount"
            type="number"
            min="0"
            value={form.minOrderAmount}
            onChange={handleChange}
          />

          <Input
            label="Maximum Discount (৳)"
            name="maxDiscount"
            type="number"
            min="0"
            value={form.maxDiscount}
            onChange={handleChange}
          />

          <Input
            label="Start Date"
            name="startDate"
            type="date"
            required
            value={form.startDate}
            onChange={handleChange}
          />

          <Input
            label="Expiry Date"
            name="expiryDate"
            type="date"
            required
            value={form.expiryDate}
            onChange={handleChange}
          />

          <Input
            label="Total Usage Limit"
            name="usageLimit"
            type="number"
            min="1"
            value={form.usageLimit}
            onChange={handleChange}
          />

          <Input
            label="Per User Limit"
            name="perUserLimit"
            type="number"
            min="1"
            required
            value={form.perUserLimit}
            onChange={handleChange}
          />

          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
            />
            Coupon is active
          </label>

          <Button type="submit" className="w-full" disabled={saving}>
            {saving
              ? "Please wait..."
              : editingCoupon
                ? "Update Coupon"
                : "Create Coupon"}
          </Button>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        description={`Delete coupon "${toDelete?.code}"?`}
      />
    </div>
  );
}
