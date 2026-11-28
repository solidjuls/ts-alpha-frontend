"use client";
import { FlagIcon } from "components/FlagIcon";
import {
  PageWrapper,
  Header,
  ClockSection,
  ClockRow,
  Stats,
  Section,
  SectionHeader,
  Grid,
  Card,
  CardHeader,
  CardBody,
  ResultRow,
  ResultDate,
  ResultMatchup,
  PlayerName,
  ResultMeta,
  PlayerCard,
  PlayerRank,
  PlayerInfo,
  PlayerNameText,
  PlayerMeta,
  PlayerRating,
  TournamentCard,
  TournamentName,
  TournamentMeta,
  StatusBadge,
  Footer,
  ViewAllLink,
  EmptyState,
} from "./Homepage.styled";

// Mock data - will be replaced with API calls later
const mockRecentGames = [
  {
    id: "1234",
    gameDate: "2026-11-27",
    tournamentName: "Season 2026-B",
    usaPlayer: "Alexander Vasiliev",
    ussrPlayer: "Marcus Weber",
    usaCountryCode: "DE",
    ussrCountryCode: "FR",
    gameWinner: "USA",
  },
  {
    id: "1233",
    gameDate: "2026-11-26",
    tournamentName: "Season 2026-B",
    usaPlayer: "Sarah Chen",
    ussrPlayer: "Dmitri Volkov",
    usaCountryCode: "US",
    ussrCountryCode: "RU",
    gameWinner: "USSR",
  },
  {
    id: "1232",
    gameDate: "2026-11-25",
    tournamentName: "Season 2026-B",
    usaPlayer: "James Wilson",
    ussrPlayer: "Pierre Dubois",
    usaCountryCode: "GB",
    ussrCountryCode: "FR",
    gameWinner: "USA",
  },
  {
    id: "1231",
    gameDate: "2026-11-24",
    tournamentName: "Season 2026-B",
    usaPlayer: "Elena Rossi",
    ussrPlayer: "Hans Mueller",
    usaCountryCode: "IT",
    ussrCountryCode: "DE",
    gameWinner: "Draw",
  },
  {
    id: "1230",
    gameDate: "2026-11-23",
    tournamentName: "Season 2026-B",
    usaPlayer: "Kim Soo-jin",
    ussrPlayer: "Robert Taylor",
    usaCountryCode: "KR",
    ussrCountryCode: "US",
    gameWinner: "USA",
  },
];

const mockTopPlayers = [
  { id: "1", name: "Alexander Vasiliev", rating: 2145, countryCode: "DE", gamesPlayed: 18 },
  { id: "2", name: "Sarah Chen", rating: 2098, countryCode: "US", gamesPlayed: 16 },
  { id: "3", name: "Marcus Weber", rating: 2067, countryCode: "FR", gamesPlayed: 19 },
  { id: "4", name: "Dmitri Volkov", rating: 2034, countryCode: "RU", gamesPlayed: 15 },
  { id: "5", name: "James Wilson", rating: 1998, countryCode: "GB", gamesPlayed: 17 },
];

const mockTournaments = [
  {
    id: "1",
    name: "Season 2026-B",
    status: "ongoing" as const,
    players: 121,
    startDate: "2026-10-01",
  },
  {
    id: "2",
    name: "Winter Championship",
    status: "open" as const,
    players: 0,
    startDate: "2027-01-15",
  },
  {
    id: "3",
    name: "Season 2026-A",
    status: "completed" as const,
    players: 98,
    startDate: "2026-04-01",
  },
];

const mockStats = {
  totalPlayers: 247,
  activeTournaments: 2,
  gamesPlayed: 1847,
  countries: 42,
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const Homepage: React.FC = () => {
  return (
    <PageWrapper>
      <Header>
        <div>
          <Stats>
            <div>
              <strong>{mockStats.totalPlayers}</strong>
              <span>Players</span>
            </div>
            <div>
              <strong>{mockStats.activeTournaments}</strong>
              <span>Tournaments</span>
            </div>
            <div>
              <strong>{mockStats.gamesPlayed.toLocaleString()}</strong>
              <span>Games</span>
            </div>
            <div>
              <strong>{mockStats.countries}</strong>
              <span>Countries</span>
            </div>
          </Stats>
        </div>
        <ClockSection>
          <ClockRow>
            <span className="label">Season Progress</span>
            <span className="label">Week 8 of 11</span>
          </ClockRow>
        </ClockSection>
      </Header>

      {/* Recent Results */}
      <Section>
        <SectionHeader>
          <h2>Recent Results</h2>
          <div className="rule" />
        </SectionHeader>
        <Card>
          <CardHeader>
            <h3>Latest Games</h3>
            <StatusBadge $status="ongoing">Live</StatusBadge>
          </CardHeader>
          <CardBody>
            {mockRecentGames.length > 0 ? (
              mockRecentGames.map((game) => (
                <ResultRow key={game.id} href={`/games/${game.id}`}>
                  <ResultDate>{formatDate(game.gameDate)}</ResultDate>
                  <ResultMatchup>
                    <PlayerName
                      $isWinner={game.gameWinner === "USA"}
                      $side="usa"
                    >
                      {game.usaCountryCode && <FlagIcon code={game.usaCountryCode} />}
                      {" "}{game.usaPlayer}
                    </PlayerName>
                    <span style={{ fontSize: "11px", color: "var(--muted-text)" }}>vs</span>
                    <PlayerName
                      $isWinner={game.gameWinner === "USSR"}
                      $side="ussr"
                    >
                      {game.ussrCountryCode && <FlagIcon code={game.ussrCountryCode} />}
                      {" "}{game.ussrPlayer}
                    </PlayerName>
                  </ResultMatchup>
                  <ResultMeta>{game.tournamentName}</ResultMeta>
                </ResultRow>
              ))
            ) : (
              <EmptyState>No recent games</EmptyState>
            )}
          </CardBody>
        </Card>
        <ViewAllLink href="/schedule">View all results →</ViewAllLink>
      </Section>

      {/* Top Players */}
      <Section>
        <SectionHeader>
          <h2>Top Players</h2>
          <div className="rule" />
        </SectionHeader>
        <Card>
          <CardHeader $tierColor="var(--ussr)">
            <h3>By Rating</h3>
          </CardHeader>
          <CardBody>
            {mockTopPlayers.map((player, index) => (
              <PlayerCard key={player.id} href={`/userprofile/${player.id}`}>
                <PlayerRank>{index + 1}</PlayerRank>
                <PlayerInfo>
                  <PlayerNameText>
                    {player.countryCode && <FlagIcon code={player.countryCode} />}
                    {" "}{player.name}
                  </PlayerNameText>
                  <PlayerMeta>{player.gamesPlayed} games played</PlayerMeta>
                </PlayerInfo>
                <PlayerRating>{player.rating}</PlayerRating>
              </PlayerCard>
            ))}
          </CardBody>
        </Card>
        <ViewAllLink href="/players">View all players →</ViewAllLink>
      </Section>

      {/* Tournaments */}
      <Section>
        <SectionHeader>
          <h2>Tournaments</h2>
          <div className="rule" />
        </SectionHeader>
        <Grid>
          {mockTournaments.map((tournament) => (
            <TournamentCard key={tournament.id} href={`/tournaments/${tournament.id}`}>
              <TournamentName>{tournament.name}</TournamentName>
              <TournamentMeta>
                <StatusBadge $status={tournament.status}>{tournament.status}</StatusBadge>
                {tournament.players > 0 && <span>{tournament.players} players</span>}
                <span>Starts {formatDate(tournament.startDate)}</span>
              </TournamentMeta>
            </TournamentCard>
          ))}
        </Grid>
        <ViewAllLink href="/tournaments">View all tournaments →</ViewAllLink>
      </Section>

      {/* Footer */}
      <Footer>
        <div>
          <h2>About</h2>
          <p>
            The Royale Twilight Struggle League is the premier competitive platform for Twilight
            Struggle players worldwide. Join our community and compete at any skill level.
          </p>
        </div>
        <div>
          <h2>Quick Links</h2>
          <ul>
            <li>
              <span>Standings</span>
              <a href="/standings">View →</a>
            </li>
            <li>
              <span>Schedule</span>
              <a href="/schedule">View →</a>
            </li>
            <li>
              <span>Hall of Fame</span>
              <a href="/hall-of-fame">View →</a>
            </li>
            <li>
              <span>Submit Game</span>
              <a href="/submit-game">View →</a>
            </li>
          </ul>
        </div>
        <div>
          <h2>Season 2026-B</h2>
          <ul>
            <li>
              <span>Duration</span>
              <span>11 weeks</span>
            </li>
            <li>
              <span>Format</span>
              <span>Round Robin</span>
            </li>
            <li>
              <span>Divisions</span>
              <span>11 tiers</span>
            </li>
          </ul>
        </div>
      </Footer>
    </PageWrapper>
  );
};

export default Homepage;
