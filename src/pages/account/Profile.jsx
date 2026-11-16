import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { updateProfile, getUserById } from '../../services/authService';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';


export default function Profile() {
  const { user, setUser } = useAuth();

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      country: "",
      state: "",
      city: "",
      postalCode: "",
      address: "",
    },
  });

  // Fetch latest profile whenever Profile page opens
  useEffect(() => {
    const fetchLatestProfile = async () => {
      if (!user?._id) return;

      try {
        const response = await getUserById(user._id);

        if (!response?.success || !response?.userData) {
          throw new Error("Could not fetch latest profile.");
        }

        const latestUser = response.userData;

        setUser(latestUser);

        localStorage.setItem(
          "ecobazar_user",
          JSON.stringify(latestUser)
        );

        reset(latestUser);

      } catch (error) {
        console.error("Profile fetch error:", error);

        toast.error(
          error.response?.data?.message ||
          "Failed to load latest profile"
        );
      }
    };

    fetchLatestProfile();
  }, [user?._id, reset, setUser]);

  const onSubmit = async (data) => {
    try {
      if (!data.phoneNumber?.trim()) {
        toast.error("Phone number is required");
        return;
      }

      const response = await updateProfile(user._id, data);

      if (!response?.success || !response?.userData) {
        throw new Error(
          response?.message || "Profile update failed"
        );
      }

      const updatedUser = response.userData;

      // Update AuthContext
      setUser(updatedUser);

      // Update localStorage
      localStorage.setItem(
        "ecobazar_user",
        JSON.stringify(updatedUser)
      );

      // Update React Hook Form fields
      reset(updatedUser);

      toast.success("Profile updated successfully");

    } catch (error) {
      console.error(
        "Profile update error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Failed to update profile"
      );
    }
  };

  return (
    <div className="rounded-lg border border-gray-100 p-6">
      <h1 className="mb-6 text-xl font-semibold text-gray-900">
        Profile
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <Input
          label="First Name"
          {...register('firstName')}
        />

        <Input
          label="Last Name"
          {...register('lastName')}
        />

        <Input
          label="Email"
          type="email"
          {...register('email')}
          disabled
        />

        <Input
          label="Phone"
          {...register('phoneNumber')}
        />

        <Input
          label="Country"
          {...register('country')}
        />

        <Input
          label="State"
          {...register('state')}
        />

        <Input
          label="City"
          {...register('city')}
        />

        <Input
          label="Postal Code"
          {...register('postalCode')}
        />

        <div className="sm:col-span-2">
          <Input
            label="Address"
            {...register('address')}
          />
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="sm:col-span-2 w-fit"
        >
          {isSubmitting ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>
    </div>
  );
}