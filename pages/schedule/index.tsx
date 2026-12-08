import "react-day-picker/lib/style.css";
import React, { useState } from "react";
import Head from "next/head";
import { Flex } from "components/Atoms";
import { Spinner } from "@radix-ui/themes";
import Text from "components/Text";
import { FlagIcon } from "components/FlagIcon";
import { useAuth } from "contexts/AuthProviderNew";
import { DueDateDisplay } from "components/DueDateDisplay";
import { GameWinner } from "types/game.types";
import ScheduleFilter from "../../components/Schedule/ScheduleFilter";
import UserTypeahead from "components/UserTypeahead";
import { Checkbox } from "components/Checkbox";
import { getWinnerText } from "utils/games";
import { Pagination } from "components/Pagination";
import { useSchedules } from "hooks/useSchedule";
import { ScheduleItem } from "services/schedule.service";
import { Tournament } from "services/tournaments.service";
import { userRoles, tournamentStatus } from "utils/constants";
import { useTournamentsByStatus } from "hooks/useTournaments";
import ProtectedRoute from "components/ProtectedRoute";
import { format as formatDate } from "date-fns";
import {
  PlayerInfo,
  ResultsStyleWrapper,
  DueDateCell,
  UnstyledLink,
  CheckOpponentProfileCell,
  ResponsiveContainer,
  LoadingContainer,
  CenteredResultsWrapper,
  TabContainer,
  TabButton,
  ColumnUnstyledLink,
  TournamentInfoFlex,
  TournamentText,
  FlexRow,
  PlayerInfoContainer,
  PageTitle,
  SpinnerContainer,
  DeleteButton,
  HigherSeedText,
  DueDateText,
} from "components/Schedule/Schedule.styled";
import { useDeleteSchedule } from "hooks/useSchedule";

const generateQueryParams = ({
  id,
  idUsa,
  idUssr,
  tournamentId,
  gameCode,
  randomSides
}: {
  id: string;
  idUsa: string;
  idUssr: string;
  tournamentId: string;
  gameCode: string;
  randomSides: boolean;
}) => {
  return `?id=${id}&idUsa=${idUsa}&idUssr=${idUssr}&tid=${tournamentId}&gameCode=${gameCode}&randomSides=${Number(randomSides)}`;
};

const resolveLink = ({
  gameResultsId,
  id,
  idUsa,
  idUssr,
  tournamentId,
  gameCode,
  randomSides,
  bestOf
}: {
  gameResultsId: string | null;
  id: string;
  idUsa: string;
  idUssr: string;
  tournamentId: string;
  gameCode: string;
  randomSides: boolean;
  bestOf: number | null;
}) => {
  if (!gameResultsId) {
    let randomMode = randomSides
    if (bestOf && bestOf > 0) {
      if(!randomMode) randomMode = true
    }
    return `/submit-game${generateQueryParams({ id, idUsa, idUssr, tournamentId, gameCode, randomSides: randomMode })}`;
  }
  return `/games?id=${gameResultsId}`;
};

const PlayerInfoBox = ({
  nameUsa,
  nameUssr,
  countryUsa,
  countryUssr,
  gameWinner,
  randomSides,
  bestOf,
  dueDate,
  gameDate,
  gameCode,
}: Pick<ScheduleItem, "nameUsa" | "nameUssr" | "countryUsa" | "countryUssr" | "gameWinner" | "randomSides" | "bestOf" | "dueDate" | "gameDate" | "gameCode">) => {
  let textType = 'Fixed Sides'
  if (bestOf && bestOf > 0 && randomSides) {
    textType = 'Higher seed chooses'
  } else if (randomSides) {
    textType = 'Random game'
  }
  return (
    <Flex style={{ flexDirection: 'column'}}>
      <FlexRow>
        <PlayerInfoContainer>
          {countryUsa && <FlagIcon code={countryUsa} />}
          <Text
            fontSize="medium"
            $strong={getWinnerText(gameWinner as GameWinner) === "USA" ? "bold" : undefined}
          >
            {nameUsa}
          </Text>
        </PlayerInfoContainer>
        <span>vs</span>
        <PlayerInfoContainer style={{ justifyContent: "space-between" }}>
          {countryUssr && <FlagIcon code={countryUssr} />}
          <Text
            fontSize="medium"
            $strong={getWinnerText(gameWinner as GameWinner) === "USSR" ? "bold" : undefined}
          >
            {nameUssr}
          </Text>
        </PlayerInfoContainer>
      </FlexRow>
      <Flex style={{ alignItems: 'center' }}>
        <HigherSeedText>{textType}</HigherSeedText>
        <DueDateText>{' - '}{gameCode}</DueDateText>
        {gameDate ? (
          <DueDateText>{' - Game Played: '}{formatDate(new Date(gameDate), "yyyy/MM/dd")}</DueDateText>
        ) : (
          <DueDateText>{' - Due Date: '}{formatDate(new Date(dueDate), "yyyy/MM/dd")}</DueDateText>
        )}
      </Flex>
    </Flex>
  );
};

const isDueInDays = (date: string): number => {
  const target = new Date(date).getTime();
  const now = Date.now();

  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
};

type VariantType = (
  schedule: ScheduleItem,
) => "played" | "duedate" | "default" | "firstAlert" | "secondAlert";

const getVariant: VariantType = (schedule) => {
  if (schedule.gameWinner && schedule.gameDate) {
    return "played";
  }

  const daysLeft = isDueInDays(schedule.dueDate);

  if (daysLeft <= 0) {
    return "duedate";
  } else if (daysLeft >= 1 && daysLeft <= 14) {
    return "secondAlert";
  } else if (daysLeft >= 15 && daysLeft <= 30) {
    return "firstAlert";
  }

  return "default";
};

const ScheduleRow = ({ schedule, isAdmin, userId, onDelete, isDeleting }: {
  schedule: ScheduleItem;
  userId: string;
  isAdmin: boolean;
  onDelete?: (id: string) => void;
  isDeleting?: boolean;
}) => {
  const opponentId = schedule.idUsa === userId ? schedule.idUssr : schedule.idUsa;

  const handleDelete = () => {
    if (onDelete && window.confirm(`Are you sure you want to delete this scheduled game?\n\n${schedule.nameUsa} vs ${schedule.nameUssr}\nTournament: ${schedule.tournamentName}`)) {
      onDelete(schedule.id);
    }
  };

  return (
    <Flex>
      <PlayerInfo $status={getVariant(schedule)}>
        <ColumnUnstyledLink
          href={resolveLink({
            gameResultsId: schedule.gameResultsId,
            id: schedule.id,
            idUsa: schedule.idUsa,
            idUssr: schedule.idUssr,
            tournamentId: schedule.tournamentId,
            gameCode: schedule.gameCode,
            randomSides: schedule.randomSides,
            bestOf: schedule.bestOf
          })}
        >
          <TournamentInfoFlex>
            <TournamentText>
              {schedule.tournamentName}
            </TournamentText>
          </TournamentInfoFlex>

          <PlayerInfoBox
            gameWinner={schedule.gameWinner}
            countryUsa={schedule.countryUsa}
            countryUssr={schedule.countryUssr}
            nameUsa={schedule.nameUsa}
            nameUssr={schedule.nameUssr}
            randomSides={schedule.randomSides}
            bestOf={schedule.bestOf}
            dueDate={schedule.dueDate}
            gameDate={schedule.gameDate}
            gameCode={schedule.gameCode}
          />
        </ColumnUnstyledLink>
      </PlayerInfo>
      <CheckOpponentProfileCell>
        <UnstyledLink href={`/profile?id=${opponentId}`} $hoverVariant="alt">
          <Text fontSize="small">OPPONENT PROFILE</Text>
        </UnstyledLink>
      </CheckOpponentProfileCell>
      {isAdmin && (
        <DueDateCell>
          <DueDateDisplay
            dueDate={schedule.dueDate}
            scheduleId={schedule.id}
            gameDate={schedule.gameDate || ""}
            admin={isAdmin}
            onDelete={onDelete}
            isDeleting={isDeleting}
          />
        </DueDateCell>
      )}
    </Flex>
  );
};

const SchedulePanel = ({
  data,
  isAdmin,
  userId,
  isLoading,
  isFetching = false,
  onDelete,
  deletingId,
}: {
  data: ScheduleItem[] | undefined;
  userId: string;
  isAdmin: boolean;
  isLoading: boolean;
  isFetching?: boolean;
  onDelete?: (id: string) => void;
  deletingId?: string | null;
}) => {
  // Show full loading state only on initial load (no data yet)
  if (isLoading && !data) {
    return (
      <LoadingContainer>
        <CenteredResultsWrapper>
          <Spinner />
        </CenteredResultsWrapper>
      </LoadingContainer>
    );
  }

  if (!data || data.length === 0) {
    return (
      <LoadingContainer>
        <CenteredResultsWrapper>
          <Text>There are no schedules for this tournament.</Text>
        </CenteredResultsWrapper>
      </LoadingContainer>
    );
  }

  return (
    <ResultsStyleWrapper style={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 0.2s' }}>
      {isFetching && (
        <SpinnerContainer>
          <Spinner />
        </SpinnerContainer>
      )}
      {data.map((schedule, index) => (
        <ScheduleRow
          key={index}
          schedule={schedule}
          userId={userId}
          isAdmin={isAdmin}
          onDelete={onDelete}
          isDeleting={deletingId === schedule.id}
        />
      ))}
    </ResultsStyleWrapper>
  );
};

const Schedule = () => {
  const { user } = useAuth();
  const userId = user?.id || "";
  const userRole = user?.role || userRoles.PLAYER;
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [showFullSchedule, setShowFullSchedule] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showMissingGames, setShowMissingGames] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const deleteScheduleMutation = useDeleteSchedule();

  const { data: ongoingTournaments } = useTournamentsByStatus([tournamentStatus.ongoing]);

  const { data: dataSchedule, isLoading, error, isFetching } = useSchedules({
    userId: selectedUserId,
    fullSchedule: Number(showFullSchedule),
    tournamentId: selectedTournament?.id || "",
    page: currentPage,
    pageSize: 20,
    onlyPending: false,
    orderBy: 'dueDate',
    orderDirection: 'asc',
    missingGames: showMissingGames || undefined,
  });

  const scheduleData = dataSchedule?.results;
  const scheduleTotalPages = dataSchedule?.totalPages;
  const availableTournaments = dataSchedule?.userTournaments;
  const currentTournament = selectedTournament || availableTournaments?.find(t => t.id === dataSchedule?.defaultTournament);
  const isUserAdminForTournament = currentTournament?.adminId?.includes(userId);


  const clearLocalState = () => {
    setSelectedUserId(null);
    setSelectedPlayer("");
    setShowFullSchedule(false);
    setCurrentPage(1);
  }

  const handlePlayerSelect = (playerId: string) => {
    setSelectedPlayer(playerId);
    setSelectedUserId(playerId);
    setCurrentPage(1);
  };

  const handleShowFullScheduleChange = (showFull: boolean) => {
    setShowFullSchedule(showFull);
    setCurrentPage(1); // Reset to first page when changing view
  };

  const onPageChange = (page: string) => {
    setCurrentPage(parseInt(page));
  };

  const handleDeleteSchedule = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteScheduleMutation.mutateAsync({ id, tournamentId: currentTournament?.id });
    } catch (error) {
      console.error("Failed to delete schedule:", error);
    } finally {
      setDeletingId(null);
    }
  };

  const activeTabButton = (tournament, index) => {
    if (currentTournament) {
      return currentTournament.id === tournament.id;
    }
    return index === 0
  }

  const unplayedGames = (scheduleData ?? [])
    .filter(game => !game.gameResultsId)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const playedGames = (scheduleData ?? [])
    .filter(game => !!game.gameResultsId)
    .sort((a, b) => {
      if (a.gameDate && b.gameDate) {
        return new Date(a.gameDate).getTime() - new Date(b.gameDate).getTime();
      }
      return a.gameDate ? -1 : 1;
    });

  const updatedScheduleData = [...unplayedGames, ...playedGames];

  if (isLoading || !updatedScheduleData) {
    return (
      <>
        <Head>
          <title>My Schedule - Twilight Struggle</title>
          <meta
            name="description"
            content="View your tournament schedule and upcoming games in Twilight Struggle competitions."
          />
          <link rel="icon" href="/ts-icon.webp" />
        </Head>
        <ResponsiveContainer>
          <LoadingContainer>
            <CenteredResultsWrapper>
              <Spinner />
            </CenteredResultsWrapper>
          </LoadingContainer>
        </ResponsiveContainer>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>My Schedule - Twilight Struggle</title>
        <meta
          name="description"
          content="View your tournament schedule and upcoming games in Twilight Struggle competitions."
        />
        <link rel="icon" href="/ts-icon.webp" />
      </Head>
        <ResponsiveContainer>
          <Flex style={{ flexDirection: "column", width: "100%", gap: "4px", marginTop: "16px" }}>
            <PageTitle>My Schedule</PageTitle>

            {/* Tournament Tabs */}
            {availableTournaments?.length > 0 && (
              <TabContainer>
                {availableTournaments.map((tournament, index: number) => (
                  <TabButton
                    key={tournament.id}
                    $active={activeTabButton(tournament, index)}
                    onClick={() => {
                      setSelectedTournament(tournament);
                      clearLocalState();
                    }}
                  >
                    {tournament.tournament_name}
                  </TabButton>
                ))}
              </TabContainer>
            )}

            {/* Filters — visible to all users */}
            <div style={{ display: "flex", alignItems: "flex-end", gap: "16px", marginTop: "12px", marginBottom: "12px", flexWrap: "wrap" }}>
              <UserTypeahead
                selectedItem={selectedPlayer}
                placeholder="Filter by Player"
                width="275px"
                onBlur={() => {
                  setSelectedPlayer("");
                  handlePlayerSelect("");
                }}
                onSelect={(item) => {
                  handlePlayerSelect(item?.value || "");
                }}
              />
              <Checkbox
                text="Show Full Schedule"
                checked={showFullSchedule}
                onCheckedChange={(checked) => handleShowFullScheduleChange(checked)}
              />
            </div>

            {/* Admin Controls — visible only to tournament admin */}
            {isUserAdminForTournament && currentTournament && (
              <Flex style={{ alignItems: "center", gap: "12px", marginBottom: "8px" }}>
                <Checkbox
                  text="Show Admin Panel"
                  checked={showAdminPanel}
                  onCheckedChange={setShowAdminPanel}
                />
              </Flex>
            )}

            {isUserAdminForTournament && showAdminPanel && currentTournament && (
              <ScheduleFilter 
                tournamentId={currentTournament.id} 
                showMissingGames={showMissingGames}
                onShowMissingGamesChange={setShowMissingGames}
              />
            )}

            {error && (
              <div style={{ color: 'var(--ussr)', padding: '16px' }}>
                Error Loading Schedule: {error.message}
              </div>
            )}

            <SchedulePanel
              data={updatedScheduleData}
              userId={userId}
              isAdmin={isUserAdminForTournament}
              isLoading={isLoading && !dataSchedule}
              isFetching={isFetching}
              onDelete={isUserAdminForTournament ? handleDeleteSchedule : undefined}
              deletingId={deletingId}
            />

            {updatedScheduleData && scheduleTotalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={scheduleTotalPages}
                onPageChange={onPageChange}
              />
            )}
          </Flex>
        </ResponsiveContainer>
    </>
  );
};
const SchedulePage = () => (
  <ProtectedRoute requiredRole={userRoles.PLAYER}>
    <Schedule />
  </ProtectedRoute>
);

export default SchedulePage;