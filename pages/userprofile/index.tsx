import { Spinner } from "@radix-ui/themes";
import UserProfileForm from "components/UserProfile/UserProfileForm";
import { useUserById } from "hooks/useUsers";
import { useAuth } from "contexts/AuthProviderNew";
import ProtectedRoute from "components/ProtectedRoute";
import { userRoles } from "utils/constants";

const UserProfileContainer = () => {
  const { user } = useAuth();
  const { data, isPending, error } = useUserById(user?.id || "");

  if (isPending) return <Spinner size="3" />;
  if (error || !data) return <div>Error Loading User Profile</div>;

  return <UserProfileForm data={data} />;
};

const UserProfilePage = () => (
  <ProtectedRoute requiredRole={userRoles.PLAYER}>
    <UserProfileContainer />
  </ProtectedRoute>
);

export default UserProfilePage;
