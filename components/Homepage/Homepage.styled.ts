import styled from "styled-components";
import Link, { LinkProps } from "next/link";
import React, { forwardRef } from "react";
import { media } from "theme";

const NoPrefetchLink = forwardRef<HTMLAnchorElement, LinkProps>(
  (props, ref) => React.createElement(Link, { ...props, prefetch: false, ref })
);
NoPrefetchLink.displayName = "NoPrefetchLink";

export const PageWrapper = styled.div`
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
`;

export const Stats = styled.div`
  display: flex;
  gap: 40px;
  flex-wrap: wrap;

  ${media.md} {
    gap: 24px;
  }
`;

export const StatItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const StatLabel = styled.span`
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--muted-text);
  font-weight: 600;
`;

export const StatValue = styled.strong`
  font-size: 30px;
  line-height: 1;
  font-weight: 800;
  color: var(--primary-text);
`;

export const Section = styled.section`
  margin-top: 34px;
`;

export const PageTitle = styled.h2`
  font-size: 28px;
  font-weight: 800;
  text-transform: uppercase;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--primary-text);

  &::before {
    content: "";
    width: 18px;
    height: 18px;
    border-radius: 3px;
    background: var(--usa);
    flex: none;
  }
`;

export const SectionHeader = styled.div`
  display: flex;
  align-items: baseline;
  gap: 14px;
  margin-bottom: 14px;

  .rule {
    flex: 1;
    height: 2px;
    background: var(--usa);
    opacity: 0.5;
  }
`;

export const TwoColumnLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 34px;
  margin-top: 34px;

  ${media.md} {
    grid-template-columns: 1fr;
    gap: 24px;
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
`;

export const CardBody = styled.div`
  padding: 12px 14px;
`;

export const ColumnSection = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;

  > ${Card} {
    flex: 1;
  }
`;

export const PlayerCard = styled(NoPrefetchLink)`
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

export const TournamentCard = styled(NoPrefetchLink)`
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
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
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

export const ViewAllLink = styled(NoPrefetchLink)`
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

// Recent Results styled components
export const RecentGameLink = styled(NoPrefetchLink)`
  display: block;
  color: var(--primary-text);
  text-decoration: none;
  font-weight: normal;
  margin-bottom: 10px;

  &:hover,
  &:focus,
  &:active {
    text-decoration: none;
  }
`;

export const RecentGameCard = styled.div`
  background-color: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: var(--shadow-soft);

  padding: 10px 12px;

  display: flex;
  flex-direction: column;
  gap: 8px;

  transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
    border-color: var(--ussr);
    background-color: var(--ussr);
    color: var(--alt-text);
  }
`;

export const RecentGameMetaRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding-left: 4px;
`;

export const RecentGameMonoText = styled.span`
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  font-size: small;
  color: var(--muted-text);
`;

export const RecentGameMatchup = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const RecentGamePlayerInline = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  line-height: 1;
`;

export const RecentGameVsText = styled.span`
  font-size: 13px;
  color: var(--muted-text);
  margin: 0 2px;
`;

// Latest Videos styled components
export const VideoListWrapper = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
`;

export const VideoCard = styled.a`
  background-color: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 12px;
  margin-bottom: 8px;
  box-shadow: var(--shadow-soft);
  color: var(--primary-text);
  text-decoration: none !important;

  padding: 10px 12px;

  display: flex;
  flex-direction: column;
  gap: 8px;

  transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
    border-color: var(--ussr);
    background-color: var(--ussr);
    color: var(--alt-text);
    text-decoration: none !important;
  }
`;

export const VideoMetaRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding-left: 4px;
`;

export const VideoMonoText = styled.span`
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  font-size: small;
  color: var(--muted-text);
`;

export const VideoMatchup = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
`;

export const VideoPlayerInline = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  line-height: 1;
`;

export const VideoVsText = styled.span`
  font-size: 13px;
  color: var(--muted-text);
  margin: 0 2px;
`;

export const VideoLink = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: var(--usa);
  white-space: nowrap;
  margin-left: auto;
`;
