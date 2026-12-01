import { DisplayInfo } from "components/DisplayInfo";
import { DetailContainer } from "components/DetailContainer";
import { Spinner } from "@radix-ui/themes";
import { useUserById } from "hooks/useUsers";
import { useGamesByUsers } from "hooks/useGames";
import { dateFormat } from "utils/dates";
import { ResultsPanel } from "components/Results/Results";
import { UserDetail } from "services/users.service";
import { useRouter } from "next/router";
import ProtectedRoute from "components/ProtectedRoute";
import { userRoles } from "utils/constants";
import { ProfileContainer, RecentGamesContainer, ProfileHeading } from "../styles/userprofile.styled";
import { Pagination } from "components/Pagination";
import React, {useState} from "react";
import { FlagIcon } from "components/FlagIcon";
import dynamic from "next/dynamic";

const RatingChart = dynamic(
  () => import("components/Charts").then((mod) => mod.RatingChart),
  { ssr: false, loading: () => <Spinner size="3" /> }
);
const WinTypeChart = dynamic(
  () => import("components/Charts").then((mod) => mod.WinTypeChart),
  { ssr: false, loading: () => <Spinner size="3" /> }
);

const PAGE_SIZE = 10;

const convertServiceGameToComponentGame = (serviceGame: any): any => ({
  ...serviceGame,
  id: BigInt(serviceGame.id),
  usaPlayerId: BigInt(serviceGame.usaPlayerId),
  ussrPlayerId: BigInt(serviceGame.ussrPlayerId),
  reporter_id: serviceGame.reporter_id ? BigInt(serviceGame.reporter_id) : null,
  gameWinner: serviceGame.gameWinner as any,
  created_at: serviceGame.created_at ? new Date(serviceGame.created_at) : null,
  updated_at: serviceGame.updated_at ? new Date(serviceGame.updated_at) : null,
  reported_at: new Date(serviceGame.reported_at),
  gameDate: new Date(serviceGame.gameDate),
});

const UserProfileContent: React.FC<UserDetail> = (data) => (
  <>
    <ProfileHeading>
      <FlagIcon code={data?.countries?.tld_code} />
      {`${data?.first_name} ${data?.last_name}`}
    </ProfileHeading>

    <DisplayInfo label="Federation" infoText={data?.countries?.country_name || "-"} />
    <DisplayInfo label="Playdek" infoText={data?.playdek_name || "-"} />
    <DisplayInfo label="Location" infoText={data?.cities?.name || "-"} />
    <DisplayInfo label="Preferred Platform" infoText={data?.preferred_gaming_platform || "-"} />
    <DisplayInfo label="Email" infoText={data?.email} />

    <DisplayInfo label="Rating" infoText={data?.rating?.toString() || "-"} />
    <DisplayInfo label="Regional Federation" infoText="-" />
    <DisplayInfo
      label="Last Activity"
      infoText={data.last_login_at ? dateFormat(new Date(data.last_login_at)) : "-"}
    />
    <DisplayInfo label="Preferred Duration" infoText={data?.preferred_game_duration || "-"} />
  </>
);

const UserProfile = () => {
  const router = useRouter();
  const id = router.query.id as string;

  const [currentPage, setCurrentPage] = useState(1);
  const { data: userData, isPending: userPending, error: userError } = useUserById(id);
  const { data: gamesData, isPending: gamesPending, error: gamesError } = useGamesByUsers([id], currentPage, PAGE_SIZE);
  // call the rating history endpoint
  
  const totalPages = gamesData ? Math.ceil(gamesData.totalRows / PAGE_SIZE) : 1;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (userError) {
    return (
      <DetailContainer>
        <ProfileContainer>
          <div>Error Loading User Profile</div>
        </ProfileContainer>
      </DetailContainer>
    );
  }

  return (
    <>
      <DetailContainer>
        <ProfileContainer userLoading={userPending}>
          {userPending || !userData ? <Spinner size="3" /> : <UserProfileContent {...userData} />}
        </ProfileContainer>
      </DetailContainer>
      <DetailContainer backButton={false}>
        <RatingChart playerId={id} />
      </DetailContainer>
      <DetailContainer backButton={false}>
        <WinTypeChart playerId={id} />
      </DetailContainer>
      <DetailContainer backButton={false}>
        <RecentGamesContainer>
          Recent Games
          {gamesError ? (
            <div>Error Loading Recent Games</div>
          ) : gamesPending || !gamesData ? (
            <Spinner size="3" />
          ) : (
            <>
              <ResultsPanel
                data={gamesData.results.map(convertServiceGameToComponentGame)}
              />
              {totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              )}
            </>
          )}
        </RecentGamesContainer>
      </DetailContainer>
    </>
  );
};

// Wrap with ProtectedRoute - requires logged in user
const UserProfilePage = () => (
  <ProtectedRoute requiredRole={userRoles.PLAYER}>
    <UserProfile />
  </ProtectedRoute>
);

export default UserProfilePage;