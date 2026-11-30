"use client";
import { FlagIcon } from "components/FlagIcon";
import Text from "components/Text";
import { getWinnerText } from "utils/games";
import { GameWinner } from "types/game.types";
import { dateFormat } from "utils/dates";
import { useHomepage } from "hooks/useHomepage";
import { usePlayerRatings } from "hooks/useRating";
import { useGames } from "hooks/useGames";
import { Spinner } from "@radix-ui/themes";
import { StatusBadge } from "styles/tournaments.styled";
import {
  PageWrapper,
  PageTitle,
  Stats,
  StatItem,
  StatLabel,
  StatValue,
  Section,
  SectionHeader,
  TwoColumnLayout,
  ColumnSection,
  Card,
  CardBody,
  PlayerCard,
  PlayerRank,
  PlayerInfo,
  PlayerNameText,
  PlayerMeta,
  PlayerRating,
  ViewAllLink,
  RecentGameCard,
  RecentGameMetaRow,
  RecentGameMatchup,
  RecentGamePlayerInline,
  RecentGameVsText,
  RecentGameMonoText,
  RecentGameLink,
  VideoListWrapper,
  VideoCard,
  VideoMetaRow,
  VideoMatchup,
  VideoPlayerInline,
  VideoVsText,
  VideoMonoText,
  VideoLink,
  TournamentCard,
  TournamentName,
  TournamentMeta,
  Grid,
} from "./Homepage.styled";

const Homepage: React.FC = () => {
  const { data: homepageData, isLoading } = useHomepage();
  const { data: playersData, isLoading: isLoadingPlayers } = usePlayerRatings({
    page: 1,
    pageSize: 8,
    orderBy: 'rating',
    orderDirection: 'desc',
  });
  const { data: recentGamesData, isLoading: isLoadingGames } = useGames({
    p: 1,
    pageSize: 5,
  });

  const ongoingTournaments = homepageData?.tournaments.filter(
    (t) => t.statusId === 4
  ).length ?? 0;

  if (isLoading) {
    return (
      <PageWrapper>
        <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
          <Spinner size="3" />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <Stats>
        <StatItem>
          <StatLabel>Players</StatLabel>
          <StatValue>{homepageData?.totalPlayers ?? 0}</StatValue>
        </StatItem>
        <StatItem>
          <StatLabel>Games</StatLabel>
          <StatValue>{(homepageData?.totalGames ?? 0).toLocaleString()}</StatValue>
        </StatItem>
        <StatItem>
          <StatLabel>Countries</StatLabel>
          <StatValue>{homepageData?.distinctCountries ?? 0}</StatValue>
        </StatItem>
        <StatItem>
          <StatLabel>Tournaments</StatLabel>
          <StatValue>{ongoingTournaments}</StatValue>
        </StatItem>
      </Stats>

      {/* Recent Results */}
      <Section>
        <SectionHeader>
          <PageTitle>Recent Results</PageTitle>
          <div className="rule" />
        </SectionHeader>
        {isLoadingGames ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "20px" }}>
            <Spinner size="2" />
          </div>
        ) : (
          recentGamesData?.results?.map((game) => {
            const winner = getWinnerText(game.gameWinner as GameWinner);
            const isUsaWinner = winner === "USA";
            const isUssrWinner = winner === "USSR";
            return (
              <RecentGameLink key={game.id} href={`/games?id=${game.id}`}>
                <RecentGameCard>
                  <RecentGameMetaRow>
                    <RecentGameMonoText>{game.tournamentName}</RecentGameMonoText>
                    <RecentGameMonoText>{dateFormat(new Date(game.gameDate))}</RecentGameMonoText>
                  </RecentGameMetaRow>
                  <RecentGameMatchup>
                    <RecentGamePlayerInline>
                      {game.usaCountryCode && <FlagIcon code={game.usaCountryCode} />}
                      <Text
                        fontSize="medium"
                        $strong={isUsaWinner ? "bold" : undefined}
                      >
                        {game.usaPlayer}
                      </Text>
                    </RecentGamePlayerInline>
                    <RecentGameVsText>vs</RecentGameVsText>
                    <RecentGamePlayerInline>
                      {game.ussrCountryCode && <FlagIcon code={game.ussrCountryCode} />}
                      <Text
                        fontSize="medium"
                        $strong={isUssrWinner ? "bold" : undefined}
                      >
                        {game.ussrPlayer}
                      </Text>
                    </RecentGamePlayerInline>
                  </RecentGameMatchup>
                </RecentGameCard>
              </RecentGameLink>
            );
          })
        )}
        <ViewAllLink href="/results">View all results →</ViewAllLink>
      </Section>

      {/* Two column layout: Top Players + Latest Videos */}
      <TwoColumnLayout>
        {/* Top Players */}
        <ColumnSection>
          <SectionHeader>
            <PageTitle>Top Players</PageTitle>
            <div className="rule" />
          </SectionHeader>
          <Card>
            <CardBody>
              {isLoadingPlayers ? (
                <div style={{ display: "flex", justifyContent: "center", padding: "20px" }}>
                  <Spinner size="2" />
                </div>
              ) : (
                playersData?.results?.map((player, index) => (
                  <PlayerCard key={player.id} href={`/profile?id=${player.id}`}>
                    <PlayerRank>{index + 1}</PlayerRank>
                    <PlayerInfo>
                      <PlayerNameText>
                        {player.countryCode && <FlagIcon code={player.countryCode} />}
                        {" "}{player.name}
                      </PlayerNameText>
                    </PlayerInfo>
                    <PlayerRating>{player.rating}</PlayerRating>
                  </PlayerCard>
                ))
              )}
            </CardBody>
          </Card>
        </ColumnSection>

        {/* Latest Videos */}
        <ColumnSection>
          <SectionHeader>
            <PageTitle>Latest Videos</PageTitle>
            <div className="rule" />
          </SectionHeader>
          <Card>
            <CardBody>
              {homepageData?.topVideos?.map((video, index) => (
                <VideoCard key={index}>
                  <VideoMetaRow>
                    <VideoMonoText>{video.tournamentName}</VideoMonoText>
                    <VideoMonoText>{dateFormat(new Date(video.gameDate))}</VideoMonoText>
                  </VideoMetaRow>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <VideoMatchup>
                      <VideoPlayerInline>
                        {video.usaCountryCode && <FlagIcon code={video.usaCountryCode} />}
                        <Text fontSize="medium">{video.usaPlayer}</Text>
                      </VideoPlayerInline>
                      <VideoVsText>vs</VideoVsText>
                      <VideoPlayerInline>
                        {video.ussrCountryCode && <FlagIcon code={video.ussrCountryCode} />}
                        <Text fontSize="medium">{video.ussrPlayer}</Text>
                      </VideoPlayerInline>
                    </VideoMatchup>
                    <VideoLink href={video.videoURL} target="_blank" rel="noopener noreferrer">
                      View →
                    </VideoLink>
                  </div>
                </VideoCard>
              ))}
            </CardBody>
          </Card>
        </ColumnSection>
      </TwoColumnLayout>

      {/* Tournaments with Registration Open */}
      {homepageData?.tournaments?.some((t) => t.statusId === 2) && (
        <Section>
          <SectionHeader>
            <PageTitle>Open Tournaments</PageTitle>
            <div className="rule" />
          </SectionHeader>
          <Grid>
            {homepageData.tournaments
              .filter((t) => t.statusId === 2)
              .map((tournament) => (
                <TournamentCard key={tournament.id} href={`/tournament?id=${tournament.id}`}>
                  <TournamentName>{tournament.name}</TournamentName>
                  <TournamentMeta>
                    <StatusBadge $variant="registrationOpen">Registration Open</StatusBadge>
                    <span>{tournament.registrations} registered</span>
                  </TournamentMeta>
                </TournamentCard>
              ))}
          </Grid>
          <ViewAllLink href="/tournaments">View all tournaments →</ViewAllLink>
        </Section>
      )}
    </PageWrapper>
  );
};

export default Homepage;
