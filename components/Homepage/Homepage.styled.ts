import styled from "styled-components";
import Link from "next/link";
import { media } from "theme";

export const PageWrapper = styled.div`
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 16px 48px;
`;

export const Header = styled.header`
  padding: 32px 0 20px;
  display: grid;
  gap: 20px;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  align-items: end;
  border-bottom: 3px double var(--border);

  ${media.md} {
    grid-template-columns: 1fr;
  }
`;

export const ClockSection = styled.div`
  display: grid;
  gap: 10px;
`;

export const ClockRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
`;

export const Stats = styled.div`
  display: flex;
  gap: 28px;
  flex-wrap: wrap;
  margin-top: 14px;

  div {
    display: grid;
  }

  strong {
    font-size: 30px;
    line-height: 1;
    font-weight: 800;
  }

  span {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--muted-text);
    font-weight: 600;
  }
`;

export const Section = styled.section`
  margin-top: 34px;
`;

export const SectionHeader = styled.div`
  display: flex;
  align-items: baseline;
  gap: 14px;
  margin-bottom: 14px;

  h2 {
    font-size: 28px;
    font-weight: 800;
    text-transform: uppercase;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 12px;

    &::before {
      content: "";
      width: 18px;
      height: 18px;
      border-radius: 3px;
      background: var(--usa);
      flex: none;
    }
  }

  .rule {
    flex: 1;
    height: 2px;
    background: var(--usa);
    opacity: 0.5;
  }
`;

export const Grid = styled.div`
  display: grid;
  gap: 18px;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
`;

export const Card = styled.div`
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 6px;
  min-width: 0;
  overflow: hidden;
  transition: transform 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(15, 15, 15, 0.08);
  }
`;

export const CardHeader = styled.div<{ $tierColor?: string }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border);
  border-top: 5px solid ${(p) => p.$tierColor || "var(--usa)"};
  flex-wrap: wrap;

  h3 {
    font-size: 20px;
    font-weight: 800;
    text-transform: uppercase;
    line-height: 1;
    margin: 0;
  }
`;

export const CardBody = styled.div`
  padding: 12px 14px;
`;

export const ResultRow = styled(Link)`
  display: grid;
  grid-template-columns: 52px 1fr auto;
  gap: 12px;
  align-items: center;
  padding: 10px 0;
  border-top: 1px solid var(--border);
  color: var(--primary-text);
  text-decoration: none;

  &:first-child {
    border-top: 0;
  }

  &:hover {
    text-decoration: none;
    background: var(--bg-main);
    margin: 0 -14px;
    padding: 10px 14px;
    border-radius: 4px;
  }
`;

export const ResultDate = styled.div`
  font-size: 12px;
  color: var(--muted-text);
`;

export const ResultMatchup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
`;

export const PlayerName = styled.span<{ $isWinner?: boolean; $side?: "usa" | "ussr" }>`
  font-weight: ${(p) => (p.$isWinner ? "700" : "400")};
  color: ${(p) => {
    if (p.$side === "usa") return "var(--usa)";
    if (p.$side === "ussr") return "var(--ussr)";
    return "var(--primary-text)";
  }};
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  &::after {
    content: "${(p) => (p.$isWinner ? " ✓" : "")}";
    font-size: 11px;
  }
`;

export const VsText = styled.span`
  color: var(--muted-text);
  font-size: 11px;
  margin: 0 4px;
`;

export const ResultMeta = styled.div`
  font-size: 12px;
  color: var(--muted-text);
  text-align: right;
  white-space: nowrap;
`;

export const PlayerCard = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-top: 1px solid var(--border);
  color: var(--primary-text);
  text-decoration: none;

  &:first-child {
    border-top: 0;
  }

  &:hover {
    text-decoration: none;
  }
`;

export const PlayerRank = styled.div`
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-main);
  border-radius: 4px;
  font-size: 13px;
  font-weight: 700;
  color: var(--muted-text);
`;

export const PlayerInfo = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

export const PlayerNameText = styled.span`
  font-weight: 600;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const PlayerMeta = styled.span`
  font-size: 12px;
  color: var(--muted-text);
`;

export const PlayerRating = styled.div`
  font-family: var(--font-mono);
  font-weight: 600;
  font-size: 15px;
  color: var(--usa);
`;

export const TournamentCard = styled(Link)`
  display: block;
  padding: 14px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 6px;
  text-decoration: none;
  color: var(--primary-text);
  transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(15, 15, 15, 0.08);
    border-color: var(--usa);
    text-decoration: none;
  }
`;

export const TournamentName = styled.h3`
  font-size: 18px;
  font-weight: 700;
  margin: 0 0 8px;
  text-transform: uppercase;
`;

export const TournamentMeta = styled.div`
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--muted-text);

  span {
    display: flex;
    align-items: center;
    gap: 4px;
  }
`;

export const StatusBadge = styled.span<{ $status: "open" | "ongoing" | "completed" }>`
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 2px 8px;
  border-radius: 3px;
  background: ${(p) => {
    switch (p.$status) {
      case "open":
        return "var(--usa)";
      case "ongoing":
        return "var(--ussr)";
      default:
        return "var(--muted-text)";
    }
  }};
  color: white;
`;

export const Footer = styled.footer`
  margin-top: 44px;
  display: grid;
  gap: 22px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  border-top: 3px double var(--border);
  padding-top: 24px;

  h2 {
    font-size: 20px;
    font-weight: 800;
    text-transform: uppercase;
    margin: 0 0 10px;
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 4px;
  }

  li {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    border-bottom: 1px dotted var(--border);
    padding-bottom: 3px;
    font-size: 14px;

    span:first-child {
      color: var(--muted-text);
    }
  }

  p {
    margin: 0 0 8px;
    color: var(--muted-text);
    font-size: 14px;
  }
`;

export const ViewAllLink = styled(Link)`
  display: inline-block;
  margin-top: 12px;
  font-size: 13px;
  font-weight: 600;
  color: var(--usa);
  text-decoration: none;

  &:hover {
    color: var(--ussr);
    text-decoration: underline;
  }
`;

export const EmptyState = styled.div`
  padding: 30px;
  text-align: center;
  color: var(--muted-text);
  font-size: 14px;
`;
