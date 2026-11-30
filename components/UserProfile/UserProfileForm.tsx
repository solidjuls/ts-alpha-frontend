import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { DropdownWithLabel, EditTextComponent } from "components/EditFormComponents";
import { Spinner } from "@radix-ui/themes";
import Text from "components/Text";
import { platforms, gameDurations } from "utils/constants";
import CitiesTypeahead from "components/CitiesTypeahead";
import CountriesTypeahead from "components/CountriesTypeahead";
import { UserDetail, UpdateUserData, UpdatePasswordData } from "services/users.service";
import { useUpdateUser, useUpdatePassword } from "hooks/useUsers";
import {
  Card,
  Header,
  Title,
  Subtitle,
  Form,
  Row,
  Field,
  HelpText,
  ErrorText,
  SuccessText,
  SubmitButton,
  ButtonRow,
  Divider,
} from "./UserProfileForm.styled";

type UserProfileFormProps = {
  data: UserDetail;
};

// Form data interfaces
interface UserProfileFormData {
  firstName: string;
  lastName: string;
  email: string;
  playdek_name: string;
  discord_user_id: string;
  phone: string;
  preferredGamingPlatform: string;
  preferredGameDuration: string;
  city: number | null;
  country: number | null;
}

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const discordUserIdProblem = (value: string): string | null => {
  if (!value) return null;

  if (!/^\d+$/.test(value)) return "The Discord User ID contains only digits. Copy it again from Discord.";

  if (value.length < 17 || value.length > 20) {
    return `The Discord User ID is 17 to 20 digits long. This one has ${value.length}.`;
  }

  return null;
};



const UserProfileForm: React.FC<UserProfileFormProps> = ({ data }) => {
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [confirmationMsg, setConfirmationMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // React Query hooks
  const updateUserMutation = useUpdateUser();
  const updatePasswordMutation = useUpdatePassword();
  // Countries and cities are now fetched directly by the typeahead components

  // React Hook Form for user profile
  const {
    handleSubmit: handleSubmitProfile,
    formState,
    setValue: setProfileValue,
    setError: setProfileError,
    clearErrors: clearProfileErrors,
    watch: watchProfile,
  } = useForm<UserProfileFormData>({
    defaultValues: {
      firstName: data.first_name || "",
      lastName: data.last_name || "",
      email: data.email || "",
      playdek_name: data.playdek_name || "",
      discord_user_id: data.discord_user_id || "",
      phone: data.phone_number || "",
      preferredGamingPlatform: data.preferred_gaming_platform || "",
      preferredGameDuration: data.preferred_game_duration || "",
      city: data.cities ? Number(data.cities.id) : null,
      country: data.countries ? Number(data.countries.id) : null,
    },
  });

  const profileErrors = formState.errors;
  // React Hook Form for password
  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors  },
    reset: resetPasswordForm,
    watch: watchPassword,
  } = useForm<PasswordFormData>();

  // Watch form values for controlled components
  const watchedCity = watchProfile("city");
  const watchedCountry = watchProfile("country");
  const watchedPlatform = watchProfile("preferredGamingPlatform");
  const watchedDuration = watchProfile("preferredGameDuration");

  // Submit handlers
  const onSubmitProfile = async (formData: UserProfileFormData) => {
    try {
      setErrorMsg("");
      setConfirmationMsg("");

      const discordUserId = formData.discord_user_id.trim();

      const discordUserIdError = discordUserIdProblem(discordUserId);

      if (discordUserIdError) {
        setProfileError("discord_user_id", { message: discordUserIdError });
        return;
      }

      clearProfileErrors("discord_user_id");

      const updateData: UpdateUserData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        playdek_name: formData.playdek_name,
        email: data.email,
        discord_user_id: discordUserId,
        phone: formData.phone || undefined,
        preferredGamingPlatform: formData.preferredGamingPlatform || undefined,
        preferredGameDuration: formData.preferredGameDuration || undefined,
        city: formData.city || undefined,
        country: formData.country || undefined,
      };

      await updateUserMutation.mutateAsync(updateData);
      setConfirmationMsg("Profile updated successfully");
    } catch (error: any) {
      setErrorMsg(error?.response?.data?.message || "There was an error updating the profile");
    }
  };

  const onSubmitPassword = async (formData: PasswordFormData) => {
    try {
      setErrorMsg("");
      setConfirmationMsg("");

      const passwordData: UpdatePasswordData = {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
        confirmPassword: formData.confirmPassword,
      };

      await updatePasswordMutation.mutateAsync(passwordData);
      setConfirmationMsg("Password updated successfully");
      resetPasswordForm();
      setShowPasswordForm(false);
    } catch (error: any) {
      setErrorMsg(error?.response?.data?.message || "There was an error updating the password");
    }
  };

  // Loading states are now handled by individual typeahead components

  // Countries and cities are now fetched directly by the typeahead components
  return (
    <>
      {/* Profile Update Form */}
      <Card>
        <Header>
          <Title>Update Profile</Title>
          <Subtitle>Manage your account settings and preferences.</Subtitle>
        </Header>

        <Form onSubmit={handleSubmitProfile(onSubmitProfile)}>
          <Row>
            <Field>
              <EditTextComponent
                labelText="First Name"
                inputValue={watchProfile("firstName") || ""}
                onInputValueChange={(value) => setProfileValue("firstName", value, { shouldValidate: true })}
                css={{ width: "100%", color: "var(--primary-text)" }}
                error={!!profileErrors.firstName}
                maxLength={100}
              />
            </Field>
            <Field>
              <EditTextComponent
                labelText="Last Name"
                inputValue={watchProfile("lastName") || ""}
                onInputValueChange={(value) => setProfileValue("lastName", value, { shouldValidate: true })}
                css={{ width: "100%", color: "var(--primary-text)" }}
                error={!!profileErrors.lastName}
                maxLength={100}
              />
            </Field>
          </Row>

          <Field>
            <EditTextComponent
              labelText="Email"
              inputValue={watchProfile("email") || ""}
              onInputValueChange={(value) => setProfileValue("email", value, { shouldValidate: true })}
              css={{ width: "100%", color: "var(--primary-text)" }}
              error={!!profileErrors.email}
              maxLength={100}
            />
          </Field>

          <Field>
            <EditTextComponent
              labelText="Playdek Name"
              inputValue={watchProfile("playdek_name") || ""}
              onInputValueChange={(value) => setProfileValue("playdek_name", value, { shouldValidate: true })}
              css={{ width: "100%", color: "var(--primary-text)" }}
              error={!!profileErrors.playdek_name}
              maxLength={100}
            />
          </Field>

          <Field>
            <EditTextComponent
              labelText="Discord User ID"
              inputValue={watchProfile("discord_user_id") || ""}
              onInputValueChange={(value) => {
                clearProfileErrors("discord_user_id");
                setProfileValue("discord_user_id", value);
              }}
              css={{ width: "100%", color: "var(--primary-text)" }}
              error={!!profileErrors.discord_user_id}
              maxLength={20}
            />
            {profileErrors.discord_user_id && (
              <ErrorText type="error" fontSize="small">
                {profileErrors.discord_user_id.message}
              </ErrorText>
            )}
            <HelpText>
              This ID can be used to mention you on Discord when results of your games are posted. To
              find it, turn on Developer Mode in Discord under Settings → Advanced. Then, right-click
              your own name and select Copy User ID.
            </HelpText>
          </Field>

          <Field>
            <EditTextComponent
              labelText="Phone"
              inputValue={watchProfile("phone") || ""}
              onInputValueChange={(value) => setProfileValue("phone", value)}
              css={{ width: "100%", color: "var(--primary-text)" }}
              error={!!profileErrors.phone}
              maxLength={20}
            />
          </Field>

          <Row>
            <Field>
              <DropdownWithLabel
                labelText="Preferred Gaming Platform"
                placeholder="Select Preferred Gaming Platform"
                items={platforms}
                error={!!profileErrors.preferredGamingPlatform}
                css={{ width: "100%" }}
                selectedItem={watchedPlatform}
                onSelect={(value: string) => setProfileValue("preferredGamingPlatform", value)}
              />
            </Field>
            <Field>
              <DropdownWithLabel
                labelText="Preferred Game Duration"
                placeholder="Select Preferred Game Duration"
                items={gameDurations}
                css={{ width: "100%" }}
                error={!!profileErrors.preferredGameDuration}
                selectedItem={watchedDuration}
                onSelect={(value: string) => setProfileValue("preferredGameDuration", value)}
              />
            </Field>
          </Row>

          <Row>
            <Field>
              <CitiesTypeahead
                labelText="City"
                selectedItem={watchedCity?.toString() || ""}
                error={!!profileErrors.city}
                placeholder="Type the City Name..."
                css={{ width: "100%" }}
                width="100%"
                listWidth="500px"
                onBlur={() => {}}
                onSelect={(value) => setProfileValue("city", value?.value ? Number(value.value) : null)}
              />
            </Field>
            <Field>
              <CountriesTypeahead
                labelText="Country"
                selectedItem={watchedCountry?.toString() || ""}
                error={!!profileErrors.country}
                placeholder="Type the Country Name..."
                css={{ width: "100%" }}
                width="100%"
                listWidth="320px"
                onBlur={() => {}}
                onSelect={(value) => setProfileValue("country", value?.value ? Number(value.value) : null)}
              />
            </Field>
          </Row>

          <SubmitButton
            type="submit"
            disabled={updateUserMutation.isPending}
          >
            {updateUserMutation.isPending ? <Spinner size="3" /> : <b>Update Profile</b>}
          </SubmitButton>
        </Form>
      </Card>

      {/* Password Update Section */}
      <Card style={{ marginTop: "20px" }}>
        <Header>
          <Title>Change Password</Title>
        </Header>

        {!showPasswordForm ? (
          <SubmitButton onClick={() => setShowPasswordForm(true)}>
            Change Password
          </SubmitButton>
        ) : (
          <Form onSubmit={handleSubmitPassword(onSubmitPassword)}>
            <Field>
              <label>Current Password</label>
              <input
                type="password"
                style={{ width: "100%", padding: "8px", marginTop: "5px", borderRadius: "4px", border: "1px solid var(--border)" }}
                {...registerPassword("currentPassword", { required: "Current password is required" })}
              />
              {passwordErrors.currentPassword && (
                <ErrorText fontSize="small">
                  {passwordErrors.currentPassword.message}
                </ErrorText>
              )}
            </Field>

            <Field>
              <label>New Password</label>
              <input
                type="password"
                style={{ width: "100%", padding: "8px", marginTop: "5px", borderRadius: "4px", border: "1px solid var(--border)" }}
                {...registerPassword("newPassword", {
                  required: "New password is required",
                  minLength: { value: 6, message: "Password must be at least 6 characters" }
                })}
              />
              {passwordErrors.newPassword && (
                <ErrorText fontSize="small">
                  {passwordErrors.newPassword.message}
                </ErrorText>
              )}
            </Field>

            <Field>
              <label>Confirm New Password</label>
              <input
                type="password"
                style={{ width: "100%", padding: "8px", marginTop: "5px", borderRadius: "4px", border: "1px solid var(--border)" }}
                {...registerPassword("confirmPassword", {
                  required: "Please confirm your password",
                  validate: (value) => value === watchPassword("newPassword") || "Passwords do not match"
                })}
              />
              {passwordErrors.confirmPassword && (
                <ErrorText fontSize="small">
                  {passwordErrors.confirmPassword.message}
                </ErrorText>
              )}
            </Field>

            <ButtonRow>
              <SubmitButton
                type="submit"
                disabled={updatePasswordMutation.isPending}
              >
                {updatePasswordMutation.isPending ? <Spinner size="3" /> : <b>Update Password</b>}
              </SubmitButton>

              <SubmitButton
                type="button"
                onClick={() => {
                  setShowPasswordForm(false);
                  resetPasswordForm();
                }}
              >
                Cancel
              </SubmitButton>
            </ButtonRow>
          </Form>
        )}
      </Card>

      {/* Messages */}
      {confirmationMsg && <SuccessText>{confirmationMsg}</SuccessText>}
      {errorMsg && <ErrorText style={{ textAlign: "center" }}>{errorMsg}</ErrorText>}
    </>
  );
};

export default UserProfileForm;
