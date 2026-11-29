import React from "react";
import { Control, FieldErrors, UseFormHandleSubmit, UseFormWatch } from "react-hook-form";
import { Controller } from "react-hook-form";
import Text from "components/Text";
import { gameWinningOptions, endType, turns, gameSides } from "utils/constants";
import UserTypeahead from "components/UserTypeahead";
import { DropdownWithLabel } from "components/EditFormComponents";
import { Spinner } from "@radix-ui/themes";
import { DropdownItemType } from "types/types";
import { SubmitGameFormData } from "pages/submit-game/index";
import Link from "next/link";
import { 
  Banner,
  StyledForm,
  FormContainer,
  SubmitButton,
  SizedText,
 } from "./SubmitGameForm.styled";

const dropdownWidth = "390px";
const typeaheadWidth = "250px";

type SubmitGameFormProps = {
  control: Control<SubmitGameFormData>;
  handleSubmit: UseFormHandleSubmit<SubmitGameFormData>;
  onSubmit: (data: SubmitGameFormData) => Promise<void>;
  errors: FieldErrors<SubmitGameFormData>;
  isSubmitting: boolean;
  leagueTypes: DropdownItemType[];
  users: DropdownItemType[];
  watch: UseFormWatch<SubmitGameFormData>;
  isScheduleMode: boolean;
  isAdminMode: boolean;
  usaPlayerName: string;
  ussrPlayerName: string;
  randomSides: boolean;
};

const SubmitGameForm = ({
  control,
  handleSubmit,
  onSubmit,
  users,
  leagueTypes,
  errors,
  isSubmitting,
  watch,
  isScheduleMode,
  isAdminMode,
  usaPlayerName,
  ussrPlayerName,
  randomSides,
}: SubmitGameFormProps) => {
  return (
    <StyledForm onSubmit={handleSubmit(onSubmit)}>
      <Banner>
        <span>Reminder:</span> If you don&apos;t see your tournament here, please report through the <Link href="/schedule">My Schedule</Link> page.
      </Banner>
      <FormContainer>
        <Controller
          name="gameCode"
          control={control}
          rules={{ required: "Game Code is Required" }}
          render={({ field }) => (
            <SizedText $variant="small"
              labelText="Game Code"
              inputValue={field.value}
              placeholder="Game ID"
              onInputValueChange={field.onChange}
              error={!!errors.gameCode}
              key="checkID"
            />
          )}
        />

        {isScheduleMode && (
          <>
            <Controller
              name="tournamentName"
              control={control}
              rules={{ required: "Tournament is required" }}
              render={({ field }) => (
                <SizedText
                  labelText="Tournament"
                  key="gameType"
                  inputValue={field.value}
                  placeholder="Select Tournament"
                  error={!!errors.tournamentId}
                  onInputValueChange={() => {}}
                  disabled
                />
              )}
            />

            {isAdminMode ? (
              <>
                <Controller
                  name="usaPlayerId"
                  control={control}
                  rules={{ required: "USA Player is required" }}
                  render={({ field }) => (
                    <UserTypeahead
                      labelText="USA Player"
                      selectedItem={field.value}
                      error={!!errors.usaPlayerId}
                      placeholder="Select USA Player..."
                      css={{ width: dropdownWidth }}
                      onBlur={() => {}}
                      onSelect={(value) => field.onChange(value?.value || "")}
                    />
                  )}
                />
                <Controller
                  name="ussrPlayerId"
                  control={control}
                  rules={{ required: "USSR Player is required" }}
                  render={({ field }) => (
                    <UserTypeahead
                      labelText="USSR Player"
                      selectedItem={field.value}
                      error={!!errors.ussrPlayerId}
                      placeholder="Select USSR Player..."
                      css={{ width: dropdownWidth }}
                      onBlur={() => {}}
                      onSelect={(value) => field.onChange(value?.value || "")}
                    />
                  )}
                />
              </>
            ) : (
              <>
                <Controller
                  name="usaPlayerId"
                  control={control}
                  render={({ field }) => (
                    <SizedText
                      labelText={randomSides ? "Player 1" : "USA Player"}
                      inputValue={usaPlayerName}
                      placeholder={randomSides ? "Player 1" : "USA Player"}
                      onInputValueChange={() => {}}
                      key="usaPlayerId"
                      disabled
                      error={false}
                    />
                  )}
                />
                <Controller
                  name="ussrPlayerId"
                  control={control}
                  render={({ field }) => (
                    <SizedText
                      labelText={randomSides ? "Player 2" : "USSR Player"}
                      inputValue={ussrPlayerName}
                      placeholder={randomSides ? "Player 2" : "USSR Player"}
                      onInputValueChange={() => {}}
                      key="ussrPlayerId"
                      disabled
                      error={false}
                    />
                  )}
                />
                {randomSides && (
                  <Controller
                    name="playedAs"
                    control={control}
                    rules={{ required: "Please select which side you played as" }}
                    render={({ field }) => (
                      <DropdownWithLabel
                        labelText="Played As"
                        placeholder="My Side"
                        items={gameSides}
                        selectedItem={field.value}
                        selectedValueProperty="value"
                        selectedInputProperty="text"
                        error={!!errors.playedAs}
                        css={{ width: dropdownWidth }}
                        onSelect={field.onChange}
                      />
                    )}
                  />
                )}
              </>
            )}
          </>
        )}


        {!isScheduleMode && (
          <>
            <Controller
              name="tournamentId"
              control={control}
              rules={{ required: "Tournament is required" }}
              render={({ field }) => (
                <DropdownWithLabel
                  labelText="Tournament"
                  key="gameType"
                  items={leagueTypes}
                  selectedItem={field.value}
                  placeholder="Select Tournament"
                  error={!!errors.tournamentId}
                  css={{ width: dropdownWidth }}
                  onSelect={field.onChange}
                />
              )}
            />

            <Controller
              name="playedAs"
              control={control}
              rules={{ required: "Please select which side you played as" }}
              render={({ field }) => (
                <DropdownWithLabel
                  labelText="Played As"
                  placeholder="My Side"
                  items={gameSides}
                  selectedItem={field.value}
                  selectedValueProperty="value"
                  selectedInputProperty="text"
                  error={!!errors.playedAs}
                  css={{ width: dropdownWidth }}
                  onSelect={field.onChange}
                />
              )}
            />

            <Controller
              name="opponentWas"
              control={control}
              rules={{ required: "My Opponent" }}
              render={({ field }) => (
                <UserTypeahead
                  labelText="My Opponent"
                  selectedItem={field.value}
                  error={!!errors.opponentWas}
                  placeholder="Type the Opponent Name..."
                  css={{ width: dropdownWidth }}
                  onBlur={() => {
                    // Don't clear on blur for react-hook-form
                  }}
                  onSelect={(value) =>
                    field.onChange(value?.value || "")
                  }
                />
              )}
            />
          </>
        )}

        <Controller
          name="gameWinner"
          control={control}
          rules={{ required: "Please select game winner" }}
          render={({ field }) => (
            <DropdownWithLabel
              labelText="Game Winner"
              placeholder="Game Winner"
              items={gameWinningOptions}
              selectedItem={field.value}
              selectedValueProperty="value"
              selectedInputProperty="text"
              error={!!errors.playedAs}
              css={{ width: dropdownWidth }}
              onSelect={field.onChange}
            />
          )}
        />

        <Controller
          name="endTurn"
          control={control}
          rules={{ required: "End turn is required" }}
          render={({ field }) => (
            <DropdownWithLabel
              labelText="End Turn"
              placeholder="End turn"
              selectedItem={field.value}
              selectedValueProperty="value"
              selectedInputProperty="text"
              error={!!errors.endTurn}
              items={turns}
              css={{ width: dropdownWidth }}
              onSelect={field.onChange}
            />
          )}
        />

        <Controller
          name="endMode"
          control={control}
          rules={{ required: "Please select the victory type" }}
          render={({ field }) => (
            <DropdownWithLabel
              labelText="Victory Type"
              placeholder="Victory Type"
              items={endType}
              error={!!errors.endMode}
              css={{ width: dropdownWidth }}
              selectedItem={field.value}
              onSelect={field.onChange}
            />
          )}
        />

        <Controller
          name="video1"
          control={control}
          render={({ field }) => (
            <SizedText
              labelText="Video Link"
              inputValue={field.value}
              placeholder="Link to the Video..."
              error={!!errors.video1}
              css={{ width: dropdownWidth }}
              onInputValueChange={field.onChange}
            />
          )}
        />

        <SubmitButton
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? <Spinner size="3" /> : "Submit Game"}
        </SubmitButton>

        {errors.root && <Text type="error">{errors.root.message}</Text>}
        {errors.gameCode && <Text type="error">{errors.gameCode.message}</Text>}
        {errors.tournamentId && <Text type="error">{errors.tournamentId.message}</Text>}
        {errors.usaPlayerId && <Text type="error">{errors.usaPlayerId.message}</Text>}
        {errors.ussrPlayerId && <Text type="error">{errors.ussrPlayerId.message}</Text>}
        {errors.playedAs && <Text type="error">{errors.playedAs.message}</Text>}
        {errors.opponentWas && <Text type="error">{errors.opponentWas.message}</Text>}
        {errors.gameWinner && <Text type="error">{errors.gameWinner.message}</Text>}
        {errors.endTurn && <Text type="error">{errors.endTurn.message}</Text>}
        {errors.endMode && <Text type="error">{errors.endMode.message}</Text>}
        {errors.video1 && <Text type="error">{errors.video1.message}</Text>}
      </FormContainer>
    </StyledForm>
  );
};

export default SubmitGameForm;
